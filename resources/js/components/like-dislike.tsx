import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

interface Props {
  id: number;
  kind: 'post' | 'comment';
  likes?: number;
  dislikes?: number;
  yourVote?: number | null;
  disabled?: boolean;
  showCounts?: boolean; // show counts next to buttons
  showRating?: boolean; // show single rating number between buttons
  onVote?: (value: number) => Promise<void> | void; // called for +1 or -1
  onRemove?: () => Promise<void> | void; // called to remove vote
}

export default function LikeDislike({ id, kind, likes = 0, dislikes = 0, yourVote = null, disabled = false, showCounts = true, showRating = false, onVote, onRemove }: Props) {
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

  const rating = (likes ?? 0) - (dislikes ?? 0);

  return (
    <div className="inline-flex items-center gap-2">
      <button
        onClick={handleUp}
        className={`inline-flex items-center px-2 py-1 border rounded ${yourVote === 1 ? 'bg-green-100' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={disabled}
      >
        <ThumbsUp size={14} />
        {showCounts && <span className="ml-1 text-sm">{likes}</span>}
      </button>

      {showRating ? (
        <span className={`text-sm ${rating > 0 ? 'text-green-400 dark:text-green-300' : rating < 0 ? 'text-red-500 dark:text-red-400' : 'text-[#6b6b68] dark:text-[#A3A29C]'}`}>{rating}</span>
      ) : null}

      <button
        onClick={handleDown}
        className={`inline-flex items-center px-2 py-1 border rounded ${yourVote === -1 ? 'bg-red-100' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={disabled}
      >
        <ThumbsDown size={14} />
        {showCounts && <span className="ml-1 text-sm">{dislikes}</span>}
      </button>
    </div>
  );
}
