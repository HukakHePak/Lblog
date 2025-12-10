import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { useAppearance } from '@/hooks/use-appearance';

export function NavUser() {
    const { auth } = usePage<SharedData>().props;
    const { appearance } = useAppearance();

    return (
        <SidebarMenu>
                <SidebarMenuItem key={appearance}>
                <SidebarMenuButton
                    size="lg"
                    asChild
                    className="!bg-sidebar hover:!bg-sidebar-accent"
                >
                    <Link
                        href={`/users/${auth.user?.id}`}
                        prefetch
                        // set cover on the Link (parent) so it fills the available button area
                        style={auth.user?.cover ? { backgroundImage: `url(${auth.user.cover})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
                        className={auth.user?.cover ? 'relative block w-full overflow-hidden rounded-md' : 'block'}
                    >
                        {/* overlay covers whole area only when a cover is present */}
                        {auth.user?.cover && (
                            <div className="absolute inset-0 bg-white/40 dark:bg-black/40" />
                        )}
                        {/* content sits above overlay and keeps padding */}
                        <div className="relative flex items-center px-3 py-2 h-full">
                            <UserInfo user={auth.user} />
                        </div>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
