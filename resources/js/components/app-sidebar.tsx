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
import { Link } from '@inertiajs/react';
import { BookOpen, Github, LayoutGrid, Mail } from 'lucide-react';
import AppLogo from './app-logo';
import { useTranslation } from 'react-i18next';

export function AppSidebar() {
    const { t } = useTranslation();

    const mainNavItems: NavItem[] = [
        {
            title: t('navigation.home'),
            href: home(),
            icon: LayoutGrid,
        },
        {
            title: t('navigation.myPosts'),
            href: '/posts',
            icon: BookOpen,
        },
    ];

    const footerNavItems: NavItem[] = [
        {
            title: 'GitHub',
            href: 'https://github.com/HukakHePak',
            icon: Github,
        },
        {
            title: t('sidebar.userGuide'),
            href: 'https://github.com/HukakHePak/Lblog/blob/main/README.md',
            icon: BookOpen,
            isGuide: true,
        },
        {
            title: t('sidebar.feedback'),
            href: 'mailto:valsidalvonilb@outlook.com',
            icon: Mail,
        },
    ];
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={home()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
                <div className="p-2 text-xs text-sidebar-foreground/70 text-center">
                    {t('sidebar.copyright', { year: new Date().getFullYear() })}
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
