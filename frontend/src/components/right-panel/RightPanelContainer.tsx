import React, { useState } from 'react';
import { 
  Users, 
  Compass, 
  Sliders, 
  Download, 
  CloudSun 
} from 'lucide-react';
import { PlayerCard } from '../cards/PlayerCard';
import { BudgetCard } from './BudgetCard';
import type { 
  PlayerStats, 
  WeatherReport, 
  PitchReport, 
  OptimizedTeam 
} from '../../services/api';

interface RightPanelContainerProps {
  optimizedTeam: OptimizedTeam | null;
  isLoading: boolean;
  weather: WeatherReport | null;
  pitch: PitchReport | null;
  lockedPlayers: string[];
  excludedPlayers: string[];
  onToggleLock: (name: string) => void;
  onToggleExclude: (name: string) => void;
  maxCredits: number;
}

export const RightPanelContainer: React.FC<RightPanelContainerProps> = ({
  optimizedTeam,
  isLoading,
  weather,
  pitch,
  lockedPlayers,
  excludedPlayers,
  onToggleLock,
  onToggleExclude,
  maxCredits
}) => {
  const [activeTab, setActiveTab] = useState<'lineup' | 'insights' | 'pool'>('lineup');

  const totalCredits = optimizedTeam?.total_credits || 0;
  
  const teamConfidence = optimizedTeam 
    ? Math.round(optimizedTeam.players.reduce((acc, p) => acc + (50 + (p.player.fantasy_points_avg || 0) * 0.4), 0) / (optimizedTeam.players.length || 1))
    : 75;
    
  const projectedPoints = optimizedTeam?.projected_points || 680;

  const captain = optimizedTeam?.players.find(sp => sp.multiplier === 2.0)?.player.name || '';
  const viceCaptain = optimizedTeam?.players.find(sp => sp.multiplier === 1.5)?.player.name || '';

  const groupLineupByRole = (players: PlayerStats[]) => {
    const wk: PlayerStats[] = [];
    const bat: PlayerStats[] = [];
    const ar: PlayerStats[] = [];
    const bowl: PlayerStats[] = [];

    players.forEach(p => {
      const role = p.role.toUpperCase();
      if (role === 'WICKETKEEPER' || role === 'WK') wk.push(p);
      else if (role === 'BATTER' || role === 'BAT') bat.push(p);
      else if (role === 'ALLROUNDER' || role === 'AR') ar.push(p);
      else if (role === 'BOWLER' || role === 'BOWL') bowl.push(p);
      else bat.push(p);
    });

    return [
      { title: "🧤 Wicket Keepers", list: wk },
      { title: "🏏 Batters", list: bat },
      { title: "⚡ All Rounders", list: ar },
      { title: "🎯 Bowlers", list: bowl }
    ];
  };

  const formattedGroups = optimizedTeam 
    ? groupLineupByRole(optimizedTeam.players.map(sp => sp.player)) 
    : [];

  const handleExportCSV = () => {
    if (!optimizedTeam) return;
    let csvContent = "data:text/csv;charset=utf-8,Name,Role,Team,Credits,Confidence,Role Multiplier\n";
    optimizedTeam.players.forEach(sp => {
      const p = sp.player;
      let roleMult = "Player";
      if (p.name === captain) roleMult = "Captain (2x)";
      else if (p.name === viceCaptain) roleMult = "Vice Captain (1.5x)";
      csvContent += `"${p.name}","${p.role}","${p.team}",${p.credits || 9.0},${Math.round(50 + (p.fantasy_points_avg || 0) * 0.4)},"${roleMult}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CricketMind_Optimized_XI.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <aside className="w-full xl:w-[420px] glass h-screen flex flex-col justify-between select-none relative shrink-0">
      
      {}
      <div className="flex bg-[#0B1120]/80 border-b border-white/5 p-1.5 gap-1 shrink-0">
        {[
          { id: 'lineup', label: 'Optimal XI', icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'insights', label: 'Insights', icon: <Compass className="w-3.5 h-3.5" /> },
          { id: 'pool', label: 'Pool', icon: <Sliders className="w-3.5 h-3.5" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/15'
                : 'text-gray-450 hover:bg-white/5 hover:text-white'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {}
      <div className="flex-1 overflow-y-auto p-5 bg-[#0B1120]/25">
        {isLoading ? (
          <div className="space-y-4 animate-shimmer py-3">
            <div className="h-24 bg-white/5 rounded-2xl border border-white/5" />
            <div className="grid grid-cols-2 gap-3.5">
              <div className="h-16 bg-white/5 rounded-2xl border border-white/5" />
              <div className="h-16 bg-white/5 rounded-2xl border border-white/5" />
            </div>
            <div className="space-y-2 mt-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-12 bg-white/5 rounded-xl border border-white/5" />
              ))}
            </div>
          </div>
        ) : !optimizedTeam ? (
          <div className="py-24 flex flex-col justify-center items-center text-center text-gray-550 space-y-4">
            <div className="p-4 rounded-full bg-white/3 border border-white/5 text-gray-600">
              <Users className="w-10 h-10" />
            </div>
            <div>
              <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">No Lineup Generated</h4>
              <p className="text-[10px] text-gray-550 max-w-xs mt-1.5 leading-relaxed font-semibold">
                Generate optimized rosters by messaging the AI strategist in the workspace.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {}
            {activeTab === 'lineup' && (
              <div className="space-y-5">
                {}
                <BudgetCard
                  totalCredits={totalCredits}
                  maxCredits={maxCredits}
                  projectedPoints={projectedPoints}
                  teamConfidence={teamConfidence}
                />

                {}
                <div className="space-y-4">
                  {formattedGroups.map((group, groupIdx) => {
                    if (group.list.length === 0) return null;
                    return (
                      <div key={groupIdx} className="space-y-2">
                        <span className="text-[9px] text-indigo-400 font-black uppercase tracking-widest block leading-none px-1">
                          {group.title} ({group.list.length})
                        </span>
                        
                        <div className="space-y-2">
                          {group.list.map(player => (
                            <PlayerCard
                              key={player.name}
                              player={player}
                              isCaptain={player.name === captain}
                              isViceCaptain={player.name === viceCaptain}
                              isLocked={lockedPlayers.includes(player.name)}
                              isExcluded={excludedPlayers.includes(player.name)}
                              onToggleLock={onToggleLock}
                              onToggleExclude={onToggleExclude}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {}
            {activeTab === 'insights' && (
              <div className="space-y-4 font-sans text-left">
                {}
                {pitch && (
                  <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
                    <h4 className="text-[10px] text-indigo-400 font-black uppercase tracking-wider">Pitch Suitability</h4>
                    <p className="text-xs font-black text-white">{pitch.pitch_type} Surface</p>
                    <div className="text-[11px] text-gray-400 leading-relaxed font-medium space-y-1 mt-2.5">
                      <p>• Average First Innings: <span className="text-white font-bold">{pitch.avg_first_innings_score} runs</span></p>
                      <p>• Spin Assist: <span className="text-white font-bold">{pitch.spin_assist ? 'High Spin Assist' : 'No significant spin'}</span></p>
                      <p>• Pace Assist: <span className="text-white font-bold">{pitch.pace_assist ? 'Helpful for Pacers' : 'Neutral'}</span></p>
                    </div>
                  </div>
                )}

                {}
                {weather && (
                  <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
                    <h4 className="text-[10px] text-indigo-405 font-black uppercase tracking-wider">Weather Conditions</h4>
                    <div className="flex items-center gap-3">
                      <CloudSun className="w-6 h-6 text-brand-warning shrink-0" />
                      <div>
                        <p className="text-xs font-black text-white">{weather.temperature_celsius}°C - {weather.condition}</p>
                        <p className="text-[10px] text-gray-550 mt-0.5">Humidity: {weather.humidity_percentage}% | Wind: {weather.wind_kph} kph</p>
                      </div>
                    </div>
                  </div>
                )}

                {}
                <div className="glass p-4 rounded-2xl border border-white/5 space-y-2.5">
                  <h4 className="text-[10px] text-indigo-400 font-black uppercase tracking-wider">Multiplier Explanations</h4>
                  <div className="space-y-2 text-[11px] font-medium leading-relaxed text-gray-300">
                    {captain && (
                      <p>
                        <span className="text-brand-warning font-black">Captain: {captain} (2x)</span>
                        <span className="block text-[10px] text-gray-500 font-semibold mt-0.5">High form consistency average matching pitch conditions.</span>
                      </p>
                    )}
                    {viceCaptain && (
                      <p className="pt-2.5 border-t border-white/5">
                        <span className="text-indigo-405 font-black">Vice Captain: {viceCaptain} (1.5x)</span>
                        <span className="block text-[10px] text-gray-500 font-semibold mt-0.5">Reliable differential bowler suited for late swing wickets.</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {}
            {activeTab === 'pool' && (
              <div className="space-y-4 text-left">
                {}
                <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
                  <h4 className="text-[10px] text-indigo-405 font-black uppercase tracking-wider">Locked Roster ({lockedPlayers.length})</h4>
                  {lockedPlayers.length === 0 ? (
                    <p className="text-[10px] text-gray-555 italic font-bold">No players locked. Click lock icon to lock player.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {lockedPlayers.map(name => (
                        <span key={name} className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/25 rounded-lg text-[9px] font-black text-indigo-300">
                          {name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {}
                <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
                  <h4 className="text-[10px] text-brand-danger font-black uppercase tracking-wider">Excluded Roster ({excludedPlayers.length})</h4>
                  {excludedPlayers.length === 0 ? (
                    <p className="text-[10px] text-gray-555 italic font-bold">No players excluded. Click close icon to exclude player.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {excludedPlayers.map(name => (
                        <span key={name} className="px-2.5 py-1 bg-red-500/10 border border-red-500/25 rounded-lg text-[9px] font-black text-brand-danger">
                          {name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {}
      {optimizedTeam && (
        <div className="p-4 border-t border-white/5 bg-[#0B1120]/60 shrink-0">
          <button
            onClick={handleExportCSV}
            className="w-full py-2.5 px-4 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all shadow-md shadow-brand-primary/10 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export Roster CSV</span>
          </button>
        </div>
      )}
    </aside>
  );
};
