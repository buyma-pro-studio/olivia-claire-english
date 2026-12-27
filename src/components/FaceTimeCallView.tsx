import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Square,
  Send,
  Settings,
  Star,
  Sparkles,
  MessageSquare,
  Languages,
  Radio,
  Shuffle,
  Smartphone,
  PhoneCall,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { ExpressiveClaireCanvas } from './ExpressiveClaireCanvas';
import {
  getMicPermissionState,
  primeMicPermissionOnce,
  releaseScreenWakeLock,
  requestScreenWakeLock,
  unlockMobileAudio,
} from '../services/speechEngine';
import type {
  BigTechEduLevel,
  ChatMessage,
  CurriculumLevel,
  DailyTheme,
  TeacherMood,
  TopicCard,
} from '../types';

const BIG_TECH_LEVEL_META: Record<
  BigTechEduLevel,
  { short: string; next: BigTechEduLevel; title: string }
> = {
  off: { short: '🎈 재미 100%', next: 'gentle-5', title: '자유 수다·공감 100% (빅테크 질문 끔)' },
  'gentle-5': { short: '🌟 5:1 티키타카', next: 'balanced-3', title: '5번 재미 티키타카 중 1번 빅테크 질문 (추천)' },
  'balanced-3': { short: '💡 3:1 탐구', next: 'every-turn', title: '3번 중 1번 빅테크 사고력 질문' },
  'every-turn': { short: '🚀 매 턴 심화', next: 'off', title: '매 대화마다 빅테크 사고력 질문' },
};

export interface FaceTimeCallViewProps {
  level: CurriculumLevel;
  dayTheme: DailyTheme;
  activeTopic: TopicCard;
  messages: ChatMessage[];
  mood: TeacherMood;
  isSpeaking: boolean;
  isListening: boolean;
  isThinking: boolean;
  interimTranscript: string;
  speechSupported: boolean;
  handsFreeMode: boolean;
  bigTechEduLevel: BigTechEduLevel;
  showKoreanHint: boolean;
  showLiveSubtitles: boolean;
  activeVoiceLabel: string;
  totalStars: number;
  studentNameEn: string;
  hasRealApiKey: boolean;
  micError: string | null;
  onToggleMic: () => void;
  onSendText: (text: string) => void;
  onReplayLast: () => void;
  onStopSpeaking: () => void;
  onToggleHandsFree: () => void;
  onEnableHandsFree: () => void;
  onChangeBigTechEduLevel: (next: BigTechEduLevel) => void;
  onToggleKoreanHint: () => void;
  onCycleDayTheme: () => void;
  onOpenParentSetup: () => void;
  onOpenClassroomView: () => void;
  onPickQuickTopic: (topic: TopicCard) => void;
  featuredTopics: TopicCard[];
  videoRefreshKey?: number;
}

