export type CurriculumLevelId = 'grade-3-4' | 'grade-5-6' | 'grade-7';

export type BigTechPillar = 'socratic' | 'first-principles' | 'maker' | 'evidence';

export type BigTechEduLevel = 'off' | 'gentle-5' | 'balanced-3' | 'every-turn';

export type DayThemeId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'weekend';

export type TopicCategory = 'imagination' | 'olivia-pick' | 'math' | 'science';

export type TeacherMood = 'waving' | 'cheering' | 'curious' | 'proud' | 'listening' | 'thinking';

export type AIProvider = 'demo' | 'gemini' | 'openai';

export type TTSMode = 'auto' | 'gemini-tts' | 'openai-tts' | 'browser';

export type AppTab = 'call' | 'classroom' | 'garden' | 'parent';

export interface CurriculumLevel {
  id: CurriculumLevelId;
  shortLabel: string;
  label: string;
  koreanLabel: string;
  badge: string;
  subtitle: string;
  lexile: string;
  wpmRange: string;
  speechRate: number;
  voicePitch: number;
  toneDescription: string;
  goals: string[];
  mathTopics: string[];
  scienceTopics: string[];
  sampleVocab: string[];
  accentColor: string;
}

export interface DailyTheme {
  id: DayThemeId;
  dayName: string;
  koreanDay: string;
  themeTitle: string;
  outfitStyle: string;
  classroomSetting: string;
  whiteboardProps: string;
  badgeEmoji: string;
  portraitUrl: string;
  // Optional same-outfit gesture pose pack (strictly identical outfit — never mixes different outfits!)
  gesturePoses?: {
    listening?: string;
    thinking?: string;
    talking?: string;
    cheering?: string;
    encouraging?: string;
  };
  gradientClass: string;
  pillClass: string;
}

export interface TopicCard {
  id: string;
  title: string;
  koreanTitle: string;
  emoji: string;
  category: TopicCategory;
  levelId: CurriculumLevelId | 'all';
  starterGreeting: string;
  koreanHint: string;
  oliviaQuickReplies: string[];
  keyVocab: string[];
  pillarFocus: BigTechPillar;
  funFact: string;
}

export interface PronunciationTip {
  phrase: string;
  tip: string;
  encouragement: string;
}

export interface ChatMessage {
  id: string;
  role: 'teacher' | 'student';
  text: string;
  koreanHint?: string;
  timestamp: string;
  mood?: TeacherMood;
  pillarUsed?: BigTechPillar;
  newWords?: string[];
  pronunciationTip?: PronunciationTip;
  growthPraise?: string;
  starsEarned?: number;
  quickReplies?: string[];
  clipId?: string;
}

export interface AppSettings {
  provider: AIProvider;
  geminiApiKey: string;
  geminiCustomVoiceId?: string;
  geminiPrebuiltVoice?: string;
  openaiApiKey: string;
  ttsMode: TTSMode;
  selectedVoiceURI: string;
  autoSpeak: boolean;
  handsFreeMode: boolean;
  showLiveSubtitles: boolean;
  nativeSpeedPreset: 'natural' | 'fast-native';
  bigTechEduLevel: BigTechEduLevel;
  monthlyBudgetKRW: number;
  showKoreanHint: boolean;
  showPronunciationTips: boolean;
  studentNameKr: string;
  studentNameEn: string;
  studentAge: number;
}

export interface UsageStats {
  monthKey: string;
  geminiInputTokens: number;
  geminiOutputTokens: number;
  openaiInputTokens: number;
  openaiOutputTokens: number;
  openaiTtsChars: number;
  geminiTtsChars?: number;
  totalTurns: number;
}

export interface RecentTopicRecord {
  title: string;
  date: string;
  category: TopicCategory;
}

export interface GrowthProgress {
  totalStars: number;
  streakDays: number;
  lastActiveDate: string;
  totalConversations: number;
  totalQuestionsAsked: number;
  masteredWords: string[];
  unlockedStickers: string[];
  pillarCounts: Record<BigTechPillar, number>;
  recentTopics: RecentTopicRecord[];
  favoriteThings: string[];
  weeklyNoteForParents: string;
}

export interface StickerItem {
  id: string;
  name: string;
  koreanName: string;
  emoji: string;
  requiredStars: number;
  description: string;
}

export interface TeacherReplyResult {
  text: string;
  koreanHint: string;
  mood: TeacherMood;
  pillarUsed: BigTechPillar;
  newWords: string[];
  pronunciationTip: PronunciationTip;
  growthPraise: string;
  starsEarned: number;
  quickReplies: string[];
  clipId?: string;
  detectedFavorite?: string;
  detectedTopic?: string;
  tokenUsage?: {
    inputTokens: number;
    outputTokens: number;
  };
}
