import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { type BreadcrumbItem } from '@/types';
import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import PageWithSidebar from '@/components/page-with-sidebar';
// UI primitives not needed on the inbox-only view

interface Conversation {
    id: number;
    name: string;
    avatar?: string | null;
    last_message: string;
    last_at: string;
}

export default function Messages() {
    const { t, i18n } = useTranslation();
    const page = usePage<any>();
    const props = page.props as any;

    const conversations: Conversation[] = props.conversations || [];

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('navigation.messages') || 'Сообщения',
            href: '/messages',
        },
    ];

    const openConversation = (id: number) => {
        // navigate to the conversation thread page
        router.visit(`/messages/${id}`);
    };

    const getInitials = (name?: string) => {
        if (!name) return 'U';
        return name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join('');
    };

    const formatShortDate = (dateStr: string) => {
        const d = new Date(dateStr);
        const locale = i18n.language === 'ru' ? 'ru-RU' : 'en-US';
        const datePart = d.toLocaleDateString(locale, { day: '2-digit', month: 'short' }).replace(/,/g, '');
        const timePart = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
        return `${datePart} ${timePart}`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('navigation.privateMessages') || 'Личные сообщения'} />

            <PageWithSidebar title={t('navigation.privateMessages') || 'Личные сообщения'} description={t('messages.inboxDescription') || ''}>
                <div className="max-w-4xl grid gap-4">
                    {conversations.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground mb-4">{t('messages.noMessages') || 'No messages yet'}</p>
                        </div>
                    ) : (
                        conversations.map((c: any) => (
                            <div
                                key={c.id}
                                onClick={() => openConversation(c.id)}
                                role="button"
                                tabIndex={0}
                                aria-label={`Open conversation with ${c.name}`}
                                className="w-full rounded-lg border bg-card p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex items-center gap-2"
                            >
                                {/* Left: avatar + name (badge overlays avatar bottom-right) */}
                                <div className="flex items-center shrink-0">
                                    <div className="relative">
                                        <Avatar className="h-10 w-10">
                                            {c.avatar ? (
                                                <AvatarImage src={c.avatar} alt={c.name} />
                                            ) : (
                                                <AvatarFallback>{getInitials(c.name)}</AvatarFallback>
                                            )}
                                        </Avatar>
                                        {c.unread_count > 0 && (
                                            <div className="absolute -right-1 -bottom-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white text-sm dark:bg-gray-700">
                                                {c.unread_count}
                                            </div>
                                        )}
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-base font-medium max-w-[150px] break-words whitespace-normal">{c.name}</h3>
                                    </div>
                                </div>

                                {/* Center: message preview */}
                                <div className="flex-1 flex items-center justify-center">
                                    <p className="text-muted-foreground line-clamp-2 text-center max-w-[60%]">{c.last_message}</p>
                                </div>

                                {/* Right: date, vertically centered */}
                                <div className="flex flex-col items-end justify-center shrink-0 ml-4">
                                    <div className="text-sm text-muted-foreground text-[#706f6c] dark:text-[#A1A09A] whitespace-nowrap">
                                        {formatShortDate(c.last_at)}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </PageWithSidebar>
        </AppLayout>
    );
}
