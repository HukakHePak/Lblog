<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function show(User $user): Response
    {
        // Load posts with comment and vote counts so UI shows accurate badges
        $user->load(['posts' => function ($q) {
            $q->latest()
                ->with('user')
                ->withCount([
                    'comments',
                    'votes as likes_count' => function ($q) { $q->where('value', 1); },
                    'votes as dislikes_count' => function ($q) { $q->where('value', -1); },
                ]);
        }]);

        return Inertia::render('users/show', [
            'user' => $user,
            'canMessage' => auth()->check() && auth()->id() !== $user->id,
        ]);
    }

    public function sendMessage(Request $request, User $user): RedirectResponse
    {
        $request->validate([
            'message' => 'required|string|max:1000',
        ]);

        if (!auth()->check()) {
            throw ValidationException::withMessages([
                'message' => 'You must be logged in to send messages.',
            ]);
        }

        if (auth()->id() === $user->id) {
            throw ValidationException::withMessages([
                'message' => 'You cannot send messages to yourself.',
            ]);
        }

        Message::create([
            'sender_id' => auth()->id(),
            'recipient_id' => $user->id,
            'message' => $request->message,
        ]);

        return back()->with('success', 'Message sent successfully!');
    }
}