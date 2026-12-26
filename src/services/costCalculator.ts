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
const MONTHLY_BUDGET_KRW = 20000;

// Official standard API list rates (USD per 1M tokens / chars)
// Gemini 3.8 Flash / 3.5 Flash-Lite: Free tier ₩0, Paid ~$0.25/1M input, ~$1.50/1M output
const GEMINI_INPUT_USD_PER_M = 0.25;
const GEMINI_OUTPUT_USD_PER_M = 1.5;

// OpenAI gpt-4o-mini: $0.15/1M input, $0.60/1M output
const OPENAI_INPUT_USD_PER_M = 0.15;
const OPENAI_OUTPUT_USD_PER_M = 0.6;

// Gemini 3.8 Flash TTS (Flagship expressive acting): Free Tier ₩0, Paid ~$0.00225-$0.0045/10s (~$25/1M chars)
const GEMINI_TTS_USD_PER_M_CHARS = 25.0;

// OpenAI gpt-4o-mini-tts (coral voice): ~$15 / 1M characters
const OPENAI_TTS_USD_PER_M_CHARS = 15.0;

export const COST_PRESETS: CostPreset[] = [
  {
    id: 'gemini-native-tts',
    name: 'Gemini 3.8 Flash 자유대화 + 보스턴 연기형 네이티브 보이스',
    monthlyKRW: '₩0 ~ ₩8,500 / 월',
    voiceQuality: '최상급! 치이카와·만화·책 자유대화 + 호흡·웃음·네이티브 속도 (150~185 WPM)',
    bestFor: '강력 추천! 승인 예산(월 2만원)의 절반 이하로 진짜 원어민 영상통화급 대화',
    recommended: true,
  },
  {
    id: 'openai-coral',
    name: 'OpenAI gpt-4o-mini + Coral 보스턴 네이티브 AI 음성',
    monthlyKRW: '약 ₩7,000 ~ ₩12,000 / 월',
    voiceQuality: 'OpenAI gpt-4o-mini-tts Coral (보스턴 교사 억양 + 자연 회화 속도)',
    bestFor: '이미 OpenAI API 키가 있고 월 2만원 안에서 자유 대화를 원할 때',
  },
  {
    id: 'demo',
    name: '무료 체험 모드 (36종 보스턴 네이티브 스튜디오)',
    monthlyKRW: '₩0 / 월',
    voiceQuality: 'Emma Neural 보스턴 회화 스튜디오 (체험용 고정 시나리오)',
    bestFor: 'API 키 발급 전 화상통화·표정·입모양 인터페이스 미리 체험용',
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

  let statusLabel = '무료 체험/무료 구간 · ₩0 안심 사용';
  if (totalKRW > 0 && projectedMonthlyKRW <= 8000) {
    statusLabel = '월 2만 원 승인 예산 내 초안정 구간 (50% 미만!)';
  } else if (projectedMonthlyKRW > 8000 && projectedMonthlyKRW <= 16000) {
    statusLabel = '월 2만 원 승인 예산 안전권 유지 중';
  } else if (projectedMonthlyKRW > 16000 && projectedMonthlyKRW <= MONTHLY_BUDGET_KRW) {
    statusLabel = '월 2만 원 상한 근접';
  } else if (projectedMonthlyKRW > MONTHLY_BUDGET_KRW) {
    statusLabel = '월 2만 원 초과 예상 · Gemini Flash-Lite 전환 권장';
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
