import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { home } from '@/routes';
import { type NavItem } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { BookOpen, Github, LayoutGrid, LogOut, Mail, Settings } from 'lucide-react';
import AppLogo from './app-logo';
import { useTranslation } from 'react-i18next';
import { useAppearance } from '@/hooks/use-appearance';

export function AppSidebar() {
    const { t } = useTranslation();
    const page = usePage();
    const { appearance } = useAppearance();

    const buttonClass = "bg-sidebar hover:!bg-sidebar-accent";

    const mainNavItems: NavItem[] = [
        {
            title: t('navigation.home'),
            href: home(),
            icon: LayoutGrid,
            isActive: page.url === '/',
            className: buttonClass,
        },
        {
            title: t('navigation.myPosts'),
            href: '/posts',
            icon: BookOpen,
            isActive: page.url.startsWith('/posts'),
            className: buttonClass,
        },
        {
            title: t('navigation.messages'),
            href: '/messages',
            icon: Mail,
            isActive: page.url.startsWith('/messages'),
            className: buttonClass,
        },
        {
            title: t('sidebar.settings'),
            href: '/settings/profile',
            icon: Settings,
            isActive: page.url.startsWith('/settings'),
            className: buttonClass,
        },
    ];

    const footerNavItems: NavItem[] = [
        {
            title: t('sidebar.logout'),
            href: '#',
            icon: LogOut,
            onClick: () => {
                router.post('/logout');
            },
            variant: 'destructive',
            className: 'text-red-600 dark:text-red-400 !bg-sidebar hover:!bg-sidebar-accent',
        },
        {
            title: 'GitHub',
            href: 'https://github.com/HukakHePak',
            className: 'mt-4',
            icon: Github,
            className: buttonClass,
        },
        {
            title: t('sidebar.userGuide'),
            href: 'https://github.com/HukakHePak/Lblog/blob/main/README.md',
            icon: BookOpen,
            isGuide: true,
            className: buttonClass,
        },
        {
            title: t('sidebar.feedback'),
            href: 'mailto:valsidalvonilb@outlook.com',
            icon: Mail,
            className: buttonClass,
        },
    ];
    return (
        <Sidebar collapsible="icon" variant="inset" className="sidebar-overlay-light">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="!bg-sidebar hover:!bg-sidebar-accent">
                            <Link href={home()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} appearance={appearance} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <div className="p-2 text-xs text-sidebar-foreground/70 text-center rounded bg-sidebar">
                    {t('sidebar.copyright', { year: new Date().getFullYear() })}
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
