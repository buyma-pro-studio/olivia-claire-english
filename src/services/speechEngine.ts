import { CURRICULUM_LEVELS } from '../data/curriculum';
import type { AppSettings, CurriculumLevelId } from '../types';

// Persistent singleton audio element so Galaxy S25 Edge (Chrome / Samsung Internet) and iPad Safari
// keep autoplay unlocked across async Gemini API fetches without NotAllowedError!
let singletonAudioEl: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let localTtsAvailableCache: boolean | null = null;
let audioUnlocked = false;
let wakeLockSentinel: { release: () => Promise<void> } | null = null;

// Real-time 60fps audio energy listeners for voice wave ring
type EnergyListener = (energy: number) => void;
const energyListeners = new Set<EnergyListener>();
let sharedAudioCtx: AudioContext | null = null;
let sharedSourceNode: MediaElementAudioSourceNode | null = null;
let sharedAnalyser: AnalyserNode | null = null;
let energyRafId = 0;

function getSingletonAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!singletonAudioEl) {
    const el = document.createElement('audio');
    el.setAttribute('playsinline', 'true');
    el.setAttribute('webkit-playsinline', 'true');
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    singletonAudioEl = el;
  }
  return singletonAudioEl;
}

// Call synchronously inside ANY user tap (Mic, Send, Start Call, Quick Reply) on Galaxy S25 Edge / iPad!
export function unlockMobileAudio(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        void sharedAudioCtx.resume();
      }
    }
  } catch {
    // ignore
  }

  if (!audioUnlocked) {
    const el = getSingletonAudio();
    if (el) {
      try {
        // Tiny silent WAV data URI unlocks HTMLAudioElement for all future async play() calls on Android/iOS
        el.src =
          'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        el.volume = 0.01;
        const p = el.play();
        if (p) {
          p.then(() => {
            el.pause();
            el.volume = 1.0;
            audioUnlocked = true;
          }).catch(() => {
            el.volume = 1.0;
          });
        }
      } catch {
        // ignore
      }
    }
  }
}

// Gentle acoustic chime so Olivia hears clearly on Galaxy S25 Edge speaker when her mic opens or sends
export function playSoftMicCue(kind: 'start' | 'sent'): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'sine';
    if (kind === 'start') {
      osc.frequency.setValueAtTime(523.25, now); // C5 -> G5 warm welcoming chime
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.11);
    } else {
      osc.frequency.setValueAtTime(659.25, now); // E5 -> A5 gentle sent chime
      osc.frequency.exponentialRampToValueAtTime(880.0, now + 0.09);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  } catch {
    // ignore if audio context not unlocked yet
  }
}

// Keep Galaxy S25 Edge AMOLED screen awake during active face-to-face English conversation
export async function requestScreenWakeLock(): Promise<void> {
  try {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (nav.wakeLock && !wakeLockSentinel) {
      wakeLockSentinel = await nav.wakeLock.request('screen');
    }
  } catch {
    // Wake Lock optional
  }
}

export async function releaseScreenWakeLock(): Promise<void> {
  try {
    if (wakeLockSentinel) {
      await wakeLockSentinel.release();
      wakeLockSentinel = null;
    }
  } catch {
    wakeLockSentinel = null;
  }
}

export function subscribeAudioEnergy(listener: EnergyListener): () => void {
  energyListeners.add(listener);
  return () => {
    energyListeners.delete(listener);
  };
}

function broadcastEnergy(value: number): void {
  for (const fn of energyListeners) {
    fn(value);
  }
}

function stopEnergyMeter(): void {
  if (energyRafId) {
    window.cancelAnimationFrame(energyRafId);
    energyRafId = 0;
  }
  broadcastEnergy(0);
}

