import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { edit } from '@/routes/profile';
import { useAppearance } from '@/hooks/use-appearance';

export function NavUser() {
    const { auth } = usePage<SharedData>().props;
    const { appearance } = useAppearance();

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton
                    size="lg"
                    asChild
                    className={(appearance === 'dark' || appearance === 'anime-dark') ? "!bg-sidebar/80 hover:!bg-sidebar/90" : "!bg-white hover:!bg-gray-100"}
                >
                    <Link href={edit()} prefetch>
                        <UserInfo user={auth.user} />
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