export const FaceTimeCallView: React.FC<FaceTimeCallViewProps> = ({
  level,
  dayTheme,
  activeTopic,
  messages,
  mood,
  isSpeaking,
  isListening,
  isThinking,
  interimTranscript,
  speechSupported,
  handsFreeMode,
  bigTechEduLevel,
  showKoreanHint,
  showLiveSubtitles,
  activeVoiceLabel,
  totalStars,
  studentNameEn,
  hasRealApiKey,
  micError,
  onToggleMic,
  onSendText,
  onReplayLast,
  onStopSpeaking,
  onToggleHandsFree,
  onEnableHandsFree,
  onChangeBigTechEduLevel,
  onToggleKoreanHint,
  onCycleDayTheme,
  onOpenParentSetup,
  onOpenClassroomView,
  onPickQuickTopic,
  featuredTopics,
  videoRefreshKey = 0,
}) => {
  const [typedInput, setTypedInput] = useState('');
  const [showTopicBar, setShowTopicBar] = useState(false);
  const [callActivated, setCallActivated] = useState(false);
  const [isFullscreenTeacher, setIsFullscreenTeacher] = useState(false);
  const [showFullscreenCaption, setShowFullscreenCaption] = useState(true);
  const [userUsedMicInSession, setUserUsedMicInSession] = useState(false);
  const [micPermissionReady, setMicPermissionReady] = useState(false);
  const wasSpeakingRef = useRef(false);

  // ESC key cleanly exits Fullscreen Teacher View
  useEffect(() => {
    if (!isFullscreenTeacher) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreenTeacher(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreenTeacher]);

  // Keep Galaxy S25 Edge screen awake during active face-to-face video call
  useEffect(() => {
    void requestScreenWakeLock();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void requestScreenWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      void releaseScreenWakeLock();
    };
  }, []);

  // ZERO-POPUP & ZERO-TOUCH Galaxy S25 Edge Hands-Free Loop:
  // Once the parent/kid taps "화상 대화 시작" (granting mic permission ONCE),
  // Ms. Claire finishes speaking -> 850ms echo decay -> Olivia's mic opens AUTOMATICALLY with ZERO taps & ZERO popups!
  useEffect(() => {
    const justFinishedSpeaking = wasSpeakingRef.current && !isSpeaking;
    wasSpeakingRef.current = isSpeaking;

    if (
      justFinishedSpeaking &&
      handsFreeMode &&
      userUsedMicInSession &&
      speechSupported &&
      !isListening &&
      !isThinking
    ) {
      let cancelled = false;
      const timer = window.setTimeout(() => {
        void getMicPermissionState().then((perm) => {
          const safeToAutoOpen =
            perm === 'granted' || (perm === 'unknown' && micPermissionReady);
          if (!cancelled && safeToAutoOpen) {
            onToggleMic();
          }
        });
      }, 650);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }
    return undefined;
  }, [
    handsFreeMode,
    isListening,
    isSpeaking,
    isThinking,
    micPermissionReady,
    onToggleMic,
    speechSupported,
    userUsedMicInSession,
  ]);

  const latestTeacherMsg = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'teacher') return messages[i];
    }
    return null;
  })();

  const latestStudentMsg = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'student') return messages[i];
    }
    return null;
  })();

  const handleSubmitText = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = typedInput.trim();
    if (!clean || isThinking) return;
    unlockMobileAudio();
    setCallActivated(true);
    onSendText(clean);
    setTypedInput('');
  };

  const handleActivateMobileCall = async () => {
    unlockMobileAudio();
    setCallActivated(true);
    // Prime microphone permission ONCE on this parent/start tap, then run 100% hands-free with ZERO popups!
    if (speechSupported) {
      const granted = await primeMicPermissionOnce();
      if (granted) {
        setMicPermissionReady(true);
        setUserUsedMicInSession(true);
        onEnableHandsFree();
      }
    }
    onReplayLast();
  };

  const handleMainMicAction = () => {
    unlockMobileAudio();
    setCallActivated(true);
    setUserUsedMicInSession(true);
    setMicPermissionReady(true);
    if (isSpeaking) {
      onStopSpeaking();
      window.setTimeout(() => {
        onToggleMic();
      }, 180);
      return;
    }
    onToggleMic();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-6">
      {/* Slim Kid-Safe Top Call Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 backdrop-blur-md rounded-3xl px-4 py-2.5 border border-orange-100 shadow-soft">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-2xl shrink-0" aria-hidden="true">
            {activeTopic.emoji}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-display font-bold text-slate-800 text-sm sm:text-base truncate">
                {activeTopic.title}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-coral-50 border border-coral-200 text-[10.5px] font-extrabold text-coral-600">
                {level.shortLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium truncate">
              {activeVoiceLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-sunbeam-100 text-amber-800 text-xs font-extrabold">
            <Star className="w-3.5 h-3.5 fill-sunbeam-500 text-sunbeam-500" />
            {totalStars}
          </span>

          <button
            type="button"
            onClick={() => onChangeBigTechEduLevel(BIG_TECH_LEVEL_META[bigTechEduLevel].next)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sunbeam-50 hover:bg-sunbeam-100 text-amber-800 text-xs font-bold border border-amber-200 transition"
            title={`${BIG_TECH_LEVEL_META[bigTechEduLevel].title} (클릭해서 단계 변경)`}
          >
            <span>{BIG_TECH_LEVEL_META[bigTechEduLevel].short}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreenTeacher((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sage-50 hover:bg-sage-100 text-sage-700 text-xs font-bold border border-sage-200 transition"
            title="선생님 얼굴 전체화면 확대/축소"
          >
            {isFullscreenTeacher ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>화면 축소</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>선생님 크게보기</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowTopicBar((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-coral-50 hover:bg-coral-100 text-coral-600 text-xs font-bold border border-coral-200 transition"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>주제 바꾸기</span>
          </button>

          <button
            type="button"
            onClick={onOpenClassroomView}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-skyjoy-50 hover:bg-skyjoy-100 text-sky-700 text-xs font-bold border border-skyjoy-200 transition"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">전체 채팅</span>
          </button>

          <button
            type="button"
            onClick={onOpenParentSetup}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            title="부모님 설정 및 API 키 연결"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>부모님 설정</span>
          </button>
        </div>
      </div>

      {/* Quick Imaginative Topic Switcher Drawer (Chiikawa, Comics, Books, Free Talk...) */}
      {showTopicBar && (
        <div className="bg-white/95 rounded-3xl p-4 border border-coral-200 shadow-soft animate-popIn">
          <div className="text-xs font-extrabold text-slate-700 mb-2.5 flex items-center justify-between">
            <span>🦄 올리비아가 지금 이야기하고 싶은 주제 고르기!</span>
            <button
              type="button"
              onClick={onCycleDayTheme}
              className="text-coral-600 hover:underline font-bold"
            >
              👗 선생님 옷차림 바꾸기 ({dayTheme.koreanDay})
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {featuredTopics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  onPickQuickTopic(topic);
                  setShowTopicBar(false);
                }}
                className={`p-2.5 rounded-2xl border text-left transition ${
                  topic.id === activeTopic.id
                    ? 'bg-coral-500 text-white border-coral-500 shadow-sm'
                    : 'bg-cream hover:bg-coral-50 border-orange-100 text-slate-700'
                }`}
              >
                <div className="text-xl mb-1">{topic.emoji}</div>
                <div className="text-[11.5px] font-extrabold leading-tight line-clamp-2">
                  {topic.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Gentle Banner if Free API Key not connected yet */}
      {!hasRealApiKey && (
        <div className="rounded-2xl bg-gradient-to-r from-sunbeam-50 via-white to-sage-50 border border-amber-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              현재 <strong>체험 모드</strong>예요! <strong>Google AI Studio 무료 API 키</strong>를 넣으면
              치이카와·만화·책 등 어떤 자유 이야기도 <strong>100% 실시간 원어민 속도</strong>로 주고받을 수 있어요!
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenParentSetup}
            className="px-3 py-1.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white font-bold shrink-0 transition"
          >
            🔑 1분 무료 키 연결하기
          </button>
        </div>
      )}

      {/* Galaxy S25 Edge / Mobile Built-in Mic & Speaker 1-Tap Start Bar */}
      {!callActivated && !isSpeaking && !isListening && (
        <div className="rounded-3xl bg-gradient-to-r from-coral-500 via-coral-400 to-sunbeam-500 p-3.5 sm:p-4 text-white shadow-soft flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base">
                터치 없이 바로 이어지는 자동 화상 대화 시작하기
              </div>
              <p className="text-[11.5px] text-white/90">
                시작 버튼 한 번만 누르면 이후엔 핸드폰을 만지지 않고 지안이가 자유롭게 계속 대화할 수 있어요!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              void handleActivateMobileCall();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-coral-600 hover:bg-cream font-display font-bold text-sm shadow-sm transition active:scale-95 shrink-0"
          >
            <PhoneCall className="w-4 h-4" />
            <span>📞 자동 화상 대화 시작!</span>
          </button>
        </div>
      )}

      {/* Main Face-to-Face Video Call Stage */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        {/* Ms. Claire's Large Expressive Gesture / Video Frame */}
        <div className="md:col-span-5 lg:col-span-6 flex flex-col">
          <div className="relative w-full aspect-[4/4.4] max-h-[470px] mx-auto">
            <ExpressiveClaireCanvas
              portraitUrl={dayTheme.portraitUrl}
              dayTheme={dayTheme}
              mood={mood}
              isSpeaking={isSpeaking}
              isListening={isListening}
              isThinking={isThinking}
              isFullscreen={false}
              onToggleFullscreen={() => setIsFullscreenTeacher(true)}
              videoRefreshKey={videoRefreshKey}
            />
          </div>
        </div>

        {/* Right Side: Live Subtitles, Olivia's Speech Mirror & Tactile Voice Call Controls */}
        <div className="md:col-span-7 lg:col-span-6 flex flex-col justify-between gap-4 bg-white/95 rounded-[2rem] p-4 sm:p-5 border border-orange-100 shadow-soft">
          {/* Live Subtitle & Dialogue Card */}
          <div className="space-y-3.5 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-coral-600 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Ms. Claire와 실시간 영어 대화
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleKoreanHint}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                    showKoreanHint
                      ? 'bg-skyjoy-50 border-skyjoy-200 text-sky-700'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <Languages className="w-3 h-3" />
                  <span>한글 힌트</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    unlockMobileAudio();
                    setCallActivated(true);
                    if (isSpeaking) onStopSpeaking();
                    else onReplayLast();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-coral-50 text-coral-600 border border-coral-200 hover:bg-coral-100 transition"
                >
                  {isSpeaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3 h-3" />}
                  <span>{isSpeaking ? '멈춤' : '다시 듣기'}</span>
                </button>
              </div>
            </div>

            {/* Ms. Claire's Current Spoken Bubble */}
            {showLiveSubtitles && latestTeacherMsg && (
              <div className="rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-sage-50/70 via-white to-cream border border-sage-200/80 shadow-sm space-y-2.5">
                <p className="text-base sm:text-[17px] leading-relaxed font-bold text-slate-800">
                  {latestTeacherMsg.text}
                </p>
                {showKoreanHint && latestTeacherMsg.koreanHint && (
                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-500 bg-white/85 rounded-2xl px-3 py-2 border border-slate-100">
                    💡 {latestTeacherMsg.koreanHint}
                  </p>
                )}
              </div>
            )}

            {/* Olivia's Live Voice Transcript / Last Spoken Bubble */}
            {(isListening || interimTranscript || latestStudentMsg || isThinking) && (
              <div className="rounded-2xl px-4 py-3 bg-coral-50/70 border border-coral-200/70 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-coral-600 mb-0.5">
                    {isListening
                      ? `🎤 ${studentNameEn} 말하는 중... (말이 끝나면 자동으로 선생님께 전달돼요!)`
                      : isThinking
                        ? '✨ Ms. Claire가 신나서 대답을 준비 중이에요...'
                        : `👧 방금 ${studentNameEn}가 한 말`}
                  </div>
                  <p className="text-sm font-bold text-slate-800 break-words">
                    {interimTranscript ||
                      (isListening
                        ? 'Speak naturally in English, Olivia!'
                        : latestStudentMsg?.text)}
                  </p>
                </div>
              </div>
            )}

            {/* Quick-Tap Spark Ideas for Olivia */}
            {latestTeacherMsg?.quickReplies && latestTeacherMsg.quickReplies.length > 0 && !isThinking && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-400">
                  💬 영어로 바로 말하거나 아래 말풍선을 눌러도 돼요!
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {latestTeacherMsg.quickReplies.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => {
                        unlockMobileAudio();
                        setCallActivated(true);
                        onSendText(reply);
                      }}
                      className="text-left px-3 py-2 rounded-2xl bg-cream hover:bg-coral-50 border border-orange-100 hover:border-coral-300 text-xs font-bold text-slate-700 hover:text-coral-600 transition active:scale-[0.98]"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Error Notice if Mic blocked */}
          {micError && (
            <div className="px-3.5 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold">
              {micError}
            </div>
          )}

          {/* Bottom Tactile Video-Call Control Dock (Thumb-Zone Sticky on Galaxy S25 Edge!) */}
          <div className="sticky bottom-2 z-20 bg-white/95 backdrop-blur-md pt-3 pb-1 border-t border-orange-100 space-y-2.5 rounded-b-3xl">
            <div className="flex items-center justify-between gap-2.5">
              {/* Hands-Free Auto-Conversation Toggle */}
              <button
                type="button"
                onClick={onToggleHandsFree}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-2xl text-xs font-extrabold border transition shrink-0 ${
                  handsFreeMode
                    ? 'bg-sage-50 border-sage-300 text-sage-600'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <Radio className={`w-3.5 h-3.5 ${handsFreeMode ? 'animate-pulse text-sage-500' : ''}`} />
                <span className="hidden sm:inline">{handsFreeMode ? '자동 이어말하기 ON' : '자동 이어말하기 OFF'}</span>
                <span className="sm:hidden">{handsFreeMode ? '자동 ON' : '수동'}</span>
              </button>

              {/* Giant FaceTime Mic / Interrupt Button (56px Touch Target for Galaxy S25 Edge) */}
              <button
                type="button"
                disabled={isThinking || !speechSupported}
                onClick={handleMainMicAction}
                className={`flex-1 min-h-[52px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full font-display font-bold text-sm sm:text-base transition-all shadow-md active:scale-95 ${
                  isListening
                    ? 'bg-rose-500 hover:bg-rose-600 text-white ring-4 ring-rose-200 animate-pulse'
                    : isSpeaking
                      ? 'bg-skyjoy-500 hover:bg-skyjoy-600 text-white ring-2 ring-skyjoy-200'
                      : 'bg-gradient-to-r from-coral-500 to-coral-400 hover:from-coral-600 hover:to-coral-500 text-white'
                } ${!speechSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-5 h-5" />
                    <span>말하기 끝! 보내기</span>
                  </>
                ) : isSpeaking ? (
                  <>
                    <Mic className="w-5 h-5" />
                    <span>말 끊고 바로 대답하기 🎤</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5" />
                    <span>눌러서 영어로 말하기 🎤</span>
                  </>
                )}
              </button>
            </div>

            {/* Compact Free-Type Fallback Input */}
            <form onSubmit={handleSubmitText} className="flex items-center gap-2">
              <input
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                disabled={isThinking}
                placeholder={`Type anything in English (or Korean topic), ${studentNameEn}...`}
                className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl bg-cream border border-orange-200/80 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-coral-400 focus:ring-2 focus:ring-coral-100"
              />
              <button
                type="submit"
                disabled={!typedInput.trim() || isThinking}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-2xl bg-sage-500 hover:bg-sage-600 disabled:bg-slate-200 text-white font-bold text-sm transition shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>전송</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* FULLSCREEN IMMERSIVE TEACHER VIDEO CALL OVERLAY (Expand / Shrink anytime before or during talk!) */}
      {isFullscreenTeacher && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ms. Claire 전체화면 화상 수업"
          className="fixed inset-0 z-50 bg-slate-950 flex flex-col"
        >
          {/* Full-Viewport Teacher Stage */}
          <div className="relative flex-1 w-full h-full max-w-3xl mx-auto overflow-hidden">
            <ExpressiveClaireCanvas
              portraitUrl={dayTheme.portraitUrl}
              dayTheme={dayTheme}
              mood={mood}
              isSpeaking={isSpeaking}
              isListening={isListening}
              isThinking={isThinking}
              isFullscreen
              onToggleFullscreen={() => setIsFullscreenTeacher(false)}
              videoRefreshKey={videoRefreshKey}
            />

            {/* Floating Top-Left Topic & Caption Toggle */}
            <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/65 text-white text-xs font-extrabold backdrop-blur-md">
                <span>{activeTopic.emoji}</span>
                <span className="max-w-[160px] sm:max-w-[260px] truncate">{activeTopic.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowFullscreenCaption((v) => !v)}
                className="px-2.5 py-1.5 rounded-full bg-slate-900/60 hover:bg-slate-900/80 text-white text-[11px] font-bold backdrop-blur-md transition"
              >
                {showFullscreenCaption ? '자막 숨기기' : '자막 보기'}
              </button>
            </div>

            {/* Floating Bottom Immersive Subtitle & Live Mic Controls */}
            <div className="absolute inset-x-0 bottom-0 z-20 p-3 sm:p-5 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent space-y-2.5 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {/* Live Subtitle Overlay */}
              {showFullscreenCaption && latestTeacherMsg && (
                <div className="rounded-2xl bg-slate-900/70 backdrop-blur-md border border-white/15 px-4 py-3 text-white space-y-1">
                  <p className="text-sm sm:text-base font-bold leading-snug">
                    {latestTeacherMsg.text}
                  </p>
                  {showKoreanHint && latestTeacherMsg.koreanHint && (
                    <p className="text-xs text-amber-200/95 leading-snug">
                      💡 {latestTeacherMsg.koreanHint}
                    </p>
                  )}
                </div>
              )}

              {/* Live Olivia Listening Transcript */}
              {(isListening || interimTranscript || isThinking) && (
                <div className="rounded-xl bg-coral-500/85 backdrop-blur-md px-3.5 py-2 text-white text-xs font-bold">
                  {isListening
                    ? `🎤 ${studentNameEn}: ${interimTranscript || 'Speak naturally in English...'}`
                    : '✨ Ms. Claire가 대답을 준비 중이에요...'}
                </div>
              )}

              {/* Fullscreen Bottom Action Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleHandsFree}
                  className={`px-3 py-3 rounded-2xl text-xs font-extrabold backdrop-blur-md border transition shrink-0 ${
                    handsFreeMode
                      ? 'bg-emerald-500/85 border-emerald-300 text-white'
                      : 'bg-slate-900/70 border-white/20 text-white/80'
                  }`}
                >
                  {handsFreeMode ? '자동 ON' : '수동'}
                </button>

                <button
                  type="button"
                  disabled={isThinking || !speechSupported}
                  onClick={handleMainMicAction}
                  className={`flex-1 min-h-[52px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full font-display font-bold text-sm sm:text-base shadow-lg transition active:scale-95 ${
                    isListening
                      ? 'bg-rose-500 text-white ring-4 ring-rose-300/60 animate-pulse'
                      : isSpeaking
                        ? 'bg-sky-500 text-white'
                        : 'bg-gradient-to-r from-coral-500 to-coral-400 text-white'
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-5 h-5" />
                      <span>말하기 끝! 보내기</span>
                    </>
                  ) : isSpeaking ? (
                    <>
                      <Mic className="w-5 h-5" />
                      <span>말 끊고 바로 대답하기 🎤</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5" />
                      <span>눌러서 영어로 말하기 🎤</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    unlockMobileAudio();
                    setCallActivated(true);
                    if (isSpeaking) onStopSpeaking();
                    else onReplayLast();
                  }}
                  className="p-3.5 rounded-full bg-white/90 hover:bg-white text-coral-600 shadow-md transition shrink-0"
                  title={isSpeaking ? '멈춤' : '다시 듣기'}
                >
                  {isSpeaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsFullscreenTeacher(false)}
                  className="p-3.5 rounded-full bg-slate-800/90 hover:bg-slate-700 text-white border border-white/20 shadow-md transition shrink-0"
                  title="화면 축소하기"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FaceTimeCallView;
