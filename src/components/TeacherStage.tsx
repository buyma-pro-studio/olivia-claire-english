import React from 'react';
import {
  MapPin,
  Mic,
  RefreshCw,
  Sparkles,
  Square,
  Volume2,
  BookOpen,
  Heart,
  Shirt,
  Palette,
} from 'lucide-react';
import type { CurriculumLevel, DailyTheme, TeacherMood } from '../types';

export interface TeacherStageProps {
  level: CurriculumLevel;
  dayTheme: DailyTheme;
  mood: TeacherMood;
  isSpeaking: boolean;
  isListening: boolean;
  isThinking: boolean;
  lastPraise?: string;
  activeVoiceLabel?: string;
  studentNameEn: string;
  onReplayLast: () => void;
  onStopSpeaking: () => void;
  onCycleDayTheme: () => void;
  hasLastMessage: boolean;
}

const MOOD_META: Record<
  TeacherMood,
  { emoji: string; label: string; korean: string; badgeClass: string }
> = {
  waving: {
    emoji: '👋',
    label: 'Warm Welcome',
    korean: '반갑게 인사 중',
    badgeClass: 'bg-sunbeam-100 text-amber-800 border-amber-200',
  },
  cheering: {
    emoji: '🎉',
    label: 'Cheering You On!',
    korean: '신나게 응원 중',
    badgeClass: 'bg-coral-100 text-coral-600 border-coral-200',
  },
  curious: {
    emoji: '🔍',
    label: 'Super Curious',
    korean: '호기심 반짝',
    badgeClass: 'bg-skyjoy-100 text-sky-700 border-sky-200',
  },
  proud: {
    emoji: '🌟',
    label: 'So Proud!',
    korean: '정말 대견해요',
    badgeClass: 'bg-sunbeam-100 text-amber-800 border-amber-200',
  },
  listening: {
    emoji: '👂',
    label: 'All Ears!',
    korean: '귀 기울여 듣는 중',
    badgeClass: 'bg-skyjoy-100 text-sky-700 border-sky-200',
  },
  thinking: {
    emoji: '💡',
    label: 'Fun Idea Loading',
    korean: '재미있는 질문 생각 중',
    badgeClass: 'bg-sage-100 text-sage-600 border-emerald-200',
  },
};

const WAVE_BAR_CONFIG = [
  { heightClass: 'h-4', delay: '0ms' },
  { heightClass: 'h-6', delay: '120ms' },
  { heightClass: 'h-8', delay: '240ms' },
  { heightClass: 'h-5', delay: '360ms' },
  { heightClass: 'h-7', delay: '480ms' },
];

