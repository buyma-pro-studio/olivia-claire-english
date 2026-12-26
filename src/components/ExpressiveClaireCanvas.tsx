import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Sparkles, Video } from 'lucide-react';
import { subscribeAudioEnergy } from '../services/speechEngine';
import {
  loadCachedAvatarVideos,
  type AvatarVideoState,
} from '../services/videoAvatarEngine';
import type { DailyTheme, TeacherMood } from '../types';

export interface ExpressiveClaireCanvasProps {
  portraitUrl: string;
  dayTheme: DailyTheme;
  mood: TeacherMood;
  isSpeaking: boolean;
  isListening: boolean;
  isThinking: boolean;
  compact?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  videoRefreshKey?: number;
}

type PoseKey =
  | 'greeting'
  | 'listening'
  | 'thinking'
  | 'talking'
  | 'cheering'
  | 'encouraging';

const EXPRESSION_LABELS: Record<
  TeacherMood,
  { emoji: string; text: string; glowColor: string; sparkles: boolean }
> = {
  waving: {
    emoji: '👋',
    text: '반갑게 손 흔들며 인사 중',
    glowColor: 'rgba(251, 191, 36, 0.32)',
    sparkles: false,
  },
  cheering: {
    emoji: '👏',
    text: '활짝 웃으며 박수 응원 중!',
    glowColor: 'rgba(249, 112, 82, 0.40)',
    sparkles: true,
  },
  curious: {
    emoji: '🤔',
    text: '호기심 반짝! 흥미진진',
    glowColor: 'rgba(56, 189, 248, 0.36)',
    sparkles: false,
  },
  proud: {
    emoji: '👍',
    text: '감동 & 엄지척 칭찬 중!',
    glowColor: 'rgba(251, 191, 36, 0.46)',
    sparkles: true,
  },
  listening: {
    emoji: '👂',
    text: '올리비아 이야기 집중 경청 중',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    sparkles: false,
  },
  thinking: {
    emoji: '💭',
    text: '재미있는 대답 생각 중...',
    glowColor: 'rgba(91, 185, 140, 0.36)',
    sparkles: false,
  },
};

