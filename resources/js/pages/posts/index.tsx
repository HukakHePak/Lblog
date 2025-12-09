import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { create } from '@/routes/posts';
import { useState } from 'react';
import { DeletePostDialog } from '@/components/delete-post-dialog';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Мои посты',
        href: '/posts',
    },
];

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
    const { flash } = usePage().props;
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Posts" />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4 max-w-4xl">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Мои посты</h1>
                        <p className="text-muted-foreground">
                            Управляйте своими постами в блоге
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/posts/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Создать пост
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
                                У вас пока нет постов
                            </p>
                            <Button asChild>
                                <Link href={create()}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Создать первый пост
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
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <span>Категория: {post.category}</span>
                                            <span>
                                                {new Date(post.created_at).toLocaleDateString('ru-RU')}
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
                                            className="text-red-600 hover:text-red-700"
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