export const TeacherStage: React.FC<TeacherStageProps> = ({
  level,
  dayTheme,
  mood,
  isSpeaking,
  isListening,
  isThinking,
  lastPraise,
  activeVoiceLabel,
  studentNameEn,
  onReplayLast,
  onStopSpeaking,
  onCycleDayTheme,
  hasLastMessage,
}) => {
  const effectiveMood: TeacherMood = isListening
    ? 'listening'
    : isThinking
      ? 'thinking'
      : mood;
  const moodInfo = MOOD_META[effectiveMood] ?? MOOD_META.waving;

  return (
    <section
      aria-label="Ms. Claire Classroom Stage"
      className="bg-warmcard/95 backdrop-blur-sm rounded-3xl shadow-soft border border-coral-100/90 overflow-hidden"
    >
      {/* Sunlit Boston Classroom Top Ribbon */}
      <div
        className={`relative px-4 pt-4 pb-3 bg-gradient-to-r ${
          dayTheme.gradientClass || 'from-coral-50 via-sunbeam-50 to-skyjoy-50'
        } border-b border-coral-100/60`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-coral-100 shadow-sm text-xs font-bold text-slate-700">
            <MapPin className="w-3.5 h-3.5 text-coral-500 shrink-0" />
            <span>Ms. Claire · Boston, MA 🇺🇸</span>
          </div>

          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 border border-sage-100 text-xs font-bold text-sage-600 shadow-sm"
            title={`${level.label} (${level.lexile})`}
          >
            <BookOpen className="w-3.5 h-3.5 text-sage-500 shrink-0" />
            <span>
              {level.badge} {level.shortLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Portrait & Live Classroom Presence */}
      <div className="p-4 sm:p-5 flex flex-col items-center text-center">
        <div className="relative mb-3.5">
          {/* Warm pulsing speaking halo */}
          {isSpeaking && (
            <div
              aria-hidden="true"
              className="absolute -inset-2.5 rounded-[2rem] bg-gradient-to-tr from-coral-400/35 via-sunbeam-400/35 to-coral-400/35 blur-md animate-pulse"
            />
          )}

          {/* Friendly listening sky-blue halo */}
          {isListening && !isSpeaking && (
            <div
              aria-hidden="true"
              className="absolute -inset-2.5 rounded-[2rem] bg-gradient-to-tr from-skyjoy-400/35 via-skyjoy-100/50 to-skyjoy-400/35 blur-md animate-pulse"
            />
          )}

          {/* Sunlit Classroom Frame */}
          <div
            className={`relative w-44 h-44 sm:w-48 sm:h-48 rounded-[1.75rem] p-1.5 transition-all duration-300 ${
              isSpeaking
                ? 'bg-gradient-to-br from-coral-400 via-sunbeam-400 to-coral-500 shadow-glow'
                : isListening
                  ? 'bg-gradient-to-br from-skyjoy-400 via-skyjoy-500 to-sage-400 shadow-soft'
                  : 'bg-gradient-to-br from-sunbeam-100 via-coral-100 to-sage-100 shadow-soft'
            }`}
          >
            <div className="relative w-full h-full rounded-[1.45rem] overflow-hidden bg-cream">
              <img
                key={dayTheme.portraitUrl}
                src={dayTheme.portraitUrl}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith('claire-teacher.jpg')) {
                    target.src = './assets/claire-teacher.jpg';
                  }
                }}
                alt={`Ms. Claire — ${dayTheme.dayName} ${dayTheme.themeTitle}`}
                className="w-full h-full object-cover object-top transition-all duration-500 hover:scale-[1.03]"
              />

              {/* Subtle sunlit vignette at bottom for legibility */}
              <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-900/35 to-transparent pointer-events-none" />

              {/* Daily Theme Corner Pill */}
              <div
                className={`absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-extrabold shadow-sm backdrop-blur-sm ${dayTheme.pillClass}`}
              >
                <span aria-hidden="true">{dayTheme.badgeEmoji}</span>
                <span>{dayTheme.dayName}</span>
              </div>

              {/* Mood Badge */}
              <div
                className={`absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold shadow-sm backdrop-blur-sm ${moodInfo.badgeClass}`}
              >
                <span aria-hidden="true">{moodInfo.emoji}</span>
                <span>{moodInfo.label}</span>
              </div>
            </div>
          </div>

          {/* Floating sunlit sparkle */}
          <div
            aria-hidden="true"
            className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-sunbeam-100 border-2 border-white shadow-sm flex items-center justify-center animate-float"
          >
            <Sparkles className="w-4 h-4 text-sunbeam-500" />
          </div>
        </div>

        {/* Name & Level Subtitle */}
        <h2 className="font-display text-xl font-bold text-slate-800 tracking-tight">
          Ms. Claire&apos;s Sunlit Classroom
        </h2>
        <p className="text-xs font-medium text-slate-500 mt-0.5">
          {level.koreanLabel} · {level.lexile} · {level.wpmRange}
        </p>

        {/* Active Native Voice Quality Pill */}
        <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-50 border border-sage-200/80 text-[11px] font-bold text-sage-600">
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate max-w-[230px]">
            {activeVoiceLabel || '🇺🇸 보스턴 네이티브 AI 음성 준비됨'}
          </span>
        </div>

        {/* Live Voice Status Strip */}
        <div className="w-full mt-3.5 min-h-[48px] flex items-center justify-center">
          {isSpeaking ? (
            <div className="w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-coral-50 to-sunbeam-50 border border-coral-200/80 shadow-sm animate-popIn">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex items-center gap-1 h-8 px-1"
                  aria-label="Ms. Claire is speaking"
                >
                  {WAVE_BAR_CONFIG.map((bar, idx) => (
                    <span
                      key={idx}
                      style={{ animationDelay: bar.delay }}
                      className={`w-1.5 ${bar.heightClass} rounded-full bg-gradient-to-t from-coral-500 to-sunbeam-400 animate-waveBar origin-center`}
                    />
                  ))}
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-coral-600 leading-tight">
                    Ms. Claire is speaking...
                  </p>
                  <p className="text-[11px] text-slate-500">
                    따뜻한 보스턴 영어로 들려드려요
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onStopSpeaking}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-coral-500 hover:bg-coral-600 active:scale-95 text-white text-xs font-bold shadow-sm transition-all shrink-0"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
              </button>
            </div>
          ) : isListening ? (
            <div className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-2xl bg-skyjoy-50 border border-skyjoy-400/50 text-sky-700 shadow-sm animate-popIn">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-skyjoy-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-skyjoy-500" />
              </span>
              <Mic className="w-4 h-4 text-skyjoy-500 shrink-0" />
              <span className="text-sm font-bold">
                Listening to {studentNameEn}...
              </span>
            </div>
          ) : isThinking ? (
            <div className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-sage-50 border border-sage-100 text-sage-600 animate-popIn">
              <Sparkles className="w-4 h-4 text-sage-500 animate-spin" />
              <span className="text-xs font-bold">
                Ms. Claire is preparing a joyful reply for {studentNameEn}...
              </span>
            </div>
          ) : (
            <div className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-cream border border-coral-100/80">
              <span className="text-xs font-semibold text-slate-600">
                {moodInfo.emoji} {moodInfo.korean}
              </span>
              <button
                type="button"
                onClick={onReplayLast}
                disabled={!hasLastMessage}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  hasLastMessage
                    ? 'bg-white hover:bg-coral-50 text-coral-600 border border-coral-200 shadow-sm active:scale-95'
                    : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Replay Voice</span>
              </button>
            </div>
          )}
        </div>

        {/* Interactive Today's Classroom Theme Card */}
        <button
          type="button"
          onClick={onCycleDayTheme}
          title="Click to preview Monday through Weekend classroom themes!"
          className="group w-full mt-3.5 text-left rounded-2xl p-3.5 bg-cream hover:bg-sunbeam-50/70 border border-coral-100 hover:border-coral-200 transition-all shadow-sm active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-coral-500">
              Today&apos;s Classroom Theme
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 group-hover:text-coral-600 transition-colors">
              <RefreshCw className="w-3 h-3 transition-transform duration-300 group-hover:rotate-180" />
              <span>요일 테마 바꾸기</span>
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                dayTheme.pillClass || 'bg-coral-100 text-coral-600'
              }`}
            >
              <span aria-hidden="true">{dayTheme.badgeEmoji}</span>
              <span>
                {dayTheme.dayName} · {dayTheme.themeTitle}
              </span>
            </span>
            <span className="text-xs font-medium text-slate-500">
              ({dayTheme.koreanDay})
            </span>
          </div>

          {/* Outfit & Classroom Props preview */}
          <div className="mt-2.5 pt-2.5 border-t border-coral-100/70 space-y-1 text-[11.5px] text-slate-600">
            <p className="flex items-start gap-1.5 leading-snug">
              <Shirt className="w-3.5 h-3.5 text-coral-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-700">Outfit:</strong>{' '}
                {dayTheme.outfitStyle}
              </span>
            </p>
            <p className="flex items-start gap-1.5 leading-snug">
              <Palette className="w-3.5 h-3.5 text-sage-500 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-700">Props:</strong>{' '}
                {dayTheme.whiteboardProps}
              </span>
            </p>
          </div>
        </button>

        {/* Claire's Growth Cheer Mini Banner */}
        {lastPraise && lastPraise.trim().length > 0 && (
          <div className="w-full mt-3.5 rounded-2xl p-3.5 bg-gradient-to-r from-sunbeam-50 via-coral-50/70 to-sunbeam-50 border border-sunbeam-400/40 text-left shadow-sm animate-popIn">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-700">
              <Heart className="w-3.5 h-3.5 text-coral-500 fill-coral-400 shrink-0" />
              <span>Claire&apos;s Growth Cheer</span>
            </div>
            <p className="mt-1 text-xs sm:text-[13px] font-semibold text-slate-700 leading-relaxed">
              &ldquo;{lastPraise}&rdquo;
            </p>
            <p className="mt-1 text-[11px] font-medium text-amber-700/80">
              So proud of you, {studentNameEn}! ✨
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default TeacherStage;
