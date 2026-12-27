import { STICKERS } from '../data/stickers';
import type {
  AppSettings,
  GrowthProgress,
  StickerItem,
  TeacherReplyResult,
  TopicCategory,
  UsageStats,
} from '../types';

const SETTINGS_KEY = 'olivia_claire_settings_v1';
const PROGRESS_KEY = 'olivia_claire_progress_v1';
const USAGE_KEY = 'olivia_claire_usage_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  provider: 'demo',
  geminiApiKey: '',
  geminiPrebuiltVoice: 'Laomedeia',
  openaiApiKey: '',
  ttsMode: 'auto',
  selectedVoiceURI: '',
  autoSpeak: true,
  handsFreeMode: false,
  showLiveSubtitles: true,
  nativeSpeedPreset: 'natural',
  bigTechEduLevel: 'gentle-5',
  monthlyBudgetKRW: 20000,
  showKoreanHint: true,
  showPronunciationTips: true,
  studentNameKr: '이지안',
  studentNameEn: 'Olivia',
  studentAge: 8,
};

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function createInitialProgress(): GrowthProgress {
  const today = getTodayDateKey();
  return {
    totalStars: 2,
    streakDays: 1,
    lastActiveDate: today,
    totalConversations: 0,
    totalQuestionsAsked: 1,
    masteredWords: ['curious', 'observe', 'pattern'],
    unlockedStickers: ['first-spark'],
    pillarCounts: {
      socratic: 1,
      'first-principles': 0,
      maker: 0,
      evidence: 0,
    },
    recentTopics: [
      {
        title: 'Welcome to Ms. Claire’s Boston Classroom',
        date: today,
        category: 'olivia-pick',
      },
    ],
    favoriteThings: ['Curious Questions', 'Creative Ideas'],
    weeklyNoteForParents:
      '올리비아(이지안)의 보스턴 영어 교실에 오신 것을 환영해요! 🌼 Ms. Claire가 지안이의 반짝이는 호기심과 일상 이야기를 따뜻하게 공감하며, 미국 현지 수학·과학 어휘와 빅테크 사고력을 즐겁게 길러줄 준비를 마쳤어요. 오늘 지안이가 좋아하는 주제로 첫 대화를 시작해 보세요!',
  };
}

function createInitialUsageStats(): UsageStats {
  return {
    monthKey: getCurrentMonthKey(),
    geminiInputTokens: 0,
    geminiOutputTokens: 0,
    openaiInputTokens: 0,
    openaiOutputTokens: 0,
    openaiTtsChars: 0,
    geminiTtsChars: 0,
    totalTurns: 0,
  };
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings> & { _v?: number };
    const merged: AppSettings = {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
    // Auto-migrate legacy v1 'browser' default & v2 eager handsFreeMode to v3 zero-popup defaults
    if (!parsed._v || parsed._v < 3) {
      if (merged.ttsMode === 'browser') {
        merged.ttsMode = 'auto';
      }
      if ((parsed._v ?? 0) < 3) {
        merged.handsFreeMode = false;
      }
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...merged, _v: 3 }));
    }
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings, _v: 3 }));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadProgress(): GrowthProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<GrowthProgress>;
    const initial = createInitialProgress();
    return {
      ...initial,
      ...parsed,
      pillarCounts: {
        ...initial.pillarCounts,
        ...(parsed.pillarCounts ?? {}),
      },
      masteredWords: Array.isArray(parsed.masteredWords)
        ? parsed.masteredWords
        : initial.masteredWords,
      unlockedStickers: Array.isArray(parsed.unlockedStickers)
        ? parsed.unlockedStickers
        : initial.unlockedStickers,
      recentTopics: Array.isArray(parsed.recentTopics)
        ? parsed.recentTopics
        : initial.recentTopics,
      favoriteThings: Array.isArray(parsed.favoriteThings)
        ? parsed.favoriteThings
        : initial.favoriteThings,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: GrowthProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgress(): GrowthProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

export function loadUsageStats(): UsageStats {
  const currentMonth = getCurrentMonthKey();
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return createInitialUsageStats();
    const parsed = JSON.parse(raw) as Partial<UsageStats>;
    if (parsed.monthKey !== currentMonth) {
      const fresh = createInitialUsageStats();
      saveUsageStats(fresh);
      return fresh;
    }
    return {
      ...createInitialUsageStats(),
      ...parsed,
    };
  } catch {
    return createInitialUsageStats();
  }
}

