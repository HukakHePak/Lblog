import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-10 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground group-data-[collapsible=icon]:size-8">
                <AppLogoIcon className="size-6 fill-current text-white dark:text-black group-data-[collapsible=icon]:size-4" />
            </div>
            <div className="ml-2 grid flex-1 text-left text-base group-data-[collapsible=icon]:hidden">
                <span className="mb-0.5 truncate leading-tight font-bold">
                    Lblog
                </span>
            </div>
        </>
    );
}
