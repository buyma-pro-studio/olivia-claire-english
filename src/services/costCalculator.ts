import type { UsageStats } from '../types';

export interface CostSummary {
  geminiKRW: number;
  openaiChatKRW: number;
  openaiTtsKRW: number;
  totalKRW: number;
  projectedMonthlyKRW: number;
  percentOf10kBudget: number;
  statusLabel: string;
}

export interface CostPreset {
  id: string;
  name: string;
  monthlyKRW: string;
  voiceQuality: string;
  bestFor: string;
  recommended?: boolean;
}

// Conservative exchange rate so parents never get surprised (1 USD ≈ 1,400 KRW)
const KRW_PER_USD = 1400;
const MONTHLY_BUDGET_KRW = 10000;

// Official standard API list rates (USD per 1M tokens / chars)
// Gemini 2.5 Flash: ~$0.15/1M input, ~$0.60/1M output (free tier on Google AI Studio often makes real cost ₩0!)
const GEMINI_INPUT_USD_PER_M = 0.15;
const GEMINI_OUTPUT_USD_PER_M = 0.6;

// OpenAI gpt-4o-mini: $0.15/1M input, $0.60/1M output
const OPENAI_INPUT_USD_PER_M = 0.15;
const OPENAI_OUTPUT_USD_PER_M = 0.6;

// Gemini 3.8 Flash-Lite TTS: ~$0.0015~$0.003 per 10s (~150 chars) -> ~$20/1M chars paid (Free Tier ₩0!)
const GEMINI_TTS_USD_PER_M_CHARS = 18.0;

// OpenAI gpt-4o-mini-tts (coral voice): ~$15 / 1M characters
const OPENAI_TTS_USD_PER_M_CHARS = 15.0;

export const COST_PRESETS: CostPreset[] = [
  {
    id: 'demo',
    name: '무료 체험 + 보스턴 네이티브 스튜디오 음성',
    monthlyKRW: '₩0 / 월',
    voiceQuality: '미국 동부 네이티브 Ava Neural 스튜디오 음성 (무료)',
    bestFor: 'API 키 없이 지금 바로 보스턴 원어민 발음으로 수업 체험하기',
  },
  {
    id: 'gemini-native-tts',
    name: 'Gemini 3.5 Flash-Lite + Gemini 3.8 보스턴 네이티브 AI 음성',
    monthlyKRW: '₩0 ~ ₩2,800 / 월',
    voiceQuality: 'Gemini 3.8 Native East Coast (Zephyr · 성우급 보스턴 원어민)',
    bestFor: '강력 추천! API 키 하나로 아이패드·갤럭시에서도 네이티브 발음 & 자유 대화',
    recommended: true,
  },
  {
    id: 'openai-browser',
    name: 'OpenAI gpt-4o-mini + 기기 원어민 음성',
    monthlyKRW: '약 ₩1,800 / 월',
    voiceQuality: '미국 여성 원어민 음성 (무료 기기 내장)',
    bestFor: '이미 OpenAI API 키가 있는 부모님께 추천',
  },
  {
    id: 'openai-coral',
    name: 'OpenAI gpt-4o-mini + Coral 보스턴 네이티브 AI 음성',
    monthlyKRW: '약 ₩6,500 / 월',
    voiceQuality: 'OpenAI gpt-4o-mini-tts Coral (보스턴 교사 억양 지시 적용)',
    bestFor: '월 1만 원 예산 안에서 OpenAI 최신 감정 표현 원어민 발음을 원할 때',
  },
];

export function estimateMonthlyCostKRW(usage: UsageStats): CostSummary {
  const geminiUSD =
    (usage.geminiInputTokens / 1_000_000) * GEMINI_INPUT_USD_PER_M +
    (usage.geminiOutputTokens / 1_000_000) * GEMINI_OUTPUT_USD_PER_M +
    ((usage.geminiTtsChars ?? 0) / 1_000_000) * GEMINI_TTS_USD_PER_M_CHARS;

  const openaiChatUSD =
    (usage.openaiInputTokens / 1_000_000) * OPENAI_INPUT_USD_PER_M +
    (usage.openaiOutputTokens / 1_000_000) * OPENAI_OUTPUT_USD_PER_M;

  const openaiTtsUSD =
    (usage.openaiTtsChars / 1_000_000) * OPENAI_TTS_USD_PER_M_CHARS;

  const geminiKRW = Math.round(geminiUSD * KRW_PER_USD);
  const openaiChatKRW = Math.round(openaiChatUSD * KRW_PER_USD);
  const openaiTtsKRW = Math.round(openaiTtsUSD * KRW_PER_USD);
  const totalKRW = geminiKRW + openaiChatKRW + openaiTtsKRW;

  // Estimate end-of-month cost smoothly without exaggerating on day 1
  const now = new Date();
  const dayOfMonth = Math.max(now.getDate(), 1);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const effectiveDaysElapsed = Math.max(dayOfMonth, 3);
  const projectedMonthlyKRW =
    totalKRW === 0
      ? 0
      : Math.round((totalKRW / effectiveDaysElapsed) * daysInMonth);

  const percentOf10kBudget = Math.min(
    100,
    Math.round((Math.max(totalKRW, projectedMonthlyKRW) / MONTHLY_BUDGET_KRW) * 100),
  );

  let statusLabel = '무료 체험 중 · ₩0 안심 사용';
  if (totalKRW > 0 && projectedMonthlyKRW <= 3000) {
    statusLabel = '초저비용 안전 구간 (커피 반 잔 미만!)';
  } else if (projectedMonthlyKRW > 3000 && projectedMonthlyKRW <= 8000) {
    statusLabel = '월 1만 원 예산 안전권 유지 중';
  } else if (projectedMonthlyKRW > 8000 && projectedMonthlyKRW <= MONTHLY_BUDGET_KRW) {
    statusLabel = '예산 상한 근접 (브라우저 음성 전환 시 절약 가능)';
  } else if (projectedMonthlyKRW > MONTHLY_BUDGET_KRW) {
    statusLabel = '월 1만 원 초과 예상 · Gemini + 브라우저 음성 추천';
  }

  return {
    geminiKRW,
    openaiChatKRW,
    openaiTtsKRW,
    totalKRW,
    projectedMonthlyKRW,
    percentOf10kBudget,
    statusLabel,
  };
}
