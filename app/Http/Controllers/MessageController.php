<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class MessageController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        // Build conversations including both messages sent to and from the current user.
        // We compute the "other" participant per message and aggregate by that other id.
        $userId = $user->id;

        $rows = DB::table('messages')
            ->select(
                DB::raw("CASE WHEN sender_id = {$userId} THEN recipient_id ELSE sender_id END as other_id"),
                DB::raw("SUBSTRING_INDEX(GROUP_CONCAT(CONCAT(messages.sender_id, '::', messages.message) ORDER BY messages.created_at DESC SEPARATOR '|||'), '|||', 1) as last_with_sender"),
                DB::raw('MAX(messages.created_at) as last_at'),
                DB::raw("SUM(CASE WHEN recipient_id = {$userId} AND messages.read_at IS NULL THEN 1 ELSE 0 END) as unread_count")
            )
            ->where(function ($q) use ($userId) {
                $q->where('sender_id', $userId)->orWhere('recipient_id', $userId);
            })
            ->groupBy(DB::raw("CASE WHEN sender_id = {$userId} THEN recipient_id ELSE sender_id END"))
            ->orderByDesc('last_at')
            ->get();

        $otherIds = $rows->pluck('other_id')->unique()->filter()->values()->all();
        $usersMap = [];
        if (count($otherIds) > 0) {
            $users = User::whereIn('id', $otherIds)->get()->keyBy('id');
            foreach ($users as $id => $u) {
                $usersMap[$id] = $u;
            }
        }

        $conversations = $rows->map(function ($r) use ($usersMap, $userId) {
            $otherId = (int) $r->other_id;
            $u = $usersMap[$otherId] ?? null;

            // Parse last_with_sender -> format: "{sender_id}::{message}"
            $lastWithSender = $r->last_with_sender ?? '';
            $parts = explode('::', $lastWithSender, 2);
            $lastSender = isset($parts[0]) ? (int) $parts[0] : null;
            $lastMessage = isset($parts[1]) ? $parts[1] : '';

            // If the last message was sent by me, prefix with "(you):"
            if ($lastSender === $userId) {
                $preview = "(you): " . $lastMessage;
            } else {
                $preview = $lastMessage;
            }

            return [
                'id' => $otherId,
                'name' => $u ? $u->name : null,
                'avatar' => $u && Schema::hasColumn('users', 'avatar') ? $u->avatar : null,
                'last_message' => $preview,
                'last_at' => $r->last_at,
                'unread_count' => (int) $r->unread_count,
            ];
        })->values();

        $activeUser = null;
        $messages = [];

        $otherId = $request->query('user');
        if ($otherId) {
            $activeUser = User::find($otherId);
            if ($activeUser) {
                // Mark incoming messages from this sender as read
                Message::where('sender_id', $activeUser->id)
                    ->where('recipient_id', $user->id)
                    ->whereNull('read_at')
                    ->update(['read_at' => now()]);

                $messages = Message::where(function ($q) use ($user, $activeUser) {
                    $q->where('sender_id', $user->id)->where('recipient_id', $activeUser->id);
                })->orWhere(function ($q) use ($user, $activeUser) {
                    $q->where('sender_id', $activeUser->id)->where('recipient_id', $user->id);
                })->orderBy('created_at', 'asc')->get();
            }
        }

        return Inertia::render('messages/index', [
            'conversations' => $conversations,
            'activeUser' => $activeUser,
            'messages' => $messages,
        ]);
    }

    public function show(Request $request, User $user)
    {
        $auth = $request->user();

        // Build conversations for the authenticated user as in index(): include both sent and received.
        $userId = $auth->id;

        $rows = DB::table('messages')
            ->select(
                DB::raw("CASE WHEN sender_id = {$userId} THEN recipient_id ELSE sender_id END as other_id"),
                DB::raw("SUBSTRING_INDEX(GROUP_CONCAT(CONCAT(messages.sender_id, '::', messages.message) ORDER BY messages.created_at DESC SEPARATOR '|||'), '|||', 1) as last_with_sender"),
                DB::raw('MAX(messages.created_at) as last_at'),
                DB::raw("SUM(CASE WHEN recipient_id = {$userId} AND messages.read_at IS NULL THEN 1 ELSE 0 END) as unread_count")
            )
            ->where(function ($q) use ($userId) {
                $q->where('sender_id', $userId)->orWhere('recipient_id', $userId);
            })
            ->groupBy(DB::raw("CASE WHEN sender_id = {$userId} THEN recipient_id ELSE sender_id END"))
            ->orderByDesc('last_at')
            ->get();

        $otherIds = $rows->pluck('other_id')->unique()->filter()->values()->all();
        $usersMap = [];
        if (count($otherIds) > 0) {
            $users = User::whereIn('id', $otherIds)->get()->keyBy('id');
            foreach ($users as $id => $u) {
                $usersMap[$id] = $u;
            }
        }

        $conversations = $rows->map(function ($r) use ($usersMap, $userId) {
            $otherId = (int) $r->other_id;
            $u = $usersMap[$otherId] ?? null;

            $lastWithSender = $r->last_with_sender ?? '';
            $parts = explode('::', $lastWithSender, 2);
            $lastSender = isset($parts[0]) ? (int) $parts[0] : null;
            $lastMessage = isset($parts[1]) ? $parts[1] : '';

            if ($lastSender === $userId) {
                $preview = "(you): " . $lastMessage;
            } else {
                $preview = $lastMessage;
            }

            return [
                'id' => $otherId,
                'name' => $u ? $u->name : null,
                'avatar' => $u && Schema::hasColumn('users', 'avatar') ? $u->avatar : null,
                'last_message' => $preview,
                'last_at' => $r->last_at,
                'unread_count' => (int) $r->unread_count,
            ];
        })->values();

        // NOTE: Do not auto-mark all incoming messages as read here; the client
        // will mark messages read when they become visible (via IntersectionObserver).

        $messages = Message::where(function ($q) use ($auth, $user) {
            $q->where('sender_id', $auth->id)->where('recipient_id', $user->id);
        })->orWhere(function ($q) use ($auth, $user) {
            $q->where('sender_id', $user->id)->where('recipient_id', $auth->id);
        })->orderBy('created_at', 'asc')->get();

        return Inertia::render('messages/show', [
            'conversations' => $conversations,
            'activeUser' => $user,
            'messages' => $messages,
        ]);
    }

    /**
     * Mark a single message as read (AJAX).
     */
    public function markRead(Request $request, Message $message)
    {
        $auth = $request->user();
        if (!$auth) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        // Only the recipient may mark the message as read.
        if ($message->recipient_id !== $auth->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        if ($message->read_at === null) {
            $message->read_at = now();
            $message->save();
        }

        return response()->json(['ok' => true, 'read_at' => $message->read_at]);
    }
}