function attachEnergyMeter(audio: HTMLAudioElement): void {
  stopEnergyMeter();
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    if (!sharedSourceNode) {
      sharedSourceNode = sharedAudioCtx.createMediaElementSource(audio);
      sharedAnalyser = sharedAudioCtx.createAnalyser();
      sharedAnalyser.fftSize = 256;
      sharedAnalyser.smoothingTimeConstant = 0.55;
      sharedSourceNode.connect(sharedAnalyser);
      sharedAnalyser.connect(sharedAudioCtx.destination);
    }
    const analyser = sharedAnalyser;
    if (!analyser) return;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      if (audio.paused || audio.ended) {
        stopEnergyMeter();
        return;
      }
      analyser.getByteTimeDomainData(dataArray);
      let sumSq = 0;
      for (let i = 0; i < dataArray.length; i += 1) {
        const norm = (dataArray[i] - 128) / 128;
        sumSq += norm * norm;
      }
      const rms = Math.sqrt(sumSq / dataArray.length);
      const energy = Math.min(1, Math.max(0, (rms - 0.012) * 5.2));
      broadcastEnergy(energy);
      energyRafId = window.requestAnimationFrame(tick);
    };
    energyRafId = window.requestAnimationFrame(tick);
  } catch {
    // Fallback cleanly if AudioContext is restricted
  }
}

// Bright, natural US East Coast female voice priority list across Edge, Chrome, macOS, and iOS/iPadOS
const EAST_COAST_VOICE_PREFERENCES = [
  'emma online',
  'ava online',
  'aria online',
  'jenny online',
  'ava (premium)',
  'ava (enhanced)',
  'zoe (premium)',
  'zoe (enhanced)',
  'samantha (enhanced)',
  'nicky',
  'emma',
  'ava',
  'aria',
  'jenny',
  'samantha',
  'google us english',
  'michelle',
  'allison',
];

const BLOCKED_NON_NATIVE_HINTS = [
  'heami',
  'sunhi',
  'injoon',
  'yuna',
  'sora',
  'nara',
  'korean',
  '한국',
  'ja-jp',
  'zh-',
];

function isBlockedVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = voice.lang.toLowerCase();
  const name = voice.name.toLowerCase();
  if (!lang.startsWith('en')) return true;
  return BLOCKED_NON_NATIVE_HINTS.some((kw) => name.includes(kw));
}

function scoreVoice(voice: SpeechSynthesisVoice): number {
  if (isBlockedVoice(voice)) return -999;

  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = 0;

  if (lang === 'en-us' || lang.startsWith('en_us')) {
    score += 140;
  } else if (lang.startsWith('en-ca')) {
    score += 45;
  } else {
    score += 5;
  }

  if (
    name.includes('natural') ||
    name.includes('neural') ||
    name.includes('online') ||
    name.includes('enhanced') ||
    name.includes('premium')
  ) {
    score += 95;
  }

  const prefIndex = EAST_COAST_VOICE_PREFERENCES.findIndex((kw) =>
    name.includes(kw),
  );
  if (prefIndex !== -1) {
    score += 100 - prefIndex * 4;
  }

  const maleHints = [
    'david',
    'mark',
    'guy',
    'christopher',
    'eric',
    'roger',
    'steffan',
    'andrew',
    'brian',
    'daniel',
    'alex',
  ];
  if (maleHints.some((m) => name.includes(m))) {
    score -= 65;
  }
  if (name.includes('desktop') && !name.includes('natural')) {
    score -= 45;
  }

  return score;
}

export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  const nativeEnglish = voices.filter((v) => !isBlockedVoice(v));
  return [...nativeEnglish].sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

async function waitForVoices(timeoutMs = 700): Promise<SpeechSynthesisVoice[]> {
  const immediate = getAvailableEnglishVoices();
  if (immediate.length > 0) return immediate;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];

  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', onChanged);
      resolve(getAvailableEnglishVoices());
    };
    const onChanged = () => {
      if (getAvailableEnglishVoices().length > 0) {
        finish();
      }
    };
    window.speechSynthesis.addEventListener('voiceschanged', onChanged);
    window.setTimeout(finish, timeoutMs);
  });
}

export function pickBestEastCoastVoice(
  voices: SpeechSynthesisVoice[],
  preferredURI?: string,
): SpeechSynthesisVoice | null {
  const safeVoices = voices.filter((v) => !isBlockedVoice(v));
  if (!safeVoices.length) return null;

  if (preferredURI) {
    const exact = safeVoices.find((v) => v.voiceURI === preferredURI);
    if (exact) return exact;
  }

  const sorted = [...safeVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return sorted[0] ?? null;
}

export function stopSpeaking(): void {
  stopEnergyMeter();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors on older browsers
    }
  }

  if (singletonAudioEl) {
    try {
      singletonAudioEl.pause();
      singletonAudioEl.currentTime = 0;
      singletonAudioEl.onplay = null;
      singletonAudioEl.onended = null;
      singletonAudioEl.onerror = null;
    } catch {
      // Ignore audio pause errors
    }
  }

  if (activeAudioUrl) {
    if (activeAudioUrl.startsWith('blob:')) {
      URL.revokeObjectURL(activeAudioUrl);
    }
    activeAudioUrl = null;
  }
}

