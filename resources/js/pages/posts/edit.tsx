import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import { posts } from '@/routes';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Posts',
        href: '/posts',
    },
    {
        title: 'Edit Post',
        href: `/posts/${post.id}/edit`,
    },
];

interface Post {
    id: number;
    title: string;
    content: string;
    category: string;
}

interface Props {
    post: Post;
}

export default function Edit({ post }: Props) {
    const { errors } = usePage().props;

    const { data, setData, put, processing } = useForm({
        title: post.title,
        content: post.content,
        category: post.category,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/posts/${post.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit: ${post.title}`} />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/posts">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Назад к постам
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Редактировать пост</h1>
                        <p className="text-muted-foreground">
                            Внесите изменения в ваш пост
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
                    <div className="space-y-2">
                        <Label htmlFor="title">Заголовок *</Label>
                        <Input
                            id="title"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Введите заголовок поста"
                            required
                        />
                        {errors.title && (
                            <p className="text-sm text-red-600">{errors.title}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="category">Категория *</Label>
                        <Select value={data.category} onValueChange={(value) => setData('category', value)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Выберите категорию" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Личное">Личное</SelectItem>
                                <SelectItem value="Работа">Работа</SelectItem>
                                <SelectItem value="Хобби">Хобби</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.category && (
                            <p className="text-sm text-red-600">{errors.category}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content">Текст поста *</Label>
                        <Textarea
                            id="content"
                            value={data.content}
                            onChange={(e) => setData('content', e.target.value)}
                            placeholder="Напишите текст вашего поста..."
                            rows={10}
                            required
                        />
                        {errors.content && (
                            <p className="text-sm text-red-600">{errors.content}</p>
                        )}
                    </div>

                    <div className="flex gap-4">
                        <Button type="submit" disabled={processing}>
                            <Save className="mr-2 h-4 w-4" />
                            {processing ? 'Сохранение...' : 'Сохранить изменения'}
                        </Button>
                        <Button type="button" variant="outline" asChild>
                            <Link href="/posts">Отмена</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}