import React from 'react';
import { Trophy, ChevronRight, Cpu, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-[#0B1120] text-gray-100 flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans">
      
      {}
      <div className="absolute top-[-30%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-900/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-30%] right-[-20%] w-[60%] h-[60%] rounded-full bg-emerald-900/10 blur-[130px] pointer-events-none" />

      <div className="max-w-md w-full text-center space-y-8 relative z-10">
        
        {}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-650 flex items-center justify-center text-white shadow-xl shadow-indigo-500/15">
            <Trophy className="w-6 h-6" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
              CricketMind AI
            </h1>
            <p className="text-xs text-brand-primary font-black uppercase tracking-widest leading-none">
              Your AI Fantasy Cricket Strategist
            </p>
            <p className="text-[11px] text-gray-550 italic font-medium block pt-1 leading-normal">
              "Analyze. Optimize. Dominate."
            </p>
          </div>
        </motion.div>

        {}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="space-y-3"
        >
          <div className="glass p-4 rounded-2xl border border-white/5 text-left flex gap-3.5 items-start">
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl shrink-0 mt-0.5">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white leading-tight">Gemini-Powered Intelligence</h4>
              <p className="text-[10px] text-gray-500 mt-1 font-semibold leading-normal">
                Analyzes live match histories, pitch dampness reports, and player forms.
              </p>
            </div>
          </div>

          <div className="glass p-4 rounded-2xl border border-white/5 text-left flex gap-3.5 items-start">
            <div className="p-2 bg-brand-accent/10 border border-brand-accent/20 text-brand-accent rounded-xl shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white leading-tight">Secret Recipe Optimization</h4>
              <p className="text-[10px] text-gray-550 mt-1 font-semibold leading-normal">
                Uses constraint optimization routines to find locked captain and multiplier slots.
              </p>
            </div>
          </div>
        </motion.div>

        {}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <button
            onClick={onStart}
            className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-brand-primary/20 cursor-pointer group hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Enter Analyst Workspace</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </motion.div>

        {}
        <p className="text-[9px] text-gray-600 font-bold uppercase tracking-widest leading-none pt-4">
          Ready for Hackathon Demo v1.2.0
        </p>

      </div>
    </div>
  );
};
