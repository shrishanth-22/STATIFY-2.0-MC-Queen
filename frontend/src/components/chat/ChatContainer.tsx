import React, { useRef, useEffect } from 'react';
import { Trophy, Lightbulb, Users, Compass, Sliders, CloudSun, AlertTriangle, Scale } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from './ChatMessage';
import { QuickActionCard } from '../cards/QuickActionCard';
import type { ChatMessageData } from './ChatMessage';

interface ChatContainerProps {
  messages: ChatMessageData[];
  isSending: boolean;
  onQuickAction: (prompt: string) => void;
  onCopy: (id: string, text: string) => void;
  onEdit: (id: string, text: string) => void;
  onRetry: () => void;
  onLike: () => void;
  onDislike: () => void;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  messages,
  isSending,
  onQuickAction,
  onCopy,
  onEdit,
  onRetry,
  onLike,
  onDislike
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const welcomeActions = [
    { label: "Build Fantasy XI", prompt: "Build the best fantasy XI for the match.", desc: "Full team suggestions", icon: <Users className="w-4 h-4 text-brand-primary" /> },
    { label: "Captain Suggestions", prompt: "Who should be my Captain and Vice-Captain for the next game?", desc: "Strategic multiplier picks", icon: <Trophy className="w-4 h-4 text-brand-warning" /> },
    { label: "Weather Analysis", prompt: "Explain how current weather forecasts impact swing or spin bowling choices.", desc: "Impact on bowling choices", icon: <CloudSun className="w-4 h-4 text-brand-accent" /> },
    { label: "Pitch Report", prompt: "Analyze the pitch report, boundary dimensions, and spin suitability.", desc: "Surface & spin suitability", icon: <Compass className="w-4 h-4 text-blue-400" /> },
    { label: "Player Comparison", prompt: "Compare the statistics of the key players and suggest who to include.", desc: "Deep average metrics", icon: <Scale className="w-4 h-4 text-pink-400" /> },
    { label: "Risk Analysis", prompt: "Perform a volatility and risk analysis for high differential players.", desc: "Find volatile game changers", icon: <AlertTriangle className="w-4 h-4 text-red-405" /> },
    { label: "Opponent Analysis", prompt: "Analyze opponent matches history averages and head-to-head records.", desc: "Form matchup metrics", icon: <Lightbulb className="w-4 h-4 text-yellow-400" /> },
    { label: "Budget Optimizer", prompt: "How can I maximize my lineup points under the 100 credits cap?", desc: "Credits budget allocation", icon: <Sliders className="w-4 h-4 text-purple-400" /> }
  ];

  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-5 bg-[#0B1120]/30 flex flex-col space-y-6">
      <AnimatePresence initial={false}>
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-center items-center text-center max-w-2xl mx-auto p-4 space-y-8"
          >
            {}
            <div className="space-y-3">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-650 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <Trophy className="w-6 h-6 shrink-0" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center justify-center gap-2.5 tracking-tight mt-4">
                🏏 CricketMind AI
              </h2>
              <p className="text-xs text-brand-primary font-black uppercase tracking-widest leading-none mt-1">
                Your AI Fantasy Cricket Strategist
              </p>
              <p className="text-[11px] text-gray-500 italic mt-2 font-medium block">
                "Analyze. Optimize. Dominate."
              </p>
            </div>

            {}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
              {welcomeActions.map((act, idx) => (
                <QuickActionCard
                  key={idx}
                  label={act.label}
                  desc={act.desc}
                  prompt={act.prompt}
                  icon={act.icon}
                  onClick={() => onQuickAction(act.prompt)}
                />
              ))}
            </div>
          </motion.div>
        ) : (
          messages.map((msg, idx) => (
            <ChatMessage
              key={msg.id || idx}
              message={msg}
              index={idx}
              isLast={idx === messages.length - 1}
              onCopy={onCopy}
              onEdit={onEdit}
              onRetry={onRetry}
              onLike={onLike}
              onDislike={onDislike}
            />
          ))
        )}
      </AnimatePresence>
      
      {}
      <div ref={scrollRef} className="w-full h-px shrink-0" />
    </div>
  );
};
