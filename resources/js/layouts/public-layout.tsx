import { type ReactNode } from 'react';
import { PublicHeader } from '@/components/public-header';
import { PublicFooter } from '@/components/public-footer';
import { LanguageInitializer } from '@/components/language-switcher';

interface PublicLayoutProps {
    children: ReactNode;
    navType?: 'welcome' | 'show';
}

export function PublicLayout({ children, navType = 'welcome' }: PublicLayoutProps) {
    return (
        <div className="min-h-screen bg-[#FDFDFC] dark:bg-[#0a0a0a] flex flex-col relative">
            <LanguageInitializer />
            <PublicHeader navType={navType} />
            {children}
            <PublicFooter />
        </div>
    );
}