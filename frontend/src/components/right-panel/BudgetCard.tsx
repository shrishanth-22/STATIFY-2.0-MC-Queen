import React from 'react';
import { Award, TrendingUp } from 'lucide-react';

interface BudgetCardProps {
  totalCredits: number;
  maxCredits: number;
  projectedPoints: number;
  teamConfidence: number;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({
  totalCredits,
  maxCredits,
  projectedPoints,
  teamConfidence
}) => {
  const creditsPct = Math.min((totalCredits / maxCredits) * 100, 100);

  return (
    <div className="glass rounded-2xl border border-white/5 p-4 space-y-4 shadow-md bg-brand-card">
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <span className="text-[10px] text-indigo-400 font-black uppercase tracking-wider">
          Budget & Metrics
        </span>
        <span className="text-[9px] text-gray-550 font-bold">
          Cap: {maxCredits.toFixed(1)} Cr
        </span>
      </div>

      {}
      <div className="grid grid-cols-2 gap-3.5">
        
        {}
        <div className="flex flex-col gap-1.5">
          <span className="text-[8px] text-gray-500 font-black uppercase tracking-wider block">
            Credits Balance
          </span>
          <div className="relative pt-1">
            <div className="flex mb-1 items-center justify-between">
              <div>
                <span className="text-xs font-black inline-block text-white">
                  {totalCredits.toFixed(1)} / {maxCredits.toFixed(0)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold inline-block text-brand-primary">
                  {Math.round(creditsPct)}%
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-1.5 text-xs flex rounded-lg bg-[#0B1120] border border-white/5">
              <div 
                style={{ width: `${creditsPct}%` }} 
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-brand-primary rounded-lg transition-all duration-300"
              />
            </div>
          </div>
        </div>

        {}
        <div className="flex flex-col justify-between">
          <div>
            <span className="text-[8px] text-gray-550 font-black uppercase tracking-wider block leading-none">
              Projected Points
            </span>
            <span className="text-sm font-black text-white mt-1.5 block leading-none">
              {projectedPoints.toFixed(0)} pts
            </span>
          </div>
          <span className="text-[8px] text-brand-accent font-bold mt-1.5 block leading-none">
            +15% vs Avg Squad
          </span>
        </div>

      </div>

      {}
      <div className="border-t border-white/5 pt-3 grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-3.5 h-3.5 text-brand-warning shrink-0" />
          <div>
            <span className="text-[8px] text-gray-550 font-black uppercase tracking-wider block">
              Confidence Index
            </span>
            <span className="text-xs font-black text-white block mt-0.5">
              {teamConfidence}%
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <TrendingUp className="w-3.5 h-3.5 text-brand-accent shrink-0" />
          <div>
            <span className="text-[8px] text-gray-550 font-black uppercase tracking-wider block">
              Winning Prob
            </span>
            <span className="text-xs font-black text-white block mt-0.5">
              64% (High)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
