import { login, register, home } from '@/routes';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { useAppearance } from '@/hooks/use-appearance';

interface PublicHeaderProps {
    navType?: 'welcome' | 'show';
}

export function PublicHeader({ navType = 'welcome' }: PublicHeaderProps) {
    const { auth } = usePage<SharedData>().props;
    const { t } = useTranslation();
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

    const renderNav = () => {
        if (navType === 'show') {
            return auth.user ? (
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
                    <Button asChild>
                        <Link href={register()}>
                            {t('navigation.register')}
                        </Link>
                    </Button>
                </>
            );
        }

        return auth.user ? (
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
                <Button variant="outline" asChild>
                    <Link href={login()}>
                        {t('navigation.login')}
                    </Link>
                </Button>
                <Button asChild>
                    <Link href={register()}>
                        {t('navigation.register')}
                    </Link>
                </Button>
            </>
        );
    };

    return (
        <header className={`border-b ${(appearance === 'anime-light' || appearance === 'anime-dark') ? 'bg-white/80 backdrop-blur-sm relative' : 'bg-white dark:bg-[#161615]'}`} style={{ backgroundImage: getHeaderBackground(), backgroundRepeat: 'repeat', backgroundSize: '500px' }}>
            {(appearance === 'anime-light' || appearance === 'anime-dark') && (
                <div className={`absolute inset-0 z-0 ${appearance === 'anime-dark' ? 'bg-black/50' : 'bg-white/50'}`}></div>
            )}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex h-16 items-center justify-between">
                    <div className="flex items-center">
                        <Link href={home()} className="flex items-center">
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
                        </Link>
                    </div>
                    <nav className="flex items-center gap-4">
                        {renderNav()}
                    </nav>
                </div>
            </div>
        </header>
    );
}