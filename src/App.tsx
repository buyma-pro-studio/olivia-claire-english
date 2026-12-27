import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Sparkles,
  Settings,
  Star,
  Volume2,
  VolumeX,
  RotateCcw,
  Languages,
  Award,
  Lightbulb,
  Video,
} from 'lucide-react';
import {
  CURRICULUM_LEVELS,
  CURRICULUM_LEVEL_LIST,
  DAILY_THEMES,
  DAY_THEME_ORDER,
  getTodayThemeId,
} from './data/curriculum';
import { TOPIC_CARDS, createCustomOliviaTopic } from './data/topics';
import { STICKERS } from './data/stickers';
import { generateClaireReply } from './services/aiTutor';
import {
  createSpeechRecognizer,
  designBostonClaireVoice,
  getAvailableEnglishVoices,
  isSpeechRecognitionSupported,
  speakAsClaire,
  stopSpeaking,
  unlockMobileAudio,
  type SpeechRecognizerHandle,
} from './services/speechEngine';
import {
  applyTurnToProgress,
  loadProgress,
  loadSettings,
  loadUsageStats,
  resetProgress,
  saveSettings,
  saveUsageStats,
} from './services/storage';
import { COST_PRESETS, estimateMonthlyCostKRW } from './services/costCalculator';
import {
  applyCacheBustingUpdate,
  cleanUpdateQueryParam,
  startAutoUpdateWatcher,
  type AutoUpdateController,
  type AutoUpdateStatus,
} from './services/autoUpdater';
import { APP_BUILD_INFO } from './generated/buildInfo';
import { TeacherStage } from './components/TeacherStage';
import { TopicPicker } from './components/TopicPicker';
import { ChatArea } from './components/ChatArea';
import { VoiceControls } from './components/VoiceControls';
import { CelebrationToast } from './components/CelebrationToast';
import { LevelSwitcher } from './components/LevelSwitcher';
import { GrowthGarden } from './components/GrowthGarden';
import { ParentDashboard } from './components/ParentDashboard';
import { FaceTimeCallView } from './components/FaceTimeCallView';
import { InstallAppButton } from './components/InstallAppButton';
import type {
  AppSettings,
  AppTab,
  ChatMessage,
  CurriculumLevelId,
  DayThemeId,
  GrowthProgress,
  StickerItem,
  TeacherMood,
  TopicCard,
  UsageStats,
} from './types';

function createInitialTopicMessage(topic: TopicCard): ChatMessage {
  return {
    id: `welcome-${topic.id}-${Date.now()}`,
    role: 'teacher',
    text: topic.starterGreeting,
    koreanHint: topic.koreanHint,
    timestamp: new Date().toISOString(),
    mood: 'waving',
    pillarUsed: topic.pillarFocus,
    newWords: topic.keyVocab.slice(0, 3),
    quickReplies: topic.oliviaQuickReplies,
    clipId: topic.id,
  };
}

const DAY_OUTFIT_STORAGE_KEY = 'olivia_claire_day_outfit_v1';