export const ExpressiveClaireCanvas: React.FC<ExpressiveClaireCanvasProps> = ({
  portraitUrl,
  dayTheme,
  mood,
  isSpeaking,
  isListening,
  isThinking,
  compact = false,
  isFullscreen = false,
  onToggleFullscreen,
  videoRefreshKey = 0,
}) => {
  const [cachedVideos, setCachedVideos] = useState<Partial<Record<AvatarVideoState, string>>>({});
  const [availablePoses, setAvailablePoses] = useState<Partial<Record<PoseKey, string>>>({});
  const [talkGestureBeat, setTalkGestureBeat] = useState(0);
  const [liveEnergy, setLiveEnergy] = useState(0);
  const rafEnergyRef = useRef(0);

  // Load any user-generated real human MP4 loops from IndexedDB (0ms replay!)
  useEffect(() => {
    let active = true;
    void loadCachedAvatarVideos().then((urls) => {
      if (active) setCachedVideos(urls);
    });
    return () => {
      active = false;
    };
  }, [videoRefreshKey]);

  // STRICT SAME-OUTFIT LOCK:
  // Only preload gesture poses that belong to the CURRENT dayTheme's exact outfit!
  // Never mix poses from a different outfit mid-conversation.
  useEffect(() => {
    let cancelled = false;
    setAvailablePoses({});

    const pack = dayTheme.gesturePoses;
    if (!pack) {
      return undefined;
    }

    const entries = Object.entries(pack).filter(
      (entry): entry is [Exclude<PoseKey, 'greeting'>, string] => Boolean(entry[1]),
    );

    entries.forEach(([key, url]) => {
      const img = new Image();
      img.onload = () => {
        if (!cancelled) {
          setAvailablePoses((prev) => ({ ...prev, [key]: url }));
        }
      };
      img.src = url;
    });

    return () => {
      cancelled = true;
    };
  }, [dayTheme.id, dayTheme.gesturePoses]);

  // Subscribe to real-time speech energy for smooth acoustic halo & sound wave bars
  useEffect(() => {
    return subscribeAudioEnergy((energy) => {
      if (Math.abs(energy - rafEnergyRef.current) > 0.04) {
        rafEnergyRef.current = energy;
        setLiveEnergy(energy);
      }
    });
  }, []);

  // Natural conversational gesture pacing while Ms. Claire speaks (~2.2s per natural human gesture beat)
  useEffect(() => {
    if (!isSpeaking) {
      setTalkGestureBeat(0);
      return undefined;
    }
    const id = window.setInterval(() => {
      setTalkGestureBeat((b) => (b + 1) % 4);
    }, 2200);
    return () => window.clearInterval(id);
  }, [isSpeaking]);

  // Helper: pick first available pose from preference order, always staying strictly within the same outfit
  const pickAvailable = (order: PoseKey[]): PoseKey => {
    for (const k of order) {
      if (k === 'greeting') return 'greeting';
      if (availablePoses[k]) return k;
    }
    return 'greeting';
  };

  // Rich, expressive same-outfit conversational gesture choreography
  const resolveActivePose = (): PoseKey => {
    if (isListening) {
      return pickAvailable(['listening', 'greeting']);
    }
    if (isThinking) {
      return pickAvailable(['thinking', 'listening', 'greeting']);
    }
    if (isSpeaking) {
      if (mood === 'cheering' || mood === 'proud') {
        const seq: PoseKey[][] = [
          ['cheering', 'encouraging', 'talking', 'greeting'],
          ['encouraging', 'talking', 'thinking', 'greeting'],
          ['talking', 'cheering', 'greeting'],
          ['cheering', 'listening', 'greeting'],
        ];
        return pickAvailable(seq[talkGestureBeat % seq.length]);
      }
      if (mood === 'curious') {
        const seq: PoseKey[][] = [
          ['talking', 'thinking', 'greeting'],
          ['thinking', 'encouraging', 'greeting'],
          ['encouraging', 'talking', 'greeting'],
          ['listening', 'talking', 'greeting'],
        ];
        return pickAvailable(seq[talkGestureBeat % seq.length]);
      }
      // Warm friendly natural teacher storytelling cadence
      const seq: PoseKey[][] = [
        ['talking', 'greeting'],
        ['encouraging', 'thinking', 'greeting'],
        ['talking', 'cheering', 'greeting'],
        ['thinking', 'listening', 'greeting'],
      ];
      return pickAvailable(seq[talkGestureBeat % seq.length]);
    }

    if (mood === 'cheering') {
      return pickAvailable(['cheering', 'encouraging', 'greeting']);
    }
    if (mood === 'proud') {
      return pickAvailable(['encouraging', 'cheering', 'greeting']);
    }
    if (mood === 'curious') {
      return pickAvailable(['thinking', 'listening', 'greeting']);
    }
    if (mood === 'listening') {
      return pickAvailable(['listening', 'greeting']);
    }
    return 'greeting';
  };

  const activePose = resolveActivePose();

  const targetVideoState: AvatarVideoState =
    isSpeaking
      ? mood === 'cheering' || mood === 'proud'
        ? 'cheering'
        : 'talking'
      : mood === 'cheering' || mood === 'proud'
        ? 'cheering'
        : 'listening';
  const activeVideoUrl =
    cachedVideos[targetVideoState] || cachedVideos.talking || cachedVideos.listening;

  const expr = EXPRESSION_LABELS[isListening ? 'listening' : isThinking ? 'thinking' : mood];

  const poseList: Array<{ key: PoseKey; src: string }> = [
    { key: 'greeting', src: portraitUrl },
    ...(Object.entries(availablePoses) as Array<[PoseKey, string]>).map(([key, src]) => ({
      key,
      src,
    })),
  ];

  return (
    <div className="relative w-full h-full select-none">
      {/* Live Audio-Reactive Warm Halo (hidden in fullscreen edge-to-edge mode) */}
      {!isFullscreen && (
        <div
          aria-hidden="true"
          className="absolute -inset-1.5 rounded-[2rem] transition-all duration-300 pointer-events-none blur-md"
          style={{
            background: expr.glowColor,
            opacity: isSpeaking ? 0.55 + liveEnergy * 0.45 : isListening ? 0.85 : 0.35,
            transform: isSpeaking ? `scale(${1 + liveEnergy * 0.02})` : 'scale(1)',
          }}
        />
      )}

      {/* Real-Human Video / Same-Outfit Multi-Pose Gesture Stage */}
      <div
        className={`relative w-full h-full overflow-hidden bg-slate-900 ${
          isFullscreen ? 'rounded-none' : 'rounded-[1.75rem] shadow-soft ring-2 ring-white/90'
        }`}
      >
        {activeVideoUrl ? (
          <video
            key={activeVideoUrl}
            src={activeVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover object-top transition-opacity duration-500"
          />
        ) : (
          <div className="relative w-full h-full overflow-hidden bg-cream">
            {poseList.map((item) => {
              const isVisible = item.key === activePose;
              return (
                <img
                  key={`${dayTheme.id}-${item.key}`}
                  src={item.src}
                  alt={`Ms. Claire — ${item.key}`}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.endsWith('claire-teacher.jpg')) {
                      target.src = portraitUrl;
                    }
                  }}
                  className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out will-change-transform ${
                    isVisible
                      ? isListening
                        ? 'opacity-100 scale-[1.03]'
                        : isSpeaking
                          ? 'opacity-100 scale-[1.015]'
                          : 'opacity-100 scale-100'
                      : 'opacity-0 scale-[1.01] pointer-events-none'
                  }`}
                />
              );
            })}
          </div>
        )}

        {/* Top-left Same-Day Outfit / Classroom Theme Badge */}
        {!isFullscreen && (
          <div
            className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-sm backdrop-blur-md border ${dayTheme.pillClass}`}
          >
            <span aria-hidden="true">{dayTheme.badgeEmoji}</span>
            <span>{dayTheme.dayName}</span>
          </div>
        )}

        {/* Top-right LIVE Status + Fullscreen Expand/Shrink Button */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/55 text-white text-[11px] font-bold backdrop-blur-md">
            <span
              className={`w-2 h-2 rounded-full ${
                isSpeaking
                  ? 'bg-emerald-400 animate-ping'
                  : isListening
                    ? 'bg-sky-400 animate-pulse'
                    : 'bg-emerald-400'
              }`}
            />
            <span>
              {activeVideoUrl
                ? 'HD VIDEO'
                : isSpeaking
                  ? 'SPEAKING'
                  : isListening
                    ? 'LISTENING'
                    : 'BOSTON LIVE'}
            </span>
          </div>

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? '선생님 화면 축소하기' : '선생님 전체화면으로 확대하기'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-900/70 hover:bg-slate-900/90 text-white text-[11px] font-extrabold backdrop-blur-md shadow-md transition active:scale-95"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>축소</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>전체화면</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Floating Celebration Sparkles when Proud / Cheering */}
        {expr.sparkles && (
          <div aria-hidden="true" className="absolute top-14 right-4 flex flex-col gap-2 pointer-events-none">
            <span className="text-xl animate-float">✨</span>
            <span className="text-lg animate-bounce">🌟</span>
          </div>
        )}

        {/* Bottom Gradient + Natural Expression Badge + Live Voice Equalizer (standard view) */}
        {!isFullscreen && (
          <div className="absolute inset-x-0 bottom-0 pt-10 pb-3 px-3 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-transparent flex items-end justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-md text-slate-800 text-xs font-extrabold shadow-sm">
              <span aria-hidden="true">{expr.emoji}</span>
              <span>{expr.text}</span>
            </div>

            {isSpeaking ? (
              <div
                aria-label="Ms. Claire speaking voice wave"
                className="inline-flex items-end gap-1 h-6 px-3 py-1 rounded-full bg-coral-500/95 backdrop-blur-md shadow-sm"
              >
                {[0.6, 1.0, 0.75, 0.95, 0.65].map((mult, idx) => (
                  <span
                    key={idx}
                    className="w-1 bg-white rounded-full transition-all duration-75"
                    style={{
                      height: `${Math.max(5, Math.round((liveEnergy > 0.05 ? liveEnergy : 0.65) * 16 * mult))}px`,
                    }}
                  />
                ))}
              </div>
            ) : !compact ? (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md text-[11px] font-bold text-coral-600 shadow-sm">
                {activeVideoUrl ? <Video className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                <span>Ms. Claire</span>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpressiveClaireCanvas;
