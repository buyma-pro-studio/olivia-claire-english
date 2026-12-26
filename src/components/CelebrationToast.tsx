import React, { useEffect } from 'react';
import { Sparkles, Star, X, Award } from 'lucide-react';
import type { StickerItem } from '../types';

export interface CelebrationToastProps {
  starsEarned: number;
  praise?: string;
  unlockedSticker?: StickerItem | null;
  onClose: () => void;
}

export const CelebrationToast: React.FC<CelebrationToastProps> = ({
  starsEarned,
  praise,
  unlockedSticker,
  onClose,
}) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onClose();
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [onClose, starsEarned, praise, unlockedSticker]);

  if (starsEarned <= 0 && !praise && !unlockedSticker) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 max-w-sm w-[calc(100vw-2.5rem)] animate-popIn"
    >
      <div className="relative rounded-3xl p-4 bg-white border-2 border-sunbeam-400 shadow-2xl overflow-hidden">
        {/* Decorative Corner Glow */}
        <div
          aria-hidden="true"
          className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-sunbeam-400/20 blur-xl pointer-events-none"
        />

        <div className="relative flex items-start gap-3">
          {/* Celebration Emblem */}
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sunbeam-400 to-coral-400 text-white shadow-sm flex items-center justify-center shrink-0 animate-float">
            {unlockedSticker ? (
              <span className="text-2xl" aria-hidden="true">
                {unlockedSticker.emoji}
              </span>
            ) : (
              <Star className="w-6 h-6 fill-white text-white" />
            )}
          </div>

          <div className="flex-1 min-w-0 pr-5">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-coral-500 shrink-0" />
              <h4 className="font-display text-sm sm:text-base font-bold text-slate-800">
                {unlockedSticker
                  ? 'New Sticker Unlocked! 🎉'
                  : 'Way to Go, Olivia! ✨'}
              </h4>
            </div>

            {starsEarned > 0 && (
              <div className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sunbeam-100 border border-amber-300/80 text-amber-900 text-xs font-extrabold">
                <Star className="w-3.5 h-3.5 fill-sunbeam-500 text-sunbeam-500" />
                <span>
                  +{starsEarned} {starsEarned === 1 ? 'Star' : 'Stars'} Earned!
                </span>
              </div>
            )}

            {praise && (
              <p className="mt-1.5 text-xs sm:text-[13px] font-semibold text-slate-700 leading-snug">
                {praise}
              </p>
            )}

            {unlockedSticker && (
              <div className="mt-2.5 rounded-2xl p-2.5 bg-white/90 border border-coral-200/80 flex items-center gap-2.5">
                <span className="text-2xl shrink-0" aria-hidden="true">
                  {unlockedSticker.emoji}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-xs font-extrabold text-coral-600">
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{unlockedSticker.name}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 truncate">
                    {unlockedSticker.koreanName}
                  </p>
                  <p className="text-[10.5px] text-slate-500 leading-tight mt-0.5">
                    {unlockedSticker.description}
                  </p>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close celebration toast"
            className="absolute top-0 right-0 w-7 h-7 rounded-full bg-white/80 hover:bg-coral-100 text-slate-500 hover:text-coral-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CelebrationToast;
