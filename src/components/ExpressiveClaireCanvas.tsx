import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Video } from 'lucide-react';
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
  videoRefreshKey?: number;
}

type PoseKey = 'greeting' | 'talking' | 'listening' | 'cheering' | 'thinking';

const POSE_ASSETS: Record<Exclude<PoseKey, 'greeting'>, string> = {
  talking: './assets/claire-pose-talking.jpg',
  listening: './assets/claire-pose-listening.jpg',
  cheering: './assets/claire-pose-cheering.jpg',
  thinking: './assets/claire-pose-thinking.jpg',
};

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
    emoji: '🥰',
    text: '감동 & 폭풍 칭찬 중!',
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

  // Preload all real-human gesture poses (only register those that exist cleanly)
  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(POSE_ASSETS) as Array<[Exclude<PoseKey, 'greeting'>, string]>;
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
  }, []);

  // Subscribe to real-time speech energy for smooth acoustic halo & sound wave bars (NO distorted face stretching!)
  useEffect(() => {
    return subscribeAudioEnergy((energy) => {
      if (Math.abs(energy - rafEnergyRef.current) > 0.04) {
        rafEnergyRef.current = energy;
        setLiveEnergy(energy);
      }
    });
  }, []);

  // While Ms. Claire speaks, gently alternate natural real-human conversational gestures every ~2.6s
  useEffect(() => {
    if (!isSpeaking) {
      setTalkGestureBeat(0);
      return undefined;
    }
    const id = window.setInterval(() => {
      setTalkGestureBeat((b) => (b + 1) % 3);
    }, 2600);
    return () => window.clearInterval(id);
  }, [isSpeaking]);

  // Select which authentic real-human gesture pose to display (ZERO fake eye ovals, ZERO warped skin!)
  const resolveActivePose = (): PoseKey => {
    if (isListening) return availablePoses.listening ? 'listening' : 'greeting';
    if (isThinking) return availablePoses.thinking ? 'thinking' : 'greeting';
    if (isSpeaking) {
      if ((mood === 'cheering' || mood === 'proud') && talkGestureBeat === 1) {
        return availablePoses.cheering || availablePoses.thinking ? (availablePoses.cheering ? 'cheering' : 'thinking') : 'greeting';
      }
      if (talkGestureBeat === 1 && availablePoses.thinking) {
        return 'thinking';
      }
      if (talkGestureBeat === 2 && availablePoses.listening) {
        return 'listening';
      }
      return availablePoses.talking ? 'talking' : 'greeting';
    }
    if ((mood === 'cheering' || mood === 'proud') && availablePoses.cheering) {
      return 'cheering';
    }
    if (mood === 'curious' && availablePoses.thinking) {
      return 'thinking';
    }
    return availablePoses.listening && mood !== 'waving' ? 'listening' : 'greeting';
  };

  const activePose = resolveActivePose();

  // Check if a real photorealistic AI video loop is available for the current state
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
    ...(availablePoses.talking ? [{ key: 'talking' as PoseKey, src: availablePoses.talking }] : []),
    ...(availablePoses.listening ? [{ key: 'listening' as PoseKey, src: availablePoses.listening }] : []),
    ...(availablePoses.cheering ? [{ key: 'cheering' as PoseKey, src: availablePoses.cheering }] : []),
    ...(availablePoses.thinking ? [{ key: 'thinking' as PoseKey, src: availablePoses.thinking }] : []),
  ];

  return (
    <div className="relative w-full h-full select-none">
      {/* Live Audio-Reactive Warm Halo */}
      <div
        aria-hidden="true"
        className="absolute -inset-1.5 rounded-[2rem] transition-all duration-300 pointer-events-none blur-md"
        style={{
          background: expr.glowColor,
          opacity: isSpeaking ? 0.55 + liveEnergy * 0.45 : isListening ? 0.85 : 0.35,
          transform: isSpeaking ? `scale(${1 + liveEnergy * 0.02})` : 'scale(1)',
        }}
      />

      {/* Real-Human Video / Multi-Pose Gesture Stage */}
      <div className="relative w-full h-full rounded-[1.75rem] overflow-hidden bg-cream shadow-soft ring-2 ring-white/90">
        {activeVideoUrl ? (
          /* Mode A: True Real-Human Seamless Looping Video (Gemini Omni 1.2 Flash) */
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
          /* Mode B: Silky Photorealistic Multi-Pose Real-Human Gesture Crossfade (ZERO fake ovals!) */
          <div className="relative w-full h-full overflow-hidden">
            {poseList.map((item) => {
              const isVisible = item.key === activePose;
              return (
                <img
                  key={item.key}
                  src={item.src}
                  alt={`Ms. Claire — ${item.key}`}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.endsWith('claire-teacher.jpg')) {
                      target.src = './assets/claire-teacher.jpg';
                    }
                  }}
                  className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out will-change-transform ${
                    isVisible
                      ? isListening
                        ? 'opacity-100 scale-[1.03]'
                        : isSpeaking
                          ? 'opacity-100 scale-[1.02]'
                          : 'opacity-100 scale-100'
                      : 'opacity-0 scale-[1.01] pointer-events-none'
                  }`}
                />
              );
            })}
          </div>
        )}

        {/* Top-left Daily Classroom Theme Badge */}
        <div
          className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-sm backdrop-blur-md border ${dayTheme.pillClass}`}
        >
          <span aria-hidden="true">{dayTheme.badgeEmoji}</span>
          <span>
            {dayTheme.dayName} · {dayTheme.themeTitle}
          </span>
        </div>

        {/* Top-right LIVE Video Call Status Dot */}
        <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/55 text-white text-[11px] font-bold backdrop-blur-md">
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
            {activeVideoUrl ? 'HD VIDEO' : isSpeaking ? 'SPEAKING' : isListening ? 'LISTENING' : 'BOSTON LIVE'}
          </span>
        </div>

        {/* Floating Celebration Sparkles when Proud / Cheering */}
        {expr.sparkles && (
          <div aria-hidden="true" className="absolute top-12 right-4 flex flex-col gap-2 pointer-events-none">
            <span className="text-xl animate-float">✨</span>
            <span className="text-lg animate-bounce">🌟</span>
          </div>
        )}

        {/* Bottom Gradient + Natural Expression Badge + Live Voice Equalizer */}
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
      </div>
    </div>
  );
};

export default ExpressiveClaireCanvas;