function loadSameDayOutfitTheme(): DayThemeId {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const raw = localStorage.getItem(DAY_OUTFIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { date?: string; themeId?: DayThemeId };
      if (parsed.date === today && parsed.themeId && DAILY_THEMES[parsed.themeId]) {
        return parsed.themeId;
      }
    }
  } catch {
    // ignore
  }
  return getTodayThemeId();
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('call');
  const [levelId, setLevelId] = useState<CurriculumLevelId>('grade-3-4');
  const [dayThemeId, setDayThemeId] = useState<DayThemeId>(() => loadSameDayOutfitTheme());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [progress, setProgress] = useState<GrowthProgress>(() => loadProgress());
  const [usage, setUsage] = useState<UsageStats>(() => loadUsageStats());

  const [activeTopic, setActiveTopic] = useState<TopicCard>(() => TOPIC_CARDS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createInitialTopicMessage(TOPIC_CARDS[0]),
  ]);

  const [mood, setMood] = useState<TeacherMood>('waving');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [videoRefreshKey, setVideoRefreshKey] = useState(0);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string>(
    '🇺🇸 보스턴 네이티브 회화 (Emma Studio · ₩0)',
  );
  const [lastPraise, setLastPraise] = useState<string>(
    "Hi Olivia! I'm so excited to explore and grow together today!",
  );
  const [celebration, setCelebration] = useState<{
    starsEarned: number;
    praise?: string;
    unlockedSticker?: StickerItem | null;
  } | null>(null);

  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>(() =>
    getAvailableEnglishVoices(),
  );
  const [autoUpdateStatus, setAutoUpdateStatus] = useState<AutoUpdateStatus>({
    state: 'idle',
    currentVersion: APP_BUILD_INFO.version,
    currentLabel: APP_BUILD_INFO.label,
  });

  const recognizerRef = useRef<SpeechRecognizerHandle | null>(null);
  const autoUpdaterRef = useRef<AutoUpdateController | null>(null);
  const noSpeechRetriesRef = useRef(0);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const isSpeakingRef = useRef(isSpeaking);
  isSpeakingRef.current = isSpeaking;
  const isListeningRef = useRef(isListening);
  isListeningRef.current = isListening;
  const isThinkingRef = useRef(isThinking);
  isThinkingRef.current = isThinking;
  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const currentLevel = CURRICULUM_LEVELS[levelId];
  const currentDayTheme = DAILY_THEMES[dayThemeId];
  const costSummary = useMemo(() => estimateMonthlyCostKRW(usage), [usage]);

  // Parse Parent Phone -> Galaxy/iPad handoff URL params (?mode=call&topic=...) & client-only #gk= hash key transfer
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash || '';
    const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
    const importedGeminiKey = hashParams.get('gk')?.trim();

    if (importedGeminiKey) {
      setSettings((prev) => {
        const next: AppSettings = {
          ...prev,
          provider: 'gemini',
          geminiApiKey: importedGeminiKey,
          ttsMode: 'auto',
        };
        saveSettings(next);
        return next;
      });
      // Immediately wipe the #gk= fragment from the URL bar for safety!
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }

    const modeParam = params.get('mode');
    const levelParam = params.get('level') as CurriculumLevelId | null;
    const topicParam = params.get('topic');
    const customParam = params.get('custom');
    const speedParam = params.get('speed');

    if (levelParam && CURRICULUM_LEVELS[levelParam]) {
      setLevelId(levelParam);
    }
    if (speedParam === 'natural' || speedParam === 'fast-native') {
      const validSpeed: AppSettings['nativeSpeedPreset'] = speedParam;
      setSettings((prev) => {
        const next: AppSettings = { ...prev, nativeSpeedPreset: validSpeed };
        saveSettings(next);
        return next;
      });
    }
    if (customParam) {
      const custom = createCustomOliviaTopic(customParam);
      setActiveTopic(custom);
      setMessages([createInitialTopicMessage(custom)]);
    } else if (topicParam) {
      const found = TOPIC_CARDS.find((t) => t.id === topicParam);
      if (found) {
        setActiveTopic(found);
        setMessages([createInitialTopicMessage(found)]);
      }
    }
    if (modeParam === 'call' || modeParam === 'classroom' || modeParam === 'parent') {
      setActiveTab(modeParam);
    }
  }, []);

  // Automatic Mobile/PWA Self-Updater: detects newly deployed builds & refreshes cleanly when idle
  useEffect(() => {
    cleanUpdateQueryParam();
    const controller = startAutoUpdateWatcher({
      isBusy: () => isListeningRef.current || isThinkingRef.current || isSpeakingRef.current,
      onStatusChange: (status) => setAutoUpdateStatus(status),
    });
    autoUpdaterRef.current = controller;
    return () => {
      controller.stop();
      autoUpdaterRef.current = null;
    };
  }, []);

  const handleManualCheckUpdate = useCallback(async () => {
    if (!autoUpdaterRef.current) return;
    const status = await autoUpdaterRef.current.checkNow({
      forceReloadIfNewer: true,
      allowInDev: true,
    });
    if (status.state === 'up-to-date') {
      // If user explicitly tapped manual refresh and it's already matching, give clean feedback without interrupting
      setAutoUpdateStatus(status);
    }
  }, []);

  const handleForceRefreshApp = useCallback(() => {
    void applyCacheBustingUpdate(`manual-${Date.now()}`);
  }, []);

  // Load browser speech synthesis voices (often populated asynchronously on Chrome/Edge)
  useEffect(() => {
    const refreshVoices = () => {
      setAvailableVoices(getAvailableEnglishVoices());
    };
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', refreshVoices);
      };
    }
    return undefined;
  }, []);

  // Stop any ongoing speech on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      recognizerRef.current?.abort();
    };
  }, []);

  const handleUpdateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const speakText = useCallback(
    (text: string, clipId?: string) => {
      if (!text.trim()) return;
      // Galaxy S25 Edge Half-Duplex Lock: release microphone cleanly BEFORE loudspeaker plays!
      recognizerRef.current?.abort();
      setIsListening(false);
      void speakAsClaire({
        text,
        levelId,
        settings,
        clipId,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: (err) => {
          setIsSpeaking(false);
          setMicError(err);
        },
        onEngineUsed: (label) => setActiveVoiceLabel(label),
        onGeminiTtsChars: (chars) => {
          setUsage((prev) => {
            const next: UsageStats = {
              ...prev,
              geminiTtsChars: (prev.geminiTtsChars ?? 0) + chars,
            };
            saveUsageStats(next);
            return next;
          });
        },
        onOpenAITtsChars: (chars) => {
          setUsage((prev) => {
            const next: UsageStats = {
              ...prev,
              openaiTtsChars: prev.openaiTtsChars + chars,
            };
            saveUsageStats(next);
            return next;
          });
        },
      });
    },
    [levelId, settings],
  );

  const handleStopSpeaking = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
  }, []);

  const lastTeacherMessage = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'teacher') return messages[i];
    }
    return null;
  }, [messages]);

  const handleReplayLast = useCallback(() => {
    if (lastTeacherMessage) {
      speakText(lastTeacherMessage.text, lastTeacherMessage.clipId);
    }
  }, [lastTeacherMessage, speakText]);

  const handleCycleDayTheme = useCallback(() => {
    setDayThemeId((prev) => {
      const idx = DAY_THEME_ORDER.indexOf(prev);
      const next = DAY_THEME_ORDER[(idx + 1) % DAY_THEME_ORDER.length];
      try {
        const today = new Date().toISOString().slice(0, 10);
        localStorage.setItem(DAY_OUTFIT_STORAGE_KEY, JSON.stringify({ date: today, themeId: next }));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const startConversationWithTopic = useCallback(
    (topic: TopicCard, shouldSpeak = true) => {
      handleStopSpeaking();
      setActiveTopic(topic);
      const intro = createInitialTopicMessage(topic);
      setMessages([intro]);
      setMood('waving');
      setMicError(null);
      setLastPraise(`Yay! Let's explore "${topic.title}" together, ${settings.studentNameEn}!`);
      if (shouldSpeak && settings.autoSpeak) {
        speakText(intro.text, topic.id);
      }
    },
    [handleStopSpeaking, settings.autoSpeak, settings.studentNameEn, speakText],
  );

  const handleSelectTopic = useCallback(
    (topic: TopicCard) => {
      startConversationWithTopic(topic, true);
    },
    [startConversationWithTopic],
  );

  const handleStartCustomTopic = useCallback(
    (customTitle: string) => {
      const customTopic = createCustomOliviaTopic(customTitle);
      startConversationWithTopic(customTopic, true);
    },
    [startConversationWithTopic],
  );

  const handleChangeLevel = useCallback(
    (nextLevelId: CurriculumLevelId) => {
      setLevelId(nextLevelId);
      const nextLevel = CURRICULUM_LEVELS[nextLevelId];
      // If currently on a level-specific math/science topic that belongs to a different level, switch cleanly
      if (activeTopic.levelId !== 'all' && activeTopic.levelId !== nextLevelId) {
        const matchingTopic =
          TOPIC_CARDS.find((t) => t.levelId === nextLevelId) ?? TOPIC_CARDS[0];
        startConversationWithTopic(matchingTopic, false);
      } else {
        setLastPraise(
          `Awesome! Switched to ${nextLevel.shortLabel} (${nextLevel.lexile}) — let's keep going, ${settings.studentNameEn}!`,
        );
      }
    },
    [activeTopic.levelId, settings.studentNameEn, startConversationWithTopic],
  );

  const handleSendMessage = useCallback(
    async (rawText: string) => {
      const userText = rawText.trim();
      if (!userText || isThinking) return;

      handleStopSpeaking();
      setMicError(null);
      setInterimTranscript('');

      const studentMsg: ChatMessage = {
        id: `student-${Date.now()}`,
        role: 'student',
        text: userText,
        timestamp: new Date().toISOString(),
      };

      const nextHistory = [...messages, studentMsg];
      setMessages(nextHistory);
      setIsThinking(true);
      setMood('thinking');

      try {
        const reply = await generateClaireReply({
          userText,
          history: nextHistory,
          levelId,
          dayThemeId,
          activeTopic: {
            id: activeTopic.id,
            title: activeTopic.title,
            category: activeTopic.category,
            keyVocab: activeTopic.keyVocab,
          },
          settings,
          progress,
        });

        const teacherMsg: ChatMessage = {
          id: `teacher-${Date.now()}`,
          role: 'teacher',
          text: reply.text,
          koreanHint: reply.koreanHint,
          timestamp: new Date().toISOString(),
          mood: reply.mood,
          pillarUsed: reply.pillarUsed,
          newWords: reply.newWords,
          pronunciationTip: reply.pronunciationTip,
          growthPraise: reply.growthPraise,
          starsEarned: reply.starsEarned,
          quickReplies: reply.quickReplies,
          clipId: reply.clipId,
        };

        setMessages((prev) => [...prev, teacherMsg]);
        setMood(reply.mood);
        if (reply.growthPraise) {
          setLastPraise(reply.growthPraise);
        }

        // Dynamic Topic-Following: If Olivia naturally jumped to a brand-new topic, update the header seamlessly!
        let currentTopicTitle = activeTopic.title;
        if (reply.detectedTopic && reply.detectedTopic.trim()) {
          const cleanDetected = reply.detectedTopic.trim();
          const emojiMatch = cleanDetected.match(/^(\p{Extended_Pictographic})\s*(.+)$/u);
          const nextEmoji = emojiMatch ? emojiMatch[1] : '✨';
          const nextTitle = emojiMatch ? emojiMatch[2].trim() : cleanDetected;
          if (nextTitle && nextTitle.toLowerCase() !== activeTopic.title.toLowerCase()) {
            currentTopicTitle = nextTitle;
            setActiveTopic((prev) => ({
              ...prev,
              title: nextTitle,
              koreanTitle: '올리비아가 방금 바꾼 자유 주제 ✨',
              emoji: nextEmoji,
            }));
          }
        }

        // Update growth progress & unlocked stickers
        const { nextProgress, newlyUnlockedStickers } = applyTurnToProgress({
          progress,
          userText,
          reply,
          topicTitle: currentTopicTitle,
          topicCategory: activeTopic.category,
        });
        setProgress(nextProgress);

        // Update monthly usage stats
        setUsage((prev) => {
          const inputTokens = reply.tokenUsage?.inputTokens ?? 0;
          const outputTokens = reply.tokenUsage?.outputTokens ?? 0;
          const nextUsage: UsageStats = {
            ...prev,
            totalTurns: prev.totalTurns + 1,
            geminiInputTokens:
              prev.geminiInputTokens + (settings.provider === 'gemini' ? inputTokens : 0),
            geminiOutputTokens:
              prev.geminiOutputTokens + (settings.provider === 'gemini' ? outputTokens : 0),
            openaiInputTokens:
              prev.openaiInputTokens + (settings.provider === 'openai' ? inputTokens : 0),
            openaiOutputTokens:
              prev.openaiOutputTokens + (settings.provider === 'openai' ? outputTokens : 0),
          };
          saveUsageStats(nextUsage);
          return nextUsage;
        });

        // Show celebration toast ONLY outside immersive Video Call mode so zero popups interrupt Olivia!
        if (activeTab !== 'call') {
          setCelebration({
            starsEarned: reply.starsEarned,
            praise: reply.growthPraise,
            unlockedSticker: newlyUnlockedStickers[0] ?? null,
          });
        }

        // Speak Ms. Claire's response aloud automatically if enabled
        if (settings.autoSpeak) {
          speakText(reply.text, reply.clipId);
        }
      } finally {
        setIsThinking(false);
      }
    },
    [
      activeTopic,
      dayThemeId,
      handleStopSpeaking,
      isThinking,
      levelId,
      messages,
      progress,
      settings,
      speakText,
    ],
  );

  // Keep a ref to latest handleSendMessage for SpeechRecognition callback
  const sendMessageRef = useRef(handleSendMessage);
  useEffect(() => {
    sendMessageRef.current = handleSendMessage;
  }, [handleSendMessage]);

  const handleToggleMic = useCallback(() => {
    unlockMobileAudio();
    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
      return;
    }

    handleStopSpeaking();
    setMicError(null);

    const recognizer = createSpeechRecognizer({
      onStart: () => {
        setIsListening(true);
        setMood('listening');
        setInterimTranscript('');
      },
      onInterimResult: (transcript) => {
        setInterimTranscript(transcript);
      },
      onFinalResult: (finalText) => {
        noSpeechRetriesRef.current = 0;
        setInterimTranscript('');
        void sendMessageRef.current(finalText);
      },
      onNoSpeech: () => {
        // In Hands-Free mode, gently keep listening after Android fully releases the audio session—zero screen touch needed!
        if (
          settingsRef.current.handsFreeMode &&
          !isSpeakingRef.current &&
          !isThinkingRef.current &&
          noSpeechRetriesRef.current < 12
        ) {
          noSpeechRetriesRef.current += 1;
          window.setTimeout(() => {
            if (!isSpeakingRef.current && !isThinkingRef.current) {
              recognizerRef.current?.start();
            }
          }, 600);
        }
      },
      onEnd: () => {
        setIsListening(false);
        setMood((prev) => (prev === 'listening' ? 'curious' : prev));
      },
      onError: (msg) => {
        setIsListening(false);
        setMicError(msg);
        setMood('waving');
      },
      onPermissionDenied: () => {
        // Immediately disable auto-hands-free so browser never re-triggers mic permission popups!
        setSettings((prev) => {
          if (!prev.handsFreeMode) return prev;
          const next = { ...prev, handsFreeMode: false };
          saveSettings(next);
          return next;
        });
      },
    });

    if (!recognizer) {
      setMicError('이 브라우저에서는 음성 인식을 지원하지 않아요. Chrome 또는 Edge를 사용해 주세요!');
      return;
    }

    recognizerRef.current = recognizer;
    recognizer.start();
  }, [handleStopSpeaking, isListening]);

  const handleTestVoice = useCallback(() => {
    speakText(
      `Hey ${settings.studentNameEn}! It's Ms. Claire from Boston! Oh my gosh, I am SO proud of how curious and bright you are today—ready to discover something super cool together?`,
      'voice-preview',
    );
  }, [settings.studentNameEn, speakText]);

  const handleDesignBostonVoice = useCallback(async () => {
    const res = await designBostonClaireVoice(settings.geminiApiKey);
    if (res.voiceId) {
      handleUpdateSettings({
        ...settings,
        geminiCustomVoiceId: res.voiceId,
        ttsMode: 'auto',
      });
    }
    return res;
  }, [handleUpdateSettings, settings]);

  const handleResetProgress = useCallback(() => {
    const fresh = resetProgress();
    setProgress(fresh);
  }, []);

  const handleStartKidVideoCall = useCallback(
    (topicOrCustom: TopicCard | string) => {
      unlockMobileAudio();
      const targetTopic =
        typeof topicOrCustom === 'string'
          ? createCustomOliviaTopic(topicOrCustom)
          : topicOrCustom;
      setActiveTab('call');
      startConversationWithTopic(targetTopic, true);
    },
    [startConversationWithTopic],
  );

  const hasRealApiKey = Boolean(
    (settings.provider === 'gemini' && settings.geminiApiKey.trim()) ||
      (settings.provider === 'openai' && settings.openaiApiKey.trim()),
  );

  const featuredCallTopics = useMemo(
    () => TOPIC_CARDS.filter((t) => t.category === 'imagination').slice(0, 6),
    [],
  );

  const providerBadgeLabel =
    settings.provider === 'gemini'
      ? 'Gemini 3.8 Flash'
      : settings.provider === 'openai'
        ? 'GPT-4o mini'
        : '무료 체험';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Joyful Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-orange-100/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-2xl overflow-hidden ring-2 ring-coral-200 shadow-sm shrink-0">
              <img
                src={currentDayTheme.portraitUrl}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith('claire-teacher.jpg')) {
                    target.src = './assets/claire-teacher.jpg';
                  }
                }}
                alt="Ms. Claire"
                className="w-full h-full object-cover object-top"
              />
              <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-sage-400 ring-2 ring-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg sm:text-xl text-slate-800 leading-tight flex items-center gap-1.5">
                Ms. Claire &amp; {settings.studentNameEn}
                <span className="text-base" aria-hidden="true">✨</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                {settings.studentNameKr}({settings.studentAge}세)의 미국 동부 STEAM 영어 교실
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-1.5 bg-cream p-1.5 rounded-2xl border border-orange-100 flex-wrap"
          >
            <button
              type="button"
              onClick={() => setActiveTab('call')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'call'
                  ? 'bg-coral-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-coral-600'
              }`}
            >
              <Video className="w-4 h-4" />
              <span>화상 대화</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('classroom')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'classroom'
                  ? 'bg-skyjoy-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-skyjoy-600'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>주제·교실</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('garden')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'garden'
                  ? 'bg-sunbeam-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-sunbeam-600'
              }`}
            >
              <Star className="w-4 h-4 fill-current" />
              <span>성장 정원</span>
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded-full text-xs font-extrabold ${
                  activeTab === 'garden'
                    ? 'bg-white/25 text-white'
                    : 'bg-sunbeam-100 text-amber-700'
                }`}
              >
                {progress.totalStars}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('parent')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'parent'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-slate-800'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>부모님·비용</span>
              <span
                className={`hidden sm:inline-flex px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                  activeTab === 'parent'
                    ? 'bg-emerald-400/25 text-emerald-200'
                    : 'bg-sage-100 text-sage-600'
                }`}
              >
                ₩{costSummary.totalKRW.toLocaleString()}
              </span>
            </button>

            <InstallAppButton />
          </nav>
        </div>

        {/* Classroom Quick Level Bar */}
        {activeTab === 'classroom' && (
          <div className="border-t border-orange-100/70 bg-gradient-to-r from-cream via-white to-skyjoy-50/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
              <LevelSwitcher
                currentLevelId={levelId}
                levels={CURRICULUM_LEVEL_LIST}
                onChangeLevel={handleChangeLevel}
                compact
              />
              <div className="flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-50 border border-sage-200 text-sage-600 font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {providerBadgeLabel} · 월 2만원 미만
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateSettings({ ...settings, autoSpeak: !settings.autoSpeak })
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-bold transition-colors ${
                    settings.autoSpeak
                      ? 'bg-coral-50 border-coral-200 text-coral-600'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                  title="Claire 선생님 자동 음성 읽기 켜기/끄기"
                >
                  {settings.autoSpeak ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span>{settings.autoSpeak ? '음성 자동 ON' : '음성 자동 OFF'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
        {activeTab === 'call' && (
          <FaceTimeCallView
            level={currentLevel}
            dayTheme={currentDayTheme}
            activeTopic={activeTopic}
            messages={messages}
            mood={mood}
            isSpeaking={isSpeaking}
            isListening={isListening}
            isThinking={isThinking}
            interimTranscript={interimTranscript}
            speechSupported={speechSupported}
            handsFreeMode={settings.handsFreeMode}
            bigTechEduLevel={settings.bigTechEduLevel ?? 'gentle-5'}
            showKoreanHint={settings.showKoreanHint}
            showLiveSubtitles={settings.showLiveSubtitles}
            activeVoiceLabel={activeVoiceLabel}
            totalStars={progress.totalStars}
            studentNameEn={settings.studentNameEn}
            hasRealApiKey={hasRealApiKey}
            micError={micError}
            onToggleMic={handleToggleMic}
            onSendText={(text) => {
              void handleSendMessage(text);
            }}
            onReplayLast={handleReplayLast}
            onStopSpeaking={handleStopSpeaking}
            onToggleHandsFree={() =>
              handleUpdateSettings({ ...settings, handsFreeMode: !settings.handsFreeMode })
            }
            onEnableHandsFree={() => {
              noSpeechRetriesRef.current = 0;
              handleUpdateSettings({ ...settings, handsFreeMode: true });
            }}
            onChangeBigTechEduLevel={(nextLevel) =>
              handleUpdateSettings({ ...settings, bigTechEduLevel: nextLevel })
            }
            onToggleKoreanHint={() =>
              handleUpdateSettings({ ...settings, showKoreanHint: !settings.showKoreanHint })
            }
            onCycleDayTheme={handleCycleDayTheme}
            onOpenParentSetup={() => setActiveTab('parent')}
            onOpenClassroomView={() => setActiveTab('classroom')}
            onPickQuickTopic={(topic) => {
              unlockMobileAudio();
              startConversationWithTopic(topic, true);
            }}
            featuredTopics={featuredCallTopics}
            videoRefreshKey={videoRefreshKey}
          />
        )}

        {activeTab === 'classroom' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Teacher Stage + Topic Picker */}
            <div className="lg:col-span-5 xl:col-span-4 space-y-5">
              <TeacherStage
                level={currentLevel}
                dayTheme={currentDayTheme}
                mood={mood}
                isSpeaking={isSpeaking}
                isListening={isListening}
                isThinking={isThinking}
                lastPraise={lastPraise}
                activeVoiceLabel={activeVoiceLabel}
                studentNameEn={settings.studentNameEn}
                onReplayLast={handleReplayLast}
                onStopSpeaking={handleStopSpeaking}
                onCycleDayTheme={handleCycleDayTheme}
                hasLastMessage={Boolean(lastTeacherMessage)}
              />

              <TopicPicker
                levelId={levelId}
                activeTopicId={activeTopic.id}
                topics={TOPIC_CARDS}
                onSelectTopic={handleSelectTopic}
                onStartCustomTopic={handleStartCustomTopic}
              />
            </div>

            {/* Right Column: Live Conversation Studio */}
            <div className="lg:col-span-7 xl:col-span-8 lg:sticky lg:top-[136px] flex flex-col bg-white/95 rounded-3xl border border-orange-100 shadow-soft overflow-hidden min-h-[640px] lg:h-[calc(100vh-156px)] lg:min-h-[600px]">
              {/* Active Topic Header */}
              <div className="px-5 py-3.5 border-b border-orange-100 bg-gradient-to-r from-coral-50/70 via-cream to-skyjoy-50/70 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0" aria-hidden="true">
                    {activeTopic.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-display font-bold text-slate-800 text-base sm:text-lg truncate">
                        {activeTopic.title}
                      </h2>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-orange-200 text-coral-600">
                        {activeTopic.category === 'olivia-pick'
                          ? '💖 Olivia’s Pick'
                          : activeTopic.category === 'math'
                            ? '🔢 US Math'
                            : '🔬 US Science'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{activeTopic.koreanTitle}</p>
                  </div>
                </div>

                {/* Quick classroom toggles */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateSettings({
                        ...settings,
                        showKoreanHint: !settings.showKoreanHint,
                      })
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      settings.showKoreanHint
                        ? 'bg-skyjoy-50 border-skyjoy-200 text-sky-700'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Languages className="w-3.5 h-3.5" />
                    <span>한글 힌트</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateSettings({
                        ...settings,
                        showPronunciationTips: !settings.showPronunciationTips,
                      })
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      settings.showPronunciationTips
                        ? 'bg-sunbeam-50 border-amber-200 text-amber-700'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>발음 팁</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startConversationWithTopic(activeTopic, false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:bg-coral-50 hover:text-coral-600 hover:border-coral-200 transition-colors"
                    title="이 주제 처음부터 다시 대화하기"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">새로 시작</span>
                  </button>
                </div>
              </div>

              {/* Fun Fact Mini Strip */}
              {activeTopic.funFact && (
                <div className="px-5 py-2 bg-sunbeam-50/70 border-b border-amber-100/80 flex items-center gap-2 text-xs text-amber-900">
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="font-semibold">Fun Fact:</span>
                  <span className="truncate sm:whitespace-normal">{activeTopic.funFact}</span>
                </div>
              )}

              {/* Chat Messages Area */}
              <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                <ChatArea
                  messages={messages}
                  showKoreanHint={settings.showKoreanHint}
                  showPronunciationTips={settings.showPronunciationTips}
                  studentNameEn={settings.studentNameEn}
                  isThinking={isThinking}
                  onSpeakMessage={(text) => {
                    const matchedMsg = messages.find(
                      (m) => m.role === 'teacher' && m.text === text,
                    );
                    speakText(text, matchedMsg?.clipId);
                  }}
                  onQuickReply={(text) => {
                    void handleSendMessage(text);
                  }}
                />
              </div>

              {/* Mic permission/error gentle banner */}
              {micError && (
                <div className="mx-4 mb-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium flex items-center justify-between gap-2">
                  <span>{micError}</span>
                  <button
                    type="button"
                    onClick={() => setMicError(null)}
                    className="text-amber-600 font-bold hover:underline shrink-0"
                  >
                    닫기
                  </button>
                </div>
              )}

              {/* Voice + Text Controls */}
              <div className="border-t border-orange-100 bg-cream/60 p-3 sm:p-4">
                <VoiceControls
                  isListening={isListening}
                  isThinking={isThinking}
                  interimTranscript={interimTranscript}
                  speechSupported={speechSupported}
                  onToggleMic={handleToggleMic}
                  onSendText={(text) => {
                    void handleSendMessage(text);
                  }}
                  studentNameEn={settings.studentNameEn}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'garden' && (
          <GrowthGarden
            progress={progress}
            stickers={STICKERS}
            studentNameEn={settings.studentNameEn}
            studentNameKr={settings.studentNameKr}
            onStartPractice={() => setActiveTab('call')}
          />
        )}

        {activeTab === 'parent' && (
          <ParentDashboard
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            progress={progress}
            usage={usage}
            levels={CURRICULUM_LEVEL_LIST}
            currentLevelId={levelId}
            onChangeLevel={handleChangeLevel}
            availableVoices={availableVoices}
            topics={TOPIC_CARDS}
            activeTopicId={activeTopic.id}
            onStartKidVideoCall={handleStartKidVideoCall}
            onTestVoice={handleTestVoice}
            onDesignBostonVoice={handleDesignBostonVoice}
            onVideosUpdated={() => setVideoRefreshKey((k) => k + 1)}
            onResetProgress={handleResetProgress}
            costSummary={costSummary}
            costPresets={COST_PRESETS}
            autoUpdateStatus={autoUpdateStatus}
            onManualCheckUpdate={handleManualCheckUpdate}
            onForceRefreshApp={handleForceRefreshApp}
          />
        )}
      </main>

      {/* Non-intrusive Auto-Update Toast (only appears briefly when applying a newer build) */}
      {autoUpdateStatus.state === 'updating' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/90 text-white text-xs font-bold shadow-lg flex items-center gap-2 backdrop-blur-md"
        >
          <Sparkles className="w-3.5 h-3.5 text-sunbeam-400 animate-spin" />
          <span>✨ 최신 개선 버전으로 자동 업데이트 중...</span>
        </div>
      )}

      {/* Joyful Celebration Toast */}
      {celebration && (
        <CelebrationToast
          starsEarned={celebration.starsEarned}
          praise={celebration.praise}
          unlockedSticker={celebration.unlockedSticker}
          onClose={() => setCelebration(null)}
        />
      )}
    </div>
  );
}
