import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, MessageSquare } from 'lucide-react';
import { create } from '@/routes/posts';
import { useState } from 'react';
import { DeletePostDialog } from '@/components/delete-post-dialog';
import { useTranslation } from 'react-i18next';
import PageWithSidebar from '@/components/page-with-sidebar';
import React from 'react';

function CommentsBadge({ postId, initialCount }: { postId: number; initialCount: number }) {
    const [count, setCount] = React.useState<number>(initialCount);

    React.useEffect(() => {
        try {
            const raw = localStorage.getItem(`post_counts_${postId}`);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed.comments === 'number') setCount(parsed.comments);
            }
        } catch (e) {
            // ignore
        }

        const handler = (e: Event) => {
            try {
                const ev = e as CustomEvent;
                const d = ev.detail as { postId?: number; comments?: number };
                if (d?.postId !== postId) return;
                if (typeof d.comments === 'number') setCount(d.comments);
            } catch (err) {
                // ignore
            }
        };

        window.addEventListener('post_counts_updated', handler as EventListener);
        return () => window.removeEventListener('post_counts_updated', handler as EventListener);
    }, [postId]);

    return (
        <button
            onClick={(e) => { e.stopPropagation(); router.visit(`/posts/${postId}/comments`); }}
            className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-600 px-3 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-400 transition-colors cursor-pointer"
            aria-label={"Comments"}
        >
            <MessageSquare className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            <span className="text-sm text-[#6b6b68] dark:text-[#A3A29C]">{count}</span>
        </button>
    );
}

interface Post {
    id: number;
    title: string;
    content: string;
    category: string;
    created_at: string;
    short_content: string;
}

interface Props {
    posts: Post[];
}

export default function Index({ posts }: Props) {
    const { t, i18n } = useTranslation();
    const { flash } = usePage<SharedData>().props;

    const translateCategory = (category: string) => {
        const categoryMap: Record<string, string> = {
            'Личное': t('posts.categories.personal'),
            'Работа': t('posts.categories.work'),
            'Хобби': t('posts.categories.hobby'),
        };
        return categoryMap[category] || category;
    };
    const [deleteDialog, setDeleteDialog] = useState<{
        isOpen: boolean;
        post: Post | null;
    }>({
        isOpen: false,
        post: null,
    });

    const handleDeleteClick = (post: Post) => {
        setDeleteDialog({ isOpen: true, post });
    };

    const handleDeleteClose = () => {
        setDeleteDialog({ isOpen: false, post: null });
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('posts.myPosts'),
            href: '/posts',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Posts" />

            <PageWithSidebar
                title={t('posts.myPosts')}
                description={t('posts.managePosts')}
                actions={(
                    <Button asChild variant="outline">
                        <Link href="/posts/create">
                            <Plus className="mr-2 h-4 w-4" />
                            {t('posts.createPost')}
                        </Link>
                    </Button>
                )}

            >
                <div className="max-w-4xl mx-auto">
                    {flash?.success && (
                        <div className="rounded-md bg-green-50 p-4 text-green-800 mb-4">
                            {flash.success}
                        </div>
                    )}

                    <div className="grid gap-4">
                        {posts.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-muted-foreground mb-4">
                                    {t('posts.noPosts')}
                                </p>
                                <Button asChild variant="outline">
                                    <Link href={create()}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        {t('posts.createFirstPost')}
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            posts.map((post) => (
                                <div
                                    key={post.id}
                                    className="rounded-lg border bg-card p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                                    onClick={() => router.visit(`/posts/${post.id}`)}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h3 className="text-lg font-semibold mb-2">
                                                {post.title}
                                            </h3>
                                            <p className="text-muted-foreground mb-3">
                                                {post.short_content}
                                            </p>

                                            <div className="flex items-center justify-between mt-2">
                                                <div className="flex items-center gap-4 text-sm text-[#706f6c] dark:text-[#A1A09A] min-w-0">
                                                    <span className="truncate">
                                                        {new Date(post.created_at).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </span>

                                                    <span className="border border-gray-300 dark:border-gray-600 px-3 py-1 rounded">
                                                        {translateCategory(post.category)}
                                                    </span>

                                                    {/* Comments count (icon + number) */}
                                                    <CommentsBadge postId={post.id} initialCount={Number((post as any).comments_count ?? (post as any).comments?.length ?? 0)} />

                                                    {/* Rating value */}
                                                    {(() => {
                                                        const likes = Number((post as any).likes ?? (post as any).likes_count ?? 0);
                                                        const dislikes = Number((post as any).dislikes ?? (post as any).dislikes_count ?? 0);
                                                        const rating = likes - dislikes;
                                                        return (
                                                            <span className={`text-sm border border-gray-300 dark:border-gray-600 px-3 py-1 rounded ${rating > 0 ? 'text-green-400 dark:text-green-300' : rating < 0 ? 'text-red-500 dark:text-red-400' : 'text-[#6b6b68] dark:text-[#A3A29C]'}`}>{rating}</span>
                                                        );
                                                    })()}
                                                </div>

                                                <div className="flex items-center gap-3 ml-4">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            router.visit(`/posts/${post.id}/edit`);
                                                        }}
                                                        className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-600 px-3 py-1 rounded text-sm h-[30px] hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-400 transition-colors cursor-pointer"
                                                        aria-label={t('posts.edit')}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleDeleteClick(post);
                                                        }}
                                                        className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-600 px-3 py-1 rounded text-sm text-red-600 dark:text-red-400 h-[30px] hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-400 hover:text-red-700 dark:hover:text-red-300 transition-colors cursor-pointer"
                                                        aria-label={t('posts.delete')}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {deleteDialog.post && (
                    <DeletePostDialog
                        isOpen={deleteDialog.isOpen}
                        onClose={handleDeleteClose}
                        postId={deleteDialog.post.id}
                        postTitle={deleteDialog.post.title}
                    />
                )}
            </PageWithSidebar>
        </AppLayout>
    );
}