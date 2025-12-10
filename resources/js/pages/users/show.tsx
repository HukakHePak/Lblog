import { Head } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/public-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, MessageSquare, Calendar, User as UserIcon, ArrowLeft } from 'lucide-react';
import PostCard from '@/components/post-card';
import { goBack } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';
import { Link, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    cover?: string;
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
                <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 pb-20">
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-4">
                            <Button variant="ghost" onClick={() => goBack()}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                {t('users.back')}
                            </Button>
                        </div>
                        {/* User Profile Header */}
                        <Card
            className={"mb-8 overflow-hidden " + (user.cover ? 'relative h-48' : '')}
            style={user.cover ? { backgroundImage: `url(${user.cover})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
        >
            {user.cover ? (
                // Use Card background for cover; overlay for readability
                <div className="absolute inset-0">
                    <div className="w-full h-full bg-white/40 dark:bg-black/40">
                        <CardHeader className="h-full">
                            <div className="flex h-full justify-between items-center">
                                <div className="flex items-center space-x-4 px-6 py-6">
                                    <Avatar className="h-24 w-24 shadow-lg">
                                        {user.avatar ? (
                                            <AvatarImage src={user.avatar} alt={user.name} />
                                        ) : (
                                            <AvatarFallback>
                                                <UserIcon className="h-10 w-10" />
                                            </AvatarFallback>
                                        )}
                                    </Avatar>
                                    <div className="px-4 py-2 rounded-md">
                                        <CardTitle className="text-3xl font-semibold text-neutral-900 dark:text-white">{user.name}</CardTitle>
                                                                        <p className="text-sm font-medium text-neutral-800 dark:text-white">{user.email}</p>
                                        <div className="flex items-center space-x-4 mt-2">
                                            <div className="flex items-center space-x-1 text-sm font-medium text-neutral-800 dark:text-white/90">
                                                <Calendar className="h-4 w-4" />
                                                <span>{t('users.joined')} {new Date(user.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <Badge variant="secondary">
                                                {user.posts.length} {t('users.posts')}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                                <div className="pr-6">
                                    {canMessage && (
                                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                            <DialogTrigger asChild>
                                                <Button variant="ghost" className="border border-black dark:border-white">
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
                                                        <Textarea
                                                            id="message"
                                                            value={message}
                                                            onChange={(e) => setMessage(e.target.value)}
                                                            placeholder={t('users.typeYourMessage')}
                                                            rows={6}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="flex justify-end space-x-2">
                                                        <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                                            {t('users.cancel')}
                                                        </Button>
                                                        <Button type="submit" variant="outline">{t('users.send')}</Button>
                                                    </div>
                                                </form>
                                            </DialogContent>
                                        </Dialog>
                                    )}
                                </div>
                            </div>
                        </CardHeader>
                    </div>
                </div>
            ) : (
                                <CardHeader>
                                    <div className="flex items-center space-x-4">
                                        <Avatar className="h-20 w-20">
                                            <AvatarImage src={user.avatar} alt={user.name} />
                                            <AvatarFallback>
                                                <UserIcon className="h-10 w-10" />
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <CardTitle className="text-3xl font-semibold">{user.name}</CardTitle>
                                            <p className="text-sm font-medium text-muted-foreground">{user.email}</p>
                                            <div className="flex items-center space-x-4 mt-2">
                                                <div className="flex items-center space-x-1 text-sm font-medium text-muted-foreground">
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
                                                        <Button variant="ghost" className="border border-black dark:border-white">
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
                                                            <Textarea
                                                                id="message"
                                                                value={message}
                                                                onChange={(e) => setMessage(e.target.value)}
                                                                placeholder={t('users.typeYourMessage')}
                                                                rows={6}
                                                                required
                                                            />
                                                        </div>
                                                        <div className="flex justify-end space-x-2">
                                                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                                                {t('users.cancel')}
                                                            </Button>
                                                            <Button type="submit" variant="outline">{t('users.send')}</Button>
                                                        </div>
                                                    </form>
                                                </DialogContent>
                                            </Dialog>
                                        )}
                                    </div>
                                </CardHeader>
                            )}
                        </Card>

                    {/* User's Posts */}
                        <section className="overflow-visible">
                            <h2 className="text-xl font-semibold mb-6">{t('users.postsBy')} {user.name}</h2>

                            {user.posts.length === 0 ? (
                                <Card>
                                    <CardContent className="py-8 text-center text-muted-foreground">
                                        {t('users.noPostsYet')}
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="max-w-4xl mx-auto flex flex-col gap-6">
                                    {user.posts.map((post) => (
                                        <PostCard key={post.id} post={post} from="profile" showAuthor={false} />
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </main>
            </PublicLayout>
        </>
    );
}