export interface SpeakAsClaireOptions {
  text: string;
  levelId: CurriculumLevelId;
  settings: AppSettings;
  clipId?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (errorMessage: string) => void;
  onOpenAITtsChars?: (chars: number) => void;
  onGeminiTtsChars?: (chars: number) => void;
  onEngineUsed?: (engineLabel: string) => void;
}

async function playAudioBlobOrUrl(
  src: string,
  isBlobUrl: boolean,
  onStart?: () => void,
  onEnd?: () => void,
): Promise<boolean> {
  const audio = getSingletonAudio();
  if (!audio) return false;

  // Brief 120ms settle lets Galaxy S25 Edge Android AudioManager switch cleanly from mic back to full stereo loudspeaker
  await new Promise((r) => window.setTimeout(r, 120));

  return new Promise<boolean>((resolve) => {
    activeAudioUrl = isBlobUrl ? src : null;
    audio.volume = 1.0;
    audio.src = src;

    const cleanup = () => {
      stopEnergyMeter();
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      if (isBlobUrl && activeAudioUrl === src) {
        URL.revokeObjectURL(src);
        activeAudioUrl = null;
      }
    };

    audio.onplay = () => {
      attachEnergyMeter(audio);
      onStart?.();
    };
    audio.onended = () => {
      cleanup();
      onEnd?.();
      resolve(true);
    };
    audio.onerror = () => {
      cleanup();
      resolve(false);
    };

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {
        cleanup();
        resolve(false);
      });
    }
  });
}

function getLevelEdgeRate(
  levelId: CurriculumLevelId,
  speedPreset: AppSettings['nativeSpeedPreset'] = 'natural',
): string {
  const fastBoost = speedPreset === 'fast-native' ? 6 : 0;
  const base =
    levelId === 'grade-3-4' ? 6 : levelId === 'grade-5-6' ? 10 : 14;
  return `+${base + fastBoost}%`;
}

function getGeminiEastCoastStyle(
  levelId: CurriculumLevelId,
  speedPreset: AppSettings['nativeSpeedPreset'] = 'natural',
): string {
  const paceNote =
    speedPreset === 'fast-native'
      ? 'Speak at authentic full native Boston conversational speed (165-185 WPM), lively and effortless.'
      : 'Speak at natural upbeat native Boston conversational speed (145-165 WPM), brisk and fluent—never slowed down.';
  switch (levelId) {
    case 'grade-3-4':
      return `Spontaneous, warm, lively 28-year-old native American East Coast (Boston) female teacher chatting naturally on a video call with an imaginative 8-year-old girl. Natural connected American speech, smiling cheerful tone. ${paceNote}`;
    case 'grade-5-6':
      return `Spontaneous, witty, bright 28-year-old native American East Coast (Boston, New England) female teacher talking enthusiastically on a video call. Authentic connected American speech, expressive intonation, zero stiff narration. ${paceNote}`;
    case 'grade-7':
      return `Articulate, spirited, warm native American East Coast (Boston, New England) female educator speaking at a brisk natural native American conversational pace with genuine curiosity and expressive prosody. ${paceNote}`;
    default:
      return `Spontaneous, warm, cheerful native Boston East Coast female teacher chatting naturally on a video call. ${paceNote}`;
  }
}

