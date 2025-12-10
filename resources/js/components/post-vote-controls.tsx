import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

interface Props {
  likes?: number;
  dislikes?: number;
  yourVote?: number | null;
  disabled?: boolean;
  showCounts?: boolean; // whether to show counts near icons (useful for comment list)
  onVote?: (value: number) => Promise<void> | void;
  onRemove?: () => Promise<void> | void;
}

export default function PostVoteControls({ likes = 0, dislikes = 0, yourVote = null, disabled = false, showCounts = false, onVote, onRemove }: Props) {
  const rating = (likes ?? 0) - (dislikes ?? 0);

  const handleUp = async () => {
    if (disabled) return;
    if (yourVote === 1) {
      if (onRemove) await onRemove();
      return;
    }
    if (onVote) await onVote(1);
  };

  const handleDown = async () => {
    if (disabled) return;
    if (yourVote === -1) {
      if (onRemove) await onRemove();
      return;
    }
    if (onVote) await onVote(-1);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleUp}
        className={`inline-flex items-center gap-1 rounded p-1 transition-transform active:scale-90 duration-100 ${yourVote === 1 ? 'text-green-500 dark:text-green-300' : 'text-gray-400 dark:text-gray-500 hover:text-green-500 dark:hover:text-green-300'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        aria-label="like"
        disabled={disabled}
      >
        <ThumbsUp className="h-4 w-4" />
        {showCounts && <span className="ml-1 text-sm">{likes}</span>}
      </button>

      <span className={`text-sm ${rating > 0 ? 'text-green-400 dark:text-green-300' : rating < 0 ? 'text-red-500 dark:text-red-400' : 'text-[#6b6b68] dark:text-[#A3A29C]'}`}>{rating}</span>

      <button
        onClick={handleDown}
        className={`inline-flex items-center gap-1 rounded p-1 transition-transform active:scale-90 duration-100 ${yourVote === -1 ? 'text-red-500 dark:text-red-300' : 'text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-300'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        aria-label="dislike"
        disabled={disabled}
      >
        <ThumbsDown className="h-4 w-4" />
        {showCounts && <span className="ml-1 text-sm">{dislikes}</span>}
      </button>
    </div>
  );
}
