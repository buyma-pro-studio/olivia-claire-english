import React, { useEffect, useRef } from 'react';
import {
  Volume2,
  Sparkles,
  Star,
  MessageCircleHeart,
  Mic,
  Languages,
} from 'lucide-react';
import type { BigTechPillar, ChatMessage } from '../types';

export interface ChatAreaProps {
  messages: ChatMessage[];
  showKoreanHint: boolean;
  showPronunciationTips: boolean;
  studentNameEn: string;
  isThinking: boolean;
  onSpeakMessage: (text: string) => void;
  onQuickReply: (text: string) => void;
}

const PILLAR_META: Record<
  BigTechPillar,
  { emoji: string; label: string; className: string }
> = {
  socratic: {
    emoji: '💭',
    label: 'Socratic',
    className: 'bg-skyjoy-50 text-sky-700 border-sky-200',
  },
  'first-principles': {
    emoji: '🧩',
    label: 'First Principles',
    className: 'bg-coral-50 text-coral-600 border-coral-200',
  },
  maker: {
    emoji: '🛠️',
    label: 'Maker',
    className: 'bg-sage-50 text-sage-600 border-emerald-200',
  },
  evidence: {
    emoji: '🔎',
    label: 'Evidence',
    className: 'bg-sunbeam-50 text-amber-700 border-amber-200',
  },
};

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  showKoreanHint,
  showPronunciationTips,
  studentNameEn,
  isThinking,
  onSpeakMessage,
  onQuickReply,
}) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isThinking]);

  const lastMessage =
    messages.length > 0 ? messages[messages.length - 1] : null;
  const activeQuickReplies =
    !isThinking &&
    lastMessage &&
    lastMessage.role === 'teacher' &&
    lastMessage.quickReplies &&
    lastMessage.quickReplies.length > 0
      ? lastMessage.quickReplies
      : [];

  return (
    <div
      aria-label="Conversation with Ms. Claire"
      className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-4 min-h-[320px]"
    >
      {messages.length === 0 && !isThinking ? (
        <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6">
          <div className="w-16 h-16 rounded-3xl bg-coral-50 border border-coral-100 flex items-center justify-center mb-3 shadow-sm">
            <MessageCircleHeart className="w-8 h-8 text-coral-500" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-800">
            Ready to chat, {studentNameEn}?
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">
            왼쪽에서 재미있는 주제를 고르거나 마이크 버튼을 눌러 Ms. Claire와 영어 대화를 시작해 보세요!
          </p>
        </div>
      ) : (
        messages.map((msg) => {
          const isTeacher = msg.role === 'teacher';

          if (!isTeacher) {
            return (
              <div
                key={msg.id}
                className="flex flex-col items-end animate-popIn"
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[11px] font-medium text-slate-400">
                    {Number.isNaN(Date.parse(msg.timestamp))
                      ? msg.timestamp
                      : new Date(msg.timestamp).toLocaleTimeString('ko-KR', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                  </span>
                  <span className="text-xs font-extrabold text-coral-600">
                    {studentNameEn} 👧
                  </span>
                </div>

                <div className="max-w-[85%] sm:max-w-[78%] rounded-3xl rounded-tr-md px-4 py-3 bg-gradient-to-br from-coral-50 via-coral-100/75 to-sunbeam-50 border border-coral-200/80 text-slate-800 shadow-sm">
                  <p className="text-[15.5px] leading-relaxed font-semibold whitespace-pre-wrap break-words">
                    {msg.text}
                  </p>
                </div>
              </div>
            );
          }

          const pillar = msg.pillarUsed ? PILLAR_META[msg.pillarUsed] : null;
          const hasPronunciationTip =
            showPronunciationTips &&
            msg.pronunciationTip &&
            (msg.pronunciationTip.phrase ||
              msg.pronunciationTip.tip ||
              msg.pronunciationTip.encouragement);

          return (
            <div
              key={msg.id}
              className="flex items-start gap-2.5 sm:gap-3 animate-popIn"
            >
              {/* Circular Mini Avatar */}
              <img
                src="./assets/claire-teacher.jpg"
                alt="Ms. Claire"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover object-top ring-2 ring-coral-200 shadow-sm shrink-0 mt-1"
              />

              <div className="flex-1 min-w-0 max-w-[90%] sm:max-w-[85%]">
                {/* Bubble Header Row */}
                <div className="flex flex-wrap items-center gap-1.5 mb-1 px-0.5">
                  <span className="text-xs font-extrabold text-slate-700">
                    Ms. Claire
                  </span>

                  {pillar && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-bold ${pillar.className}`}
                    >
                      <span aria-hidden="true">{pillar.emoji}</span>
                      <span>{pillar.label}</span>
                    </span>
                  )}

                  {typeof msg.starsEarned === 'number' &&
                    msg.starsEarned > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sunbeam-100 border border-amber-200 text-amber-800 text-[11px] font-extrabold">
                        <Star className="w-3 h-3 fill-sunbeam-500 text-sunbeam-500" />
                        <span>+{msg.starsEarned}</span>
                      </span>
                    )}

                  <span className="text-[11px] font-medium text-slate-400">
                    {Number.isNaN(Date.parse(msg.timestamp))
                      ? msg.timestamp
                      : new Date(msg.timestamp).toLocaleTimeString('ko-KR', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                  </span>
                </div>

                {/* Warm White / Sage-Tinted Teacher Card */}
                <div className="rounded-3xl rounded-tl-md p-4 sm:p-5 bg-gradient-to-br from-white via-white to-sage-50/80 border border-sage-100 shadow-soft">
                  {/* English Message + Replay Button */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[15.5px] leading-relaxed font-semibold text-slate-800 whitespace-pre-wrap break-words flex-1">
                      {msg.text}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSpeakMessage(msg.text)}
                      title="Listen to Ms. Claire again"
                      aria-label="Listen to Ms. Claire again"
                      className="shrink-0 w-9 h-9 rounded-2xl bg-coral-50 hover:bg-coral-100 text-coral-600 border border-coral-100 flex items-center justify-center transition-all active:scale-95"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Soft Korean Meaning Line */}
                  {showKoreanHint && msg.koreanHint && (
                    <div className="mt-3 pt-2.5 border-t border-sage-100/90 flex items-start gap-2 text-[13px] text-slate-600 leading-relaxed">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sage-100/80 text-sage-600 text-[10.5px] font-bold shrink-0 mt-0.5">
                        <Languages className="w-3 h-3" />
                        뜻
                      </span>
                      <p className="font-medium">{msg.koreanHint}</p>
                    </div>
                  )}

                  {/* Highlighted New STEAM Vocab Tags */}
                  {msg.newWords && msg.newWords.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-sage-600 mr-0.5 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-sage-500" />
                        STEAM Words:
                      </span>
                      {msg.newWords.map((word) => (
                        <button
                          key={word}
                          type="button"
                          onClick={() => onSpeakMessage(word)}
                          title={`Click to hear "${word}"`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-50 hover:bg-sage-100 text-sage-600 border border-emerald-200/80 text-xs font-bold transition-all active:scale-95"
                        >
                          <span>{word}</span>
                          <Volume2 className="w-3 h-3 opacity-70" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Warm Golden East Coast Pronunciation Cheer Box */}
                  {hasPronunciationTip && msg.pronunciationTip && (
                    <div className="mt-3.5 rounded-2xl p-3 bg-sunbeam-50 border border-sunbeam-400/40 text-left">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-amber-800">
                          <Mic className="w-3.5 h-3.5 text-sunbeam-500" />
                          <span>Ms. Claire&apos;s Gentle Pronunciation Cheer</span>
                        </span>

                        {msg.pronunciationTip.phrase && (
                          <button
                            type="button"
                            onClick={() =>
                              onSpeakMessage(msg.pronunciationTip!.phrase)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white hover:bg-sunbeam-100 border border-amber-200 text-amber-900 text-xs font-bold shadow-sm transition-all active:scale-95"
                          >
                            <span>&ldquo;{msg.pronunciationTip.phrase}&rdquo;</span>
                            <Volume2 className="w-3 h-3 text-sunbeam-500" />
                          </button>
                        )}
                      </div>

                      {msg.pronunciationTip.tip && (
                        <p className="mt-1.5 text-xs font-semibold text-slate-700 leading-relaxed">
                          {msg.pronunciationTip.tip}
                        </p>
                      )}
                      {msg.pronunciationTip.encouragement && (
                        <p className="mt-1 text-[11.5px] font-medium text-amber-800/90">
                          ✨ {msg.pronunciationTip.encouragement}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Animated Thinking Bubble */}
      {isThinking && (
        <div className="flex items-start gap-2.5 sm:gap-3 animate-popIn">
          <img
            src="./assets/claire-teacher.jpg"
            alt="Ms. Claire thinking"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover object-top ring-2 ring-sunbeam-400/70 shadow-sm shrink-0 mt-1"
          />
          <div className="rounded-3xl rounded-tl-md px-4 py-3.5 bg-white border border-sunbeam-100 shadow-soft inline-flex items-center gap-3">
            <div className="flex items-center gap-1" aria-hidden="true">
              <span
                className="w-2 h-2 rounded-full bg-coral-400 animate-bounce"
                style={{ animationDelay: '0ms' }}
              />
              <span
                className="w-2 h-2 rounded-full bg-sunbeam-400 animate-bounce"
                style={{ animationDelay: '150ms' }}
              />
              <span
                className="w-2 h-2 rounded-full bg-sage-400 animate-bounce"
                style={{ animationDelay: '300ms' }}
              />
            </div>
            <span className="text-sm font-bold text-slate-600">
              Ms. Claire is thinking of a fun question...
            </span>
          </div>
        </div>
      )}

      {/* Cheerful Clickable Quick-Reply Chips Below Latest Teacher Message */}
      {activeQuickReplies.length > 0 && (
        <div className="pt-1 pl-0 sm:pl-12 animate-popIn">
          <p className="text-[11.5px] font-bold text-coral-500 mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Quick Ideas for {studentNameEn} (눌러서 바로 대답해 보세요!)
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {activeQuickReplies.map((reply, idx) => (
              <button
                key={`${idx}-${reply}`}
                type="button"
                onClick={() => onQuickReply(reply)}
                className="px-3.5 py-2 rounded-2xl bg-white hover:bg-coral-50 active:scale-[0.98] border border-coral-200 hover:border-coral-400 text-slate-700 hover:text-coral-600 text-[13.5px] font-bold shadow-sm transition-all text-left"
              >
                💬 {reply}
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={bottomRef} className="h-1" />
    </div>
  );
};

export default ChatArea;
