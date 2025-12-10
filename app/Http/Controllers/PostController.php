<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class PostController extends Controller
{
    use AuthorizesRequests;
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        $query = auth()->user()->posts()->latest()
            ->withCount(['comments', 'votes as likes_count' => function($q){ $q->where('value', 1); }, 'votes as dislikes_count' => function($q){ $q->where('value', -1); }]);

        $posts = $query->get();

        // attach current user's vote for each post
        if (auth()->check()) {
            $userVoteMap = \App\Models\Vote::where('user_id', auth()->id())
                ->where('votable_type', Post::class)
                ->whereIn('votable_id', $posts->pluck('id'))
                ->pluck('value', 'votable_id')
                ->toArray();

            $posts->transform(function ($post) use ($userVoteMap) {
                $post->yourVote = $userVoteMap[$post->id] ?? null;
                return $post;
            });
        }

        return Inertia::render('posts/index', [
            'posts' => $posts,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('posts/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'category' => ['required', Rule::in(['Личное', 'Работа', 'Хобби'])],
        ]);

        auth()->user()->posts()->create($validated);

        return redirect()->route('posts.index')->with('success', 'Пост создан успешно!');
    }

    /**
     * Display the specified resource.
     */
    public function show(Post $post)
    {
        $this->authorize('view', $post);

        $from = request()->query('from');
        if ($from === 'posts') {
            $backUrl = '/posts';
            $backText = 'Назад к постам';
        } else {
            $backUrl = '/';
            $backText = 'Назад на главную';
        }

        // Load related data: author, comments + users, counts for votes
            $post->load(['user', 'comments.user']);

            // compute per-post counts
        $likes = $post->votes()->where('value', 1)->count();
        $dislikes = $post->votes()->where('value', -1)->count();
        $yourVote = null;
        if (auth()->check()) {
            $v = $post->votes()->where('user_id', auth()->id())->first();
            $yourVote = $v ? $v->value : null;
        }

            // decorate comments with vote counts and whether current user liked them
            $comments = $post->comments->map(function ($c) {
                $c->likes = $c->votes()->where('value', 1)->count();
                $c->dislikes = $c->votes()->where('value', -1)->count();
                $c->yourVote = null;
                if (auth()->check()) {
                    $v = $c->votes()->where('user_id', auth()->id())->first();
                    $c->yourVote = $v ? $v->value : null;
                }
                return $c;
            });

            $post->setRelation('comments', $comments);

        return Inertia::render('posts/show', [
            'post' => $post,
            'backUrl' => $backUrl,
            'backText' => $backText,
            'likes' => $likes,
            'dislikes' => $dislikes,
            'yourVote' => $yourVote,
        ]);
    }

    /**
     * Comments-only view for a post (no sidebar, header/footer only)
     */
    public function commentsView(Post $post)
    {
        $this->authorize('view', $post);

        $post->load(['user']);

        // load comments with user and vote counts
        $comments = $post->comments()->with('user')->get()->map(function ($c) {
            $c->likes = $c->votes()->where('value', 1)->count();
            $c->dislikes = $c->votes()->where('value', -1)->count();
            $c->yourVote = null;
            if (auth()->check()) {
                $v = $c->votes()->where('user_id', auth()->id())->first();
                $c->yourVote = $v ? $v->value : null;
            }
            return $c;
        });

        $likes = $post->votes()->where('value', 1)->count();
        $dislikes = $post->votes()->where('value', -1)->count();
        $yourVote = null;
        if (auth()->check()) {
            $v = $post->votes()->where('user_id', auth()->id())->first();
            $yourVote = $v ? $v->value : null;
        }

        return Inertia::render('posts/comments', [
            'post' => $post,
            'comments' => $comments,
            'likes' => $likes,
            'dislikes' => $dislikes,
            'yourVote' => $yourVote,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Post $post): Response
    {
        $this->authorize('update', $post);

        return Inertia::render('posts/edit', [
            'post' => $post,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Post $post): RedirectResponse
    {
        $this->authorize('update', $post);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'category' => ['required', Rule::in(['Личное', 'Работа', 'Хобби'])],
        ]);

        $post->update($validated);

        return redirect()->route('posts.index')->with('success', 'Пост обновлен успешно!');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Post $post): RedirectResponse
    {
        $this->authorize('delete', $post);

        $post->delete();

        return redirect()->route('posts.index')->with('success', 'Пост удален успешно!');
    }

    /**
     * Return counts for a post (likes, dislikes, comments_count, yourVote if authenticated)
     */
    public function counts(Post $post)
    {
        $likes = $post->votes()->where('value', 1)->count();
        $dislikes = $post->votes()->where('value', -1)->count();
        $comments = $post->comments()->count();
        $yourVote = null;
        if (auth()->check()) {
            $v = $post->votes()->where('user_id', auth()->id())->first();
            $yourVote = $v ? $v->value : null;
        }

        return response()->json([
            'likes' => $likes,
            'dislikes' => $dislikes,
            'comments_count' => $comments,
            'yourVote' => $yourVote,
        ]);
    }
}
