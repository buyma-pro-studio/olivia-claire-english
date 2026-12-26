import { CURRICULUM_LEVELS } from '../data/curriculum';
import type { AppSettings, CurriculumLevelId } from '../types';

let activeAudioEl: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let localTtsAvailableCache: boolean | null = null;

// Bright, natural US East Coast female voice priority list across Edge, Chrome, macOS, and iOS/iPadOS
const EAST_COAST_VOICE_PREFERENCES = [
  'ava online',
  'aria online',
  'emma online',
  'jenny online',
  'ava (enhanced)',
  'ava (premium)',
  'samantha (enhanced)',
  'zoe (enhanced)',
  'nicky',
  'ava',
  'aria',
  'jenny',
  'emma',
  'samantha',
  'google us english',
  'michelle',
  'allison',
  'zira',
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

  // Strongly prefer en-US for Boston / East Coast American English
  if (lang === 'en-us' || lang.startsWith('en_us')) {
    score += 140;
  } else if (lang.startsWith('en-ca')) {
    score += 45;
  } else {
    score += 5;
  }

  // Strongly prefer modern Neural / Natural / Online / Enhanced voices over robotic desktop synths
  if (
    name.includes('natural') ||
    name.includes('neural') ||
    name.includes('online') ||
    name.includes('enhanced') ||
    name.includes('premium')
  ) {
    score += 90;
  }

  const prefIndex = EAST_COAST_VOICE_PREFERENCES.findIndex((kw) =>
    name.includes(kw),
  );
  if (prefIndex !== -1) {
    score += 100 - prefIndex * 4;
  }

  // Demote clearly male or legacy robotic desktop voices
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
    score -= 60;
  }
  if (name.includes('desktop') && !name.includes('natural')) {
    score -= 35;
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
    activeAudioEl = audio;
    activeAudioUrl = isBlobUrl ? src : null;

    audio.onplay = () => {
      onStart?.();
    };
    audio.onended = () => {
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

function getLevelEdgeRate(levelId: CurriculumLevelId): string {
  switch (levelId) {
    case 'grade-3-4':
      return '-4%';
    case 'grade-5-6':
      return '+2%';
    case 'grade-7':
      return '+7%';
    default:
      return '+0%';
  }
}

function getGeminiEastCoastStyle(levelId: CurriculumLevelId): string {
  switch (levelId) {
    case 'grade-3-4':
      return 'Warm, bright, bubbly, cheerful 28-year-old native American East Coast (Boston) female elementary teacher smiling while encouraging an 8-year-old girl. Crystal-clear native American pronunciation, natural friendly cadence, lively intonation.';
    case 'grade-5-6':
      return 'Cheerful, witty, articulate 28-year-old native American East Coast (Boston, New England) female teacher talking enthusiastically with a bright 8-year-old girl. Natural native American conversational flow, warm upbeat energy.';
    case 'grade-7':
      return 'Articulate, lively, warm, intellectually engaging native American East Coast (Boston, New England) female educator speaking at a natural fluent native American pace with cheerful encouragement.';
    default:
      return 'Bright, warm, cheerful native American East Coast (Boston) female teacher speaking naturally.';
  }
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Tier A: Gemini 3.8 Flash-Lite Native East Coast Neural TTS (Free Tier ₩0, Paid ~₩1,900/mo)
async function speakWithGeminiTTS(options: SpeakAsClaireOptions): Promise<boolean> {
  const { text, levelId, settings, onStart, onEnd, onGeminiTtsChars, onEngineUsed } = options;
  const apiKey = settings.geminiApiKey.trim();
  if (!apiKey) return false;

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'user_input',
              content: [
                {
                  type: 'text',
                  text,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style: getGeminiEastCoastStyle(levelId),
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
            speech_config: [{ voice: 'Zephyr' }],
          },
        }),
      },
    );

    if (!response.ok) return false;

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

    if (!audioBase64) return false;

    const bytes = base64ToUint8Array(audioBase64);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mimeType });
    const url = URL.createObjectURL(blob);

    onGeminiTtsChars?.(text.length);
    onEngineUsed?.('🇺🇸 보스턴 네이티브 AI 음성 (Gemini 3.8)');
    return await playAudioBlobOrUrl(url, true, onStart, onEnd);
  } catch {
    return false;
  }
}

