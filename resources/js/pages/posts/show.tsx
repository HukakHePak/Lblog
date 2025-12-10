import { PublicLayout } from '@/layouts/public-layout';
import { login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { goBack } from '@/lib/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { useAppearance } from '@/hooks/use-appearance';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Post {
    id: number;
    title: string;
    content: string;
    category: string;
    created_at: string;
    user: {
        id: number;
        name: string;
        avatar?: string;
    };
}

interface ShowProps {
    post: Post;
    backUrl: string;
    backText: string;
    likes?: number;
    dislikes?: number;
    yourVote?: number | null;
}

export default function Show({ post, backUrl, backText, likes: likesProp, dislikes: dislikesProp }: ShowProps) {
    const { t, i18n } = useTranslation();
    const { auth } = usePage<SharedData>().props;
    const { appearance } = useAppearance();

    const initialLikes = Number(likesProp ?? (post as any).likes ?? (post as any).likes_count ?? 0);
    const initialDislikes = Number(dislikesProp ?? (post as any).dislikes ?? (post as any).dislikes_count ?? 0);

    const [likes, setLikes] = useState<number>(initialLikes);
    const [dislikes, setDislikes] = useState<number>(initialDislikes);
    const [yourVote, setYourVote] = useState<number | null>((post as any).yourVote ?? null);
    const [localComments, setLocalComments] = useState<any[]>(post.comments ?? []);
    const rating = likes - dislikes;

    const canVotePost = !(auth?.user && auth.user.id === post.user.id);

    const getCsrf = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || null;

    const sendPostVote = async (value: number) => {
        const token = getCsrf();
        if (!token) return;
        const res = await fetch(`/posts/${post.id}/vote`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token, 'X-Requested-With': 'XMLHttpRequest' },
            body: JSON.stringify({ value }),
        });
        if (!res.ok) return;
        const data = await res.json();
        setLikes(data.likes);
        setDislikes(data.dislikes);
        const newVote = data.yourVote ?? null;
        setYourVote(newVote);
        try {
            localStorage.setItem(`post_vote_${post.id}`, newVote === null ? '' : String(newVote));
            localStorage.setItem(`post_counts_${post.id}`, JSON.stringify({ likes: data.likes, dislikes: data.dislikes, yourVote: newVote }));
            try { window.dispatchEvent(new CustomEvent('post_counts_updated', { detail: { postId: post.id, likes: data.likes, dislikes: data.dislikes, yourVote: newVote } })); } catch (e) {}
        } catch (e) {}
    };

    const removePostVote = async () => {
        const token = getCsrf();
        if (!token) return;
        const res = await fetch(`/posts/${post.id}/vote`, {
            method: 'DELETE',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token, 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (!res.ok) return;
        const data = await res.json();
        setLikes(data.likes);
        setDislikes(data.dislikes);
        setYourVote(null);
        try {
            localStorage.removeItem(`post_vote_${post.id}`);
            localStorage.setItem(`post_counts_${post.id}`, JSON.stringify({ likes: data.likes, dislikes: data.dislikes, yourVote: null }));
            try { window.dispatchEvent(new CustomEvent('post_counts_updated', { detail: { postId: post.id, likes: data.likes, dislikes: data.dislikes, yourVote: null } })); } catch (e) {}
        } catch (e) {}
    };

    useEffect(() => {
        // If server did not provide yourVote, try to restore from localStorage
        if ((post as any).yourVote === undefined || (post as any).yourVote === null) {
            try {
                const s = localStorage.getItem(`post_vote_${post.id}`);
                if (s !== null && s !== '') {
                    const v = Number(s);
                    if (!Number.isNaN(v)) setYourVote(v);
                }
            } catch (e) {
                // ignore
            }
        }
    }, [post.id]);

    const submitComment = async (body: string) => {
        const token = getCsrf();
        if (!token) return;
        const res = await fetch(`/posts/${post.id}/comments`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token, 'X-Requested-With': 'XMLHttpRequest' },
            body: JSON.stringify({ body }),
        });
        if (!res.ok) return;
        const data = await res.json();
        setLocalComments((prev) => [...prev, data]);
    };

    // Polling: refresh counts from server on focus and interval
    useEffect(() => {
        let intervalId: number | null = null;

        const fetchCounts = async () => {
            try {
                const res = await fetch(`/posts/${post.id}/counts`, { credentials: 'include' });
                if (!res.ok) return;
                const data = await res.json();
                if (typeof data.likes === 'number') setLikes(data.likes);
                if (typeof data.dislikes === 'number') setDislikes(data.dislikes);
                if (data.yourVote !== undefined) setYourVote(data.yourVote);
                try { localStorage.setItem(`post_counts_${post.id}`, JSON.stringify({ likes: data.likes, dislikes: data.dislikes, yourVote: data.yourVote ?? null })); } catch (e) {}
            } catch (e) {
                // ignore
            }
        };

        const onFocus = () => fetchCounts();
        window.addEventListener('focus', onFocus);

        // initial fetch
        fetchCounts();

        intervalId = window.setInterval(fetchCounts, 15000) as unknown as number;

        return () => {
            window.removeEventListener('focus', onFocus);
            if (intervalId) window.clearInterval(intervalId as unknown as number);
        };
    }, [post.id]);

    const voteComment = async (commentId: number, value: number) => {
        const token = getCsrf();
        if (!token) return;
        const res = await fetch(`/comments/${commentId}/vote`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token, 'X-Requested-With': 'XMLHttpRequest' },
            body: JSON.stringify({ value }),
        });
        if (!res.ok) return;
        const data = await res.json();
        setLocalComments((prev) => prev.map((c) => (c.id === commentId ? { ...c, likes: data.likes, dislikes: data.dislikes, yourVote: data.yourVote } : c)));
    };

    const removeCommentVote = async (commentId: number) => {
        const token = getCsrf();
        if (!token) return;
        const res = await fetch(`/comments/${commentId}/vote`, {
            method: 'DELETE',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token, 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (!res.ok) return;
        const data = await res.json();
        setLocalComments((prev) => prev.map((c) => (c.id === commentId ? { ...c, likes: data.likes, dislikes: data.dislikes, yourVote: null } : c)));
    };

    const getHeaderBackground = () => {
        if (appearance === 'anime-light') {
            return 'var(--ahegao-light-url)';
        }
        if (appearance === 'anime-dark') {
            return 'var(--ahegao-dark-url)';
        }
        return 'none';
    };

    const translateCategory = (category: string) => {
        const categoryMap: Record<string, string> = {
            'Личное': t('posts.categories.personal'),
            'Работа': t('posts.categories.work'),
            'Хобби': t('posts.categories.hobby'),
        };
        return categoryMap[category] || category;
    };

    return (
        <>
            <Head title={post.title}>
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
            </Head>

            <PublicLayout>
                <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 pb-20">
                    <div className="mx-auto max-w-4xl">
                        <div className="mb-6">
                            <Button variant="ghost" className="mb-4" onClick={() => goBack()}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                {t('users.back')}
                            </Button>

                            <h1 className="text-3xl font-bold text-[#1b1b18] dark:text-[#EDEDEC] mb-4">{post.title}</h1>

                            <Link href={`/users/${post.user.id}`} className="inline-flex items-center gap-2 text-sm text-[#706f6c] dark:text-[#A1A09A] mb-6 px-2 py-1 hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors cursor-pointer w-fit">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={post.user.avatar} alt={post.user.name} />
                                    <AvatarFallback>{post.user.name.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                {post.user.name}{auth?.user && post.user.id === auth.user.id ? ` ${t('users.me')}` : ''}
                            </Link>
                        </div>

                        <div className="prose prose-lg dark:prose-invert max-w-none">
                            <div className="text-[#1b1b18] dark:text-[#EDEDEC] whitespace-pre-wrap leading-relaxed">{post.content}</div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between mt-6">
                            <div className="flex flex-wrap items-center gap-6">
                                <span className="text-sm text-[#706f6c] dark:text-[#A1A09A] border border-gray-300 dark:border-gray-600 px-2 py-1 rounded">{translateCategory(post.category)}</span>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => { if (!canVotePost) return; yourVote === 1 ? removePostVote() : sendPostVote(1); }}
                                        className={`inline-flex items-center gap-1 rounded p-1 transition-transform active:scale-90 duration-100 ${yourVote === 1 ? 'text-green-500 dark:text-green-300' : 'text-gray-400 dark:text-gray-500 hover:text-green-500 dark:hover:text-green-300'} ${!canVotePost ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        aria-label={t('posts.like')}
                                        disabled={!canVotePost}
                                    >
                                        <ThumbsUp className="h-4 w-4" />
                                    </button>

                                    <span className={`text-sm ${rating > 0 ? 'text-green-400 dark:text-green-300' : rating < 0 ? 'text-red-500 dark:text-red-400' : 'text-[#6b6b68] dark:text-[#A3A29C]'}`}>{rating}</span>

                                    <button
                                        onClick={() => { if (!canVotePost) return; yourVote === -1 ? removePostVote() : sendPostVote(-1); }}
                                        className={`inline-flex items-center gap-1 rounded p-1 transition-transform active:scale-90 duration-100 ${yourVote === -1 ? 'text-red-500 dark:text-red-300' : 'text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-300'} ${!canVotePost ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        aria-label={t('posts.dislike')}
                                        disabled={!canVotePost}
                                    >
                                        <ThumbsDown className="h-4 w-4" />
                                    </button>
                                </div>

                                <button
                                    onClick={() => {
                                        const el = document.getElementById('comments');
                                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-600 px-3 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-400 transition-colors cursor-pointer"
                                    aria-label={t('posts.comments')}
                                >
                                    <MessageSquare className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                                    <span className="text-sm ml-1 text-[#6b6b68] dark:text-[#A3A29C]">{localComments.length}</span>
                                </button>
                            </div>

                            <span className="text-sm text-[#706f6c] dark:text-[#A1A09A] mt-2 sm:mt-0">{new Date(post.created_at).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                    </div>
                </main>
            </PublicLayout>
        </>
    );
}