function injectNaturalVocalTags(text: string): string {
  let enriched = text.trim();
  if (/^(Oh my gosh|Yay!|Whoa|Haha|Oh, no way|BOOM!)/i.test(enriched)) {
    enriched = `<laugh> ${enriched}`;
  } else {
    enriched = `<breath> ${enriched}`;
  }
  enriched = enriched.replace(/—/g, ' <short pause> ');
  return enriched;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function designBostonClaireVoice(
  apiKey: string,
): Promise<{ voiceId: string; playedPreview: boolean; error?: string }> {
  const key = apiKey.trim();
  if (!key) {
    return { voiceId: '', playedPreview: false, error: '먼저 Gemini API 키를 입력해 주세요!' };
  }

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/voices',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body: JSON.stringify({
          store: true,
          voice: {
            model: 'gemini-3.8-flash-tts',
            type: 'prompted',
            displayName: 'Ms. Claire Boston Teacher',
            gender: 'female',
            languageCode: 'en-US',
            prompted: {
              input:
                'A warm, bubbly, genuinely enthusiastic 28-year-old native female elementary teacher from Boston, Massachusetts with an authentic American East Coast accent. She speaks casually and expressively in natural connected everyday American English with a bright smiling tone.',
            },
          },
        }),
      },
    );

    if (!response.ok) {
      let detail = '';
      try {
        const errJson = (await response.json()) as { error?: { message?: string } };
        detail = errJson.error?.message ? ` (${errJson.error.message.slice(0, 80)})` : '';
      } catch {
        // ignore
      }
      return {
        voiceId: '',
        playedPreview: false,
        error: `전용 보이스 생성은 현재 무료 프로젝트에서 제한돼요 (HTTP ${response.status})${detail}. 대신 보스턴 스튜디오 보이스(Laomedeia · Aoede · Zephyr)가 100% 정상 작동합니다!`,
      };
    }

    const data = (await response.json()) as {
      id?: string;
      sample_audio?: { data?: string; mime_type?: string };
    };

    const voiceId = data.id || '';
    let playedPreview = false;

    if (data.sample_audio?.data) {
      stopSpeaking();
      const bytes = base64ToUint8Array(data.sample_audio.data);
      const blob = new Blob([bytes.buffer as ArrayBuffer], {
        type: data.sample_audio.mime_type || 'audio/wav',
      });
      const url = URL.createObjectURL(blob);
      playedPreview = await playAudioBlobOrUrl(url, true);
    }

    return { voiceId, playedPreview };
  } catch {
    return {
      voiceId: '',
      playedPreview: false,
      error: '네트워크 오류로 보이스를 생성하지 못했어요. 잠시 후 다시 시도해 주세요.',
    };
  }
}

async function speakWithGeminiTTS(options: SpeakAsClaireOptions): Promise<boolean> {
  const { text, levelId, settings, onStart, onEnd, onGeminiTtsChars, onEngineUsed } = options;
  const apiKey = settings.geminiApiKey.trim();
  if (!apiKey) return false;

  const chosenVoice =
    settings.geminiCustomVoiceId?.trim() ||
    settings.geminiPrebuiltVoice?.trim() ||
    'Laomedeia';
  const expressiveText = injectNaturalVocalTags(text);
  const models = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];

  for (const model of models) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);
    try {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/interactions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model,
            input: [
              {
                type: 'user_input',
                content: [
                  {
                    type: 'text',
                    text: expressiveText,
                    annotations: [
                      {
                        type: 'speech_metadata',
                        style: getGeminiEastCoastStyle(levelId, settings.nativeSpeedPreset),
                      },
                    ],
                  },
                ],
              },
            ],
            response_format: {
              type: 'audio',
            },
            generation_config: {
              speech_config: [{ voice: chosenVoice }],
            },
          }),
        },
      );
      window.clearTimeout(timeoutId);

      if (!response.ok) continue;

      const data = (await response.json()) as {
        output_audio?: { data?: string; mime_type?: string };
        steps?: Array<{
          type?: string;
          content?: Array<{ type?: string; data?: string; mime_type?: string }>;
        }>;
      };

      let audioBase64 = data.output_audio?.data;
      let mimeType = data.output_audio?.mime_type || 'audio/wav';

      if (!audioBase64 && Array.isArray(data.steps)) {
        for (let i = data.steps.length - 1; i >= 0; i -= 1) {
          const step = data.steps[i];
          if (!Array.isArray(step.content)) continue;
          const audioBlock = step.content.find((c) => c.type === 'audio' && c.data);
          if (audioBlock?.data) {
            audioBase64 = audioBlock.data;
            mimeType = audioBlock.mime_type || 'audio/wav';
            break;
          }
        }
      }

      if (!audioBase64) continue;

      const bytes = base64ToUint8Array(audioBase64);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mimeType });
      const url = URL.createObjectURL(blob);

      onGeminiTtsChars?.(text.length);
      const label = settings.geminiCustomVoiceId
        ? '🇺🇸 보스턴 전용 연기형 AI (Gemini 3.8)'
        : '🇺🇸 보스턴 네이티브 연기형 AI (Gemini 3.8)';
      onEngineUsed?.(label);
      return await playAudioBlobOrUrl(url, true, onStart, onEnd);
    } catch {
      window.clearTimeout(timeoutId);
      continue;
    }
  }
  return false;
}

