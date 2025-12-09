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

const mainNavItems: NavItem[] = [
    {
        title: 'Главная',
        href: home(),
        icon: LayoutGrid,
    },
    {
        title: 'Мои посты',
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
        title: 'Руководство пользователя',
        href: 'https://github.com/HukakHePak/Lblog/blob/main/README.md',
        icon: BookOpen,
    },
    {
        title: 'Обратная связь',
        href: 'mailto:valsidalvonilb@outlook.com',
        icon: Mail,
    },
];

export function AppSidebar() {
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
                    © {new Date().getFullYear()} Lblog
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
