import React, { useMemo, useState } from 'react';
import {
  Mail,
  Sparkles,
  Brain,
  Volume2,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  Shield,
  Sliders,
  RotateCcw,
  AlertTriangle,
  BookOpen,
  Star,
  Flame,
  MessageCircleHeart,
  GraduationCap,
  Wallet,
} from 'lucide-react';
import type {
  AIProvider,
  AppSettings,
  BigTechPillar,
  CurriculumLevel,
  CurriculumLevelId,
  GrowthProgress,
  UsageStats,
} from '../types';
import { LevelSwitcher } from './LevelSwitcher';
import { CostEstimator, type CostEstimatorProps } from './CostEstimator';
import {
  clearCachedAvatarVideos,
  generateRealHumanVideoLoop,
  saveCachedAvatarVideo,
  type AvatarVideoState,
} from '../services/videoAvatarEngine';

import type { AutoUpdateStatus } from '../services/autoUpdater';

export interface ParentDashboardProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  progress: GrowthProgress;
  usage: UsageStats;
  levels: CurriculumLevel[];
  currentLevelId: CurriculumLevelId;
  onChangeLevel: (id: CurriculumLevelId) => void;
  availableVoices: SpeechSynthesisVoice[];
  topics: import('../types').TopicCard[];
  activeTopicId: string;
  onStartKidVideoCall: (topicOrCustom: import('../types').TopicCard | string) => void;
  onTestVoice: () => void;
  onDesignBostonVoice?: () => Promise<{ voiceId: string; playedPreview: boolean; error?: string }>;
  onVideosUpdated?: () => void;
  onResetProgress: () => void;
  costSummary: CostEstimatorProps['costSummary'];
  costPresets: CostEstimatorProps['presets'];
  autoUpdateStatus?: AutoUpdateStatus;
  onManualCheckUpdate?: () => Promise<void>;
  onForceRefreshApp?: () => void;
}

interface PillarMeta {
  id: BigTechPillar;
  title: string;
  englishTitle: string;
  description: string;
  emoji: string;
  barClass: string;
  badgeClass: string;
}

const BIG_TECH_PILLAR_LIST: PillarMeta[] = [
  {
    id: 'socratic',
    title: '소크라테스 문답',
    englishTitle: 'Socratic Questioning',
    description: '정답을 바로 알려주지 않고 “왜 그렇게 생각했어?” 질문으로 스스로 깨닫는 힘',
    emoji: '💡',
    barClass: 'from-coral-400 to-coral-500',
    badgeClass: 'bg-coral-50 text-coral-600 border-coral-100',
  },
  {
    id: 'first-principles',
    title: '제1원리 사고',
    englishTitle: 'First-Principles Thinking',
    description: '복잡한 수학·과학 개념을 가장 기초 원리부터 쪼개어 본질을 이해하는 힘',
    emoji: '🧩',
    barClass: 'from-skyjoy-400 to-skyjoy-500',
    badgeClass: 'bg-skyjoy-50 text-skyjoy-500 border-skyjoy-100',
  },
  {
    id: 'maker',
    title: '메이커·기획력',
    englishTitle: 'Maker & Builder Mindset',
    description: '배운 지식을 바탕으로 나만의 아이디어·실험·이야기를 직접 설계하는 창의력',
    emoji: '🛠️',
    barClass: 'from-sunbeam-400 to-sunbeam-500',
    badgeClass: 'bg-sunbeam-50 text-sunbeam-500 border-sunbeam-100',
  },
  {
    id: 'evidence',
    title: '데이터·근거 추론',
    englishTitle: 'Evidence-Based Reasoning',
    description: '관찰과 구체적인 근거를 들어 영어로 논리정연하게 설명하는 습관',
    emoji: '📊',
    barClass: 'from-sage-400 to-sage-500',
    badgeClass: 'bg-sage-50 text-sage-600 border-sage-100',
  },
];

interface ProviderOption {
  id: AIProvider;
  title: string;
  priceTag: string;
  subtitle: string;
  badge?: string;
  emoji: string;
}

