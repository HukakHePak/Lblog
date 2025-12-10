<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\Comment;
use App\Models\Vote;
use Illuminate\Http\Request;

class VoteController extends Controller
{
    public function votePost(Request $request, Post $post)
    {
        $user = $request->user();
        $value = (int)$request->input('value') === 1 ? 1 : -1;

        $vote = Vote::updateOrCreate([
            'user_id' => $user->id,
            'votable_type' => Post::class,
            'votable_id' => $post->id,
        ], ['value' => $value]);

        return response()->json([
            'likes' => $post->votes()->where('value',1)->count(),
            'dislikes' => $post->votes()->where('value',-1)->count(),
            'yourVote' => $vote->value,
        ]);
    }

    public function removePostVote(Request $request, Post $post)
    {
        $user = $request->user();
        Vote::where(['user_id' => $user->id, 'votable_type' => Post::class, 'votable_id' => $post->id])->delete();
        return response()->json([
            'likes' => $post->votes()->where('value',1)->count(),
            'dislikes' => $post->votes()->where('value',-1)->count(),
            'yourVote' => null,
        ]);
    }

    public function voteComment(Request $request, Comment $comment)
    {
        $user = $request->user();
        $value = (int)$request->input('value') === 1 ? 1 : -1;

        $vote = Vote::updateOrCreate([
            'user_id' => $user->id,
            'votable_type' => Comment::class,
            'votable_id' => $comment->id,
        ], ['value' => $value]);

        return response()->json([
            'likes' => $comment->votes()->where('value',1)->count(),
            'dislikes' => $comment->votes()->where('value',-1)->count(),
            'yourVote' => $vote->value,
        ]);
    }

    public function removeCommentVote(Request $request, Comment $comment)
    {
        $user = $request->user();
        Vote::where(['user_id' => $user->id, 'votable_type' => Comment::class, 'votable_id' => $comment->id])->delete();
        return response()->json([
            'likes' => $comment->votes()->where('value',1)->count(),
            'dislikes' => $comment->votes()->where('value',-1)->count(),
            'yourVote' => null,
        ]);
    }
}