export function saveUsageStats(usage: UsageStats): void {
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function buildParentWeeklyNote(progress: GrowthProgress, latestTopic: string): string {
  const { totalStars, totalQuestionsAsked, masteredWords, pillarCounts } = progress;

  const pillarNames: Record<keyof GrowthProgress['pillarCounts'], string> = {
    socratic: '소크라테스식 질문·추론',
    'first-principles': '제1원리 기초 사고',
    maker: '메이커·발명 기획력',
    evidence: '데이터·근거 기반 설명',
  };

  const strongestPillar = (
    Object.keys(pillarCounts) as Array<keyof GrowthProgress['pillarCounts']>
  ).reduce((best, cur) => (pillarCounts[cur] > pillarCounts[best] ? cur : best), 'socratic');

  const sampleWords = masteredWords.slice(-3).join(', ');

  return `지안이(Olivia)가 지금까지 반짝이는 별 ${totalStars}개를 모으며 Ms. Claire와 신나게 성장하고 있어요! 최근에는 "${latestTopic}" 주제로 대화하며 특히 '${pillarNames[strongestPillar]}' 영역이 멋지게 빛났답니다. 스스로 던진 호기심 질문이 벌써 ${totalQuestionsAsked}개나 되고, 최근 익힌 어휘(${sampleWords || 'curious, pattern'})도 아주 자연스럽게 흡수하고 있어요. 오늘 저녁에는 지안이에게 "Ms. Claire랑 어떤 재미있는 상상을 했어?"라고 한마디 물어봐 주세요! 💛`;
}

export function applyTurnToProgress(params: {
  progress: GrowthProgress;
  userText: string;
  reply: TeacherReplyResult;
  topicTitle: string;
  topicCategory: TopicCategory;
}): {
  nextProgress: GrowthProgress;
  newlyUnlockedStickers: StickerItem[];
} {
  const { progress, userText, reply, topicTitle, topicCategory } = params;
  const today = getTodayDateKey();

  // Compute streak days
  let nextStreak = progress.streakDays;
  if (progress.lastActiveDate !== today) {
    const prevDate = new Date(`${progress.lastActiveDate}T00:00:00`);
    const curDate = new Date(`${today}T00:00:00`);
    const diffDays = Math.round(
      (curDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    nextStreak = diffDays === 1 ? progress.streakDays + 1 : 1;
  }

  const starsToAdd = Math.max(1, Math.min(3, reply.starsEarned || 1));
  const nextTotalStars = progress.totalStars + starsToAdd;

  // Detect if Olivia asked a question
  const trimmedUser = userText.trim().toLowerCase();
  const askedQuestion =
    trimmedUser.includes('?') ||
    /^(why|how|what|who|where|when|can|could|do|does|did|is|are|will|would)\b/.test(
      trimmedUser,
    );

  // Merge mastered words (deduplicated, keep up to 40)
  const wordSet = new Set(progress.masteredWords.map((w) => w.toLowerCase()));
  const nextWords = [...progress.masteredWords];
  for (const w of reply.newWords || []) {
    const clean = w.trim();
    if (clean && !wordSet.has(clean.toLowerCase())) {
      wordSet.add(clean.toLowerCase());
      nextWords.push(clean);
    }
  }

  // Update pillar counts
  const nextPillarCounts = {
    ...progress.pillarCounts,
    [reply.pillarUsed]: (progress.pillarCounts[reply.pillarUsed] || 0) + 1,
  };

  // Update recent topics (keep most recent 8, dedup consecutive same title)
  const filteredRecent = progress.recentTopics.filter(
    (t) => !(t.title === topicTitle && t.date === today),
  );
  const nextRecentTopics = [
    { title: topicTitle, date: today, category: topicCategory },
    ...filteredRecent,
  ].slice(0, 8);

  // Merge favorite things if Ms. Claire noticed one
  const nextFavorites = [...progress.favoriteThings];
  if (reply.detectedFavorite) {
    const fav = reply.detectedFavorite.trim();
    if (
      fav &&
      !nextFavorites.some((item) => item.toLowerCase() === fav.toLowerCase())
    ) {
      nextFavorites.unshift(fav);
    }
  }

  // Check newly unlocked stickers
  const existingUnlocked = new Set(progress.unlockedStickers);
  const newlyUnlockedStickers: StickerItem[] = [];
  const nextUnlockedIds = [...progress.unlockedStickers];

  for (const sticker of STICKERS) {
    if (nextTotalStars >= sticker.requiredStars && !existingUnlocked.has(sticker.id)) {
      newlyUnlockedStickers.push(sticker);
      nextUnlockedIds.push(sticker.id);
    }
  }

  const draftProgress: GrowthProgress = {
    totalStars: nextTotalStars,
    streakDays: nextStreak,
    lastActiveDate: today,
    totalConversations: progress.totalConversations + 1,
    totalQuestionsAsked: progress.totalQuestionsAsked + (askedQuestion ? 1 : 0),
    masteredWords: nextWords.slice(-40),
    unlockedStickers: nextUnlockedIds,
    pillarCounts: nextPillarCounts,
    recentTopics: nextRecentTopics,
    favoriteThings: nextFavorites.slice(0, 12),
    weeklyNoteForParents: progress.weeklyNoteForParents,
  };

  draftProgress.weeklyNoteForParents = buildParentWeeklyNote(
    draftProgress,
    topicTitle,
  );

  saveProgress(draftProgress);

  return {
    nextProgress: draftProgress,
    newlyUnlockedStickers,
  };
}