// Tier B: OpenAI gpt-4o-mini-tts (Native Boston East Coast instructions, far superior to legacy tts-1)
async function speakWithOpenAITTS(options: SpeakAsClaireOptions): Promise<boolean> {
  const { text, levelId, settings, onStart, onEnd, onOpenAITtsChars, onEngineUsed } = options;
  const apiKey = settings.openaiApiKey.trim();
  if (!apiKey) return false;

  const level = CURRICULUM_LEVELS[levelId];
  const speed = Math.min(1.18, Math.max(0.92, level.speechRate));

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
        instructions: getGeminiEastCoastStyle(levelId),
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
    onEngineUsed?.('🇺🇸 보스턴 네이티브 AI 음성 (OpenAI Coral)');
    return await playAudioBlobOrUrl(url, true, onStart, onEnd);
  } catch {
    return false;
  }
}

// Tier C: Localhost Built-in Studio Neural East Coast Engine (en-US-AvaNeural via Vite /api/tts, ₩0!)
async function speakWithLocalNeuralEngine(options: SpeakAsClaireOptions): Promise<boolean> {
  if (localTtsAvailableCache === false) return false;

  const { text, levelId, onStart, onEnd, onEngineUsed } = options;
  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        voice: 'en-US-AvaNeural',
        rate: getLevelEdgeRate(levelId),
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
    onEngineUsed?.('🇺🇸 보스턴 네이티브 스튜디오 음성 (Ava Neural · ₩0)');
    return await playAudioBlobOrUrl(url, true, onStart, onEnd);
  } catch {
    localTtsAvailableCache = false;
    return false;
  }
}

// Tier D: Pre-generated Studio Native East Coast MP3 clips (./audio/<clipId>.mp3) for iPad/Galaxy Demo Mode (₩0!)
async function speakWithPrerecordedClip(options: SpeakAsClaireOptions): Promise<boolean> {
  const { clipId, onStart, onEnd, onEngineUsed } = options;
  if (!clipId) return false;

  const safeId = clipId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) return false;

  const url = `./audio/${safeId}.mp3`;
  try {
    const check = await fetch(url, { method: 'HEAD' });
    if (!check.ok) return false;
    onEngineUsed?.('🇺🇸 보스턴 네이티브 스튜디오 음성 (Ava Neural · ₩0)');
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

  // 1. Live Cloud Native East Coast Neural TTS (Gemini 3.8 Flash-Lite TTS)
  if (wantsGeminiTts) {
    const ok = await speakWithGeminiTTS({ ...options, text: cleanText });
    if (ok) return;
  }

  // 2. Live Cloud Native East Coast Neural TTS (OpenAI gpt-4o-mini-tts Coral)
  if (wantsOpenAITts) {
    const ok = await speakWithOpenAITTS({ ...options, text: cleanText });
    if (ok) return;
  }

  // 3. Built-in Localhost Studio Neural Voice Engine (en-US-AvaNeural, ₩0)
  if (settings.ttsMode !== 'browser') {
    const ok = await speakWithLocalNeuralEngine({ ...options, text: cleanText });
    if (ok) return;
  }

  // 4. Pre-generated Studio Native East Coast MP3 (iPad/Galaxy static Demo Mode, ₩0)
  if (settings.ttsMode !== 'browser' && options.clipId) {
    const ok = await speakWithPrerecordedClip({ ...options, text: cleanText });
    if (ok) return;
  }

  // 5. Anti-Konglish Hardened Native Browser Voice Fallback
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.('이 브라우저에서는 음성 읽기 기능을 지원하지 않아요.');
    onEnd?.();
    return;
  }

  const level = CURRICULUM_LEVELS[levelId];
  const voices = await waitForVoices(700);
  const chosenVoice = pickBestEastCoastVoice(voices, settings.selectedVoiceURI);

  // NEVER allow a Korean voice to read English in Konglish!
  if (!chosenVoice) {
    onEngineUsed?.('⚠️ 기기 영어 원어민 음성 미설치');
    onError?.(
      '현재 브라우저에 미국 영어 원어민 음성이 설치되어 있지 않아 콩글리쉬 재생을 차단했어요. 부모님·비용 탭에서 무료 Gemini API 키를 넣으시면 보스턴 네이티브 AI 원어민 음성으로 바로 들려드려요!',
    );
    onEnd?.();
    return;
  }

  onEngineUsed?.(`🇺🇸 기기 원어민 음성 (${chosenVoice.name.replace(/Microsoft |Google /g, '')})`);

  await new Promise<void>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.voice = chosenVoice;
    utterance.lang = chosenVoice.lang || 'en-US';
    // Natural pitch (1.0) avoids robotic warbling; smooth native American cadence by level
    utterance.rate = Math.min(1.12, Math.max(0.94, level.speechRate));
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
