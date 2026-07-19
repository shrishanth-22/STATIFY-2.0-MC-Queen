import React from 'react';
import { motion } from 'framer-motion';

interface QuickActionCardProps {
  label: string;
  desc: string;
  prompt: string;
  icon: React.ReactNode;
  onClick: () => void;
}

export const QuickActionCard: React.FC<QuickActionCardProps> = ({
  label,
  desc,
  icon,
  onClick
}) => {
  return (
    <motion.button
      whileHover={{ y: -3, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="p-4 bg-brand-card/70 hover:bg-brand-card border border-white/5 hover:border-indigo-500/30 rounded-2xl text-left transition-all cursor-pointer flex gap-3.5 items-start group shadow-sm shadow-black/5"
    >
      <div className="p-2.5 rounded-xl bg-[#0B1120] border border-white/5 shrink-0 group-hover:border-indigo-500/20 transition-all">
        {icon}
      </div>
      <div className="min-w-0">
        <h4 className="text-xs font-black text-white group-hover:text-brand-primary transition-colors leading-tight">
          {label}
        </h4>
        <span className="text-[9px] text-gray-500 font-semibold leading-normal block mt-1">
          {desc}
        </span>
      </div>
    </motion.button>
  );
};
