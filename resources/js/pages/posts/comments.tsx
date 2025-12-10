import React, { useState } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { PublicLayout } from '@/layouts/public-layout';
import { Pen } from 'lucide-react';
import PostVoteControls from '@/components/post-vote-controls';
import { useTranslation } from 'react-i18next';
import BackButton from '@/components/back-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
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
    })
      .then((r) => r.json())
      .then((data) => {
        setLocalComments([data.comment, ...localComments]);
        setBody('');
        setIsDialogOpen(false);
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

  function removeCommentVote(commentId: number) {
    fetch(`/comments/${commentId}/vote`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
      },
      credentials: 'include',
    }).then(() => router.reload());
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
                    {/* Simple illustrative SVG image inside modal */}
                    <svg width="200" height="120" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" className="rounded border">
                      <rect width="200" height="120" fill="#f8fafc"/>
                      <g transform="translate(20,20)" fill="#f97316">
                        <circle cx="40" cy="30" r="10" />
                        <rect x="30" y="48" width="20" height="4" fill="#f97316" />
                      </g>
                      <text x="110" y="70" fontSize="14" textAnchor="middle" fill="#111827">Report preview</text>
                    </svg>

                    <div className="text-sm text-[#6b6b68]">Комментарий: {reportTarget?.id ?? '-'}</div>
                    <div className="flex gap-2">
                      <DialogClose asChild>
                        <Button variant="outline">{t('common.close', 'Закрыть')}</Button>
                      </DialogClose>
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
