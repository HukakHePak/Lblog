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

        // Use a SQL aggregation to get last message timestamp and unread counts per sender.
        // This avoids loading all messages into PHP and grouping there.
        $avatarSelect = Schema::hasColumn('users', 'avatar') ? 'users.avatar as avatar' : DB::raw('NULL as avatar');

        $query = DB::table('messages')
            ->join('users', 'users.id', '=', 'messages.sender_id')
            ->select(
                'messages.sender_id as id',
                'users.name as name',
                $avatarSelect,
                DB::raw('SUBSTRING_INDEX(GROUP_CONCAT(messages.message ORDER BY messages.created_at DESC SEPARATOR "|||"), "|||", 1) as last_message'),
                DB::raw('MAX(messages.created_at) as last_at'),
                DB::raw('SUM(CASE WHEN messages.read_at IS NULL THEN 1 ELSE 0 END) as unread_count')
            )
            ->where('messages.recipient_id', $user->id)
            ->orderByDesc('last_at');

        // Group by avatar only if the column exists to avoid SQL errors on schemas without it.
        if (Schema::hasColumn('users', 'avatar')) {
            $query->groupBy('messages.sender_id', 'users.name', 'users.avatar');
        } else {
            $query->groupBy('messages.sender_id', 'users.name');
        }

        $rows = $query->get();

        $conversations = $rows->map(function ($r) {
            return [
                'id' => (int) $r->id,
                'name' => $r->name,
                'avatar' => $r->avatar,
                'last_message' => $r->last_message,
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

        $avatarSelect = Schema::hasColumn('users', 'avatar') ? 'users.avatar as avatar' : DB::raw('NULL as avatar');

        $query = DB::table('messages')
            ->join('users', 'users.id', '=', 'messages.sender_id')
            ->select(
                'messages.sender_id as id',
                'users.name as name',
                $avatarSelect,
                DB::raw('SUBSTRING_INDEX(GROUP_CONCAT(messages.message ORDER BY messages.created_at DESC SEPARATOR "|||"), "|||", 1) as last_message'),
                DB::raw('MAX(messages.created_at) as last_at'),
                DB::raw('SUM(CASE WHEN messages.read_at IS NULL THEN 1 ELSE 0 END) as unread_count')
            )
            ->where('messages.recipient_id', $auth->id)
            ->orderByDesc('last_at');

        if (Schema::hasColumn('users', 'avatar')) {
            $query->groupBy('messages.sender_id', 'users.name', 'users.avatar');
        } else {
            $query->groupBy('messages.sender_id', 'users.name');
        }

        $rows = $query->get();

        $conversations = $rows->map(function ($r) {
            return [
                'id' => (int) $r->id,
                'name' => $r->name,
                'avatar' => $r->avatar,
                'last_message' => $r->last_message,
                'last_at' => $r->last_at,
                'unread_count' => (int) $r->unread_count,
            ];
        })->values();

        // mark incoming messages from this sender as read
        Message::where('sender_id', $user->id)
            ->where('recipient_id', $auth->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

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
}
