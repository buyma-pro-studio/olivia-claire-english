import { CURRICULUM_LEVELS } from '../data/curriculum';
import type { AppSettings, CurriculumLevelId } from '../types';

let activeAudioEl: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let localTtsAvailableCache: boolean | null = null;

// Real-time 60fps audio energy listeners for lifelike Ms. Claire lip-sync canvas
type EnergyListener = (energy: number) => void;
const energyListeners = new Set<EnergyListener>();
let sharedAudioCtx: AudioContext | null = null;
let energyRafId = 0;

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
    const source = sharedAudioCtx.createMediaElementSource(audio);
    const analyser = sharedAudioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.55;
    source.connect(analyser);
    analyser.connect(sharedAudioCtx.destination);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      if (activeAudioEl !== audio || audio.paused || audio.ended) {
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
      // Scale speech RMS into 0..1 lip-sync mouth openness
      const energy = Math.min(1, Math.max(0, (rms - 0.012) * 5.2));
      broadcastEnergy(energy);
      energyRafId = window.requestAnimationFrame(tick);
    };
    energyRafId = window.requestAnimationFrame(tick);
  } catch {
    // Fallback cleanly to canvas envelope if AudioContext is restricted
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

  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    activeAudioEl = null;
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
  return new Promise<boolean>((resolve) => {
    const audio = new Audio(src);
    audio.crossOrigin = 'anonymous';
    activeAudioEl = audio;
    activeAudioUrl = isBlobUrl ? src : null;

    audio.onplay = () => {
      attachEnergyMeter(audio);
      onStart?.();
    };
    audio.onended = () => {
      stopEnergyMeter();
      if (isBlobUrl && activeAudioUrl === src) {
        URL.revokeObjectURL(src);
        activeAudioUrl = null;
      }
      if (activeAudioEl === audio) {
        activeAudioEl = null;
      }
      onEnd?.();
      resolve(true);
    };
    audio.onerror = () => {
      if (isBlobUrl && activeAudioUrl === src) {
        URL.revokeObjectURL(src);
        activeAudioUrl = null;
      }
      if (activeAudioEl === audio) {
        activeAudioEl = null;
      }
      resolve(false);
    };
    audio.play().catch(() => {
      if (isBlobUrl && activeAudioUrl === src) {
        URL.revokeObjectURL(src);
        activeAudioUrl = null;
      }
      if (activeAudioEl === audio) {
        activeAudioEl = null;
      }
      resolve(false);
    });
  });
}

// Authentic native conversational tempo (honor user's natural vs fast-native setting!)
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

// Inject subtle human vocal cues (<laugh>, <breath>, <short pause>) exclusively for Gemini 3.8 Flash TTS acting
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

// Gemini 3.8 Voice Design: Create & store a persistent custom Boston Ms. Claire voice persona (1-year TTL)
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
        error: `전용 보이스 생성은 현재 무료 프로젝트에서 제한돼요 (HTTP ${response.status})${detail}. 대신 아래 보스턴 스튜디오 보이스(Laomedeia · Aoede · Zephyr)가 100% 정상 작동합니다!`,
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

// Tier A: Flagship Gemini 3.8 Flash TTS (Expressive Acting + Inline Vocal Tags + Custom Boston Voice Design!)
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

// Tier B: OpenAI gpt-4o-mini-tts (Natural Boston East Coast conversational acting instructions)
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

// Tier C: Localhost Built-in Conversational Neural Engine (en-US-EmmaMultilingualNeural, ₩0)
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

