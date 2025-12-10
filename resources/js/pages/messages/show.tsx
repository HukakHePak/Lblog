import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import PageWithSidebar from '@/components/page-with-sidebar';
import { useTranslation } from 'react-i18next';
import { useState, useRef, useEffect } from 'react';

export default function MessagesShow() {
    const { t } = useTranslation();
    const page = usePage<any>();
    const props = page.props as any;

    const conversations = props.conversations || [];
    const activeUser = props.activeUser;
    const messages = props.messages || [];

    const breadcrumbs = [
        { title: t('navigation.privateMessages') || 'Личные сообщения', href: '/messages' },
        { title: t('messages.chat') || 'Chat' },
    ];

    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const [textareaHeight, setTextareaHeight] = useState(56);
    const headerRef = useRef<HTMLDivElement | null>(null);
    const parentRef = useRef<HTMLDivElement | null>(null);
    const footerRef = useRef<HTMLFormElement | null>(null);
    const [footerHeight, setFooterHeight] = useState<number>(0);

    const autosize = (ta?: HTMLTextAreaElement | null) => {
        const el = ta ?? textareaRef.current;
        if (!el) return;
        el.style.height = 'auto';
        const newH = Math.min(el.scrollHeight, 300); // cap max height
        el.style.height = newH + 'px';
        setTextareaHeight(newH);
    };

    useEffect(() => {
        autosize();
        // Recalculate on resize to keep padding correct
        const onResize = () => {
            autosize();
            // recalc available height
            recalcHeight();
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    const recalcHeight = () => {
        const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
        const footerRect = footerRef.current?.getBoundingClientRect();
        const footerTop = footerRect?.top ?? window.innerHeight;
        const currentFooterHeight = footerRect?.height ?? 0;
        setFooterHeight(currentFooterHeight);
        // We keep JS computation minimal; parent height will be computed via CSS using footerHeight.
        // Still trigger reflow by setting footerHeight state so style updates.
        return { headerBottom, footerTop, currentFooterHeight };
    };

    useEffect(() => {
        recalcHeight();
    }, [textareaHeight, messages.length]);

    const sendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const message = fd.get('message') as string;
        if (!message) return;
        router.post(`/users/${activeUser.id}/message`, { message }, {
            preserveScroll: true,
            onSuccess: () => {
                // Reset the form using the form ref to avoid accessing the stale event
                footerRef.current?.reset();
                // Re-run autosize to reset textarea height
                autosize();
            }
        });
    };

    const formatDate = (iso?: string) => {
        if (!iso) return '';
        const d = new Date(iso);
        return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={activeUser ? activeUser.name : t('navigation.privateMessages')} />

            <PageWithSidebar fullWidth className="!p-6">
                <div className="w-full">
                    <div className="flex items-center gap-3 mb-4">
                        <Button asChild variant="ghost" className="mb-0 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring/80">
                            <Link href="/messages">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                {t('messages.backToInbox')}
                            </Link>
                        </Button>
                        {activeUser && (
                            <>
                                <Avatar className="h-8 w-8">
                                    {activeUser.avatar ? (
                                        <AvatarImage src={activeUser.avatar} alt={activeUser.name} />
                                    ) : (
                                        <AvatarFallback>{(activeUser.name || 'U').split(' ')[0]?.[0] ?? 'U'}</AvatarFallback>
                                    )}
                                </Avatar>
                                <div className="text-base font-medium">{activeUser.name}</div>
                            </>
                        )}
                    </div>

                    <div ref={parentRef} className="flex-1 flex flex-col" style={{ height: `calc(100vh - 140px - ${footerHeight}px)`, marginRight: '-24px' }}>
                        <div ref={headerRef} className="flex-1 overflow-auto space-y-3 p-3 bg-card rounded-lg" style={{ paddingBottom: textareaHeight + 32 }}>
                            {messages.length === 0 && (
                                <div className="text-sm text-muted-foreground">{t('messages.noMessages')}</div>
                            )}
                                {messages.map((m: any) => (
                                    <div key={m.id} className={(m.sender_id === page.props.auth.user?.id ? 'ml-auto bg-red-100 text-black dark:bg-gray-700 dark:text-white' : 'mr-auto bg-secondary') + ' max-w-[50%] p-2 rounded-md'}>
                                        <div className="text-sm break-words whitespace-pre-wrap">{m.message}</div>
                                        <div className="text-xs text-muted-foreground mt-1">{formatDate(m.created_at)}</div>
                                    </div>
                                ))}
                        </div>

                              <form ref={footerRef} onSubmit={sendMessage}
                                          className="fixed bottom-0 left-0 md:left-[var(--sidebar-width)] right-0 z-20 bg-background border-t py-3 px-6"
                                    >
                                        <div className="max-w-6xl mx-auto flex gap-3 items-center h-full">
                                            <textarea
                                                ref={textareaRef}
                                                name="message"
                                                placeholder={t('users.typeYourMessage')}
                                                rows={1}
                                                onInput={(e) => autosize(e.currentTarget)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        // submit the form programmatically; requestSubmit triggers React onSubmit
                                                        footerRef.current?.requestSubmit?.();
                                                    }
                                                }}
                                                className="flex-1 h-9 min-h-[36px] rounded-md border px-3 py-2 resize-none max-h-[300px]"
                                                style={{ height: '36px' }}
                                            />
                                            <div className="flex items-center h-full">
                                                <Button
                                                    type="submit"
                                                    variant="default"
                                                    className="align-middle h-9 bg-red-100 text-black dark:bg-gray-700 dark:text-white hover:bg-red-200 dark:hover:bg-gray-600 active:bg-red-300 dark:active:bg-gray-500 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-200 dark:focus-visible:ring-gray-600"
                                                >
                                                    {t('users.send')}
                                                </Button>
                                            </div>
                                        </div>
                                    </form>
                    </div>
                </div>
            </PageWithSidebar>
        </AppLayout>
    );
}
