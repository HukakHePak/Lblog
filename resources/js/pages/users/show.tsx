import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Calendar, User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from '@inertiajs/react';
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
    const { t } = useTranslation();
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
            <Head title={`${user.name} - ${t('Profile')}`} />

            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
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
                                            <span>{t('Joined')} {new Date(user.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <Badge variant="secondary">
                                            {user.posts.length} {t('posts')}
                                        </Badge>
                                    </div>
                                </div>
                                {canMessage && (
                                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                        <DialogTrigger asChild>
                                            <Button>
                                                <MessageCircle className="h-4 w-4 mr-2" />
                                                {t('Send Message')}
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>{t('Send Message to')} {user.name}</DialogTitle>
                                            </DialogHeader>
                                            <form onSubmit={handleSendMessage} className="space-y-4">
                                                <div>
                                                    <Label htmlFor="message">{t('Message')}</Label>
                                                    <Textarea
                                                        id="message"
                                                        value={message}
                                                        onChange={(e) => setMessage(e.target.value)}
                                                        placeholder={t('Type your message here...')}
                                                        rows={4}
                                                        required
                                                    />
                                                </div>
                                                <div className="flex justify-end space-x-2">
                                                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                                        {t('Cancel')}
                                                    </Button>
                                                    <Button type="submit">{t('Send')}</Button>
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
                        <h2 className="text-xl font-semibold">{t('Posts by')} {user.name}</h2>
                        {user.posts.length === 0 ? (
                            <Card>
                                <CardContent className="py-8 text-center text-muted-foreground">
                                    {t('No posts yet.')}
                                </CardContent>
                            </Card>
                        ) : (
                            user.posts.map((post) => (
                                <Card key={post.id}>
                                    <CardHeader>
                                        <CardTitle className="text-lg">
                                            <Link href={`/posts/${post.id}`} className="hover:underline">
                                                {post.title}
                                            </Link>
                                        </CardTitle>
                                        <p className="text-sm text-muted-foreground">
                                            {new Date(post.created_at).toLocaleDateString()}
                                        </p>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground line-clamp-3">
                                            {post.content}
                                        </p>
                                        <div className="mt-4">
                                            <Link href={`/posts/${post.id}`}>
                                                <Button variant="outline" size="sm">
                                                    {t('Read More')}
                                                </Button>
                                            </Link>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}