const PROVIDER_OPTIONS: ProviderOption[] = [
  {
    id: 'demo',
    title: '무료 체험 모드',
    priceTag: '₩0',
    subtitle: 'API 키 없이 기본 대화를 가볍게 체험해 볼 수 있어요.',
    emoji: '🎈',
  },
  {
    id: 'gemini',
    title: 'Gemini 실시간 원어민 AI',
    priceTag: '월 0~8,500원 · 추천!',
    subtitle: '올리비아가 어떤 주제로 바꿔 말해도 즉시 호응하며 보스턴 원어민 목소리로 대화해요.',
    badge: '실시간 티키타카 필수',
    emoji: '✨',
  },
  {
    id: 'openai',
    title: 'OpenAI gpt-4o-mini',
    priceTag: '월 1,800~6,500원',
    subtitle: '자연스러운 영어 대화에 더해, 원하시면 프리미엄 Coral 원어민 음성도 켜실 수 있어요.',
    emoji: '🎙️',
  },
];

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  settings,
  onUpdateSettings,
  progress,
  usage,
  levels,
  currentLevelId,
  onChangeLevel,
  availableVoices,
  topics,
  activeTopicId,
  onStartKidVideoCall,
  onTestVoice,
  onDesignBostonVoice,
  onVideosUpdated,
  onResetProgress,
  costSummary,
  costPresets,
  autoUpdateStatus,
  onManualCheckUpdate,
  onForceRefreshApp,
}) => {
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [designingVoice, setDesigningVoice] = useState(false);
  const [voiceDesignMsg, setVoiceDesignMsg] = useState<string | null>(null);
  const [selectedSetupTopicId, setSelectedSetupTopicId] = useState(activeTopicId);
  const [customSetupTopic, setCustomSetupTopic] = useState('');
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [includeKeyInPhoneLink, setIncludeKeyInPhoneLink] = useState(false);
  const [videoGenBusy, setVideoGenBusy] = useState<AvatarVideoState | null>(null);
  const [videoGenMsg, setVideoGenMsg] = useState<string | null>(null);

  const sortedVoices = useMemo(() => {
    const usVoices = availableVoices.filter((v) => v.lang.toLowerCase().startsWith('en-us'));
    const otherEnVoices = availableVoices.filter(
      (v) => v.lang.toLowerCase().startsWith('en') && !v.lang.toLowerCase().startsWith('en-us'),
    );
    const otherVoices = availableVoices.filter((v) => !v.lang.toLowerCase().startsWith('en'));
    return { usVoices, otherEnVoices, otherVoices };
  }, [availableVoices]);

  const maxPillarCount = Math.max(
    5,
    ...BIG_TECH_PILLAR_LIST.map((p) => progress.pillarCounts[p.id] ?? 0),
  );

  const updateField = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    onUpdateSettings({
      ...settings,
      [key]: value,
    });
  };

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
  };

  return (
    <div className="space-y-7 pb-10 animate-popIn">
      {/* Top Parent Welcome Banner */}
      <section className="rounded-[2rem] bg-gradient-to-br from-coral-50 via-white to-sage-50 border border-coral-100 p-6 sm:p-7 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-coral-100 px-3 py-1 text-xs font-bold text-coral-600 shadow-sm mb-2">
              <MessageCircleHeart className="w-3.5 h-3.5" />
              부모님 전용 관리 &amp; 성장 리포트
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
              {settings.studentNameKr} ({settings.studentNameEn}) 부모님 대시보드 🌷
            </h1>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              아이의 영어 사고력 성장 과정을 한눈에 살피고, 미국 현지 교육과정 레벨과 AI·음성·예산
              설정을 쉽고 안전하게 조절할 수 있어요.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/95 border border-sunbeam-100 px-3.5 py-2.5 text-center shadow-sm">
              <Star className="w-4 h-4 text-sunbeam-500 fill-sunbeam-400 mx-auto mb-0.5" />
              <div className="font-display text-lg font-bold text-slate-800">{progress.totalStars}</div>
              <div className="text-[10px] font-bold text-slate-400">총 별</div>
            </div>
            <div className="rounded-2xl bg-white/95 border border-coral-100 px-3.5 py-2.5 text-center shadow-sm">
              <Flame className="w-4 h-4 text-coral-500 mx-auto mb-0.5" />
              <div className="font-display text-lg font-bold text-slate-800">{progress.streakDays}일</div>
              <div className="text-[10px] font-bold text-slate-400">연속 출석</div>
            </div>
            <div className="rounded-2xl bg-white/95 border border-sage-100 px-3.5 py-2.5 text-center shadow-sm">
              <BookOpen className="w-4 h-4 text-sage-500 mx-auto mb-0.5" />
              <div className="font-display text-lg font-bold text-slate-800">
                {progress.masteredWords.length}개
              </div>
              <div className="text-[10px] font-bold text-slate-400">익힌 단어</div>
            </div>
          </div>
        </div>

        {/* Instant 1-Second API Key Connection Status Bar */}
        <div
          className={`mt-4 rounded-2xl px-4 py-3 border flex flex-wrap items-center justify-between gap-2.5 text-xs ${
            settings.geminiApiKey.trim() || settings.openaiApiKey.trim()
              ? 'bg-emerald-50/90 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            <KeyRound className="w-4 h-4 shrink-0" />
            {settings.geminiApiKey.trim() ? (
              <span>
                🟢 실시간 Gemini AI 키 연결됨 (끝자리{' '}
                <code className="bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                  ...{settings.geminiApiKey.trim().slice(-4)}
                </code>
                ) · 자유주제 티키타카 작동 중!
              </span>
            ) : settings.openaiApiKey.trim() ? (
              <span>🟢 실시간 OpenAI 키 연결됨 · 자유주제 티키타카 작동 중!</span>
            ) : (
              <span>
                🟠 이 기기에는 아직 Gemini API 키가 입력되지 않았어요 (현재 체험 모드)
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              if (settings.provider === 'demo') {
                updateField('provider', 'gemini');
              }
              document.getElementById('ai-key-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-3.5 py-1.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white font-extrabold shadow-sm transition shrink-0"
          >
            {settings.geminiApiKey.trim() ? '🔑 키 확인·변경하기 ↓' : '🔑 Gemini 키 지금 입력하기 ↓'}
          </button>
        </div>
      </section>

      {/* SECTION 0: Parent Phone 10-Second Setup -> Olivia Face-to-Face Call Handoff */}
      <section className="rounded-[2rem] bg-gradient-to-br from-coral-50 via-sunbeam-50/70 to-white border-2 border-coral-200 p-6 sm:p-7 shadow-soft space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-500 text-white px-3 py-1 text-xs font-extrabold shadow-sm mb-2">
              📱 부모님 핸드폰 10초 수업 세팅 → 올리비아 화상통화
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800">
              오늘 지안이가 선생님 얼굴 보며 대화할 주제 세팅하기
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              치이카와·만화·읽은 책 등 오늘의 주제를 고르거나 직접 적은 뒤, 바로 화상통화를 열거나 아이패드로 링크를 보내세요!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Quick Topic Picker or Custom Input */}
          <div className="space-y-2.5 bg-white/95 rounded-2xl p-4 border border-coral-100">
            <label className="block text-xs font-extrabold text-slate-700">
              1️⃣ 오늘의 대화 주제 선택 (또는 자유 주제 직접 입력)
            </label>
            <select
              value={selectedSetupTopicId}
              onChange={(e) => {
                setSelectedSetupTopicId(e.target.value);
                setCustomSetupTopic('');
              }}
              className="w-full rounded-xl bg-cream border border-orange-200 px-3 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-coral-400"
            >
              <optgroup label="🦄 상상력 · 치이카와 · 만화 · 책 · 역할놀이">
                {topics
                  .filter((t) => t.category === 'imagination')
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.emoji} {t.koreanTitle} ({t.title})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="🌟 올리비아 일상 수다">
                {topics
                  .filter((t) => t.category === 'olivia-pick')
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.emoji} {t.koreanTitle}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="🔢 미국 현지 수학 / 🔬 과학">
                {topics
                  .filter((t) => t.category === 'math' || t.category === 'science')
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.emoji} [{t.levelId}] {t.koreanTitle}
                    </option>
                  ))}
              </optgroup>
            </select>

            <input
              type="text"
              value={customSetupTopic}
              onChange={(e) => setCustomSetupTopic(e.target.value)}
              placeholder="직접 입력 (예: 치이카와 우사기 모험, 오늘 읽은 마법 책...)"
              className="w-full rounded-xl bg-white border border-coral-200 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-coral-400 focus:ring-2 focus:ring-coral-100"
            />
          </div>

          {/* Native Speed & Hands-Free Call Settings */}
          <div className="space-y-3 bg-white/95 rounded-2xl p-4 border border-coral-100">
            <div className="text-xs font-extrabold text-slate-700">
              2️⃣ 원어민 말하기 속도 &amp; 자동 이어말하기
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateField('nativeSpeedPreset', 'natural')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  settings.nativeSpeedPreset === 'natural'
                    ? 'bg-coral-50 border-coral-400 text-coral-700 shadow-sm'
                    : 'bg-cream border-slate-200 text-slate-600'
                }`}
              >
                <div className="text-xs font-extrabold">🇺🇸 자연 원어민 속도</div>
                <div className="text-[10.5px] opacity-80">145~165 WPM (추천)</div>
              </button>
              <button
                type="button"
                onClick={() => updateField('nativeSpeedPreset', 'fast-native')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  settings.nativeSpeedPreset === 'fast-native'
                    ? 'bg-coral-50 border-coral-400 text-coral-700 shadow-sm'
                    : 'bg-cream border-slate-200 text-slate-600'
                }`}
              >
                <div className="text-xs font-extrabold">⚡ 빠른 보스턴 네이티브</div>
                <div className="text-[10.5px] opacity-80">165~185 WPM (현지 실전)</div>
              </button>
            </div>

            <label className="flex items-center justify-between gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
              <span>🎙️ 선생님 말씀 끝나면 지안이 마이크 자동 켜기 (핸즈프리)</span>
              <input
                type="checkbox"
                checked={settings.handsFreeMode}
                onChange={(e) => updateField('handsFreeMode', e.target.checked)}
                className="h-4 w-4 rounded accent-coral-500 cursor-pointer"
              />
            </label>

            {/* Big Tech Education Intensity Selector (User-selectable!) */}
            <div className="pt-2 border-t border-coral-100 space-y-2">
              <div className="text-xs font-extrabold text-slate-700">
                3️⃣ 글로벌 빅테크 자녀 교육 방식 적용 수준 (아이 흥미 맞춤!)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    {
                      id: 'off',
                      title: '🎈 재미·공감 100%',
                      desc: '빅테크 질문 끔 · 순수 수다',
                    },
                    {
                      id: 'gentle-5',
                      title: '🌟 5:1 자연 티키타카',
                      desc: '5번 수다 중 1번만 (추천 ⭐)',
                    },
                    {
                      id: 'balanced-3',
                      title: '💡 3:1 균형 탐구',
                      desc: '3번 대화마다 1번 질문',
                    },
                    {
                      id: 'every-turn',
                      title: '🚀 매 턴 심화 사고력',
                      desc: '수학·과학 집중 훈련용',
                    },
                  ] as const
                ).map((opt) => {
                  const active = (settings.bigTechEduLevel ?? 'gentle-5') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('bigTechEduLevel', opt.id)}
                      className={`p-2 rounded-xl border text-left transition ${
                        active
                          ? 'bg-sunbeam-50 border-amber-400 text-amber-900 shadow-sm'
                          : 'bg-cream border-slate-200 text-slate-600 hover:bg-white'
                      }`}
                    >
                      <div className="text-[11.5px] font-extrabold">{opt.title}</div>
                      <div className="text-[10px] opacity-80">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {settings.geminiApiKey.trim() && (
              <label className="flex items-center justify-between gap-2 text-[11px] font-bold text-sage-700 bg-sage-50 rounded-xl px-2.5 py-2 border border-sage-200 cursor-pointer">
                <span>🔑 링크 복사 시 내 Gemini API 키도 내 휴대폰으로 함께 옮기기 (타인 공유 금지)</span>
                <input
                  type="checkbox"
                  checked={includeKeyInPhoneLink}
                  onChange={(e) => setIncludeKeyInPhoneLink(e.target.checked)}
                  className="h-4 w-4 rounded accent-sage-500 cursor-pointer shrink-0"
                />
              </label>
            )}
          </div>
        </div>

        {/* Big Launch & iPad Share Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => {
              const trimmed = customSetupTopic.trim();
              if (trimmed) {
                onStartKidVideoCall(trimmed);
              } else {
                const found = topics.find((t) => t.id === selectedSetupTopicId) ?? topics[0];
                onStartKidVideoCall(found);
              }
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-coral-500 to-coral-400 hover:from-coral-600 hover:to-coral-500 text-white font-display font-bold text-base shadow-md transition active:scale-[0.98]"
          >
            <span>📹 지금 바로 올리비아 화상 수업 시작하기!</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const baseUrl = `${window.location.origin}${window.location.pathname}`;
              const params = new URLSearchParams();
              params.set('mode', 'call');
              params.set('level', currentLevelId);
              params.set('speed', settings.nativeSpeedPreset);
              if (customSetupTopic.trim()) {
                params.set('custom', customSetupTopic.trim());
              } else {
                params.set('topic', selectedSetupTopicId);
              }
              let shareUrl = `${baseUrl}?${params.toString()}`;
              if (includeKeyInPhoneLink && settings.geminiApiKey.trim()) {
                // URL #hash fragment stays 100% client-side (never sent to servers) and is immediately wiped after import
                shareUrl += `#gk=${encodeURIComponent(settings.geminiApiKey.trim())}`;
              }
              void navigator.clipboard?.writeText(shareUrl);
              setCopiedShareLink(true);
              window.setTimeout(() => setCopiedShareLink(false), 3500);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white hover:bg-skyjoy-50 text-sky-700 border-2 border-skyjoy-200 font-bold text-sm transition shrink-0"
          >
            <span>{copiedShareLink ? '✅ 아이패드 전송용 링크 복사됨!' : '🔗 아이패드로 세팅 링크 복사'}</span>
          </button>
        </div>
        {/* Automatic Mobile Update Status Strip */}
        {autoUpdateStatus && (
          <div className="rounded-2xl bg-white/95 border border-sage-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-100 text-sage-700 font-extrabold">
                🔄 자동 업데이트 ON
              </span>
              <span className="font-bold text-slate-700">
                현재 버전: <code className="text-coral-600">{autoUpdateStatus.currentLabel}</code>
              </span>
              <span className="text-slate-500">
                {autoUpdateStatus.state === 'checking'
                  ? '· 최신 버전 확인 중...'
                  : autoUpdateStatus.state === 'updating'
                    ? '· ✨ 새 버전 자동 적용 중!'
                    : autoUpdateStatus.state === 'waiting-idle'
                      ? '· 새 버전 대기 중 (대화 끝나면 자동 반영)'
                      : '· 앱을 열 때마다 자동으로 최신 버전이 반영돼요'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {onManualCheckUpdate && (
                <button
                  type="button"
                  onClick={() => {
                    void onManualCheckUpdate();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-sage-50 hover:bg-sage-100 text-sage-700 border border-sage-200 font-bold transition"
                >
                  최신 확인
                </button>
              )}
              {onForceRefreshApp && (
                <button
                  type="button"
                  onClick={onForceRefreshApp}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
                >
                  캐시 비우고 새로고침
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 1: Ms. Claire's Growth Letter & Weekly Learning Report */}
      <section className="rounded-[2rem] bg-white border border-coral-100/80 p-6 sm:p-7 shadow-soft space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-coral-100 text-coral-600 flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-800">
              1. Ms. Claire의 성장 편지 &amp; 주간 학습 리포트
            </h2>
            <p className="text-xs text-slate-500">
              {settings.studentNameKr}({settings.studentNameEn})가 수업 중 보여준 호기심과 사고력 성장을 정리했어요.
            </p>
          </div>
        </div>

        {/* Warm Letter from Ms. Claire */}
        <div className="rounded-3xl bg-gradient-to-br from-sunbeam-50/80 via-cream to-coral-50/50 border border-sunbeam-200/80 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold text-coral-600 mb-2">
            <span>💌</span>
            <span>From Ms. Claire (미국 동부 홈스쿨링 담임 선생님)</span>
          </div>
          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
            {progress.weeklyNoteForParents ||
              `${settings.studentNameKr}(${settings.studentNameEn}) 부모님, 안녕하세요! Ms. Claire입니다. ${settings.studentNameEn}는 틀리는 것을 두려워하지 않고 스스로 질문하며 영어로 생각을 표현하는 멋진 탐험가예요. 오늘도 작은 호기심을 함께 칭찬해 주세요! 💛`}
          </p>
        </div>

        {/* 4 Big Tech Pillars Progress Bars */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-base font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sunbeam-500" />
              글로벌 빅테크 수장 자녀 교육 4대 역량 리포트
            </h3>
            <span className="text-xs text-slate-400 font-semibold">
              총 누적 대화 {progress.totalConversations}회 · 호기심 질문 {progress.totalQuestionsAsked}회
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BIG_TECH_PILLAR_LIST.map((pillar) => {
              const count = progress.pillarCounts[pillar.id] ?? 0;
              const widthPct = Math.min(100, Math.round((count / maxPillarCount) * 100));

              return (
                <div
                  key={pillar.id}
                  className="rounded-2xl bg-cream/70 border border-slate-100 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg">{pillar.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-800 truncate">
                          {pillar.title}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-400">
                          {pillar.englishTitle}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold shrink-0 ${pillar.badgeClass}`}
                    >
                      {count}회 훈련
                    </span>
                  </div>

                  <div className="h-2.5 w-full rounded-full bg-white border border-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${pillar.barClass} transition-all duration-500`}
                      style={{ width: `${Math.max(count > 0 ? 10 : 4, widthPct)}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-500 leading-snug">{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Topics & Mastered Vocab */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="rounded-2xl bg-skyjoy-50/40 border border-skyjoy-100 p-4">
            <div className="text-xs font-bold text-skyjoy-500 mb-2">📚 최근 탐험한 주제</div>
            {progress.recentTopics.length > 0 ? (
              <ul className="space-y-1.5">
                {progress.recentTopics.slice(0, 4).map((topic, idx) => (
                  <li
                    key={`${topic.title}-${idx}`}
                    className="flex items-center justify-between gap-2 text-xs text-slate-700 bg-white/90 rounded-xl px-3 py-2 border border-skyjoy-100/70"
                  >
                    <span className="font-bold truncate">{topic.title}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{topic.date}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">아직 기록된 주제가 없어요. 첫 수업을 시작해 보세요!</p>
            )}
          </div>

          <div className="rounded-2xl bg-sage-50/40 border border-sage-100 p-4">
            <div className="text-xs font-bold text-sage-600 mb-2">
              🌱 습득한 핵심 영어 단어 ({progress.masteredWords.length}개)
            </div>
            {progress.masteredWords.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {progress.masteredWords.slice(0, 16).map((word, idx) => (
                  <span
                    key={`${word}-${idx}`}
                    className="rounded-full bg-white border border-sage-200 px-2.5 py-1 text-xs font-bold text-sage-600"
                  >
                    {word}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">대화를 나누며 새 단어를 배우면 자동으로 정리됩니다.</p>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: US Curriculum Level Selection */}
      <section className="rounded-[2rem] bg-white border border-skyjoy-100 p-6 sm:p-7 shadow-soft space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-skyjoy-100 text-skyjoy-500 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-800">
              2. 미국 현지 교육과정 레벨 선택
            </h2>
            <p className="text-xs text-slate-500">
              레벨을 바꾸면 Ms. Claire의 어휘 난이도(Lexile), 말하기 속도(WPM), 수학·과학 주제가 즉시 맞춰집니다.
            </p>
          </div>
        </div>

        <LevelSwitcher
          currentLevelId={currentLevelId}
          levels={levels}
          onChangeLevel={onChangeLevel}
        />
      </section>

      {/* SECTION 3: AI Brain & US East Coast Voice Settings */}
      <section
        id="ai-key-section"
        className="rounded-[2rem] bg-white border border-sunbeam-200/80 p-6 sm:p-7 shadow-soft space-y-6 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sunbeam-100 text-sunbeam-500 flex items-center justify-center shrink-0">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-800">
              3. AI 두뇌 &amp; 미국 동부 목소리 설정 (초보자 친화)
            </h2>
            <p className="text-xs text-slate-500">
              어려운 설정 없이 원하는 AI 두뇌를 고르고 API 키만 넣으면 바로 살아있는 영어 선생님이 됩니다.
            </p>
          </div>
        </div>

        {/* Provider Radio Cards */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2.5">
            AI 대화 두뇌 선택 (클릭해서 전환)
          </label>
          <div role="radiogroup" aria-label="AI 대화 두뇌 선택" className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {PROVIDER_OPTIONS.map((option) => {
              const selected = settings.provider === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => updateField('provider', option.id)}
                  className={`relative text-left rounded-3xl p-4 border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-coral-400 ${
                    selected
                      ? 'bg-gradient-to-br from-coral-50/80 via-white to-sunbeam-50/70 border-coral-400 shadow-soft'
                      : 'bg-cream/50 border-slate-100 hover:border-coral-200 hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-2xl leading-none">{option.emoji}</span>
                    {selected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-coral-500 text-white px-2.5 py-0.5 text-[11px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        선택됨
                      </span>
                    ) : option.badge ? (
                      <span className="rounded-full bg-sage-100 text-sage-600 px-2.5 py-0.5 text-[10px] font-bold">
                        {option.badge}
                      </span>
                    ) : null}
                  </div>
                  <div className="font-display text-base font-bold text-slate-800">{option.title}</div>
                  <div className="text-xs font-extrabold text-sage-600 mt-0.5">{option.priceTag}</div>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{option.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* API Key Inputs (Always visible for Gemini/Demo so parents never have to hunt for it!) */}
        <div className="rounded-3xl bg-cream border border-sunbeam-200/80 p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <KeyRound className="w-5 h-5 text-coral-500 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-800">개인 API 키 안전 보관 안내:</strong> 입력하신 키는
              외부 서버로 절대 저장되지 않으며, 오직 지금 사용 중인 브라우저의 로컬 저장소
              (<code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-[11px]">localStorage</code>)에만
              보관됩니다.{' '}
              {settings.provider === 'demo' && (
                <strong className="text-coral-600">
                  아래 칸에 Gemini 키를 붙여넣기만 하면 자동으로 실시간 대화 모드로 전환돼요!
                </strong>
              )}
            </div>
          </div>

          {settings.provider !== 'openai' && (
            <div className="space-y-2.5">
              <label
                htmlFor="gemini-api-key"
                className="flex items-center justify-between gap-2 text-xs font-bold text-slate-700"
              >
                <span>Google Gemini API 키 (무료 발급 가능 · 입력 즉시 자동 저장)</span>
                {settings.geminiApiKey.trim() && (
                  <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full text-[11px] font-extrabold">
                    ✅ 저장 완료
                  </span>
                )}
              </label>
                <div className="relative flex items-center">
                  <input
                    id="gemini-api-key"
                    type={showGeminiKey ? 'text' : 'password'}
                    value={settings.geminiApiKey}
                    onChange={(e) => {
                      const val = e.target.value.trim();
                      onUpdateSettings({
                        ...settings,
                        geminiApiKey: val,
                        provider: val ? 'gemini' : settings.provider,
                        ttsMode: val ? 'auto' : settings.ttsMode,
                      });
                    }}
                    placeholder="AIza... 로 시작하는 Gemini API 키를 붙여넣어 주세요"
                    className="w-full rounded-2xl bg-white border border-slate-200 focus:border-coral-400 focus:ring-2 focus:ring-coral-100 px-4 py-3 pr-12 text-sm text-slate-800 outline-none transition"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey((v) => !v)}
                    aria-label={showGeminiKey ? 'API 키 숨기기' : 'API 키 보기'}
                    className="absolute right-3 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  >
                    {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="rounded-2xl bg-white/90 border border-sage-100 p-3.5 text-xs text-slate-600 space-y-1">
                  <div className="font-bold text-sage-600 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    초보자용 1분 무료 발급 가이드 (Google AI Studio)
                  </div>
                  <p>
                    1단계: 구글에서 <strong>Google AI Studio (aistudio.google.com)</strong>에 접속해
                    구글 계정으로 로그인하세요.
                  </p>
                  <p>
                    2단계: 왼쪽 메뉴의 <strong>&ldquo;Get API key&rdquo; → &ldquo;Create API key&rdquo;</strong>를
                    눌러 키를 복사한 뒤 위 입력칸에 붙여넣으면 끝입니다!
                  </p>
                </div>

                {/* Gemini 3.8 Flash Native East Coast TTS Toggle */}
                <label className="flex items-start justify-between gap-3 rounded-2xl bg-white border border-sage-200 p-4 cursor-pointer hover:border-sage-400 transition">
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      🎙️ Gemini 3.8 Flash 보스턴 네이티브 연기형 AI 음성 (강력 추천!)
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      또박또박 낭독체가 아닌 <strong>호흡·웃음·연음이 살아있는 진짜 미국 동부 교사 억양</strong>으로
                      말해요! 무료 구간 ₩0, 유료 전환 시에도 월 약 ₩2,500~₩3,500 수준입니다.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.ttsMode === 'auto' || settings.ttsMode === 'gemini-tts'}
                    onChange={(e) =>
                      updateField('ttsMode', e.target.checked ? 'auto' : 'browser')
                    }
                    className="mt-1 h-5 w-5 rounded accent-sage-500 shrink-0 cursor-pointer"
                  />
                </label>

                {/* Gemini 3.8 Studio Voice Picker (Verified HTTP 200!) */}
                <div className="rounded-2xl bg-white border border-sage-200 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-slate-800">
                      🎙️ Ms. Claire 보스턴 네이티브 성우 보이스 선택 (Gemini 3.8 Flash TTS)
                    </div>
                    <button
                      type="button"
                      onClick={onTestVoice}
                      className="px-3 py-1.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white text-[11px] font-bold transition"
                    >
                      🔊 지금 목소리 듣기
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { id: 'Laomedeia', label: 'Laomedeia', desc: '발랄·경쾌 ⭐' },
                      { id: 'Aoede', label: 'Aoede', desc: '산뜻·자연' },
                      { id: 'Zephyr', label: 'Zephyr', desc: '밝고 또렷' },
                      { id: 'Leda', label: 'Leda', desc: '젊고 생동감' },
                      { id: 'Sulafat', label: 'Sulafat', desc: '따뜻·다정' },
                    ].map((v) => {
                      const active =
                        !settings.geminiCustomVoiceId &&
                        (settings.geminiPrebuiltVoice || 'Laomedeia') === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({
                              ...settings,
                              geminiPrebuiltVoice: v.id,
                              geminiCustomVoiceId: '',
                              ttsMode: 'auto',
                            })
                          }
                          className={`p-2 rounded-xl border text-center transition ${
                            active
                              ? 'bg-sage-500 text-white border-sage-500 shadow-sm'
                              : 'bg-cream hover:bg-sage-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <div className="text-xs font-extrabold">{v.label}</div>
                          <div className={`text-[10px] ${active ? 'text-white/90' : 'text-slate-500'}`}>
                            {v.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Real-Human Moving Video Studio (Gemini Omni 1.2 Flash or Custom MP4 Upload) */}
                <div className="rounded-2xl bg-gradient-to-br from-skyjoy-50 via-white to-coral-50 border border-skyjoy-200 p-4 space-y-3">
                  <div>
                    <div className="text-xs font-extrabold text-slate-800">
                      🎬 실제 사람처럼 움직이는 Ms. Claire 화상 영상 스튜디오 (선택 업그레이드)
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      기본으로도 <strong>자연스러운 다중 실사 제스처 포즈</strong>가 매끄럽게 전환되며,
                      아래 버튼으로 <strong>Gemini Omni AI 5초 실제 동영상 루프</strong>를 생성하거나
                      직접 만든 짧은 MP4 영상을 올리면 실제 화상통화처럼 자연스럽게 움직입니다! (기기 저장 · 재생 비용 ₩0)
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(
                      [
                        { state: 'talking' as AvatarVideoState, label: '🗣️ 자연 제스처 말하기' },
                        { state: 'listening' as AvatarVideoState, label: '👂 고개 끄덕 경청' },
                        { state: 'cheering' as AvatarVideoState, label: '👏 활짝 웃으며 박수' },
                      ]
                    ).map((item) => (
                      <div
                        key={item.state}
                        className="rounded-xl bg-white border border-slate-200 p-2.5 space-y-1.5"
                      >
                        <div className="text-xs font-bold text-slate-700">{item.label}</div>
                        <button
                          type="button"
                          disabled={videoGenBusy !== null || !settings.geminiApiKey.trim()}
                          onClick={async () => {
                            setVideoGenBusy(item.state);
                            setVideoGenMsg(null);
                            const res = await generateRealHumanVideoLoop({
                              apiKey: settings.geminiApiKey,
                              state: item.state,
                              referencePortraitUrl: './assets/claire-teacher.jpg',
                              onStatus: (m) => setVideoGenMsg(m),
                            });
                            setVideoGenBusy(null);
                            if (res.ok) {
                              setVideoGenMsg(`✅ "${item.label}" 실제 영상이 저장되었어요! 화상 대화에서 바로 움직입니다.`);
                              onVideosUpdated?.();
                            } else if (res.error) {
                              setVideoGenMsg(`ℹ️ ${res.error}`);
                            }
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                            settings.geminiApiKey.trim() && videoGenBusy === null
                              ? 'bg-skyjoy-500 hover:bg-skyjoy-600 text-white'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {videoGenBusy === item.state ? 'AI 영상 생성 중...' : '✨ AI 영상 생성'}
                        </button>
                        <label className="block w-full text-center px-2 py-1 rounded-lg bg-cream hover:bg-coral-50 border border-orange-200 text-[10.5px] font-bold text-slate-600 cursor-pointer">
                          📁 MP4 직접 올리기
                          <input
                            type="file"
                            accept="video/mp4,video/webm"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              await saveCachedAvatarVideo(item.state, file);
                              setVideoGenMsg(`✅ "${item.label}" MP4 영상이 적용되었어요!`);
                              onVideosUpdated?.();
                            }}
                          />
                        </label>
                      </div>
                    ))}
                  </div>

                  {videoGenMsg && (
                    <div className="text-[11px] font-bold text-slate-700 bg-white/90 rounded-xl px-3 py-2 border border-skyjoy-100">
                      {videoGenMsg}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={async () => {
                        await clearCachedAvatarVideos();
                        setVideoGenMsg('기본 실사 제스처 포즈 모드로 초기화했어요.');
                        onVideosUpdated?.();
                      }}
                      className="text-[11px] font-bold text-slate-400 hover:text-slate-600 underline"
                    >
                      저장된 영상 초기화
                    </button>
                  </div>
                </div>

                {/* Gemini 3.8 Voice Design: 1-Click Custom Boston Claire Persona */}
                {onDesignBostonVoice && (
                  <div className="rounded-2xl bg-gradient-to-r from-sage-50 to-skyjoy-50 border border-sage-200 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-slate-800">
                          ✨ Ms. Claire 보스턴 전용 원어민 목소리 생성 (Gemini 3.8 Voice Design)
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          한 번 생성하면 1년간 유지되는 28세 보스턴 초등 교사 전용 네이티브 보이스 ID를 발급받아 즉시 미리듣기해요!
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={designingVoice || !settings.geminiApiKey.trim()}
                        onClick={async () => {
                          setDesigningVoice(true);
                          setVoiceDesignMsg(null);
                          const res = await onDesignBostonVoice();
                          setDesigningVoice(false);
                          if (res.voiceId) {
                            setVoiceDesignMsg(`✅ 보스턴 전용 보이스 생성 완료! (${res.voiceId.slice(0, 18)}...)`);
                          } else if (res.error) {
                            setVoiceDesignMsg(`⚠️ ${res.error}`);
                          }
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                          settings.geminiApiKey.trim() && !designingVoice
                            ? 'bg-sage-500 hover:bg-sage-600 text-white shadow-sm'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {designingVoice
                          ? '생성 중...'
                          : settings.geminiCustomVoiceId
                            ? '🔄 보스턴 보이스 다시 생성'
                            : '🎤 보스턴 전용 보이스 만들기'}
                      </button>
                    </div>
                    {settings.geminiCustomVoiceId && !voiceDesignMsg && (
                      <div className="text-[11px] font-bold text-sage-600">
                        ✅ 전용 보스턴 보이스 활성화됨 ({settings.geminiCustomVoiceId.slice(0, 22)}...)
                      </div>
                    )}
                    {voiceDesignMsg && (
                      <div className="text-[11px] font-bold text-slate-700">{voiceDesignMsg}</div>
                    )}
                  </div>
                )}
              </div>
            )}

            {settings.provider === 'openai' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="openai-api-key"
                    className="block text-xs font-bold text-slate-700"
                  >
                    OpenAI API 키
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="openai-api-key"
                      type={showOpenaiKey ? 'text' : 'password'}
                      value={settings.openaiApiKey}
                      onChange={(e) => updateField('openaiApiKey', e.target.value.trim())}
                      placeholder="sk-... 로 시작하는 OpenAI API 키를 붙여넣어 주세요"
                      className="w-full rounded-2xl bg-white border border-slate-200 focus:border-coral-400 focus:ring-2 focus:ring-coral-100 px-4 py-3 pr-12 text-sm text-slate-800 outline-none transition"
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOpenaiKey((v) => !v)}
                      aria-label={showOpenaiKey ? 'API 키 숨기기' : 'API 키 보기'}
                      className="absolute right-3 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    >
                      {showOpenaiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    OpenAI 플랫폼(platform.openai.com)에서 발급한 키를 입력하면 gpt-4o-mini로 대화합니다.
                  </p>
                </div>

                {/* OpenAI Coral Native East Coast TTS Toggle */}
                <label className="flex items-start justify-between gap-3 rounded-2xl bg-white border border-coral-100 p-4 cursor-pointer hover:border-coral-300 transition">
                  <div>
                    <div className="text-sm font-bold text-slate-800">
                      🎙️ OpenAI Coral 보스턴 네이티브 AI 음성 사용하기 (gpt-4o-mini-tts)
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      켜면 보스턴 초등 교사 억양 지시가 반영된 네이티브 원어민 AI 음성으로 말해요
                      (월 약 ₩4,000~₩6,500 수준). 끄면 기기 내장 원어민 음성을 사용합니다.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.ttsMode === 'auto' || settings.ttsMode === 'openai-tts'}
                    onChange={(e) =>
                      updateField('ttsMode', e.target.checked ? 'openai-tts' : 'browser')
                    }
                    className="mt-1 h-5 w-5 rounded accent-coral-500 shrink-0 cursor-pointer"
                  />
                </label>
              </div>
            )}
          </div>

        {/* US East Coast Voice Selector + Test Button */}
        <div className="rounded-3xl bg-skyjoy-50/50 border border-skyjoy-100 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-skyjoy-500" />
                미국 동부 네이티브 음성 설정 (콩글리쉬 자동 차단 적용!)
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                기본값(자동 최고음질)은 보스턴 네이티브 AI 스튜디오 음성을 최우선으로 재생하며, 한국어/어눌한 음성은 자동 차단합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={onTestVoice}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-skyjoy-500 hover:bg-skyjoy-400 text-white text-xs font-bold px-4 py-2.5 shadow-sm transition active:scale-[0.98]"
            >
              <span>🔊 Claire 선생님 목소리 미리듣기</span>
            </button>
          </div>

          <select
            aria-label="미국 동부 원어민 목소리 선택"
            value={settings.selectedVoiceURI}
            onChange={(e) => updateField('selectedVoiceURI', e.target.value)}
            className="w-full rounded-2xl bg-white border border-skyjoy-200 focus:border-skyjoy-400 focus:ring-2 focus:ring-skyjoy-100 px-4 py-3 text-sm text-slate-700 font-medium outline-none"
          >
            <option value="">✨ 자동 추천 (가장 자연스러운 미국 동부 여성 원어민 음성 우선)</option>
            {sortedVoices.usVoices.length > 0 && (
              <optgroup label="🇺🇸 미국 영어 원어민 (en-US · 추천)">
                {sortedVoices.usVoices.map((voice) => (
                  <option key={voice.voiceURI} value={voice.voiceURI}>
                    {voice.name} ({voice.lang})
                  </option>
                ))}
              </optgroup>
            )}
            {sortedVoices.otherEnVoices.length > 0 && (
              <optgroup label="🌍 기타 영어권 음성">
                {sortedVoices.otherEnVoices.map((voice) => (
                  <option key={voice.voiceURI} value={voice.voiceURI}>
                    {voice.name} ({voice.lang})
                  </option>
                ))}
              </optgroup>
            )}
            {sortedVoices.otherVoices.length > 0 && (
              <optgroup label="기타 기기 음성">
                {sortedVoices.otherVoices.map((voice) => (
                  <option key={voice.voiceURI} value={voice.voiceURI}>
                    {voice.name} ({voice.lang})
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        {/* Learning Helper Checkboxes */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Sliders className="w-3.5 h-3.5 text-coral-500" />
            아이 맞춤 학습 도우미 옵션
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="flex items-start gap-3 rounded-2xl bg-cream/70 border border-slate-100 hover:border-coral-200 p-3.5 cursor-pointer transition">
              <input
                type="checkbox"
                checked={settings.showKoreanHint}
                onChange={(e) => updateField('showKoreanHint', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-coral-500 shrink-0 cursor-pointer"
              />
              <div>
                <div className="text-xs font-bold text-slate-800">한국어 힌트 함께 보기</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  영어 문장 아래에 부드러운 한국어 힌트를 표시해요.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 rounded-2xl bg-cream/70 border border-slate-100 hover:border-coral-200 p-3.5 cursor-pointer transition">
              <input
                type="checkbox"
                checked={settings.showPronunciationTips}
                onChange={(e) => updateField('showPronunciationTips', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-coral-500 shrink-0 cursor-pointer"
              />
              <div>
                <div className="text-xs font-bold text-slate-800">발음 응원 팁 표시</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  지적 대신 다정한 칭찬과 자연스러운 발음 팁을 알려줘요.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 rounded-2xl bg-cream/70 border border-slate-100 hover:border-coral-200 p-3.5 cursor-pointer transition">
              <input
                type="checkbox"
                checked={settings.autoSpeak}
                onChange={(e) => updateField('autoSpeak', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-coral-500 shrink-0 cursor-pointer"
              />
              <div>
                <div className="text-xs font-bold text-slate-800">선생님 답변 자동 읽기</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Ms. Claire가 답변하면 바로 목소리로 들려줘요.
                </div>
              </div>
            </label>
          </div>
        </div>
      </section>

      {/* SECTION 4: Real-time Sub-10,000 KRW Cost Monitor */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 px-1">
          <div className="w-10 h-10 rounded-2xl bg-sage-100 text-sage-600 flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-800">
              4. 월 2만원 이하 승인 예산 실시간 모니터
            </h2>
            <p className="text-xs text-slate-500">
              실제 사용된 토큰과 예상 요금을 투명하게 계산해 안심하고 사용하실 수 있어요.
            </p>
          </div>
        </div>

        <CostEstimator
          usage={usage}
          settings={settings}
          costSummary={costSummary}
          presets={costPresets}
        />
      </section>

      {/* Safe Progress Reset with Inline Confirmation (No window.confirm) */}
      <section className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4 text-slate-400" />
              학습 기록 초기화 (주의)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              별, 스티커, 단어장, 성장 기록을 처음 상태로 되돌립니다. 입력하신 API 키 설정은 유지됩니다.
            </p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-coral-200 bg-coral-50 hover:bg-coral-100 text-coral-600 text-xs font-bold px-4 py-2.5 transition shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              학습 기록 초기화
            </button>
          ) : (
            <div className="rounded-2xl bg-coral-50 border border-coral-200 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-coral-600">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>정말 모든 별과 스티커 기록을 초기화할까요?</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="rounded-xl bg-coral-500 hover:bg-coral-600 text-white text-xs font-bold px-3.5 py-2 transition"
                >
                  네, 초기화할게요
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold px-3.5 py-2 transition"
                >
                  취소
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ParentDashboard;
