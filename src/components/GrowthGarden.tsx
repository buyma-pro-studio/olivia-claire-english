import React, { useState } from 'react';
import {
  Star,
  Flame,
  HelpCircle,
  BookOpen,
  Sparkles,
  Heart,
  Lock,
  ArrowRight,
  Calendar,
  Compass,
} from 'lucide-react';
import type { GrowthProgress, StickerItem, TopicCategory } from '../types';

export interface GrowthGardenProps {
  progress: GrowthProgress;
  stickers: StickerItem[];
  studentNameEn: string;
  studentNameKr: string;
  onStartPractice: () => void;
}

const WORD_BADGE_COLORS = [
  'bg-coral-50 text-coral-600 border-coral-200',
  'bg-skyjoy-50 text-skyjoy-500 border-skyjoy-200',
  'bg-sage-50 text-sage-600 border-sage-200',
  'bg-sunbeam-50 text-sunbeam-500 border-sunbeam-200',
];

const CATEGORY_META: Record<TopicCategory, { label: string; emoji: string; pill: string }> = {
  imagination: {
    label: '상상·만화·책',
    emoji: '🦄',
    pill: 'bg-coral-50 text-coral-600 border-coral-200',
  },
  math: {
    label: 'Math',
    emoji: '🧮',
    pill: 'bg-coral-50 text-coral-600 border-coral-100',
  },
  science: {
    label: 'Science',
    emoji: '🔬',
    pill: 'bg-sage-50 text-sage-600 border-sage-100',
  },
  'olivia-pick': {
    label: "Olivia's Pick",
    emoji: '💖',
    pill: 'bg-sunbeam-50 text-sunbeam-500 border-sunbeam-100',
  },
};

