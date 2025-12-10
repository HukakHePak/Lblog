import { login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { LanguageInitializer } from '@/components/language-switcher';
import { useAppearance } from '@/hooks/use-appearance';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Post {
    id: number;
    title: string;
    content: string;
    category: string;
    created_at: string;
    user: {
        name: string;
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
            <LanguageInitializer />
            <Head title="Welcome">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>
            <div className="min-h-screen bg-[#FDFDFC] dark:bg-[#0a0a0a] flex flex-col relative">
                {/* Header */}
                <header className={`border-b ${(appearance === 'anime-light' || appearance === 'anime-dark') ? 'bg-white/80 backdrop-blur-sm relative' : 'bg-white dark:bg-[#161615]'}`} style={{ backgroundImage: getHeaderBackground(), backgroundRepeat: 'repeat', backgroundSize: '500px' }}>
                    {(appearance === 'anime-light' || appearance === 'anime-dark') && (
                        <div className={`absolute inset-0 z-0 ${appearance === 'anime-dark' ? 'bg-black/50' : 'bg-white/50'}`}></div>
                    )}
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="flex h-16 items-center justify-between">
                            <div className="flex items-center">
                                {appearance === 'anime-light' ? (
                                    <div className="inline-flex items-center rounded-md px-3.5 py-1.5 border border-gray-300 bg-white/80">
                                        <h1 className="text-xl font-semibold text-[#1b1b18]">
                                            Lblog
                                        </h1>
                                    </div>
                                ) : appearance === 'anime-dark' ? (
                                    <div className="inline-flex items-center rounded-md px-3.5 py-1.5 border border-gray-600 bg-black/80">
                                        <h1 className="text-xl font-semibold text-[#EDEDEC]">
                                            Lblog
                                        </h1>
                                    </div>
                                ) : (
                                    <h1 className="text-xl font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                                        Lblog
                                    </h1>
                                )}
                            </div>
                            <nav className="flex items-center gap-4">
                                {auth.user ? (
                                    <>
                                        <Button variant="outline" asChild>
                                            <Link href="/posts">
                                                {t('navigation.myPosts')}
                                            </Link>
                                        </Button>
                                        <Button variant="outline" asChild>
                                            <Link href="/settings/profile">
                                                {t('navigation.profile')}
                                            </Link>
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button variant="ghost" asChild>
                                            <Link href={login()}>
                                                {t('navigation.login')}
                                            </Link>
                                        </Button>
                                        {canRegister && (
                                            <Button asChild>
                                                <Link href={register()}>
                                                    {t('navigation.register')}
                                                </Link>
                                            </Button>
                                        )}
                                    </>
                                )}
                            </nav>
                        </div>
                    </div>
                </header>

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
                    <section className="overflow-y-auto">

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
                                        className="w-full hover:shadow-lg transition-shadow cursor-pointer"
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
                                                        <AvatarImage src={post.user.avatar} alt={post.user.name} />
                                                        <AvatarFallback className="text-xs">{post.user.name.charAt(0).toUpperCase()}</AvatarFallback>
                                                    </Avatar>
                                                    {post.user.name}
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

                {/* Footer */}
                <footer className="absolute bottom-0 left-0 right-0 text-center text-sm text-[#706f6c] dark:text-[#A1A09A] py-6 bg-[#FDFDFC] dark:bg-[#0a0a0a]">
                    <p>{t('welcome.copyright', { year: new Date().getFullYear() })}</p>
                </footer>
            </div>
        </>
    );
}