async function speakWithOpenAITTS(options: SpeakAsClaireOptions): Promise<boolean> {
  const { text, levelId, settings, onStart, onEnd, onOpenAITtsChars, onEngineUsed } = options;
  const apiKey = settings.openaiApiKey.trim();
  if (!apiKey) return false;

  const level = CURRICULUM_LEVELS[levelId];
  const speed = Math.min(1.18, Math.max(1.0, level.speechRate));

  try {
    let response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: 'coral',
        input: text,
        instructions: getGeminiEastCoastStyle(levelId, settings.nativeSpeedPreset),
      }),
    });

    if (!response.ok) {
      response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: 'shimmer',
          input: text,
          speed,
        }),
      });
    }

    if (!response.ok) return false;

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    onOpenAITtsChars?.(text.length);
    onEngineUsed?.('🇺🇸 보스턴 네이티브 (OpenAI Coral)');
    return await playAudioBlobOrUrl(url, true, onStart, onEnd);
  } catch {
    return false;
  }
}

async function speakWithLocalNeuralEngine(options: SpeakAsClaireOptions): Promise<boolean> {
  if (localTtsAvailableCache === false) return false;

  const { text, levelId, settings, onStart, onEnd, onEngineUsed } = options;
  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        voice: 'en-US-EmmaMultilingualNeural',
        rate: getLevelEdgeRate(levelId, settings.nativeSpeedPreset),
      }),
    });

    if (!response.ok) {
      if (response.status === 404 || response.status === 405) {
        localTtsAvailableCache = false;
      }
      return false;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('audio')) {
      localTtsAvailableCache = false;
      return false;
    }

    localTtsAvailableCache = true;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    onEngineUsed?.('🇺🇸 보스턴 네이티브 회화 (Emma Neural · ₩0)');
    return await playAudioBlobOrUrl(url, true, onStart, onEnd);
  } catch {
    localTtsAvailableCache = false;
    return false;
  }
}

async function speakWithPrerecordedClip(options: SpeakAsClaireOptions): Promise<boolean> {
  const { clipId, onStart, onEnd, onEngineUsed } = options;
  if (!clipId) return false;

  const safeId = clipId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) return false;

  const url = `./audio/${safeId}.mp3`;
  try {
    const check = await fetch(url, { method: 'HEAD' });
    if (!check.ok) return false;
    onEngineUsed?.('🇺🇸 보스턴 네이티브 회화 (Emma Studio · ₩0)');
    return await playAudioBlobOrUrl(url, false, onStart, onEnd);
  } catch {
    return false;
  }
}

