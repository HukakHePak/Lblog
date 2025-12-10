import { login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useAppearance } from '@/hooks/use-appearance';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PublicLayout } from '@/layouts/public-layout';

interface Post {
    id: number;
    title: string;
    content: string;
    category: string;
    created_at: string;
    user: {
        id: number;
        name: string;
        avatar?: string | null;
    };
    short_content: string;
}

interface WelcomeProps {
    canRegister?: boolean;
    posts?: Post[];
}

export default function Welcome({
    canRegister = true,
    posts = [],
}: WelcomeProps) {
    const { auth } = usePage<SharedData>().props;
    const { t, i18n } = useTranslation();
    const { appearance } = useAppearance();

    const getHeaderBackground = () => {
        if (appearance === 'anime-light') {
            return 'var(--ahegao-light-url)';
        }
        if (appearance === 'anime-dark') {
            return 'var(--ahegao-dark-url)';
        }
        return 'none';
    };

    const getExcerpt = (content: string, maxLength: number = 150) => {
        if (content.length <= maxLength) return content;
        return content.substring(0, maxLength).trim() + '...';
    };

    const translateCategory = (category: string) => {
        const categoryMap: Record<string, string> = {
            'Личное': t('posts.categories.personal'),
            'Работа': t('posts.categories.work'),
            'Хобби': t('posts.categories.hobby'),
        };
        return categoryMap[category] || category;
    };

    return (
        <>
            <Head title="Welcome">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>
            <PublicLayout>
                {/* Main Content */}
                <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 pb-20">
                    {!auth.user && (
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold text-[#1b1b18] dark:text-[#EDEDEC] mb-4">
                                {t('welcome.title')}
                            </h1>
                            <p className="text-lg text-[#706f6c] dark:text-[#A1A09A] max-w-2xl mx-auto">
                                {t('welcome.description')}
                            </p>
                        </div>
                    )}

                    {/* Posts Section */}
                    <section className="overflow-visible">

                        {posts.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-[#706f6c] dark:text-[#A1A09A] mb-4">
                                    {t('welcome.createAccount')}
                                </p>
                                {!auth.user && (
                                    <Button asChild>
                                        <Link href={register()}>
                                            {t('navigation.register')}
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="max-w-4xl mx-auto flex flex-col gap-6">
                                {posts.map((post) => (
                                    <Card
                                        key={post.id}
                                        className="w-full hover:shadow-lg dark:hover:shadow-[0_10px_15px_rgba(0,0,0,0.6)] transition-shadow cursor-pointer"
                                        onClick={() => router.visit(`/posts/${post.id}?from=home`)}
                                    >
                                        <CardHeader>
                                            <CardTitle className="text-xl mb-4">
                                                {post.title}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-[#1b1b18] dark:text-[#EDEDEC] whitespace-pre-wrap mb-4">
                                                {getExcerpt(post.content)}
                                            </div>
                                            <div className="flex items-center justify-between text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                                <Link href={`/users/${post.user.id}`} className="flex items-center gap-2">
                                                    <Avatar className="h-6 w-6">
                                                        <AvatarImage src={post.user.avatar ?? undefined} alt={post.user.name} />
                                                        <AvatarFallback className="text-xs">{post.user.name.charAt(0).toUpperCase()}</AvatarFallback>
                                                    </Avatar>
                                                    {post.user.name}{auth?.user && post.user.id === auth.user.id ? ` ${t('users.me')}` : ''}
                                                </Link>
                                                <div className="flex items-center gap-4">
                                                    <span className="border border-gray-300 dark:border-gray-600 px-2 py-1 rounded">
                                                        {translateCategory(post.category)}
                                                    </span>
                                                    <span>
                                                        {new Date(post.created_at).toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : 'en-US')}
                                                    </span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </section>
                </main>

            </PublicLayout>
        </>
    );
}
