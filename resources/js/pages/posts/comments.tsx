import React, { useState, useRef, useEffect } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { PublicLayout } from '@/layouts/public-layout';
import { Pen } from 'lucide-react';
import PostVoteControls from '@/components/post-vote-controls';
import { useTranslation } from 'react-i18next';
import BackButton from '@/components/back-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
// import the video from the resources folder using a stable relative path
import complainVideo from '../../../videos/complain.mp4';
import { Textarea } from '@/components/ui/textarea';
import AvatarWithName from '@/components/avatar-with-name';

export default function CommentsPage() {
  const { post, comments, likes, dislikes, yourVote, auth } = usePage<SharedData>().props as any;
  const { t } = useTranslation();

  const canVotePost = !(auth?.user && auth.user.id === post.user.id);

  const [localComments, setLocalComments] = useState(comments || []);
  const [body, setBody] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  function handleVideoClick() {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (v.requestFullscreen) {
        v.requestFullscreen();
      } else if ((v as any).webkitEnterFullscreen) {
        // Safari iOS
        (v as any).webkitEnterFullscreen();
      }
    } catch (e) {
      // ignore
    }
  }

  // Open report modal and set target (wraps setState so we can consistently use it)
  function openReport(target: any) {
    setReportTarget(target);
    setIsReportOpen(true);
  }

  // When the report dialog opens, attempt to autoplay and request fullscreen.
  useEffect(() => {
    if (!isReportOpen) return;
    const v = videoRef.current;
    if (!v) return;

    const tryPlayAndFullscreen = async () => {
      try {
        // Try to play with normal settings first (user click opened the dialog)
        await v.play();
        if (v.requestFullscreen) await v.requestFullscreen();
        return;
      } catch (e) {
        try {
          // Fallback: mute and try autoplay (many browsers allow muted autoplay)
          v.muted = true;
          await v.play();
          if (v.requestFullscreen) await v.requestFullscreen();
        } catch (er) {
          // give up silently — user can click the video to fullscreen
        }
      }
    };

    // small timeout to ensure the dialog/DOM is ready
    const t = window.setTimeout(() => {
      tryPlayAndFullscreen();
    }, 100);

    return () => window.clearTimeout(t);
  }, [isReportOpen]);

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

  // Merge any persisted comment counts from localStorage on mount
  React.useEffect(() => {
    try {
      const merged = (localComments || []).map((c: any) => {
        const key = `comment_counts_${c.id}`;
        const s = localStorage.getItem(key);
        if (s) {
          const data = JSON.parse(s);
          return { ...c, likes: data.likes ?? c.likes, dislikes: data.dislikes ?? c.dislikes, yourVote: data.yourVote ?? c.yourVote };
        }
        return c;
      });
      setLocalComments(merged);
    } catch (e) {
      // ignore
    }
    // run only once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    })
      .then((r) => r.json())
      .then((data) => {
        // server may return `{ comment: {...} }` or the comment object directly
        const comment = data?.comment ?? data;
        // use functional update to avoid stale closure and update shared counts
        setLocalComments((prev) => {
          const next = [comment, ...prev];
          try {
            const key = `post_counts_${post.id}`;
            const raw = localStorage.getItem(key);
            let parsed: any = null;
            if (raw) parsed = JSON.parse(raw);
            const newComments = next.length;
            const toSave = { ...(parsed || {}), comments: newComments };
            localStorage.setItem(key, JSON.stringify(toSave));
            try { window.dispatchEvent(new CustomEvent('post_counts_updated', { detail: { postId: post.id, comments: newComments } })); } catch (e) {}
          } catch (e) {
            // ignore
          }

          setBody('');
          setIsDialogOpen(false);
          return next;
        });
      });
  }

  async function voteComment(commentId: number, value: number) {
    // optimistic update
    setLocalComments((prev) => prev.map((c) => {
      if (c.id !== commentId) return c;
      const prevYour = c.yourVote ?? null;
      let likes = Number(c.likes ?? 0);
      let dislikes = Number(c.dislikes ?? 0);
      if (prevYour === value) {
        // no-op here
      } else {
        if (prevYour === 1) likes = Math.max(0, likes - 1);
        if (prevYour === -1) dislikes = Math.max(0, dislikes - 1);
        if (value === 1) likes = likes + 1;
        if (value === -1) dislikes = dislikes + 1;
      }
      return { ...c, likes, dislikes, yourVote: value };
    }));

    // persist optimistic counts to localStorage so navigation retains them
    try {
      const prev = localComments.find((c: any) => c.id === commentId) || {};
      const prevYour = prev.yourVote ?? null;
      let newLikes = Number(prev.likes ?? 0);
      let newDislikes = Number(prev.dislikes ?? 0);
      if (prevYour === value) {
        // no-op
      } else {
        if (prevYour === 1) newLikes = Math.max(0, newLikes - 1);
        if (prevYour === -1) newDislikes = Math.max(0, newDislikes - 1);
        if (value === 1) newLikes = newLikes + 1;
        if (value === -1) newDislikes = newDislikes + 1;
      }
      try { localStorage.setItem(`comment_counts_${commentId}`, JSON.stringify({ likes: newLikes, dislikes: newDislikes, yourVote: value })); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('comment_counts_updated', { detail: { commentId, likes: newLikes, dislikes: newDislikes, yourVote: value } })); } catch (e) {}
    } catch (e) {}

    try {
      const res = await fetch(`/comments/${commentId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        credentials: 'include',
        body: JSON.stringify({ value }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setLocalComments((prev) => prev.map((c) => c.id === commentId ? { ...c, likes: data.likes, dislikes: data.dislikes, yourVote: data.yourVote } : c));
      try { localStorage.setItem(`comment_counts_${commentId}`, JSON.stringify({ likes: data.likes, dislikes: data.dislikes, yourVote: data.yourVote })); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('comment_counts_updated', { detail: { commentId, likes: data.likes, dislikes: data.dislikes, yourVote: data.yourVote } })); } catch (e) {}
    } catch (e) {
      // ignore - could revert optimistic update
    }
  }

  async function removeCommentVote(commentId: number) {
    // optimistic remove
    setLocalComments((prev) => prev.map((c) => {
      if (c.id !== commentId) return c;
      const prevYour = c.yourVote ?? null;
      let likes = Number(c.likes ?? 0);
      let dislikes = Number(c.dislikes ?? 0);
      if (prevYour === 1) likes = Math.max(0, likes - 1);
      if (prevYour === -1) dislikes = Math.max(0, dislikes - 1);
      return { ...c, likes, dislikes, yourVote: null };
    }));

    // persist optimistic remove
    try {
      const prev = localComments.find((c: any) => c.id === commentId) || {};
      const prevYour = prev.yourVote ?? null;
      let newLikes = Number(prev.likes ?? 0);
      let newDislikes = Number(prev.dislikes ?? 0);
      if (prevYour === 1) newLikes = Math.max(0, newLikes - 1);
      if (prevYour === -1) newDislikes = Math.max(0, newDislikes - 1);
      try { localStorage.setItem(`comment_counts_${commentId}`, JSON.stringify({ likes: newLikes, dislikes: newDislikes, yourVote: null })); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('comment_counts_updated', { detail: { commentId, likes: newLikes, dislikes: newDislikes, yourVote: null } })); } catch (e) {}
    } catch (e) {}

    try {
      const res = await fetch(`/comments/${commentId}/vote`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        credentials: 'include',
      });
      if (!res.ok) return;
      const data = await res.json();
      setLocalComments((prev) => prev.map((c) => c.id === commentId ? { ...c, likes: data.likes, dislikes: data.dislikes, yourVote: null } : c));
      try { localStorage.setItem(`comment_counts_${commentId}`, JSON.stringify({ likes: data.likes, dislikes: data.dislikes, yourVote: null })); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('comment_counts_updated', { detail: { commentId, likes: data.likes, dislikes: data.dislikes, yourVote: null } })); } catch (e) {}
    } catch (e) {
      // ignore
    }
  }

  return (
    <>
      <Head title={`Комментарии — ${post?.title ?? ''}`} />
      <PublicLayout>
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 pb-20">
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <BackButton />
                <div>
                  <h1 className="text-2xl font-semibold">{t('comments.title', 'Комментарии')}</h1>
                  {post?.title && (
                    <div className="text-sm text-[#6b6b68] dark:text-[#A3A29C] mt-1">{post.title}</div>
                  )}
                </div>
              </div>

              <div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                    <Button variant="outline"><Pen className="h-4 w-4 mr-2" />{t('posts.add_comment', 'Добавить комментарий')}</Button>
                  </DialogTrigger>
                  <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>{t('posts.write_comment', 'Написать комментарий')}</DialogTitle>
                                            <DialogDescription className="mt-1">{t('posts.comment_modal_description', 'Напишите ваш комментарий и нажмите Отправить')}</DialogDescription>
                                          </DialogHeader>
                    <form onSubmit={submitComment} className="space-y-4">
                      <div>
                        <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} required />
                      </div>
                      <div className="flex justify-end space-x-2">
                        <DialogClose asChild>
                          <Button type="button" variant="outline">{t('common.cancel', 'Отмена')}</Button>
                        </DialogClose>
                        <Button type="submit">{t('common.send', 'Отправить')}</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div className="space-y-4">
              {localComments.map((c: any) => (
                c ? (
                  <div key={c.id} className="p-4 border rounded-lg bg-card">
                    <div className="mb-3">
                      <div className="text-[#1b1b18] dark:text-[#EDEDEC] whitespace-pre-wrap">{c.body}</div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-[#706f6c] dark:text-[#A3A29C]">
                      <div className="flex items-center gap-3 min-w-0">
                        <AvatarWithName user={c.user} href={`/users/${c.user?.id}`} />
                        <PostVoteControls
                          likes={c.likes}
                          dislikes={c.dislikes}
                          yourVote={c.yourVote}
                          disabled={auth?.user && auth.user.id === c.user?.id}
                          showCounts={false}
                          onVote={(v) => voteComment(c.id, v)}
                          onRemove={() => removeCommentVote(c.id)}
                        />
                      </div>

                      <div className="flex items-center gap-3">
                          {/* date */}
                          <div className="text-sm text-[#6b6b68] dark:text-[#A3A29C]">{new Date(c.created_at).toLocaleDateString()}</div>

                          <button
                            onClick={() => { setReportTarget(c); setIsReportOpen(true); }}
                            className="p-1 rounded bg-transparent text-[#6b6b68] dark:text-[#A3A29C] hover:text-red-300 dark:hover:text-red-300 cursor-pointer transition-colors"
                            aria-label={t('reports.report', 'Пожаловаться')}
                          >
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                              <line x1="12" y1="9" x2="12" y2="13" />
                              <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                          </button>
                      </div>
                    </div>
                  </div>
                ) : null
              ))}
            </div>

            {/* Report modal */}
            <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
                <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('reports.title', 'Пожаловаться')}</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <div className="flex flex-col items-center gap-4">
                    {/* Video preview for report — place `complain.mp4` in `resources/videos/complain.mp4` (Vite will process it) */}
                    <div className="w-full max-w-md">
                      <video
                        ref={videoRef}
                        onClick={handleVideoClick}
                        controls
                        className="w-full h-auto rounded border bg-black cursor-pointer"
                        poster="/images/video-poster.png"
                      >
                        <source src={complainVideo} type="video/mp4" />
                        {t('reports.videoNotSupported', 'Your browser does not support the video tag.')}
                      </video>
                    </div>

                    {/* Optional description for the video modal */}
                    <div className="text-sm text-[#6b6b68]">
                      {t('reports.videoModalDescription', 'Watch this short guide about reporting content.')}
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </PublicLayout>
    </>
  );
}