export async function speakAsClaire(options: SpeakAsClaireOptions): Promise<void> {
  const { text, levelId, settings, onStart, onEnd, onError, onEngineUsed } = options;
  const cleanText = text.replace(/[*_`#]/g, '').trim();
  if (!cleanText) return;

  stopSpeaking();

  const wantsGeminiTts =
    (settings.ttsMode === 'gemini-tts' ||
      (settings.ttsMode === 'auto' && settings.provider === 'gemini')) &&
    Boolean(settings.geminiApiKey.trim());

  const wantsOpenAITts =
    (settings.ttsMode === 'openai-tts' ||
      (settings.ttsMode === 'auto' && settings.provider === 'openai')) &&
    Boolean(settings.openaiApiKey.trim());

  if (wantsGeminiTts) {
    const ok = await speakWithGeminiTTS({ ...options, text: cleanText });
    if (ok) return;
  }

  if (wantsOpenAITts) {
    const ok = await speakWithOpenAITTS({ ...options, text: cleanText });
    if (ok) return;
  }

  if (settings.ttsMode !== 'browser') {
    const ok = await speakWithLocalNeuralEngine({ ...options, text: cleanText });
    if (ok) return;
  }

  if (settings.ttsMode !== 'browser' && options.clipId) {
    const ok = await speakWithPrerecordedClip({ ...options, text: cleanText });
    if (ok) return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.('이 브라우저에서는 음성 읽기 기능을 지원하지 않아요.');
    onEnd?.();
    return;
  }

  const level = CURRICULUM_LEVELS[levelId];
  const voices = await waitForVoices(700);
  const chosenVoice = pickBestEastCoastVoice(voices, settings.selectedVoiceURI);

  if (!chosenVoice) {
    onEngineUsed?.('⚠️ 기기 원어민 음성 없음 · Gemini 키 권장');
    onError?.(
      '현재 브라우저에 미국 영어 원어민 음성이 없어 콩글리쉬 재생을 차단했어요. 부모님 설정에서 무료 Gemini API 키를 넣으면 100% 보스턴 네이티브 AI 음성으로 바로 말해요!',
    );
    onEnd?.();
    return;
  }

  const isNeuralBrowserVoice = /natural|neural|online|enhanced|premium/i.test(
    chosenVoice.name,
  );
  onEngineUsed?.(
    isNeuralBrowserVoice
      ? `🇺🇸 기기 뉴럴 원어민 (${chosenVoice.name.replace(/Microsoft |Google /g, '')})`
      : '⚠️ 기기 기본 음성 · Gemini 키 입력 시 네이티브급',
  );

  await new Promise<void>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.voice = chosenVoice;
    utterance.lang = chosenVoice.lang || 'en-US';
    utterance.rate = Math.min(1.16, Math.max(1.02, level.speechRate + 0.06));
    utterance.pitch = 1.0;

    utterance.onstart = () => onStart?.();
    utterance.onend = () => {
      onEnd?.();
      resolve();
    };
    utterance.onerror = (event) => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        onError?.(`음성 재생 중 작은 문제가 있었어요 (${event.error}).`);
      }
      onEnd?.();
      resolve();
    };

    window.speechSynthesis.speak(utterance);
  });
}

// ==========================================
// Galaxy S25 Edge & Mobile-Hardened Speech-to-Text
// Fixes Android Chrome duplicate-final bug + adds 1.6s kid-friendly pause tolerance!
// ==========================================

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

export interface SpeechRecognizerCallbacks {
  onStart?: () => void;
  onInterimResult?: (transcript: string) => void;
  onFinalResult?: (transcript: string) => void;
  onEnd?: () => void;
  onError?: (errorMessage: string) => void;
}

export interface SpeechRecognizerHandle {
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getSpeechRecognitionConstructor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export type MicPermissionState = 'granted' | 'prompt' | 'denied' | 'unknown';

export async function getMicPermissionState(): Promise<MicPermissionState> {
  try {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
      return 'unknown';
    }
    const status = await navigator.permissions.query({
      name: 'microphone' as PermissionName,
    });
    if (status.state === 'granted' || status.state === 'prompt' || status.state === 'denied') {
      return status.state;
    }
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

// Reuse a SINGLE persistent SpeechRecognition instance so Chrome / Galaxy S25 Edge
// NEVER re-prompts the microphone permission popup across turns once allowed!
let sharedRecognitionInstance: SpeechRecognitionInstance | null = null;

function getOrCreateSharedRecognition(): SpeechRecognitionInstance | null {
  const Ctor = getSpeechRecognitionConstructor();
  if (!Ctor) return null;
  if (!sharedRecognitionInstance) {
    const isAndroid =
      typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.continuous = !isAndroid;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    sharedRecognitionInstance = rec;
  }
  return sharedRecognitionInstance;
}

// Request microphone permission ONCE cleanly inside a user tap, then IMMEDIATELY release audio tracks
// so Galaxy S25 Edge's Android AudioManager stays 100% free for SpeechRecognition & Stereo Loudspeaker!
export async function primeMicPermissionOnce(): Promise<boolean> {
  const existing = await getMicPermissionState();
  if (existing === 'granted') return true;
  if (existing === 'denied') return false;

  try {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      return true;
    }
  } catch {
    return false;
  }
  return true;
}

export function createSpeechRecognizer(
  callbacks: SpeechRecognizerCallbacks & {
    onPermissionDenied?: () => void;
    onNoSpeech?: () => void;
  },
): SpeechRecognizerHandle | null {
  const recognition = getOrCreateSharedRecognition();
  if (!recognition) return null;

  let committedFinals: string[] = [];
  let latestCombined = '';
  let emittedFinal = false;
  let hadNoSpeechError = false;
  let silenceTimer: number | null = null;

  const clearSilenceTimer = () => {
    if (silenceTimer !== null) {
      window.clearTimeout(silenceTimer);
      silenceTimer = null;
    }
  };

  const commitIfReady = () => {
    clearSilenceTimer();
    if (emittedFinal) return;
    const text = (committedFinals.join(' ') || latestCombined).trim();
    if (text) {
      emittedFinal = true;
      playSoftMicCue('sent');
      callbacks.onFinalResult?.(text);
    }
  };

  recognition.onstart = () => {
    committedFinals = [];
    latestCombined = '';
    emittedFinal = false;
    hadNoSpeechError = false;
    playSoftMicCue('start');
    callbacks.onStart?.();
  };

  recognition.onresult = (event) => {
    // Rebuild cleanly from event.results to eliminate Android Chrome duplicate-segment bugs
    const finals: string[] = [];
    let interim = '';
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      const segment = (result[0]?.transcript ?? '').trim();
      if (!segment) continue;
      if (result.isFinal) {
        // Deduplicate adjacent identical segments emitted by Android WebSpeech
        if (finals[finals.length - 1]?.toLowerCase() !== segment.toLowerCase()) {
          finals.push(segment);
        }
      } else {
        interim = interim ? `${interim} ${segment}` : segment;
      }
    }

    committedFinals = finals;
    latestCombined = [...finals, interim].filter(Boolean).join(' ').trim();

    if (latestCombined) {
      callbacks.onInterimResult?.(latestCombined);
    }

    // 2.3s kid-friendly pause tolerance: gives 8-year-old Olivia plenty of breathing room to finish her full English thought!
    clearSilenceTimer();
    if (latestCombined) {
      silenceTimer = window.setTimeout(() => {
        try {
          recognition.stop();
        } catch {
          commitIfReady();
        }
      }, 2300);
    }
  };

  recognition.onerror = (event) => {
    clearSilenceTimer();
    if (event.error === 'aborted') {
      callbacks.onEnd?.();
      return;
    }
    if (event.error === 'no-speech') {
      hadNoSpeechError = true;
      return;
    }
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      callbacks.onPermissionDenied?.();
    }
    const friendlyMessage =
      event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? '마이크 권한이 허용되지 않아 자동 마이크를 껐어요. 팝업에서 "이 사이트를 방문할 때 허용"을 한 번만 눌러주시면 다시 묻지 않아요!'
        : event.error === 'audio-capture'
          ? '마이크를 다른 앱이 사용 중이거나 접근할 수 없어요. 잠시 후 다시 마이크 버튼을 눌러주세요!'
          : `마이크 인식에 작은 문제가 생겼어요 (${event.error}). 다시 눌러 말하거나 아래에 입력할 수 있어요!`;
    callbacks.onError?.(friendlyMessage);
  };

  recognition.onend = () => {
    commitIfReady();
    const shouldRetryNoSpeech = hadNoSpeechError && !emittedFinal;
    hadNoSpeechError = false;
    callbacks.onEnd?.();
    if (shouldRetryNoSpeech) {
      callbacks.onNoSpeech?.();
    }
  };

  return {
    start: () => {
      try {
        recognition.start();
      } catch {
        // Already started
      }
    },
    stop: () => {
      clearSilenceTimer();
      try {
        recognition.stop();
      } catch {
        commitIfReady();
      }
    },
    abort: () => {
      clearSilenceTimer();
      emittedFinal = true; // Prevent sending partial audio when aborted by interruption
      try {
        recognition.abort();
      } catch {
        // Already stopped
      }
    },
  };
}
