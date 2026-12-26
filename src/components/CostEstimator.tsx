import React from 'react';
import {
  Wallet,
  ShieldCheck,
  TrendingDown,
  MessageSquare,
  Cpu,
  Volume2,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import type { AppSettings, UsageStats } from '../types';

export interface CostEstimatorProps {
  usage: UsageStats;
  settings: AppSettings;
  costSummary: {
    geminiKRW: number;
    openaiChatKRW: number;
    openaiTtsKRW: number;
    totalKRW: number;
    projectedMonthlyKRW: number;
    percentOf10kBudget: number;
    statusLabel: string;
  };
  presets: Array<{
    id: string;
    name: string;
    monthlyKRW: string;
    voiceQuality: string;
    bestFor: string;
    recommended?: boolean;
  }>;
}

const MONTHLY_BUDGET_CEILING = 20000;

function formatKRW(amount: number): string {
  return `₩${Math.round(amount).toLocaleString('ko-KR')}`;
}

function getActiveModeLabel(settings: AppSettings): string {
  if (settings.provider === 'demo') return '무료 체험 모드 (₩0)';
  if (settings.provider === 'gemini') return 'Gemini 3.8 Flash 자유대화 + 보스턴 연기형 네이티브 보이스';
  if (settings.ttsMode === 'openai-tts') return 'OpenAI gpt-4o-mini + Coral 보스턴 네이티브 AI 음성';
  return 'OpenAI gpt-4o-mini + 기기 원어민 음성';
}

function isPresetCurrentlyActive(presetId: string, settings: AppSettings): boolean {
  const lower = presetId.toLowerCase();
  if (settings.provider === 'demo') return lower.includes('demo') || lower.includes('free');
  if (settings.provider === 'gemini') return lower.includes('gemini');
  if (settings.provider === 'openai') {
    if (settings.ttsMode === 'openai-tts') {
      return lower.includes('tts') || lower.includes('shimmer') || lower.includes('premium');
    }
    return lower.includes('openai') && !lower.includes('tts') && !lower.includes('shimmer');
  }
  return false;
}

export const CostEstimator: React.FC<CostEstimatorProps> = ({
  usage,
  settings,
  costSummary,
  presets,
}) => {
  const clampedPercent = Math.min(100, Math.max(0, costSummary.percentOf10kBudget));
  const isSafe = costSummary.projectedMonthlyKRW < 14000;
  const isCaution =
    costSummary.projectedMonthlyKRW >= 14000 && costSummary.projectedMonthlyKRW <= MONTHLY_BUDGET_CEILING;

  const barColorClass = isSafe
    ? 'from-sage-400 to-sage-500'
    : isCaution
      ? 'from-sunbeam-400 to-sunbeam-500'
      : 'from-coral-400 to-coral-600';

  const badgeStyleClass = isSafe
    ? 'bg-sage-100 text-sage-600 border-sage-200'
    : isCaution
      ? 'bg-sunbeam-100 text-sunbeam-500 border-sunbeam-200'
      : 'bg-coral-100 text-coral-600 border-coral-200';

  const totalTokens =
    usage.geminiInputTokens +
    usage.geminiOutputTokens +
    usage.openaiInputTokens +
    usage.openaiOutputTokens;

  return (
    <div className="space-y-5">
      {/* Main Budget Meter Card */}
      <div className="rounded-3xl bg-gradient-to-br from-sage-50/80 via-white to-skyjoy-50/50 border border-sage-200/80 p-5 sm:p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sage-100 text-sage-600 flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-bold text-slate-800">
                  월 2만원 이하 승인 예산 모니터
                </h3>
                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                  {usage.monthKey} 기준
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                현재 설정: <strong className="text-slate-700">{getActiveModeLabel(settings)}</strong>
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeStyleClass}`}
          >
            <ShieldCheck className="w-4 h-4" />
            {costSummary.statusLabel}
          </span>
        </div>

        {/* Live Progress Bar toward ₩10,000 ceiling */}
        <div className="rounded-2xl bg-white/95 border border-sage-100 p-4 mb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
            <div>
              <span className="text-xs font-bold text-slate-500">이번 달 월말 예상 총액</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-display text-2xl sm:text-3xl font-bold text-slate-800">
                  {formatKRW(costSummary.projectedMonthlyKRW)}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  / 목표 상한 {formatKRW(MONTHLY_BUDGET_CEILING)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-sage-600">
                예산 사용률 {Math.round(costSummary.percentOf10kBudget)}%
              </span>
              <div className="text-[11px] text-slate-400">
                남은 여유 예산 {formatKRW(Math.max(0, MONTHLY_BUDGET_CEILING - costSummary.projectedMonthlyKRW))}
              </div>
            </div>
          </div>

          <div
            className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(clampedPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="월 1만원 예산 대비 사용률"
          >
            <div
              className={`h-full rounded-full bg-gradient-to-r ${barColorClass} transition-all duration-500`}
              style={{ width: `${Math.max(clampedPercent > 0 ? 4 : 2, clampedPercent)}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-1.5">
            <span>₩0 (무료)</span>
            <span>₩5,000</span>
            <span className="text-sage-600 font-bold">₩10,000 상한선</span>
          </div>
        </div>

        {/* 4 Detailed Real-time Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white border border-slate-100 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <MessageSquare className="w-3.5 h-3.5 text-coral-500" />
              이번 달 대화 턴
            </div>
            <div className="font-display text-xl font-bold text-slate-800 mt-1">
              {usage.totalTurns.toLocaleString('ko-KR')}
              <span className="text-xs font-sans font-semibold text-slate-400 ml-1">회</span>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-100 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <Cpu className="w-3.5 h-3.5 text-skyjoy-500" />
              누적 AI 토큰
            </div>
            <div className="font-display text-xl font-bold text-slate-800 mt-1">
              {totalTokens.toLocaleString('ko-KR')}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              입력+출력 합계
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-100 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <TrendingDown className="w-3.5 h-3.5 text-sage-500" />
              현재까지 실제 누적
            </div>
            <div className="font-display text-xl font-bold text-sage-600 mt-1">
              {formatKRW(costSummary.totalKRW)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              쓴 만큼만 종량제 과금
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-100 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <Volume2 className="w-3.5 h-3.5 text-sunbeam-500" />
              항목별 세부 내역
            </div>
            <div className="mt-1 space-y-0.5 text-[11px] font-semibold text-slate-600">
              <div className="flex justify-between">
                <span>Gemini</span>
                <span>{formatKRW(costSummary.geminiKRW)}</span>
              </div>
              <div className="flex justify-between">
                <span>OpenAI 대화</span>
                <span>{formatKRW(costSummary.openaiChatKRW)}</span>
              </div>
              <div className="flex justify-between">
                <span>OpenAI 음성</span>
                <span>{formatKRW(costSummary.openaiTtsKRW)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Presets Comparison Table */}
      <div className="rounded-3xl bg-white border border-slate-100 p-5 sm:p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h4 className="font-display text-base sm:text-lg font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sunbeam-500" />
              운영 모드별 월 예상 비용 비교표
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              하루 15~20분(약 15~20턴) 매일 대화 기준 · 비싼 월정액(월 3만원~) 없이 알뜰하게 운영할 수 있어요.
            </p>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">운영 조합</th>
                <th className="py-2.5 px-3">월 예상 비용</th>
                <th className="py-2.5 px-3">음성 품질</th>
                <th className="py-2.5 px-3">추천 대상</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {presets.map((preset) => {
                const isActive = isPresetCurrentlyActive(preset.id, settings);
                return (
                  <tr
                    key={preset.id}
                    className={`transition-colors ${
                      preset.recommended
                        ? 'bg-sage-50/60'
                        : isActive
                          ? 'bg-coral-50/40'
                          : 'hover:bg-cream/60'
                    }`}
                  >
                    <td className="py-3.5 px-3 font-bold text-slate-800">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>{preset.name}</span>
                        {preset.recommended && (
                          <span className="inline-flex items-center rounded-full bg-sage-500 text-white px-2 py-0.5 text-[10px] font-bold">
                            강력 추천
                          </span>
                        )}
                        {isActive && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-coral-100 text-coral-600 px-2 py-0.5 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            현재 사용 중
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-display font-bold text-sm text-sage-600 whitespace-nowrap">
                      {preset.monthlyKRW}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600">{preset.voiceQuality}</td>
                    <td className="py-3.5 px-3 text-slate-600">{preset.bestFor}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-2.5">
          {presets.map((preset) => {
            const isActive = isPresetCurrentlyActive(preset.id, settings);
            return (
              <div
                key={preset.id}
                className={`rounded-2xl p-3.5 border ${
                  preset.recommended
                    ? 'bg-sage-50/70 border-sage-200'
                    : isActive
                      ? 'bg-coral-50/40 border-coral-200'
                      : 'bg-cream/50 border-slate-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="font-bold text-xs text-slate-800 flex flex-wrap items-center gap-1.5">
                    <span>{preset.name}</span>
                    {preset.recommended && (
                      <span className="rounded-full bg-sage-500 text-white px-2 py-0.5 text-[10px] font-bold">
                        강력 추천
                      </span>
                    )}
                    {isActive && (
                      <span className="rounded-full bg-coral-100 text-coral-600 px-2 py-0.5 text-[10px] font-bold">
                        사용 중
                      </span>
                    )}
                  </div>
                  <span className="font-display font-bold text-sm text-sage-600 shrink-0">
                    {preset.monthlyKRW}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-0.5">
                  <div>
                    <strong className="text-slate-700">음성:</strong> {preset.voiceQuality}
                  </div>
                  <div>
                    <strong className="text-slate-700">추천:</strong> {preset.bestFor}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CostEstimator;
