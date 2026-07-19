import React from 'react';
import { Send, Mic, Paperclip, AlertTriangle, RefreshCw } from 'lucide-react';

interface ChatInputProps {
  input: string;
  onInputChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSending: boolean;
  isListening: boolean;
  onMicClick: () => void;
  backendHealthy: boolean | null;
  onRetryConnection: () => Promise<void>;
  isLastError: boolean;
  onRetryLastQuery: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  input,
  onInputChange,
  onSubmit,
  isSending,
  isListening,
  onMicClick,
  backendHealthy,
  onRetryConnection,
  isLastError,
  onRetryLastQuery
}) => {
  return (
    <div className="p-4 bg-brand-card/85 border-t border-white/5 shrink-0 relative z-30 shadow-2xl">
      
      {}
      {backendHealthy === false && (
        <div className="mb-3 p-3 bg-brand-danger/10 border border-brand-danger/25 rounded-2xl flex items-center justify-between gap-3 animate-pulse text-left font-sans">
          <span className="text-xs text-red-400 font-semibold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Unable to connect to CricketMind AI backend.
          </span>
          <button
            type="button"
            onClick={onRetryConnection}
            className="text-[10px] bg-brand-danger hover:bg-brand-danger/90 text-white font-extrabold px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1 border border-white/5 cursor-pointer uppercase tracking-wider"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reconnect
          </button>
        </div>
      )}

      {}
      {isLastError && backendHealthy !== false && (
        <div className="mb-3 p-3 bg-brand-danger/10 border border-brand-danger/20 rounded-2xl flex items-center justify-between gap-2 text-left font-sans">
          <span className="text-[10px] text-red-400 font-semibold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" /> Connection interrupted
          </span>
          <button
            type="button"
            onClick={onRetryLastQuery}
            disabled={isSending}
            className="text-[10px] bg-white/5 hover:bg-white/10 text-white border border-white/5 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSending ? 'animate-spin' : ''}`} /> Retry Analysis
          </button>
        </div>
      )}

      {}
      <form onSubmit={onSubmit} className="flex gap-2">
        {}
        <button
          type="button"
          title="Attach Match JSON or screenshot"
          className="p-2.5 rounded-xl border border-white/5 text-gray-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        {}
        <button
          type="button"
          onClick={onMicClick}
          disabled={isSending || backendHealthy === false}
          title={isListening ? "Listening..." : "Speech input"}
          className={`p-2.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
            isListening
              ? 'bg-brand-danger/20 border-brand-danger/40 text-brand-danger animate-pulse'
              : 'border-white/5 text-gray-400 hover:text-white hover:bg-white/5 disabled:opacity-30'
          }`}
        >
          <Mic className="w-4 h-4" />
        </button>
        
        {}
        <input
          type="text"
          value={input}
          onChange={e => onInputChange(e.target.value)}
          placeholder={backendHealthy === false ? "Strategist backend offline..." : "Ask CricketMind AI anything..."}
          disabled={isSending || backendHealthy === false}
          className="flex-1 bg-[#0B1120] border border-white/5 rounded-xl px-4 py-2.5 text-xs md:text-sm text-slate-100 placeholder-gray-600 focus:outline-none focus:border-brand-primary/50 transition-colors disabled:opacity-40 font-medium"
        />

        {}
        <button
          type="submit"
          disabled={!input.trim() || isSending || backendHealthy === false}
          className="bg-brand-primary hover:bg-brand-primary/95 text-white font-extrabold px-4.5 py-2.5 rounded-xl flex items-center justify-center transition-all disabled:opacity-45 disabled:cursor-not-allowed border border-brand-primary/30 shadow-lg shadow-brand-primary/20 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
