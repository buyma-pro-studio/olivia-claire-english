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
  { emoji: string; text: string }
> = {
  waving: {
    emoji: '👋',
    text: '반갑게 인사하는 중',
  },
  cheering: {
    emoji: '😊',
    text: '환하게 웃으며 공감 중',
  },
  curious: {
    emoji: '✨',
    text: '흥미진진하게 듣는 중',
  },
  proud: {
    emoji: '💛',
    text: '따뜻하게 응원하는 중',
  },
  listening: {
    emoji: '👂',
    text: '올리비아 이야기 경청 중',
  },
  thinking: {
    emoji: '💭',
    text: '재미있는 대답 준비 중...',
  },
};

const CROSSFADE_DURATION_MS = 750;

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
  const [showThinkingPose, setShowThinkingPose] = useState(false);
  const [liveEnergy, setLiveEnergy] = useState(0);
  const rafEnergyRef = useRef(0);

  // TRUE DOUBLE-BUFFERED ZERO-FLASH CROSSFADE STATE:
  // `baseSrc` ALWAYS remains locked at opacity: 1 underneath so the background NEVER bleeds through
  // as a bright white flash ("깜박깜박 빛") during transitions!
  const [baseSrc, setBaseSrc] = useState<string>(portraitUrl);
  const [overlaySrc, setOverlaySrc] = useState<string | null>(null);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const baseSrcRef = useRef(portraitUrl);
  const fadeTimersRef = useRef<number[]>([]);

  // Reset base portrait cleanly only when dayTheme outfit changes
  useEffect(() => {
    fadeTimersRef.current.forEach((id) => window.clearTimeout(id));
    fadeTimersRef.current = [];
    baseSrcRef.current = portraitUrl;
    setBaseSrc(portraitUrl);
    setOverlaySrc(null);
    setOverlayVisible(false);
  }, [dayTheme.id, portraitUrl]);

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
  // Preload & decode gesture poses belonging ONLY to the current dayTheme's exact outfit
  useEffect(() => {
    let cancelled = false;
    setAvailablePoses({});

    const pack = dayTheme.gesturePoses;
    if (!pack) return undefined;

    const entries = Object.entries(pack).filter(
      (entry): entry is [Exclude<PoseKey, 'greeting'>, string] => Boolean(entry[1]),
    );

    entries.forEach(([key, url]) => {
      const img = new Image();
      img.decoding = 'async';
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

  // Subscribe to real-time speech energy ONLY for the tiny equalizer bars (never flashing the photo!)
  useEffect(() => {
    return subscribeAudioEnergy((energy) => {
      if (Math.abs(energy - rafEnergyRef.current) > 0.05) {
        rafEnergyRef.current = energy;
        setLiveEnergy(energy);
      }
    });
  }, []);

  // Debounce 'thinking' pose by 1100ms so fast Gemini replies don't cause an extra visual hop
  useEffect(() => {
    if (!isThinking) {
      setShowThinkingPose(false);
      return undefined;
    }
    const id = window.setTimeout(() => {
      setShowThinkingPose(true);
    }, 1100);
    return () => window.clearTimeout(id);
  }, [isThinking]);

  // Helper: pick first preloaded pose within the SAME outfit
  const pickAvailableSrc = (order: PoseKey[]): string => {
    for (const k of order) {
      if (k === 'greeting') return portraitUrl;
      const found = availablePoses[k];
      if (found) return found;
    }
    return portraitUrl;
  };

  // CALM, STEADY POSE SELECTION (Zero frantic 2.2-second mid-sentence jumping!)
  // One natural human pose per conversational phase:
  // - Speaking -> steady warm talking pose
  // - Listening -> attentive listening pose
  // - Long Thinking (>1.1s) -> gentle curious thinking pose
  // - Idle/Start -> warm greeting pose
  const targetPoseSrc = (() => {
    if (isListening) {
      return pickAvailableSrc(['listening', 'greeting']);
    }
    if (showThinkingPose) {
      return pickAvailableSrc(['thinking', 'listening', 'greeting']);
    }
    if (isSpeaking) {
      return pickAvailableSrc(['talking', 'greeting']);
    }
    if (mood === 'listening') {
      return pickAvailableSrc(['listening', 'greeting']);
    }
    if (mood === 'curious') {
      return pickAvailableSrc(['thinking', 'greeting']);
    }
    return portraitUrl;
  })();

  // Trigger silky zero-flash double-buffered crossfade ONLY when targetPoseSrc actually changes
  useEffect(() => {
    if (targetPoseSrc === baseSrcRef.current) return undefined;

    // Clear any in-flight timers cleanly
    fadeTimersRef.current.forEach((id) => window.clearTimeout(id));
    fadeTimersRef.current = [];

    // Mount new image on top at opacity: 0 while baseSrc stays solid at opacity: 1 underneath
    setOverlaySrc(targetPoseSrc);
    setOverlayVisible(false);

    // Wait 2 animation frames so the browser paints opacity: 0 first, then smoothly dissolves to 1
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setOverlayVisible(true);
      });
    });

    const commitTimer = window.setTimeout(() => {
      baseSrcRef.current = targetPoseSrc;
      setBaseSrc(targetPoseSrc);
      setOverlaySrc(null);
      setOverlayVisible(false);
    }, CROSSFADE_DURATION_MS + 60);

    fadeTimersRef.current.push(commitTimer);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [targetPoseSrc]);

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

  return (
    <div className="relative w-full h-full select-none">
      {/* Calm, Steady Teacher Video / Double-Buffered Zero-Flash Stage (NO pulsing/flashing light halo!) */}
      <div
        className={`relative w-full h-full overflow-hidden bg-[#1e1a17] ${
          isFullscreen
            ? 'rounded-none'
            : 'rounded-[1.75rem] shadow-soft ring-2 ring-orange-100/90'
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
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="relative w-full h-full overflow-hidden bg-[#1e1a17]">
            {/* Base Layer: ALWAYS solid opacity-100 so light/background NEVER flashes through */}
            <img
              src={baseSrc}
              alt="Ms. Claire"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.src.endsWith('claire-teacher.jpg')) {
                  target.src = portraitUrl;
                }
              }}
              className={`absolute inset-0 w-full h-full object-cover object-top transition-transform duration-1000 ease-out ${
                isListening ? 'scale-[1.015]' : 'scale-100'
              }`}
              style={{ zIndex: 1 }}
            />

            {/* Top Dissolve Layer: smoothly fades 0 -> 1 over the solid base layer */}
            {overlaySrc && (
              <img
                src={overlaySrc}
                alt="Ms. Claire transition"
                className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity ease-in-out pointer-events-none ${
                  overlayVisible ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  zIndex: 2,
                  transitionDuration: `${CROSSFADE_DURATION_MS}ms`,
                }}
              />
            )}
          </div>
        )}

        {/* Top-left Same-Day Outfit / Classroom Theme Badge */}
        {!isFullscreen && (
          <div
            className={`absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-sm backdrop-blur-md border ${dayTheme.pillClass}`}
          >
            <span aria-hidden="true">{dayTheme.badgeEmoji}</span>
            <span>{dayTheme.dayName}</span>
          </div>
        )}

        {/* Top-right Calm LIVE Status (steady dot, no blinking/pinging) + Fullscreen Toggle */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/55 text-white text-[11px] font-bold backdrop-blur-md">
            <span
              className={`w-2 h-2 rounded-full ${
                isListening ? 'bg-sky-400' : 'bg-emerald-400'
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

        {/* Bottom Gradient + Calm Expression Badge + Live Voice Equalizer (standard view) */}
        {!isFullscreen && (
          <div className="absolute inset-x-0 bottom-0 z-10 pt-10 pb-3 px-3 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-transparent flex items-end justify-between gap-2">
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
                    className="w-1 bg-white rounded-full transition-all duration-100"
                    style={{
                      height: `${Math.max(5, Math.round((liveEnergy > 0.05 ? liveEnergy : 0.6) * 15 * mult))}px`,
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
