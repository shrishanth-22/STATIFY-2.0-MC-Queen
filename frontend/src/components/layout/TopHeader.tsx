import React from 'react';
import { Menu, Sliders, RefreshCw, Radio, Trophy, Cpu } from 'lucide-react';

interface TopHeaderProps {
  onToggleSidebar: () => void;
  onToggleRightPanel: () => void;
  backendHealthy: boolean | null;
  selectedVenue: string;
  onRetryConnection: () => Promise<void>;
  isOptimizing: boolean;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onToggleSidebar,
  onToggleRightPanel,
  backendHealthy,
  selectedVenue,
  onRetryConnection,
  isOptimizing
}) => {
  const matchVenueName = selectedVenue.split(',')[0];
  const homeTeam = "Ind";
  const awayTeam = "Opp XI";

  return (
    <header className="glass-header z-30 px-6 py-4 flex items-center justify-between shrink-0 h-16">
      {}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold text-gray-300 uppercase tracking-widest hidden sm:inline-block">
            Strategist Workspace
          </span>
        </div>
      </div>

      {}
      <div className="hidden md:flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2 px-3 py-1 bg-white/3 border border-white/5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
          <span className="font-semibold text-gray-300 uppercase tracking-wider text-[10px]">
            Match: {homeTeam} vs {awayTeam} ({matchVenueName})
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-gray-500 font-medium">
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Gemini 3.5 Flash</span>
        </div>
      </div>

      {}
      <div className="flex items-center gap-3">
        {}
        <button
          onClick={backendHealthy === false ? onRetryConnection : undefined}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all ${
            backendHealthy === null
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 cursor-wait'
              : backendHealthy
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450'
              : 'bg-red-500/10 border-red-500/20 text-red-405 hover:bg-red-500/20'
          }`}
        >
          <Radio className={`w-3.5 h-3.5 ${backendHealthy === null ? 'animate-pulse' : ''}`} />
          <span>
            {backendHealthy === null
              ? 'Connecting'
              : backendHealthy
              ? 'API Connected'
              : 'Offline - Retry'}
          </span>
          {backendHealthy === null && <RefreshCw className="w-2.5 h-2.5 animate-spin" />}
        </button>

        {}
        <button
          onClick={onToggleRightPanel}
          className="xl:hidden flex items-center gap-1 px-3 py-1.5 bg-[#172033]/80 hover:bg-[#172033] border border-white/5 hover:border-indigo-500/30 text-white rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
        >
          <Sliders className={`w-3.5 h-3.5 ${isOptimizing ? 'animate-spin' : ''}`} />
          <span>Lineup</span>
        </button>
      </div>
    </header>
  );
};
