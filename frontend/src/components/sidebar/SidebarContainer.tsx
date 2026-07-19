import React from 'react';
import { 
  Trophy, 
  Plus, 
  MessageSquare, 
  FolderOpen, 
  Calendar, 
  Sliders, 
  User, 
  Settings, 
  X 
} from 'lucide-react';

interface SidebarContainerProps {
  activeSessionId: string | null;
  history: string[];
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  onCloseSidebar?: () => void; 
  onBackToLanding?: () => void;
}

export const SidebarContainer: React.FC<SidebarContainerProps> = ({
  activeSessionId,
  history,
  onSelectSession,
  onNewChat,
  onOpenSettings,
  onCloseSidebar,
  onBackToLanding
}) => {
  return (
    <aside className="w-[280px] glass-sidebar h-screen flex flex-col justify-between select-none relative shrink-0">
      
      {}
      <div className="p-5 flex flex-col gap-4">
        {}
        <div className="flex items-center justify-between">
          <button
            onClick={onBackToLanding}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-85 transition-opacity text-left bg-transparent border-0 p-0"
            title="Back to Landing Page"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-650 flex items-center justify-center text-white shadow-md shadow-indigo-500/10">
              <Trophy className="w-4 h-4 shrink-0" />
            </div>
            <div>
              <h2 className="text-xs font-black tracking-tight text-white uppercase leading-none">CricketMind AI</h2>
              <span className="text-[8px] text-gray-500 font-bold uppercase tracking-widest leading-none mt-0.5 block">
                Fantasy Strategist
              </span>
            </div>
          </button>

          {onCloseSidebar && (
            <button 
              onClick={onCloseSidebar}
              className="lg:hidden text-gray-500 hover:text-white p-1 rounded-md hover:bg-white/5 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {}
        <button
          onClick={onNewChat}
          className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2.5 transition-all shadow-md shadow-indigo-600/15 cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Analysis Session</span>
        </button>
      </div>

      {}
      <div className="flex-1 overflow-y-auto px-4 py-1 space-y-5">
        
        {}
        <div className="space-y-1.5">
          <span className="text-[9px] text-gray-500 font-black uppercase tracking-widest px-2.5 block mb-2">
            Recent Sessions
          </span>
          
          {history.length === 0 ? (
            <span className="text-[10px] text-gray-600 font-medium px-2.5 block italic">
              No recent history logs
            </span>
          ) : (
            <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
              {history.map((id) => {
                const isActive = activeSessionId === id;
                return (
                  <button
                    key={id}
                    onClick={() => onSelectSession(id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer truncate ${
                      isActive 
                        ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/15' 
                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-250 border border-transparent'
                    }`}
                  >
                    <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-indigo-400' : 'text-gray-500'}`} />
                    <span className="truncate">Session {id.slice(0, 8)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {}
        <div className="space-y-1.5">
          <span className="text-[9px] text-gray-500 font-black uppercase tracking-widest px-2.5 block mb-2">
            Strategy Hub
          </span>
          <button className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-450 hover:bg-white/5 hover:text-gray-200 flex items-center justify-between transition-all cursor-pointer">
            <span className="flex items-center gap-2.5">
              <FolderOpen className="w-4 h-4 text-gray-550" />
              Saved Teams
            </span>
            <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full text-gray-450 border border-white/5">{history.length}</span>
          </button>
          <button className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-450 hover:bg-white/5 hover:text-gray-200 flex items-center gap-2.5 transition-all cursor-pointer">
            <Calendar className="w-4 h-4 text-gray-550" />
            Match Calendar
          </button>
        </div>
      </div>

      {}
      <div className="border-t border-white/5 p-4 space-y-2 bg-[#0B1120]/60 shrink-0">
        
        {}
        <button
          onClick={onOpenSettings}
          className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:bg-white/5 hover:text-gray-200 flex items-center gap-2.5 transition-all cursor-pointer"
        >
          <Sliders className="w-4 h-4 text-gray-550" />
          Simulation Settings
        </button>

        {}
        <div className="flex items-center justify-between pt-4 mt-3 border-t border-white/5 px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-indigo-405 font-bold uppercase tracking-wider block leading-none mb-0.5">
                Pro Analyst
              </span>
              <span className="text-xs font-black text-white leading-none">
                Statify User
              </span>
            </div>
          </div>
          <button
            onClick={onOpenSettings}
            className="text-gray-500 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all cursor-pointer"
            title="App Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
