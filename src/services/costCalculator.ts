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

// OpenAI tts-1 (shimmer voice): $15 / 1M characters
const OPENAI_TTS_USD_PER_M_CHARS = 15.0;

export const COST_PRESETS: CostPreset[] = [
  {
    id: 'demo',
    name: '무료 체험 모드 (Demo + 브라우저 음성)',
    monthlyKRW: '₩0 / 월',
    voiceQuality: '미국 동부 브라우저 원어민 음성 (무료)',
    bestFor: 'API 키 없이 지금 바로 올리비아와 첫 수업 체험하기',
  },
  {
    id: 'gemini-browser',
    name: 'Gemini 2.5 Flash + 브라우저 동부 원어민 음성',
    monthlyKRW: '₩0 ~ ₩1,500 / 월',
    voiceQuality: '미국 여성 원어민 음성 (Edge Aria/Jenny 추천)',
    bestFor: '가성비 최고! 하루 15~20분 매일 대화해도 월 1천원대 이하',
    recommended: true,
  },
  {
    id: 'openai-browser',
    name: 'OpenAI gpt-4o-mini + 브라우저 동부 원어민 음성',
    monthlyKRW: '약 ₩1,800 / 월',
    voiceQuality: '미국 여성 원어민 음성 (무료 Web Speech API)',
    bestFor: '이미 OpenAI API 키가 있는 부모님께 추천',
  },
  {
    id: 'openai-shimmer',
    name: 'OpenAI gpt-4o-mini + Shimmer 스튜디오 음성',
    monthlyKRW: '약 ₩6,500 / 월',
    voiceQuality: 'OpenAI tts-1 Shimmer (가장 생동감 있는 보스턴 톤)',
    bestFor: '월 1만 원 예산 안에서 프리미엄 성우급 발음을 원할 때',
  },
];

export function estimateMonthlyCostKRW(usage: UsageStats): CostSummary {
  const geminiUSD =
    (usage.geminiInputTokens / 1_000_000) * GEMINI_INPUT_USD_PER_M +
    (usage.geminiOutputTokens / 1_000_000) * GEMINI_OUTPUT_USD_PER_M;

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
