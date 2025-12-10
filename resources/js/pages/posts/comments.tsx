import React, { useState } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { PublicLayout } from '@/layouts/public-layout';
import { ThumbUp, ThumbDown } from 'lucide-react';

export default function CommentsPage() {
  const { post, comments, likes, dislikes, yourVote, auth } = usePage<SharedData>().props as any;

  const canVotePost = !(auth?.user && auth.user.id === post.user.id);

  const [localComments, setLocalComments] = useState(comments || []);
  const [body, setBody] = useState('');

  function sendPostVote(value: number) {
    fetch(`/posts/${post.id}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
      },
      credentials: 'include',
      body: JSON.stringify({ value }),
    }).then(() => {
      router.reload();
    });
  }

  function submitComment(e: React.FormEvent) {
    e.preventDefault();
    fetch(`/posts/${post.id}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
      },
      credentials: 'include',
      body: JSON.stringify({ body }),
    }).then(r => r.json()).then((data) => {
      setLocalComments([data.comment, ...localComments]);
      setBody('');
    });
  }

  function voteComment(commentId: number, value: number) {
    fetch(`/comments/${commentId}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
      },
      credentials: 'include',
      body: JSON.stringify({ value }),
    }).then(() => router.reload());
  }

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto py-8">
        <div className="mb-4">
          <h1 className="text-2xl font-semibold">Comments for: {post.title}</h1>
          <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>{likes - dislikes} rating</span>
                  <button onClick={() => { if (!canVotePost) return; sendPostVote(1); }} className={`inline-flex items-center px-2 py-1 border rounded ${yourVote === 1 ? 'bg-green-100' : ''} ${!canVotePost ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={!canVotePost}>
                    <ThumbUp size={14} />
                  </button>
                  <button onClick={() => { if (!canVotePost) return; sendPostVote(-1); }} className={`inline-flex items-center px-2 py-1 border rounded ${yourVote === -1 ? 'bg-red-100' : ''} ${!canVotePost ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={!canVotePost}>
                    <ThumbDown size={14} />
                  </button>
                </div>
        </div>

        <form onSubmit={submitComment} className="mb-6">
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} className="w-full border p-2 rounded" placeholder="Write a comment"></textarea>
          <div className="mt-2 text-right">
            <button type="submit" className="px-4 py-1 bg-blue-600 text-white rounded">Comment</button>
          </div>
        </form>

        <div className="space-y-4">
          {localComments.map((c: any) => (
            <div key={c.id} className="p-3 border rounded">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium">{c.user?.name}</div>
                  <div className="text-sm text-gray-600">{c.body}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { if (auth?.user && auth.user.id === c.user?.id) return; voteComment(c.id, 1); }} className={`inline-flex items-center px-2 py-1 border rounded ${c.yourVote === 1 ? 'bg-green-100' : ''} ${auth?.user && auth.user.id === c.user?.id ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={auth?.user && auth.user.id === c.user?.id}>
                    <ThumbUp size={14} />
                    <span className="ml-1 text-sm">{c.likes}</span>
                  </button>
                  <button onClick={() => { if (auth?.user && auth.user.id === c.user?.id) return; voteComment(c.id, -1); }} className={`inline-flex items-center px-2 py-1 border rounded ${c.yourVote === -1 ? 'bg-red-100' : ''} ${auth?.user && auth.user.id === c.user?.id ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={auth?.user && auth.user.id === c.user?.id}>
                    <ThumbDown size={14} />
                    <span className="ml-1 text-sm">{c.dislikes}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
