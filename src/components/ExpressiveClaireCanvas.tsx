import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { subscribeAudioEnergy } from '../services/speechEngine';
import type { DailyTheme, TeacherMood } from '../types';

export interface ExpressiveClaireCanvasProps {
  portraitUrl: string;
  dayTheme: DailyTheme;
  mood: TeacherMood;
  isSpeaking: boolean;
  isListening: boolean;
  isThinking: boolean;
  compact?: boolean;
}

const EXPRESSION_LABELS: Record<
  TeacherMood,
  { emoji: string; text: string; glowColor: string; sparkles: boolean }
> = {
  waving: {
    emoji: '👋',
    text: '환하게 인사 중',
    glowColor: 'rgba(251, 191, 36, 0.35)',
    sparkles: false,
  },
  cheering: {
    emoji: '😄',
    text: '신나게 웃으며 응원 중!',
    glowColor: 'rgba(249, 112, 82, 0.42)',
    sparkles: true,
  },
  curious: {
    emoji: '✨',
    text: '호기심 반짝! 흥미진진',
    glowColor: 'rgba(56, 189, 248, 0.38)',
    sparkles: false,
  },
  proud: {
    emoji: '🥰',
    text: '감동 & 폭풍 칭찬 중!',
    glowColor: 'rgba(251, 191, 36, 0.48)',
    sparkles: true,
  },
  listening: {
    emoji: '👂',
    text: '고개 끄덕이며 경청 중...',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    sparkles: false,
  },
  thinking: {
    emoji: '💭',
    text: '재미있는 대답 생각 중...',
    glowColor: 'rgba(91, 185, 140, 0.38)',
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
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const energyRef = useRef(0);
  const smoothMouthRef = useRef(0);
  const stateRef = useRef({ mood, isSpeaking, isListening, isThinking });
  stateRef.current = { mood, isSpeaking, isListening, isThinking };

  // Subscribe to real-time 60fps Web Audio API speech amplitude
  useEffect(() => {
    return subscribeAudioEnergy((energy) => {
      energyRef.current = energy;
    });
  }, []);

  // Load current daily Ms. Claire portrait image
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.onerror = () => {
      if (cancelled) return;
      if (!portraitUrl.endsWith('claire-teacher.jpg')) {
        img.src = './assets/claire-teacher.jpg';
      }
    };
    img.src = portraitUrl;
    return () => {
      cancelled = true;
    };
  }, [portraitUrl]);

  // 60fps Lifelike Facial Animation Loop (Audio-driven Lip-Sync + Natural Blinking + Emotional Head Motion)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let nextBlinkAt = performance.now() + 2600 + Math.random() * 2400;
    let blinkProgress = 0;
    let isBlinking = false;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);

      const img = imgRef.current;
      if (!img || !img.naturalWidth) return;

      const {
        mood: curMood,
        isSpeaking: speaking,
        isListening: listening,
        isThinking: thinking,
      } = stateRef.current;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // Compute target mouth openness from live audio energy (with natural syllable ripple fallback when speaking)
      let targetMouth = 0;
      if (speaking) {
        const live = energyRef.current;
        if (live > 0.02) {
          targetMouth = Math.min(1, live * 1.35);
        } else {
          // Organic speech-syllable envelope fallback if audio node is muted/browser-synthesized
          targetMouth =
            0.22 +
            0.38 * Math.abs(Math.sin(now * 0.013)) +
            0.25 * Math.abs(Math.sin(now * 0.021 + 1.1));
        }
      }
      // Smooth spring interpolation for natural jaw movement
      smoothMouthRef.current += (targetMouth - smoothMouthRef.current) * 0.34;
      const mouth = smoothMouthRef.current;

      // Natural eye blink scheduler every 3.0 ~ 5.5s
      if (!isBlinking && now >= nextBlinkAt) {
        isBlinking = true;
        blinkProgress = 0;
      }
      let blinkAmount = 0;
      if (isBlinking) {
        blinkProgress += 0.14; // ~140ms full blink
        blinkAmount = Math.sin(Math.min(Math.PI, blinkProgress * Math.PI));
        if (blinkProgress >= 1) {
          isBlinking = false;
          blinkAmount = 0;
          nextBlinkAt = now + 2900 + Math.random() * 2600;
        }
      }

      // Organic breathing, listening nod, curious head tilt, and joyful cheer bounce
      const breathY = Math.sin(now * 0.0018) * 2.2;
      const listeningNodY = listening ? Math.sin(now * 0.0046) * 4.2 : 0;
      const cheerBounceY =
        curMood === 'cheering' || curMood === 'proud'
          ? Math.sin(now * 0.0065) * 3.0
          : 0;
      const speakingHeadNodY = speaking ? mouth * 2.4 : 0;

      const tiltRad =
        curMood === 'curious' || thinking
          ? Math.sin(now * 0.0022) * 0.026 + 0.018
          : listening
            ? Math.sin(now * 0.002) * 0.016
            : speaking
              ? Math.sin(now * 0.0035) * 0.014
              : Math.sin(now * 0.0011) * 0.007;

      const baseScale = listening ? 1.045 : speaking ? 1.035 : 1.015;
      const breathScale = baseScale + Math.sin(now * 0.0018) * 0.005;

      // Compute cover crop focusing nicely on Ms. Claire's upper torso & face
      const imgAspect = iw / ih;
      const canvasAspect = cw / ch;
      let drawW = cw;
      let drawH = ch;
      let offsetX = 0;
      let offsetY = 0;

      if (imgAspect > canvasAspect) {
        drawH = ch;
        drawW = ch * imgAspect;
        offsetX = (cw - drawW) / 2;
      } else {
        drawW = cw;
        drawH = cw / imgAspect;
        // Anchor near top-face framing so her head & eyes are always centered cleanly
        offsetY = (ch - drawH) * 0.18;
      }

      ctx.clearRect(0, 0, cw, ch);
      ctx.save();

      // Apply organic camera-like head/breathing transform around face center
      const pivotX = cw * 0.5;
      const pivotY = ch * 0.42;
      ctx.translate(pivotX, pivotY + breathY + listeningNodY + cheerBounceY + speakingHeadNodY);
      ctx.rotate(tiltRad);
      ctx.scale(breathScale, breathScale);
      ctx.translate(-pivotX, -pivotY);

      // 1. Draw base crisp portrait
      ctx.drawImage(img, 0, 0, iw, ih, offsetX, offsetY, drawW, drawH);

      // 2. Real-time Audio-Driven Lip-Sync Jaw & Mouth Motion
      // In our aligned 3:4 Ms. Claire portraits, her lips sit around y = 39.2% ~ 44.2%, x = 44% ~ 59%
      if (mouth > 0.03) {
        const faceCenterX = offsetX + drawW * 0.515;
        const mouthCenterY = offsetY + drawH * 0.415;
        const jawWidth = drawW * 0.19;
        const jawHeight = drawH * 0.085;
        const jawDropPx = mouth * (drawH * 0.0115);

        // Clip soft oval over lower lip + chin region and shift smoothly downward with voice amplitude
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(
          faceCenterX,
          mouthCenterY + jawHeight * 0.34,
          jawWidth * 0.54,
          jawHeight * 0.56,
          0,
          0,
          Math.PI * 2,
        );
        ctx.clip();

        // Warm subtle inner-mouth depth right at lip parting so opening looks natural
        const oralGrad = ctx.createRadialGradient(
          faceCenterX,
          mouthCenterY + 1,
          1,
          faceCenterX,
          mouthCenterY + 2,
          jawWidth * 0.28,
        );
        oralGrad.addColorStop(0, `rgba(74, 28, 28, ${0.42 * mouth})`);
        oralGrad.addColorStop(0.6, `rgba(110, 48, 44, ${0.22 * mouth})`);
        oralGrad.addColorStop(1, 'rgba(110, 48, 44, 0)');
        ctx.fillStyle = oralGrad;
        ctx.fillRect(
          faceCenterX - jawWidth * 0.45,
          mouthCenterY - 4,
          jawWidth * 0.9,
          jawHeight * 0.45 + jawDropPx,
        );

        // Redraw lower-lip & chin slice shifted gently down by jawDropPx
        const srcMouthY = ih * 0.412;
        const srcSliceH = ih * 0.082;
        const dstMouthY = offsetY + drawH * 0.412;
        const dstSliceH = drawH * 0.082;

        ctx.drawImage(
          img,
          0,
          srcMouthY,
          iw,
          srcSliceH,
          offsetX,
          dstMouthY + jawDropPx,
          drawW,
          dstSliceH,
        );
        ctx.restore();
      }

      // 3. Natural Subtle Eye Blinking (every 3~5.5s, 140ms soft eyelid close)
      if (blinkAmount > 0.05) {
        const leftEyeX = offsetX + drawW * 0.458;
        const rightEyeX = offsetX + drawW * 0.562;
        const eyeY = offsetY + drawH * 0.335;
        const eyeRx = drawW * 0.042;
        const eyeRy = drawH * 0.015 * blinkAmount;

        ctx.save();
        ctx.fillStyle = `rgba(214, 174, 148, ${0.78 * blinkAmount})`;
        ctx.beginPath();
        ctx.ellipse(leftEyeX, eyeY, eyeRx, eyeRy, -0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(rightEyeX, eyeY - drawH * 0.006, eyeRx, eyeRy, -0.05, 0, Math.PI * 2);
        ctx.fill();

        // Delicate lash curve when closed
        ctx.strokeStyle = `rgba(68, 48, 38, ${0.55 * blinkAmount})`;
        ctx.lineWidth = Math.max(1.2, drawW * 0.003);
        ctx.beginPath();
        ctx.arc(leftEyeX, eyeY, eyeRx * 0.82, 0.15, Math.PI - 0.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rightEyeX, eyeY - drawH * 0.006, eyeRx * 0.82, 0.15, Math.PI - 0.15);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Warm emotional sunlit bloom when cheering / proud
      if (curMood === 'cheering' || curMood === 'proud') {
        const bloom = ctx.createRadialGradient(
          cw * 0.5,
          ch * 0.36,
          cw * 0.08,
          cw * 0.5,
          ch * 0.42,
          cw * 0.65,
        );
        bloom.addColorStop(0, 'rgba(255, 232, 163, 0.10)');
        bloom.addColorStop(1, 'rgba(255, 232, 163, 0)');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, cw, ch);
      }

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const expr = EXPRESSION_LABELS[isListening ? 'listening' : isThinking ? 'thinking' : mood];

  return (
    <div className="relative w-full h-full select-none">
      {/* Live Voice-Reactive Rim Halo */}
      <div
        aria-hidden="true"
        className={`absolute -inset-1.5 rounded-[2rem] transition-opacity duration-300 pointer-events-none blur-md ${
          isSpeaking || isListening ? 'opacity-100 animate-pulse' : 'opacity-40'
        }`}
        style={{ background: expr.glowColor }}
      />

      {/* Main Photorealistic Animated Canvas Container */}
      <div className="relative w-full h-full rounded-[1.75rem] overflow-hidden bg-cream shadow-soft ring-2 ring-white/80">
        <canvas
          ref={canvasRef}
          width={compact ? 420 : 680}
          height={compact ? 500 : 760}
          className="w-full h-full object-cover block"
        />

        {/* Instant fallback image while canvas first loads */}
        {!imgLoaded && (
          <img
            src={portraitUrl}
            alt="Ms. Claire"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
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
          <span>{isSpeaking ? 'SPEAKING' : isListening ? 'LISTENING' : 'BOSTON LIVE'}</span>
        </div>

        {/* Floating Celebration Sparkles when Proud / Cheering */}
        {expr.sparkles && (
          <div aria-hidden="true" className="absolute top-12 right-4 flex flex-col gap-2 pointer-events-none">
            <span className="text-xl animate-float">✨</span>
            <span className="text-lg animate-bounce">🌟</span>
          </div>
        )}

        {/* Bottom Gradient + Expression & Lip-Sync Indicator */}
        <div className="absolute inset-x-0 bottom-0 pt-10 pb-3 px-3 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-transparent flex items-end justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-md text-slate-800 text-xs font-extrabold shadow-sm">
            <span aria-hidden="true">{expr.emoji}</span>
            <span>{expr.text}</span>
          </div>

          {isSpeaking && (
            <div
              aria-label="Ms. Claire speaking voice wave"
              className="inline-flex items-end gap-0.5 h-5 px-2.5 py-1 rounded-full bg-coral-500/90 backdrop-blur-md shadow-sm"
            >
              {[0, 1, 2, 3, 4].map((bar) => (
                <span
                  key={bar}
                  className="w-1 bg-white rounded-full animate-waveBar"
                  style={{
                    height: `${bar % 2 === 0 ? 12 : 16}px`,
                    animationDelay: `${bar * 100}ms`,
                  }}
                />
              ))}
            </div>
          )}

          {!isSpeaking && !compact && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md text-[11px] font-bold text-coral-600 shadow-sm">
              <Sparkles className="w-3 h-3" />
              <span>Ms. Claire</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpressiveClaireCanvas;
