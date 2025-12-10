import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { create } from '@/routes/posts';
import { useState } from 'react';
import { DeletePostDialog } from '@/components/delete-post-dialog';
import { useTranslation } from 'react-i18next';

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

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 max-w-4xl">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{t('posts.myPosts')}</h1>
                        <p className="text-muted-foreground">
                            {t('posts.managePosts')}
                        </p>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/posts/create">
                            <Plus className="mr-2 h-4 w-4" />
                            {t('posts.createPost')}
                        </Link>
                    </Button>
                </div>

                {flash?.success && (
                    <div className="rounded-md bg-green-50 p-4 text-green-800">
                        {flash.success}
                    </div>
                )}

                <div className="max-w-4xl grid gap-4">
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
                                onClick={() => router.visit(`/posts/${post.id}?from=posts`)}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold mb-2">
                                            {post.title}
                                        </h3>
                                        <p className="text-muted-foreground mb-3">
                                            {post.short_content}
                                        </p>
                                        <div className="flex items-center gap-4 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                            <span className="border border-gray-300 dark:border-gray-600 px-2 py-1 rounded">
                                                {translateCategory(post.category)}
                                            </span>
                                            <span>
                                                {new Date(post.created_at).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                router.visit(`/posts/${post.id}/edit`);
                                            }}
                                        >
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-red-600 dark:text-red-400"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleDeleteClick(post);
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {deleteDialog.post && (
                    <DeletePostDialog
                        isOpen={deleteDialog.isOpen}
                        onClose={handleDeleteClose}
                        postId={deleteDialog.post.id}
                        postTitle={deleteDialog.post.title}
                    />
                )}
            </div>
        </AppLayout>
    );
}