import { login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { router } from '@inertiajs/react';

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

    console.log('auth.user:', auth.user); // Для отладки

    const handleLogout = () => {
        router.post('/logout');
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
            <div className="min-h-screen bg-[#FDFDFC] dark:bg-[#0a0a0a]">
                {/* Header */}
                <header className="border-b bg-white/80 backdrop-blur-sm dark:bg-[#161615]/80">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex h-16 items-center justify-between">
                            <div className="flex items-center">
                                <h1 className="text-xl font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                                    Lblog
                                </h1>
                            </div>
                            <nav className="flex items-center gap-4">
                                {auth.user ? (
                                    <>
                                        <Button variant="outline" asChild>
                                            <Link href="/posts">
                                                Мои посты
                                            </Link>
                                        </Button>
                                        <Button onClick={handleLogout} variant="destructive">
                                            Выйти
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button variant="ghost" asChild>
                                            <Link href={login()}>
                                                Войти
                                            </Link>
                                        </Button>
                                        {canRegister && (
                                            <Button asChild>
                                                <Link href={register()}>
                                                    Регистрация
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
                <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
                    {!auth.user && (
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold text-[#1b1b18] dark:text-[#EDEDEC] mb-4">
                                Добро пожаловать в Lblog
                            </h1>
                            <p className="text-lg text-[#706f6c] dark:text-[#A1A09A] max-w-2xl mx-auto">
                                Современная платформа для ведения блога. Читайте интересные посты от наших авторов.
                            </p>
                        </div>
                    )}

                    {/* Posts Section */}
                    <section className="overflow-y-auto">
                        <h2 className="text-2xl font-semibold text-[#1b1b18] dark:text-[#EDEDEC] mb-6">
                            Последние посты
                        </h2>

                        {posts.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-[#706f6c] dark:text-[#A1A09A] mb-4">
                                    Пока нет опубликованных постов
                                </p>
                                {!auth.user && (
                                    <Button asChild>
                                        <Link href={register()}>
                                            Создать аккаунт и написать первый пост
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col gap-6">
                                {posts.map((post) => (
                                    <Card key={post.id} className="w-full hover:shadow-lg transition-shadow">
                                        <CardHeader>
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                                    {post.category}
                                                </span>
                                                <span className="text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                                    {new Date(post.created_at).toLocaleDateString('ru-RU')}
                                                </span>
                                            </div>
                                            <CardTitle className="text-xl">
                                                {post.title}
                                            </CardTitle>
                                            <p className="text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                                Автор: {post.user.name}
                                            </p>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-[#1b1b18] dark:text-[#EDEDEC] whitespace-pre-wrap">
                                                {post.content}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </section>
                </main>
            </div>
        </>
    );
}
