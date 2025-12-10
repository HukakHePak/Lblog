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
    const [localMessages, setLocalMessages] = useState<any[]>(messages);
    const reloadTimerRef = useRef<number | null>(null);

    const breadcrumbs = [
        { title: t('navigation.privateMessages') || 'Личные сообщения', href: '/messages' },
        { title: t('messages.chat') || 'Chat', href: '' },
    ];

    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const [textareaHeight, setTextareaHeight] = useState(56);
    const headerRef = useRef<HTMLDivElement | null>(null);
    const parentRef = useRef<HTMLDivElement | null>(null);
    const footerRef = useRef<HTMLFormElement | null>(null);
    const [footerHeight, setFooterHeight] = useState<number>(0);
    const programmaticScrollRef = useRef(true);
    const initialAutoScrolledRef = useRef(false);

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
    }, [textareaHeight, localMessages.length]);

    // Keep a local copy of messages so we can update read_at client-side
    useEffect(() => {
        setLocalMessages(messages || []);
    }, [messages]);

    // Scroll & read-marking logic: observe messages and mark as read only after the
    // user has initiated scrolling (so programmatic auto-scroll doesn't mark).
    useEffect(() => {
        const container = headerRef.current;
        if (!container) return;
        const authId = page.props.auth.user?.id;

        const onScroll = (e: Event) => {
            // If the scroll event is trusted (user-initiated), allow marking.
            // @ts-ignore
            if (e && (e as any).isTrusted) {
                programmaticScrollRef.current = false;
            }
        };

        container.addEventListener('scroll', onScroll, { passive: true });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.intersectionRatio >= 1) {
                    const el = entry.target as HTMLElement;
                    const id = el.id?.replace('msg-', '');
                    if (!id) return;
                    const msg = localMessages.find((m) => String(m.id) === String(id));
                    if (!msg) return;

                    if (!programmaticScrollRef.current && msg.recipient_id === authId && !msg.read_at) {
                        // Obtain CSRF token from meta tag or XSRF-TOKEN cookie (Laravel sets this cookie)
                        const metaToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
                        const cookieMatch = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
                        const cookieToken = cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;
                        const token = metaToken || cookieToken;

                        if (!token) {
                            // If we don't have a CSRF token yet (e.g., after re-login), skip marking to avoid 419.
                            return;
                        }

                        fetch(`/messages/${msg.id}/read`, {
                            method: 'POST',
                            credentials: 'include',
                            headers: {
                                'Content-Type': 'application/json',
                                'X-CSRF-TOKEN': token,
                                'X-XSRF-TOKEN': token,
                                'X-Requested-With': 'XMLHttpRequest',
                            },
                            body: JSON.stringify({}),
                        }).then(async (res) => {
                            if (!res.ok) {
                                // If server responds 419 (CSRF/session issue), reload to refresh tokens/session
                                if (res.status === 419) {
                                    router.reload();
                                    return;
                                }
                                return;
                            }
                            const data = await res.json();
                            setLocalMessages((prev) => prev.map((p) => (p.id === msg.id ? { ...p, read_at: data.read_at || new Date().toISOString() } : p)));
                            if (reloadTimerRef.current) {
                                clearTimeout(reloadTimerRef.current);
                            }
                            reloadTimerRef.current = window.setTimeout(() => {
                                router.reload();
                                reloadTimerRef.current = null;
                            }, 700);
                        }).catch(() => {});
                    }
                }
            });
        }, { root: container, threshold: 1.0 });

        localMessages.forEach((m) => {
            const el = document.getElementById(`msg-${m.id}`);
            if (el) observer.observe(el);
        });

        return () => {
            observer.disconnect();
            container.removeEventListener('scroll', onScroll as EventListener);
            if (reloadTimerRef.current) {
                clearTimeout(reloadTimerRef.current);
                reloadTimerRef.current = null;
            }
        };
    }, [localMessages, headerRef.current]);

    // One-time auto-scroll: if there are unread messages, scroll to the first unread;
    // otherwise scroll to the bottom. Do this only once per mount/update cycle.
    useEffect(() => {
        const container = headerRef.current;
        if (!container) return;
        if (initialAutoScrolledRef.current) return;
        const authId = page.props.auth.user?.id;

        // Do the scroll after layout so elements exist
        const t = window.setTimeout(() => {
            // Find first unread message where I'm the recipient
            const firstUnreadIndex = localMessages.findIndex((m) => m.recipient_id === authId && !m.read_at);
            if (firstUnreadIndex === -1) {
                // No unread: scroll to bottom
                container.scrollTop = container.scrollHeight;
            } else {
                const el = document.getElementById(`msg-${localMessages[firstUnreadIndex].id}`);
                if (el) {
                    el.scrollIntoView({ block: 'start' });
                } else {
                    container.scrollTop = container.scrollHeight;
                }
            }
            // Mark that we've auto-scrolled once; keep programmaticScrollRef true until user scrolls
            initialAutoScrolledRef.current = true;
        }, 50);

        return () => window.clearTimeout(t);
    }, [localMessages, headerRef.current]);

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
                // Keep programmatic scroll enabled so observer won't mark messages
                programmaticScrollRef.current = true;
                // Refresh page data so conversations list updates to include new participants
                router.reload();
                // After reload finishes and DOM updates, scroll to bottom so the sender sees their message
                // We use a short timeout to allow the DOM to update; user scroll will later flip programmaticScrollRef
                window.setTimeout(() => {
                    const container = headerRef.current;
                    if (container) container.scrollTop = container.scrollHeight;
                    initialAutoScrolledRef.current = true;
                }, 200);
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
                                {localMessages.length === 0 && (
                                <div className="text-sm text-muted-foreground">{t('messages.noMessages')}</div>
                            )}
                                {localMessages.map((m: any, idx: number) => (
                                    <div id={`msg-${m.id}`} key={m.id} className={(m.sender_id === page.props.auth.user?.id ? 'ml-auto bg-red-100 text-black dark:bg-gray-700 dark:text-white' : 'mr-auto bg-secondary') + ' max-w-[50%] p-2 rounded-md'}>
                                        <div className="text-sm break-words whitespace-pre-wrap">{m.message}</div>
                                        <div className="mt-1 text-[11px] text-muted-foreground flex items-center justify-between">
                                            <div className="flex-1 text-left">
                                                {m.sender_id === page.props.auth.user?.id ? (
                                                    <span className="text-[11px] text-muted-foreground">{m.read_at ? (t('messages.read') || 'прочитано') : (t('messages.unread') || 'не прочитано')}</span>
                                                ) : (
                                                    <span />
                                                )}
                                            </div>
                                            <div className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                                                {formatDate(m.created_at)}
                                            </div>
                                        </div>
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
