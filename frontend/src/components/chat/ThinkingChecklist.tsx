import React from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface ThinkingChecklistProps {
  streamText: string;
}

export const ThinkingChecklist: React.FC<ThinkingChecklistProps> = ({ streamText }) => {
  const textLength = streamText.length;

  const steps = [
    { label: "Understanding your request", status: textLength >= 2 ? "done" : "active" },
    { label: "Reading player statistics", status: textLength >= 15 ? "done" : textLength >= 2 ? "active" : "pending" },
    { label: "Checking weather report", status: textLength >= 50 ? "done" : textLength >= 15 ? "active" : "pending" },
    { label: "Reading pitch dampness", status: textLength >= 110 ? "done" : textLength >= 50 ? "active" : "pending" },
    { label: "Running Secret Recipe", status: textLength >= 210 ? "done" : textLength >= 110 ? "active" : "pending" },
    { label: "Optimizing Fantasy XI", status: textLength >= 340 ? "done" : textLength >= 210 ? "active" : "pending" },
    { label: "Preparing recommendations", status: textLength >= 480 ? "done" : textLength >= 340 ? "active" : "pending" }
  ];

  return (
    <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-white/5 items-center justify-center w-full">
      <div className="space-y-2 bg-[#0B1120]/60 p-4 rounded-2xl border border-white/5 w-full max-w-[340px] mx-auto text-left shadow-inner">
        <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block mb-2 leading-none">
          Live Strategist Progress
        </span>
        
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center gap-2.5 text-[10px]">
            {step.status === 'done' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-450 shrink-0" />
            ) : step.status === 'active' ? (
              <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin shrink-0" />
            ) : (
              <div className="w-3.5 h-3.5 rounded-full border border-white/10 shrink-0" />
            )}
            <span className={`font-semibold ${
              step.status === 'done' 
                ? 'text-gray-300' 
                : step.status === 'active' 
                ? 'text-indigo-300' 
                : 'text-gray-600'
            }`}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
      
      <div className="flex gap-1.5 items-center pt-2">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
};
