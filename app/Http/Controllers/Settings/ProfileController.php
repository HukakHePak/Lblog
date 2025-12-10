<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\JsonResponse;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();

        // Fill basic validated fields
        $user->fill($request->validated());

        // Handle avatar upload (file or already uploaded via AJAX)
        if ($request->hasFile('avatar')) {
            $path = $request->file('avatar')->store('avatars', 'public');
            if ($user->avatar) {
                $prev = preg_replace('#^/storage/#', '', $user->avatar);
                if (Storage::disk('public')->exists($prev)) {
                    Storage::disk('public')->delete($prev);
                }
            }
            $user->avatar = Storage::url($path);
        } elseif ($request->filled('avatar_uploaded')) {
            // frontend uploaded via AJAX and returned a storage path
            $uploaded = $request->input('avatar_uploaded');
            $user->avatar = Storage::url($uploaded);
        }

        // Handle cover upload (file or already uploaded via AJAX)
        if ($request->hasFile('cover')) {
            $path = $request->file('cover')->store('covers', 'public');
            if ($user->cover) {
                $prev = preg_replace('#^/storage/#', '', $user->cover);
                if (Storage::disk('public')->exists($prev)) {
                    Storage::disk('public')->delete($prev);
                }
            }
            $user->cover = Storage::url($path);
        } elseif ($request->filled('cover_uploaded')) {
            $uploaded = $request->input('cover_uploaded');
            $user->cover = Storage::url($uploaded);
        }

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        return to_route('profile.edit');
    }

    /**
     * Handle immediate AJAX uploads from profile page.
     */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'image', 'max:8192'],
            'field' => ['required', 'in:avatar,cover'],
        ]);

        $field = $request->input('field');
        $disk = 'public';
        $dir = $field === 'avatar' ? 'avatars' : 'covers';

        $path = $request->file('file')->store($dir, $disk);

        return response()->json([
            'path' => $path,
            'url' => Storage::url($path),
        ]);
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
