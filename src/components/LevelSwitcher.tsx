import React from 'react';
import { BookOpen, CheckCircle2, Gauge, GraduationCap, Sparkles, Calculator, FlaskConical } from 'lucide-react';
import type { CurriculumLevel, CurriculumLevelId } from '../types';

export interface LevelSwitcherProps {
  currentLevelId: CurriculumLevelId;
  levels: CurriculumLevel[];
  onChangeLevel: (id: CurriculumLevelId) => void;
  compact?: boolean;
}

interface LevelThemeStyle {
  ring: string;
  activeBg: string;
  activeBorder: string;
  pillActive: string;
  badgeBg: string;
  iconBg: string;
  dot: string;
  emoji: string;
}

const LEVEL_STYLES: Record<CurriculumLevelId, LevelThemeStyle> = {
  'grade-3-4': {
    ring: 'focus:ring-coral-400',
    activeBg: 'bg-gradient-to-br from-coral-50 via-white to-sunbeam-50',
    activeBorder: 'border-coral-400 shadow-glow',
    pillActive: 'bg-coral-500 text-white shadow-sm',
    badgeBg: 'bg-coral-100 text-coral-600',
    iconBg: 'bg-coral-100 text-coral-600',
    dot: 'bg-coral-500',
    emoji: '🌱',
  },
  'grade-5-6': {
    ring: 'focus:ring-skyjoy-400',
    activeBg: 'bg-gradient-to-br from-skyjoy-50 via-white to-cream',
    activeBorder: 'border-skyjoy-400 shadow-soft ring-2 ring-skyjoy-200',
    pillActive: 'bg-skyjoy-500 text-white shadow-sm',
    badgeBg: 'bg-skyjoy-100 text-skyjoy-500',
    iconBg: 'bg-skyjoy-100 text-skyjoy-500',
    dot: 'bg-skyjoy-500',
    emoji: '🔭',
  },
  'grade-7': {
    ring: 'focus:ring-sage-400',
    activeBg: 'bg-gradient-to-br from-sage-50 via-white to-cream',
    activeBorder: 'border-sage-400 shadow-soft ring-2 ring-sage-200',
    pillActive: 'bg-sage-500 text-white shadow-sm',
    badgeBg: 'bg-sage-100 text-sage-600',
    iconBg: 'bg-sage-100 text-sage-600',
    dot: 'bg-sage-500',
    emoji: '🚀',
  },
};

const SHORT_KR_LABELS: Record<CurriculumLevelId, string> = {
  'grade-3-4': '미국 3~4학년',
  'grade-5-6': '미국 5~6학년',
  'grade-7': '미국 7학년(중1)',
};

export const LevelSwitcher: React.FC<LevelSwitcherProps> = ({
  currentLevelId,
  levels,
  onChangeLevel,
  compact = false,
}) => {
  if (compact) {
    return (
      <div
        role="radiogroup"
        aria-label="미국 현지 교육과정 레벨 선택"
        className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-white/90 p-1 border border-coral-100 shadow-soft backdrop-blur-sm"
      >
        {levels.map((level) => {
          const isSelected = level.id === currentLevelId;
          const style = LEVEL_STYLES[level.id];

          return (
            <button
              key={level.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeLevel(level.id)}
              className={`group flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 ${style.ring} ${
                isSelected
                  ? style.pillActive
                  : 'text-slate-600 hover:bg-cream hover:text-slate-900'
              }`}
            >
              <span className="text-sm leading-none" aria-hidden="true">
                {style.emoji}
              </span>
              <span className="flex flex-col items-start leading-tight text-left">
                <span className="font-display tracking-tight">{level.shortLabel}</span>
                <span
                  className={`text-[10px] font-medium ${
                    isSelected ? 'text-white/90' : 'text-slate-400'
                  }`}
                >
                  {SHORT_KR_LABELS[level.id] ?? level.koreanLabel}
                </span>
              </span>
              <span
                className={`hidden sm:inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-sunbeam-50 text-sunbeam-500 border border-sunbeam-100'
                }`}
              >
                {level.lexile}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="미국 현지 교육과정 레벨 상세 선택"
      className="grid grid-cols-1 lg:grid-cols-3 gap-4"
    >
      {levels.map((level) => {
        const isSelected = level.id === currentLevelId;
        const style = LEVEL_STYLES[level.id];

        return (
          <button
            key={level.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChangeLevel(level.id)}
            className={`relative flex flex-col text-left rounded-3xl p-5 border-2 transition-all duration-200 focus:outline-none focus:ring-2 ${style.ring} ${
              isSelected
                ? `${style.activeBg} ${style.activeBorder} -translate-y-0.5`
                : 'bg-white border-slate-100 hover:border-coral-200 hover:shadow-soft'
            }`}
          >
            {/* Top row: emoji, badge & selected status */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${style.iconBg}`}
                >
                  {style.emoji}
                </div>
                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.badgeBg}`}
                  >
                    <GraduationCap className="w-3 h-3" />
                    {level.badge}
                  </span>
                  <h4 className="font-display text-lg font-bold text-slate-800 mt-1 leading-tight">
                    {level.label}
                  </h4>
                </div>
              </div>

              {isSelected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-500 text-white px-2.5 py-1 text-[11px] font-bold shrink-0 shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  적용 중
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-500 px-2.5 py-1 text-[11px] font-semibold shrink-0">
                  선택하기
                </span>
              )}
            </div>

            <p className="text-xs font-semibold text-slate-600 mb-1">{level.koreanLabel}</p>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">{level.subtitle}</p>

            {/* Lexile & WPM metrics */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="rounded-2xl bg-sunbeam-50/90 border border-sunbeam-100 px-3 py-2">
                <div className="flex items-center gap-1 text-[10px] font-bold text-sunbeam-500 uppercase tracking-wide">
                  <BookOpen className="w-3 h-3" />
                  Lexile 지수
                </div>
                <div className="text-xs font-extrabold text-slate-800 mt-0.5">{level.lexile}</div>
              </div>
              <div className="rounded-2xl bg-skyjoy-50/90 border border-skyjoy-100 px-3 py-2">
                <div className="flex items-center gap-1 text-[10px] font-bold text-skyjoy-500 uppercase tracking-wide">
                  <Gauge className="w-3 h-3" />
                  말하기 속도
                </div>
                <div className="text-xs font-extrabold text-slate-800 mt-0.5">{level.wpmRange}</div>
              </div>
            </div>

            {/* Learning Goals */}
            <div className="mb-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-coral-500" />
                핵심 성장 목표
              </div>
              <ul className="space-y-1">
                {level.goals.slice(0, 3).map((goal, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 leading-snug">
                    <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${style.dot}`} />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sample Math & Science Topics */}
            <div className="mt-auto pt-3 border-t border-slate-100 space-y-2.5">
              <div>
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 mb-1.5">
                  <Calculator className="w-3.5 h-3.5 text-coral-500" />
                  미국 교과 수학 (Math)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {level.mathTopics.slice(0, 3).map((topic, idx) => (
                    <span
                      key={idx}
                      className="rounded-full bg-coral-50 text-coral-600 border border-coral-100 px-2.5 py-0.5 text-[11px] font-semibold"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 mb-1.5">
                  <FlaskConical className="w-3.5 h-3.5 text-sage-500" />
                  미국 교과 과학 (Science)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {level.scienceTopics.slice(0, 3).map((topic, idx) => (
                    <span
                      key={idx}
                      className="rounded-full bg-sage-50 text-sage-600 border border-sage-100 px-2.5 py-0.5 text-[11px] font-semibold"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default LevelSwitcher;
