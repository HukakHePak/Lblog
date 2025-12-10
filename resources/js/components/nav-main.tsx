import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuBadge,
} from '@/components/ui/sidebar';
import { resolveUrl } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export function NavMain({ items = [], appearance }: { items: NavItem[], appearance: string }) {
    const page = usePage();
    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title + appearance}>
                        <SidebarMenuButton
                            asChild={item.href !== '#' && !item.onClick}
                            isActive={
                                item.isActive !== undefined ? item.isActive : (item.href !== '#' && page.url.startsWith(
                                    resolveUrl(item.href),
                                ))
                            }
                            tooltip={{ children: item.title }}
                            onClick={item.onClick}
                            variant={item.variant || 'default'}
                            className={item.className}
                        >
                            {(() => {
                                const unread = Number(usePage().props.unreadMessagesCount ?? 0);
                                const showBadge = item.href === '/messages' && unread > 0;
                                if (item.href !== '#' && !item.onClick) {
                                    return (
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                                       {showBadge && (
                                                           <SidebarMenuBadge className="!h-2 !w-2 !min-w-0 !right-[15px] !top-1/2 !-translate-y-1/2 rounded-full bg-red-500 dark:bg-gray-700" />
                                                       )}
                                        </Link>
                                    );
                                }

                                return (
                                    <>
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
                                                {showBadge && (
                                                    <SidebarMenuBadge className="!h-2 !w-2 !min-w-0 !right-[15px] !top-1/2 !-translate-y-1/2 rounded-full bg-red-500 dark:bg-gray-700" />
                                                )}
                                    </>
                                );
                            })()}
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
