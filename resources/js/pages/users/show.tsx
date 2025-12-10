import { Head } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/public-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Calendar, User as UserIcon, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    created_at: string;
    posts: Post[];
}

interface Post {
    id: number;
    title: string;
    content: string;
    created_at: string;
}

interface Props {
    user: User;
    canMessage: boolean;
}

export default function Show({ user, canMessage }: Props) {
    const { t, i18n } = useTranslation();
    const { auth } = usePage<SharedData>().props;
    const translateCategory = (category: string) => {
        const categoryMap: Record<string, string> = {
            'Личное': t('posts.categories.personal'),
            'Работа': t('posts.categories.work'),
            'Хобби': t('posts.categories.hobby'),
        };
        return categoryMap[category] || category;
    };
    const getExcerpt = (content: string, maxLength: number = 150) => {
        if (!content) return '';
        if (content.length <= maxLength) return content;
        return content.substring(0, maxLength).trim() + '...';
    };
    const [message, setMessage] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(`/users/${user.id}/message`, { message }, {
            onSuccess: () => {
                setMessage('');
                setIsDialogOpen(false);
            },
        });
    };

    return (
        <>
            <Head title={`${user.name} - ${t('users.profile')}`} />

            <PublicLayout>
                <div className="container mx-auto px-4 py-8">
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-4">
                            <Button variant="ghost" onClick={() => window.history.back()}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                {t('users.back')}
                            </Button>
                        </div>
                        {/* User Profile Header */}
                        <Card className="mb-8">
                        <CardHeader>
                            <div className="flex items-center space-x-4">
                                <Avatar className="h-20 w-20">
                                    <AvatarImage src={user.avatar} alt={user.name} />
                                    <AvatarFallback>
                                        <UserIcon className="h-10 w-10" />
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <CardTitle className="text-2xl">{user.name}</CardTitle>
                                    <p className="text-muted-foreground">{user.email}</p>
                                    <div className="flex items-center space-x-4 mt-2">
                                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                                            <Calendar className="h-4 w-4" />
                                            <span>{t('users.joined')} {new Date(user.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <Badge variant="secondary">
                                            {user.posts.length} {t('users.posts')}
                                        </Badge>
                                    </div>
                                </div>
                                {canMessage && (
                                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <MessageCircle className="h-4 w-4 mr-2" />
                                                {t('users.sendMessage')}
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>{t('users.sendMessageTo')} {user.name}</DialogTitle>
                                            </DialogHeader>
                                            <form onSubmit={handleSendMessage} className="space-y-4">
                                                <div>
                                                    <Label htmlFor="message">{t('users.message')}</Label>
                                                    <Textarea
                                                        id="message"
                                                        value={message}
                                                        onChange={(e) => setMessage(e.target.value)}
                                                        placeholder={t('users.typeYourMessage')}
                                                        rows={4}
                                                        required
                                                    />
                                                </div>
                                                <div className="flex justify-end space-x-2">
                                                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                                        {t('users.cancel')}
                                                    </Button>
                                                    <Button type="submit">{t('users.send')}</Button>
                                                </div>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                )}
                            </div>
                        </CardHeader>
                    </Card>

                    {/* User's Posts */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-semibold">{t('users.postsBy')} {user.name}</h2>
                        {user.posts.length === 0 ? (
                            <Card>
                                <CardContent className="py-8 text-center text-muted-foreground">
                                    {t('users.noPostsYet')}
                                </CardContent>
                            </Card>
                        ) : (
                            user.posts.map((post) => (
                                <Card
                                    key={post.id}
                                    className="w-full hover:shadow-lg transition-shadow cursor-pointer"
                                    onClick={() => router.visit(`/posts/${post.id}?from=profile`)}
                                >
                                    <CardHeader>
                                        <CardTitle className="text-xl mb-4">{post.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-[#1b1b18] dark:text-[#EDEDEC] whitespace-pre-wrap mb-4">
                                            { (post as any).short_content || getExcerpt(post.content) }
                                        </div>
                                        <div className="flex items-center justify-between text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                            <Link href={`/users/${user.id}`} className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarImage src={user.avatar} alt={user.name} />
                                                    <AvatarFallback className="text-xs">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                {user.name}{auth?.user && auth.user.id === user.id ? ` ${t('users.me')}` : ''}
                                            </Link>
                                            <div className="flex items-center gap-4">
                                                <span className="border border-gray-300 dark:border-gray-600 px-2 py-1 rounded">
                                                    {translateCategory((post as any).category || '')}
                                                </span>
                                                <span>
                                                    {new Date(post.created_at).toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : 'en-US')}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                    </div>
                </div>
            </PublicLayout>
        </>
    );
}