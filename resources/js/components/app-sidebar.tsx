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

export function AppSidebar() {
    const { t } = useTranslation();
    const page = usePage();

    const mainNavItems: NavItem[] = [
        {
            title: t('navigation.home'),
            href: home(),
            icon: LayoutGrid,
            isActive: page.url === '/',
            className: "!bg-white hover:!bg-gray-100",
        },
        {
            title: t('navigation.myPosts'),
            href: '/posts',
            icon: BookOpen,
            isActive: page.url.startsWith('/posts'),
            className: "!bg-white hover:!bg-gray-100",
        },
        {
            title: t('sidebar.settings'),
            href: '/settings/profile',
            icon: Settings,
            isActive: page.url.startsWith('/settings'),
            className: "!bg-white hover:!bg-gray-100",
        },
        {
            title: t('sidebar.logout'),
            href: '#',
            icon: LogOut,
            onClick: () => {
                router.post('/logout');
            },
            variant: 'destructive',
            className: 'text-red-600 dark:text-red-400 !bg-white hover:!bg-gray-100',
        },
    ];

    const footerNavItems: NavItem[] = [
        {
            title: 'GitHub',
            href: 'https://github.com/HukakHePak',
            icon: Github,
            className: "!bg-white hover:!bg-gray-100",
        },
        {
            title: t('sidebar.userGuide'),
            href: 'https://github.com/HukakHePak/Lblog/blob/main/README.md',
            icon: BookOpen,
            isGuide: true,
            className: "!bg-white hover:!bg-gray-100",
        },
        {
            title: t('sidebar.feedback'),
            href: 'mailto:valsidalvonilb@outlook.com',
            icon: Mail,
            className: "!bg-white hover:!bg-gray-100",
        },
    ];
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="!bg-white hover:!bg-gray-100">
                            <Link href={home()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <div className="p-2 text-xs text-sidebar-foreground/70 text-center bg-white/80 rounded">
                    {t('sidebar.copyright', { year: new Date().getFullYear() })}
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
