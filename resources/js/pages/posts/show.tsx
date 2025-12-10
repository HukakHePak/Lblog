import { PublicLayout } from '@/layouts/public-layout';
import { login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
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
        id: number;
        name: string;
        avatar?: string;
    };
}

interface ShowProps {
    post: Post;
    backUrl: string;
    backText: string;
}

export default function Show({ post, backUrl, backText }: ShowProps) {
    const { t, i18n } = useTranslation();
    const { auth } = usePage<SharedData>().props;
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
            <Head title={post.title}>
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>
            <PublicLayout navType="show">
                {/* Main Content */}
                <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 pb-20">
                    <div className="mx-auto max-w-4xl">
                        <div className="mb-6">
                            <Button asChild variant="ghost" className="mb-4">
                                <Link href={backUrl}>
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    {backText}
                                </Link>
                            </Button>

                            <div className="flex items-center justify-between mb-4">
                                <span className="text-sm text-[#706f6c] dark:text-[#A1A09A] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded">
                                    {translateCategory(post.category)}
                                </span>
                                <span className="text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                    {new Date(post.created_at).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>

                            <h1 className="text-3xl font-bold text-[#1b1b18] dark:text-[#EDEDEC] mb-4">
                                {post.title}
                            </h1>

                            <Link href={`/users/${post.user.id}`} className="flex items-center gap-2 text-sm text-[#706f6c] dark:text-[#A1A09A] mb-6">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={post.user.avatar} alt={post.user.name} />
                                    <AvatarFallback>{post.user.name.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                {post.user.name}
                            </Link>
                        </div>

                        <div className="prose prose-lg dark:prose-invert max-w-none">
                            <div className="text-[#1b1b18] dark:text-[#EDEDEC] whitespace-pre-wrap leading-relaxed">
                                {post.content}
                            </div>
                        </div>
                    </div>
                </main>
            </PublicLayout>
        </>
    );
}