// Tier D: Pre-generated Conversational Studio MP3s (./audio/<clipId>.mp3) for ALL 30 GitHub Pages Demo clips (₩0!)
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

  // 1. Flagship Gemini 3.8 Flash TTS (Expressive Boston Acting + Inline Vocal Tags)
  if (wantsGeminiTts) {
    const ok = await speakWithGeminiTTS({ ...options, text: cleanText });
    if (ok) return;
  }

  // 2. OpenAI gpt-4o-mini-tts Coral (Expressive Boston Instructions)
  if (wantsOpenAITts) {
    const ok = await speakWithOpenAITTS({ ...options, text: cleanText });
    if (ok) return;
  }

  // 3. Built-in Localhost Studio Conversational Engine (en-US-EmmaMultilingualNeural, ₩0)
  if (settings.ttsMode !== 'browser') {
    const ok = await speakWithLocalNeuralEngine({ ...options, text: cleanText });
    if (ok) return;
  }

  // 4. Pre-generated Conversational Studio MP3s (All 17 topics + 12 Demo replies + Voice preview, ₩0 on GitHub Pages!)
  if (settings.ttsMode !== 'browser' && options.clipId) {
    const ok = await speakWithPrerecordedClip({ ...options, text: cleanText });
    if (ok) return;
  }

  // 5. Anti-Konglish Hardened Browser Fallback (with transparent notice when using non-AI browser voice)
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
      '현재 브라우저에 미국 영어 원어민 음성이 없어 콩글리쉬 재생을 차단했어요. 부모님·비용 탭에서 무료 Gemini API 키를 넣으면 100% 보스턴 네이티브 연기형 AI 음성(Gemini 3.8 Flash TTS)으로 바로 말해요!',
    );
    onEnd?.();
    return;
  }

  const isNeuralBrowserVoice = /natural|neural|online|enhanced|premium/i.test(
    chosenVoice.name,
  );
  if (!isNeuralBrowserVoice && !settings.geminiApiKey.trim() && !settings.openaiApiKey.trim()) {
    onError?.(
      '지금 문장은 무료 체험에 없는 새 문장이라 기기 기본 음성이 재생됐어요. 부모님·비용 탭에서 무료 Gemini API 키를 입력하면 모든 자유 문장도 100% 보스턴 네이티브 성우급(Gemini 3.8 Flash TTS)으로 말해요!',
    );
  }

  onEngineUsed?.(
    isNeuralBrowserVoice
      ? `🇺🇸 기기 뉴럴 원어민 (${chosenVoice.name.replace(/Microsoft |Google /g, '')})`
      : '⚠️ 기기 기본 음성 · Gemini 키 입력 시 네이티브급',
  );

  await new Promise<void>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.voice = chosenVoice;
    utterance.lang = chosenVoice.lang || 'en-US';
    // Brisk natural American tempo (never slow syllable-by-syllable reading)
    utterance.rate = Math.min(1.16, Math.max(1.02, level.speechRate + 0.06));
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      onStart?.();
    };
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
// Speech-to-Text (Web Speech Recognition)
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

export function createSpeechRecognizer(
  callbacks: SpeechRecognizerCallbacks,
): SpeechRecognizerHandle | null {
  const Ctor = getSpeechRecognitionConstructor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';

  recognition.onstart = () => {
    finalTranscript = '';
    callbacks.onStart?.();
  };

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalTranscript += text;
      } else {
        interim += text;
      }
    }

    const combined = (finalTranscript + ' ' + interim).trim();
    if (combined) {
      callbacks.onInterimResult?.(combined);
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'aborted' || event.error === 'no-speech') {
      callbacks.onEnd?.();
      return;
    }
    const friendlyMessage =
      event.error === 'not-allowed'
        ? '마이크 권한이 필요해요! 주소창 왼쪽 자물쇠(또는 마이크) 아이콘에서 허용해 주세요.'
        : `마이크 인식에 작은 문제가 생겼어요 (${event.error}). 채팅 입력창으로도 바로 대화할 수 있어요!`;
    callbacks.onError?.(friendlyMessage);
  };

  recognition.onend = () => {
    const cleanFinal = finalTranscript.trim();
    if (cleanFinal) {
      callbacks.onFinalResult?.(cleanFinal);
    }
    callbacks.onEnd?.();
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
      try {
        recognition.stop();
      } catch {
        // Already stopped
      }
    },
    abort: () => {
      try {
        recognition.abort();
      } catch {
        // Already stopped
      }
    },
  };
}
