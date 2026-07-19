import React from 'react';
import { Lock, XCircle } from 'lucide-react';
import type { PlayerStats } from '../../services/api';

interface PlayerCardProps {
  player: PlayerStats;
  isCaptain: boolean;
  isViceCaptain: boolean;
  isLocked: boolean;
  isExcluded: boolean;
  onToggleLock: (name: string) => void;
  onToggleExclude: (name: string) => void;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  isCaptain,
  isViceCaptain,
  isLocked,
  isExcluded,
  onToggleLock,
  onToggleExclude
}) => {
  
  const getRoleEmoji = (role: string) => {
    switch (role.toUpperCase()) {
      case 'WICKETKEEPER': case 'WK': return '🧤';
      case 'BATTER': case 'BAT': return '🏏';
      case 'ALLROUNDER': case 'AR': return '⚡';
      case 'BOWLER': case 'BOWL': return '🎯';
      default: return '🏏';
    }
  };

  const confidence = Math.round(50 + (player.fantasy_points_avg || 0) * 0.4);
  const credits = player.credits || 9.0;
  const recentForm = player.recent_form || [30, 45, 60, 20, 80];

  return (
    <div 
      className={`glass rounded-xl border overflow-hidden transition-all duration-200 ${
        isExcluded 
          ? 'opacity-40 border-red-500/10' 
          : isLocked 
          ? 'border-indigo-500/30 bg-indigo-950/5 shadow-md' 
          : 'border-white/5 hover:border-white/10 hover:bg-[#151D2F]/80'
      }`}
    >
      <div className="w-full flex items-center justify-between p-3 text-left">
        <div className="flex items-center gap-3">
          {}
          <span className="text-[15px] select-none shrink-0" title={player.role}>
            {getRoleEmoji(player.role)}
          </span>

          <div className="min-w-0">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <span className="truncate">{player.name}</span>
              {isCaptain && (
                <span className="text-[8px] font-black bg-brand-warning text-slate-950 px-1.5 rounded-sm border border-amber-400 shadow-sm leading-none py-0.5 shrink-0">
                  C
                </span>
              )}
              {isViceCaptain && (
                <span className="text-[8px] font-black bg-brand-primary text-white px-1.5 rounded-sm border border-brand-primary shadow-sm leading-none py-0.5 shrink-0">
                  VC
                </span>
              )}
            </h4>
            <span className="text-[9px] text-gray-500 font-bold flex items-center gap-1.5 mt-0.5">
              <span>{player.team}</span>
              <span className="text-gray-650">•</span>
              <span>{confidence}% Conf</span>
            </span>
          </div>
        </div>

        {}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-end gap-0.5 h-6 px-1">
            {recentForm.map((pts, fIdx) => {
              const heightPct = Math.min(Math.max((pts / 120) * 100, 15), 100);
              return (
                <div 
                  key={fIdx}
                  title={`${pts} pts`}
                  className={`w-1 rounded-t-sm transition-all ${
                    pts >= 60 
                      ? 'bg-brand-accent/65' 
                      : pts >= 30 
                      ? 'bg-brand-primary/65' 
                      : 'bg-brand-danger/60'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>

          <div className="text-right">
            <span className="text-xs font-black text-white block">{credits.toFixed(1)} Cr</span>
            <span className="text-[8px] text-gray-550 block uppercase font-bold tracking-wider leading-none mt-0.5">
              Avg: {Math.round(player.fantasy_points_avg || 0)}
            </span>
          </div>

          {}
          <div className="flex items-center gap-1 pl-2 border-l border-white/5">
            <button
              onClick={() => onToggleLock(player.name)}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                isLocked 
                  ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400' 
                  : 'border-white/5 text-gray-600 hover:text-indigo-400 hover:bg-white/3'
              }`}
              title={isLocked ? "Unlock player lock status" : "Lock player in best XI team"}
            >
              <Lock className="w-3 h-3" />
            </button>
            <button
              onClick={() => onToggleExclude(player.name)}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                isExcluded 
                  ? 'bg-red-500/20 border-red-500/30 text-brand-danger' 
                  : 'border-white/5 text-gray-600 hover:text-red-400 hover:bg-white/3'
              }`}
              title={isExcluded ? "Include player in considerations" : "Exclude player from considerations"}
            >
              <XCircle className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
