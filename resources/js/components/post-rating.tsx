import React from 'react';

interface Props {
  likes?: number;
  dislikes?: number;
  className?: string;
}

export default function PostRating({ likes = 0, dislikes = 0, className = '' }: Props) {
  const rating = (likes ?? 0) - (dislikes ?? 0);
  const colorClass = rating > 0 ? 'text-green-400 dark:text-green-300' : rating < 0 ? 'text-red-500 dark:text-red-400' : 'text-[#6b6b68] dark:text-[#A3A29C]';

  return (
    <span className={`${className} text-sm border border-gray-300 dark:border-gray-600 px-3 py-1 rounded ${colorClass}`}>{rating}</span>
  );
}
