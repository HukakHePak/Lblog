<?php

use App\Http\Controllers\PostController;
use App\Http\Controllers\UserController;
use App\Models\Post;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
        'posts' => Post::with('user')
            ->withCount(['comments', 'votes as likes_count' => function($q){$q->where('value',1);}, 'votes as dislikes_count' => function($q){$q->where('value',-1);}])
            ->latest()->take(10)->get(),
        'auth' => [
            'user' => auth()->user(),
        ],
    ]);
})->name('home');

// Public endpoint to fetch post counts (likes/dislikes/comments and yourVote if authenticated)
Route::get('/posts/{post}/counts', [\App\Http\Controllers\PostController::class, 'counts']);

Route::middleware(['auth', 'verified'])->group(function () {
    // comments-only view for a post (no sidebar)
    // support both the old path and a cleaner `/posts/{post}/comments`
    Route::get('/posts/{post}/comments-view', [\App\Http\Controllers\PostController::class, 'commentsView']);
    Route::get('/posts/{post}/comments', [\App\Http\Controllers\PostController::class, 'commentsView']);
    Route::resource('posts', PostController::class);
    // Votes and comments
    Route::post('/posts/{post}/vote', [\App\Http\Controllers\VoteController::class, 'votePost']);
    Route::delete('/posts/{post}/vote', [\App\Http\Controllers\VoteController::class, 'removePostVote']);

    Route::post('/posts/{post}/comments', [\App\Http\Controllers\CommentController::class, 'store']);
    Route::delete('/comments/{comment}', [\App\Http\Controllers\CommentController::class, 'destroy']);

    Route::post('/comments/{comment}/vote', [\App\Http\Controllers\VoteController::class, 'voteComment']);
    Route::delete('/comments/{comment}/vote', [\App\Http\Controllers\VoteController::class, 'removeCommentVote']);
    Route::get('/users/{user}', [UserController::class, 'show'])->name('users.show');
    Route::post('/users/{user}/message', [UserController::class, 'sendMessage'])->name('users.sendMessage');
    Route::get('/messages', [\App\Http\Controllers\MessageController::class, 'index'])->name('messages.index');
    Route::get('/messages/{user}', [\App\Http\Controllers\MessageController::class, 'show'])->name('messages.show');
    Route::post('/messages/{message}/read', [\App\Http\Controllers\MessageController::class, 'markRead'])->name('messages.markRead');
});

require __DIR__.'/settings.php';
