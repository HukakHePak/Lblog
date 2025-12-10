import React from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

interface Props {
  user: any;
  href?: string;
  stopPropagation?: boolean;
  className?: string;
}

export default function AvatarWithName({ user, href, stopPropagation = true, className = '' }: Props) {
  if (!user) return null;
  const base = 'flex items-center gap-2 min-w-0';
  const interactive = 'px-2 py-1 hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors cursor-pointer';

  const content = (
    <>
      <Avatar className="h-8 w-8">
        <AvatarImage src={user.avatar ?? undefined} alt={user.name} />
        <AvatarFallback className="text-sm">{user.name?.charAt(0)?.toUpperCase() ?? '?'}</AvatarFallback>
      </Avatar>
      <span className="truncate text-sm font-medium">{user.name}</span>
    </>
  );

  if (href) {
    return (
      <a href={href} onClick={(e) => { if (stopPropagation) e.stopPropagation(); }} className={`${base} ${interactive} ${className}`}>
        {content}
      </a>
    );
  }

  return <div className={`${base} ${interactive} ${className}`}>{content}</div>;
}
