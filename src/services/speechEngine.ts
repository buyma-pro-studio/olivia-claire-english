import { CURRICULUM_LEVELS } from '../data/curriculum';
import type { AppSettings, CurriculumLevelId } from '../types';

let activeAudioEl: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;

// Bright, natural US East Coast female voice priority list across Windows Edge, Chrome, macOS, and iOS/iPadOS
const EAST_COAST_VOICE_PREFERENCES = [
  'aria',        // Microsoft Aria Online (Natural) - en-US (super warm & bright!)
  'jenny',       // Microsoft Jenny Online (Natural) - en-US
  'ava',         // Apple Ava (Enhanced) / Microsoft Ava - en-US
  'samantha',    // Apple Samantha - en-US
  'emma',        // Microsoft Emma Online (Natural) - en-US
  'michelle',    // Microsoft Michelle - en-US
  'google us english',
  'zira',        // Microsoft Zira Desktop - en-US
  'allison',     // Apple Allison (US East Coast)
  'victoria',
  'karen',
];

export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

  // Sort US English voices first, then by East Coast female voice preference score
  return [...english].sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = 0;

  // Strongly prefer en-US for Boston / East Coast American English
  if (lang === 'en-us' || lang.startsWith('en_us')) {
    score += 100;
  } else if (lang.startsWith('en-ca')) {
    score += 40;
  } else if (lang.startsWith('en')) {
    score += 10;
  }

  // Prefer Neural / Natural / Online voices
  if (name.includes('natural') || name.includes('neural') || name.includes('enhanced')) {
    score += 50;
  }

  // Match preferred bright female US voices
  const prefIndex = EAST_COAST_VOICE_PREFERENCES.findIndex((kw) =>
    name.includes(kw),
  );
  if (prefIndex !== -1) {
    score += 80 - prefIndex * 5;
  }

  // Gently demote clearly male voices since Ms. Claire is a cheerful female teacher
  const maleHints = ['david', 'mark', 'guy', 'christopher', 'eric', 'roger', 'steffan', 'andrew', 'brian', 'daniel', 'alex'];
  if (maleHints.some((m) => name.includes(m))) {
    score -= 45;
  }

  return score;
}

export function pickBestEastCoastVoice(
  voices: SpeechSynthesisVoice[],
  preferredURI?: string,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  if (preferredURI) {
    const exact = voices.find((v) => v.voiceURI === preferredURI);
    if (exact) return exact;
  }

  const sorted = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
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
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
}

export interface SpeakAsClaireOptions {
  text: string;
  levelId: CurriculumLevelId;
  settings: AppSettings;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (errorMessage: string) => void;
  onOpenAITtsChars?: (chars: number) => void;
}

async function speakWithOpenAITTS(options: SpeakAsClaireOptions): Promise<boolean> {
  const { text, levelId, settings, onStart, onEnd, onOpenAITtsChars } = options;
  const apiKey = settings.openaiApiKey.trim();
  if (!apiKey) return false;

  const level = CURRICULUM_LEVELS[levelId];
  // Map speechRate (0.92 ~ 1.08) smoothly to OpenAI TTS speed
  const speed = Math.min(1.25, Math.max(0.85, level.speechRate));

  try {
    const response = await fetch('https://api.openai.com/v1/audio/speech', {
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

    if (!response.ok) {
      return false;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    activeAudioUrl = url;

    const audio = new Audio(url);
    activeAudioEl = audio;

    onOpenAITtsChars?.(text.length);

    return await new Promise<boolean>((resolve) => {
      audio.onplay = () => {
        onStart?.();
      };
      audio.onended = () => {
        if (activeAudioUrl === url) {
          URL.revokeObjectURL(url);
          activeAudioUrl = null;
        }
        if (activeAudioEl === audio) {
          activeAudioEl = null;
        }
        onEnd?.();
        resolve(true);
      };
      audio.onerror = () => {
        if (activeAudioUrl === url) {
          URL.revokeObjectURL(url);
          activeAudioUrl = null;
        }
        activeAudioEl = null;
        resolve(false);
      };
      audio.play().catch(() => {
        resolve(false);
      });
    });
  } catch {
    return false;
  }
}

export async function speakAsClaire(options: SpeakAsClaireOptions): Promise<void> {
  const { text, levelId, settings, onStart, onEnd, onError } = options;
  const cleanText = text.replace(/[*_`#]/g, '').trim();
  if (!cleanText) return;

  stopSpeaking();

  // Optional premium OpenAI tts-1 Shimmer voice
  if (settings.ttsMode === 'openai-tts' && settings.openaiApiKey.trim()) {
    const ok = await speakWithOpenAITTS({ ...options, text: cleanText });
    if (ok) return;
    // Automatically fall back to free browser US East Coast voice if OpenAI TTS fails
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.('이 브라우저에서는 음성 읽기 기능을 지원하지 않아요.');
    onEnd?.();
    return;
  }

  const level = CURRICULUM_LEVELS[levelId];
  const voices = getAvailableEnglishVoices();
  const chosenVoice = pickBestEastCoastVoice(voices, settings.selectedVoiceURI);

  await new Promise<void>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-US';
    utterance.rate = level.speechRate;
    utterance.pitch = level.voicePitch;
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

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