export const GrowthGarden: React.FC<GrowthGardenProps> = ({
  progress,
  stickers,
  studentNameEn,
  studentNameKr,
  onStartPractice,
}) => {
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  const isStickerUnlocked = (sticker: StickerItem): boolean =>
    progress.unlockedStickers.includes(sticker.id) ||
    progress.totalStars >= sticker.requiredStars;

  const unlockedCount = stickers.filter(isStickerUnlocked).length;
  const nextLockedSticker = [...stickers]
    .sort((a, b) => a.requiredStars - b.requiredStars)
    .find((s) => !isStickerUnlocked(s));

  const selectedSticker =
    stickers.find((s) => s.id === selectedStickerId) ??
    stickers.find((s) => isStickerUnlocked(s)) ??
    stickers[0] ??
    null;

  const starsToNext = nextLockedSticker
    ? Math.max(0, nextLockedSticker.requiredStars - progress.totalStars)
    : 0;

  const nextProgressPct = nextLockedSticker
    ? Math.min(100, Math.round((progress.totalStars / Math.max(1, nextLockedSticker.requiredStars)) * 100))
    : 100;

  return (
    <div className="space-y-6 pb-8 animate-popIn">
      {/* Hero Banner: Olivia's Star & Sticker Garden */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sunbeam-50 via-white to-coral-50 border-2 border-sunbeam-100 p-6 sm:p-8 shadow-soft">
        <div
          className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-coral-100/50 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-sage-100/60 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-coral-100 px-3.5 py-1 text-xs font-bold text-coral-600 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-sunbeam-500" />
              Ms. Claire's Proud Celebration Board
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
              {studentNameEn}&apos;s Star &amp; Sticker Garden 🌟
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              {studentNameKr}({studentNameEn})의 호기심이 반짝이는 정원이에요! Claire 선생님과 영어로
              이야기할 때마다 별이 모이고 멋진 스티커가 활짝 열려요.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartPractice}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-coral-500 to-coral-400 hover:from-coral-600 hover:to-coral-500 text-white font-display font-bold text-base px-6 py-3.5 shadow-soft hover:shadow-glow transition-all duration-200 active:scale-[0.98] shrink-0"
          >
            <span>Back to Ms. Claire&apos;s Class!</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Kid-Friendly Stat Cards */}
        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6">
          <div className="rounded-3xl bg-white/95 border border-sunbeam-100 p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-sunbeam-100 flex items-center justify-center text-sunbeam-500 shrink-0">
              <Star className="w-6 h-6 fill-sunbeam-400 text-sunbeam-500" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400">Total Stars ⭐</div>
              <div className="font-display text-2xl font-bold text-slate-800">
                {progress.totalStars}
              </div>
              <div className="text-[11px] font-semibold text-sunbeam-500">모은 반짝 별</div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/95 border border-coral-100 p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-coral-100 flex items-center justify-center text-coral-500 shrink-0">
              <Flame className="w-6 h-6 fill-coral-400 text-coral-500" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400">Learning Streak 🔥</div>
              <div className="font-display text-2xl font-bold text-slate-800">
                {progress.streakDays} <span className="text-sm font-semibold text-slate-500">days</span>
              </div>
              <div className="text-[11px] font-semibold text-coral-500">연속 탐험 중!</div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/95 border border-skyjoy-100 p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-skyjoy-100 flex items-center justify-center text-skyjoy-500 shrink-0">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400">Curious Questions ❓</div>
              <div className="font-display text-2xl font-bold text-slate-800">
                {progress.totalQuestionsAsked}
              </div>
              <div className="text-[11px] font-semibold text-skyjoy-500">호기심 질문</div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/95 border border-sage-100 p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-sage-100 flex items-center justify-center text-sage-600 shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400">New Words 📚</div>
              <div className="font-display text-2xl font-bold text-slate-800">
                {progress.masteredWords.length}
              </div>
              <div className="text-[11px] font-semibold text-sage-600">배운 영어 단어</div>
            </div>
          </div>
        </div>

        {/* Next Sticker Progress Bar */}
        {nextLockedSticker && (
          <div className="relative mt-5 rounded-2xl bg-white/85 border border-sunbeam-100 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-1.5">
              <span className="text-slate-700 flex items-center gap-1.5">
                <span>Next Sticker:</span>
                <span className="text-coral-600">
                  {nextLockedSticker.emoji} {nextLockedSticker.name} ({nextLockedSticker.koreanName})
                </span>
              </span>
              <span className="text-sunbeam-500">
                {starsToNext} more stars · 별 {starsToNext}개 더 모으면 열려요!
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-sunbeam-100/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sunbeam-400 via-coral-400 to-coral-500 transition-all duration-500"
                style={{ width: `${Math.max(8, nextProgressPct)}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Interactive 12-Sticker Album Grid */}
      <section className="rounded-[2rem] bg-white border border-coral-100/80 p-6 sm:p-7 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
              <span>✨</span>
              <span>Sticker Album</span>
              <span className="text-sm font-sans font-semibold text-slate-400">스티커 앨범</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              스티커를 눌러보면 Ms. Claire의 응원 메시지를 볼 수 있어요!
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sunbeam-50 border border-sunbeam-200 px-3.5 py-1.5 text-xs font-bold text-sunbeam-500">
            <Star className="w-3.5 h-3.5 fill-sunbeam-400" />
            {unlockedCount} / {stickers.length} Unlocked
          </div>
        </div>

        {/* Selected Sticker Spotlight */}
        {selectedSticker && (
          <div
            className={`mb-5 rounded-3xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center gap-4 transition-all ${
              isStickerUnlocked(selectedSticker)
                ? 'bg-gradient-to-r from-sunbeam-50 via-coral-50/60 to-white border-sunbeam-200'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shrink-0 ${
                isStickerUnlocked(selectedSticker)
                  ? 'bg-white shadow-soft animate-float'
                  : 'bg-slate-200/70 grayscale opacity-55'
              }`}
            >
              {selectedSticker.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-bold text-slate-800">
                  {selectedSticker.name}
                </h3>
                <span className="text-xs font-bold text-slate-500">
                  ({selectedSticker.koreanName})
                </span>
                {isStickerUnlocked(selectedSticker) ? (
                  <span className="rounded-full bg-sage-100 text-sage-600 px-2.5 py-0.5 text-[11px] font-bold">
                    🎉 획득 완료!
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-200 text-slate-600 px-2.5 py-0.5 text-[11px] font-bold">
                    🔒 별 {Math.max(0, selectedSticker.requiredStars - progress.totalStars)}개 더 필요해요
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                {selectedSticker.description}
              </p>
            </div>
          </div>
        )}

        {/* 12-Sticker Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {stickers.map((sticker) => {
            const unlocked = isStickerUnlocked(sticker);
            const remaining = Math.max(0, sticker.requiredStars - progress.totalStars);
            const isSelected = selectedSticker?.id === sticker.id;

            return (
              <button
                key={sticker.id}
                type="button"
                onClick={() => setSelectedStickerId(sticker.id)}
                className={`group relative flex flex-col items-center text-center rounded-3xl p-4 border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-coral-400 ${
                  unlocked
                    ? isSelected
                      ? 'bg-gradient-to-b from-sunbeam-50 to-white border-coral-400 shadow-glow -translate-y-0.5'
                      : 'bg-gradient-to-b from-sunbeam-50/70 via-white to-coral-50/40 border-sunbeam-200 hover:border-coral-300 hover:-translate-y-0.5 shadow-sm'
                    : isSelected
                      ? 'bg-slate-50 border-slate-300 shadow-sm'
                      : 'bg-slate-50/70 border-dashed border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Star requirement chip */}
                <span
                  className={`absolute top-2.5 right-2.5 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    unlocked
                      ? 'bg-sunbeam-100 text-sunbeam-500'
                      : 'bg-slate-200/80 text-slate-500'
                  }`}
                >
                  {unlocked ? '⭐' : <Lock className="w-2.5 h-2.5" />}
                  {sticker.requiredStars}
                </span>

                {/* Sticker Icon */}
                <div
                  className={`relative w-16 h-16 rounded-2xl flex items-center justify-center text-4xl my-2 transition-transform duration-200 group-hover:scale-110 ${
                    unlocked
                      ? 'bg-white shadow-soft ring-4 ring-sunbeam-100/80'
                      : 'bg-slate-200/60'
                  }`}
                >
                  <span
                    className={
                      unlocked
                        ? 'drop-shadow-sm'
                        : 'opacity-25 brightness-0 contrast-50 select-none'
                    }
                    aria-hidden="true"
                  >
                    {sticker.emoji}
                  </span>
                </div>

                {/* Sticker Name */}
                <div
                  className={`font-display text-sm font-bold leading-snug ${
                    unlocked ? 'text-slate-800' : 'text-slate-400'
                  }`}
                >
                  {sticker.name}
                </div>
                <div
                  className={`text-xs font-semibold mt-0.5 ${
                    unlocked ? 'text-coral-500' : 'text-slate-400'
                  }`}
                >
                  {sticker.koreanName}
                </div>

                {!unlocked && (
                  <div className="mt-2 rounded-xl bg-white/90 border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-500 leading-tight">
                    별 {remaining}개 더 모으면 열려요!
                    <span className="block text-[9px] text-slate-400 font-semibold">
                      {remaining} more {remaining === 1 ? 'star' : 'stars'}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Section: Explored Words + Ms. Claire's Memory Notebook */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Words Olivia & Ms. Claire Explored */}
        <section className="rounded-[2rem] bg-white border border-skyjoy-100 p-6 shadow-soft flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
                <span>📚</span>
                <span>Words {studentNameEn} &amp; Ms. Claire Explored</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                함께 탐험하며 익힌 반짝이는 영어 단어들이에요!
              </p>
            </div>
            <span className="rounded-full bg-skyjoy-50 border border-skyjoy-100 px-3 py-1 text-xs font-bold text-skyjoy-500 shrink-0">
              {progress.masteredWords.length} words
            </span>
          </div>

          {progress.masteredWords.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {progress.masteredWords.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-1.5 text-sm font-display font-bold shadow-sm transition-transform hover:-translate-y-0.5 ${
                    WORD_BADGE_COLORS[idx % WORD_BADGE_COLORS.length]
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 opacity-75" />
                  {word}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center rounded-3xl bg-skyjoy-50/50 border border-dashed border-skyjoy-200 p-6">
              <div className="text-3xl mb-2">🌱</div>
              <p className="text-sm font-bold text-slate-700">
                아직 첫 단어를 심는 중이에요!
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Ms. Claire와 첫 대화를 시작하면 멋진 영어 단어 배지가 여기에 모여요.
              </p>
            </div>
          )}
        </section>

        {/* Ms. Claire's Memory Notebook */}
        <section className="rounded-[2rem] bg-gradient-to-br from-sunbeam-50/70 via-white to-coral-50/40 border border-sunbeam-200 p-6 shadow-soft flex flex-col">
          <div className="mb-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
              <span>💛</span>
              <span>Ms. Claire&apos;s Memory Notebook</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Claire 선생님이 소중히 기억하고 있는 {studentNameEn}의 관심사와 최근 탐험 기록이에요.
            </p>
          </div>

          {/* Favorite Things */}
          <div className="mb-5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-coral-600 mb-2">
              <Heart className="w-3.5 h-3.5 fill-coral-400 text-coral-500" />
              {studentNameEn}가 좋아하는 것들 (Favorite Things)
            </div>
            {progress.favoriteThings.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {progress.favoriteThings.map((fav, idx) => (
                  <span
                    key={`${fav}-${idx}`}
                    className="inline-flex items-center gap-1 rounded-full bg-white border border-coral-200 px-3 py-1 text-xs font-bold text-slate-700 shadow-sm"
                  >
                    <span>🌸</span>
                    {fav}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 bg-white/80 rounded-2xl px-3.5 py-2.5 border border-sunbeam-100">
                &ldquo;Tell me your favorite animal, book, or hobby!&rdquo; — 좋아하는 것을 말해주면
                Claire 선생님이 꼭 기억해 둘게요!
              </p>
            )}
          </div>

          {/* Recent Adventures */}
          <div className="flex-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sage-600 mb-2">
              <Compass className="w-3.5 h-3.5" />
              최근 함께한 탐험 (Recent Adventures)
            </div>
            {progress.recentTopics.length > 0 ? (
              <div className="space-y-2">
                {progress.recentTopics.slice(0, 5).map((topic, idx) => {
                  const meta = CATEGORY_META[topic.category];
                  return (
                    <div
                      key={`${topic.title}-${topic.date}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-white/90 border border-sunbeam-100 px-3.5 py-2.5 shadow-sm"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{meta.emoji}</span>
                        <span className="text-xs sm:text-sm font-bold text-slate-700 truncate">
                          {topic.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`hidden sm:inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.pill}`}
                        >
                          {meta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                          <Calendar className="w-3 h-3" />
                          {topic.date}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 bg-white/80 rounded-2xl px-3.5 py-2.5 border border-sunbeam-100">
                오늘의 첫 주제를 선택해서 Ms. Claire와 멋진 탐험 일기를 채워보세요!
              </p>
            )}
          </div>

          {/* Big CTA Button at bottom */}
          <button
            type="button"
            onClick={onStartPractice}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sage-500 to-sage-400 hover:from-sage-600 hover:to-sage-500 text-white font-display font-bold text-base py-3.5 px-5 shadow-soft transition-all duration-200 active:scale-[0.98]"
          >
            <span>🌟 Back to Ms. Claire&apos;s Class!</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </div>
    </div>
  );
};

export default GrowthGarden;
