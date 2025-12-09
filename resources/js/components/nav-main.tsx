import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { resolveUrl } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild={item.href !== '#' && !item.onClick}
                            isActive={
                                item.title === 'Home' || item.title === 'Главная' ? page.url === '/' :
                                item.title === 'My Posts' || item.title === 'Мои посты' ? page.url === '/posts' :
                                item.isActive !== undefined ? item.isActive : (item.href !== '#' && page.url.startsWith(
                                    resolveUrl(item.href),
                                ))
                            }
                            tooltip={{ children: item.title }}
                            onClick={item.onClick}
                            variant={item.variant || 'default'}
                            className={item.className}
                        >
                            {item.href !== '#' && !item.onClick ? (
                                <Link href={item.href} prefetch>
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </Link>
                            ) : (
                                <>
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </>
                            )}
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
