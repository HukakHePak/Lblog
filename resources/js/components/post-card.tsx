import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import AvatarWithName from '@/components/avatar-with-name';
import PostRating from '@/components/post-rating';
import { MessageSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppearance } from '@/hooks/use-appearance';

interface PostCardProps {
  post: any;
  from?: 'home' | 'profile' | 'posts';
  showAuthor?: boolean;
}

export default function PostCard({ post, from = 'home', showAuthor = true }: PostCardProps) {
  const { t, i18n } = useTranslation();
  const { appearance } = useAppearance();

  const getExcerpt = (content: string, maxLength: number = 150) => {
    if (!content) return '';
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + '...';
  };

  const translateCategory = (category: string) => {
    const categoryMap: Record<string, string> = {
      'Личное': t('posts.categories.personal'),
      'Работа': t('posts.categories.work'),
      'Хобби': t('posts.categories.hobby'),
    };
    return categoryMap[category] || category;
  };

  const commentsCount = Number((post as any).comments_count ?? (post as any).comments?.length ?? 0);
  const initialLikes = Number((post as any).likes ?? (post as any).likes_count ?? 0);
  const initialDislikes = Number((post as any).dislikes ?? (post as any).dislikes_count ?? 0);

  const [likes, setLikes] = useState<number>(initialLikes);
  const [dislikes, setDislikes] = useState<number>(initialDislikes);
  const [commentsCountState, setCommentsCount] = useState<number>(commentsCount);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`post_counts_${post.id}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.likes === 'number' && typeof parsed.dislikes === 'number') {
          setLikes(parsed.likes);
          setDislikes(parsed.dislikes);
        }
        if (parsed && typeof parsed.comments === 'number') {
          setCommentsCount(parsed.comments);
        }
      }
    } catch (e) {
      // ignore
    }
  }, [post.id]);

  // Listen for cross-page updates when someone votes on a post (optimistic update)
  useEffect(() => {
    const handler = (e: Event) => {
      try {
        const ev = e as CustomEvent;
        if (!ev?.detail) return;
        const d = ev.detail as { postId?: number; likes?: number; dislikes?: number; yourVote?: number | null; comments?: number };
        if (d.postId !== post.id) return;
        if (typeof d.likes === 'number') setLikes(d.likes);
        if (typeof d.dislikes === 'number') setDislikes(d.dislikes);
        if (typeof d.comments === 'number') setCommentsCount(d.comments);
      } catch (err) {
        // ignore
      }
    };

    window.addEventListener('post_counts_updated', handler as EventListener);
    return () => {
      window.removeEventListener('post_counts_updated', handler as EventListener);
    };
  }, [post.id]);

  // Polling: refresh counts on window focus and periodically
  useEffect(() => {
    let intervalId: number | null = null;

    const fetchCounts = async () => {
      try {
        const res = await fetch(`/posts/${post.id}/counts`, { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        if (typeof data.likes === 'number') setLikes(data.likes);
        if (typeof data.dislikes === 'number') setDislikes(data.dislikes);
        if (typeof data.comments === 'number') setCommentsCount(data.comments);
        try { localStorage.setItem(`post_counts_${post.id}`, JSON.stringify({ likes: data.likes, dislikes: data.dislikes, yourVote: data.yourVote ?? null, comments: data.comments ?? undefined })); } catch (e) {}
      } catch (e) {
        // ignore
      }
    };

    const onFocus = () => fetchCounts();
    window.addEventListener('focus', onFocus);

    // initial fetch
    fetchCounts();

    // poll every 15 seconds
    intervalId = window.setInterval(fetchCounts, 15000) as unknown as number;

    return () => {
      window.removeEventListener('focus', onFocus);
      if (intervalId) window.clearInterval(intervalId as unknown as number);
    };
  }, [post.id]);

  const rating = likes - dislikes;

    return (
    <Card
      className="w-full hover:shadow-lg dark:hover:shadow-[0_10px_15px_rgba(0,0,0,0.6)] transition-shadow cursor-pointer"
      onClick={() => router.visit(`/posts/${post.id}`)}
    >
      <CardHeader>
        <CardTitle className="text-xl">{post.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-[#1b1b18] dark:text-[#EDEDEC] whitespace-pre-wrap mb-4">
          {getExcerpt(post.content)}
        </div>

        <div className="flex items-center justify-between text-sm text-[#706f6c] dark:text-[#A3A29C] flex-wrap">
          {showAuthor ? (
            <AvatarWithName user={post.user} href={`/users/${post.user.id}`} />
          ) : <div />}

          <div className="flex items-center gap-4 flex-wrap w-full sm:w-auto mt-2 sm:mt-0">
            <span>{new Date(post.created_at).toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : 'en-US')}</span>
            <span className="border border-gray-300 dark:border-gray-600 px-3 py-1 rounded">{translateCategory(post.category)}</span>

            <button
              onClick={(e) => { e.stopPropagation(); router.visit(`/posts/${post.id}/comments`); }}
              className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-600 px-3 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-400 transition-colors cursor-pointer"
              aria-label={t('posts.comments')}
            >
              <MessageSquare className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              <span className="text-sm text-[#6b6b68] dark:text-[#A3A29C]">{commentsCountState}</span>
            </button>

            <PostRating likes={likes} dislikes={dislikes} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
