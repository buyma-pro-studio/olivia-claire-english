import React, { useState } from 'react';
import { Mic, MicOff, Send, Radio, Info } from 'lucide-react';

export interface VoiceControlsProps {
  isListening: boolean;
  isThinking: boolean;
  interimTranscript: string;
  speechSupported: boolean;
  onToggleMic: () => void;
  onSendText: (text: string) => void;
  studentNameEn: string;
}

export const VoiceControls: React.FC<VoiceControlsProps> = ({
  isListening,
  isThinking,
  interimTranscript,
  speechSupported,
  onToggleMic,
  onSendText,
  studentNameEn,
}) => {
  const [draftText, setDraftText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed || isThinking) return;
    onSendText(trimmed);
    setDraftText('');
  };

  return (
    <div className="border-t border-coral-100/90 bg-warmcard/95 backdrop-blur-md p-3 sm:p-4 rounded-b-3xl">
      {/* Live Interim Transcript Preview Bubble while Listening */}
      {isListening && (
        <div className="mb-3 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-skyjoy-50 via-white to-coral-50 border border-skyjoy-400/50 shadow-sm flex items-center gap-3 animate-popIn">
          <span className="relative flex h-3 w-3 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-coral-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-coral-500" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold text-sky-700">
              {studentNameEn} is speaking live...
            </p>
            <p className="text-sm font-semibold text-slate-700 truncate">
              {interimTranscript.trim()
                ? `"${interimTranscript}"`
                : 'Say anything in English! Ms. Claire is listening...'}
            </p>
          </div>
        </div>
      )}

      {/* Gentle Browser Tooltip when Speech Recognition is Unsupported */}
      {!speechSupported && (
        <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-sunbeam-50 border border-amber-200/80 text-[11.5px] font-semibold text-amber-800 inline-flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-sunbeam-500 shrink-0" />
          <span>
            마이크는 Chrome/Edge에서 지원돼요. 지금은 채팅으로 대화해요!
          </span>
        </div>
      )}

      {/* Main Voice + Text Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {/* Prominent Tactile Microphone Pill Button */}
        <button
          type="button"
          onClick={onToggleMic}
          disabled={!speechSupported || isThinking}
          aria-pressed={isListening}
          className={`relative inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full font-display font-bold text-sm transition-all shrink-0 ${
            !speechSupported
              ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
              : isListening
                ? 'bg-coral-500 hover:bg-coral-600 text-white shadow-glow ring-4 ring-coral-200 animate-pulse active:scale-95'
                : isThinking
                  ? 'bg-coral-200 text-white cursor-not-allowed'
                  : 'bg-gradient-to-r from-coral-500 to-coral-400 hover:from-coral-600 hover:to-coral-500 text-white shadow-soft active:scale-95'
          }`}
        >
          {!speechSupported ? (
            <>
              <MicOff className="w-4 h-4 shrink-0" />
              <span>Mic Unavailable</span>
            </>
          ) : isListening ? (
            <>
              <Radio className="w-4 h-4 shrink-0 animate-spin" />
              <span>Listening... Tap to Send!</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 shrink-0" />
              <span>Speak to Ms. Claire 🎤</span>
            </>
          )}
        </button>

        {/* Clean Text Input + Send Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 flex items-center gap-2 min-w-0"
        >
          <input
            type="text"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            disabled={isThinking}
            placeholder={`Type a message for Ms. Claire, ${studentNameEn}...`}
            aria-label="Ms. Claire에게 보낼 메시지 입력"
            className="flex-1 min-w-0 px-4 py-3 rounded-2xl bg-cream border border-coral-200/80 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-coral-400 focus:ring-4 focus:ring-coral-100 transition-all disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={!draftText.trim() || isThinking}
            aria-label="Send message"
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl font-display font-bold text-sm transition-all shrink-0 ${
              draftText.trim() && !isThinking
                ? 'bg-sage-500 hover:bg-sage-600 text-white shadow-sm active:scale-95'
                : 'bg-sage-100 text-sage-400 cursor-not-allowed'
            }`}
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default VoiceControls;
