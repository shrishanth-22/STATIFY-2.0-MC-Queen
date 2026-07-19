import React, { useState, useEffect } from 'react';
import { 
  fetchSquad, 
  fetchWeather, 
  fetchPitch, 
  fetchInjuries, 
  optimizeTeam 
} from '../services/api';
import type { 
  PlayerStats, 
  WeatherReport, 
  PitchReport, 
  InjuryReport, 
  OptimizedTeam 
} from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import { TopHeader } from '../components/layout/TopHeader';
import { SidebarContainer } from '../components/sidebar/SidebarContainer';
import { ChatContainer } from '../components/chat/ChatContainer';
import { ChatInput } from '../components/chat/ChatInput';
import { RightPanelContainer } from '../components/right-panel/RightPanelContainer';
import { Toast } from '../components/common/Toast';
import type { ToastMessage } from '../components/common/Toast';
import type { ChatMessageData } from '../components/chat/ChatMessage';
import { streamChat } from '../services/api';
import { Sliders, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VENUES = [
  "M. Chinnaswamy Stadium, Bengaluru",
  "Wankhede Stadium, Mumbai",
  "MA Chidambaram Stadium, Chennai",
  "Eden Gardens, Kolkata",
  "Narendra Modi Stadium, Ahmedabad",
  "Arun Jaitley Stadium, Delhi"
];

interface DashboardPageProps {
  onBackToLanding: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onBackToLanding }) => {
  
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [mobileRightPanelOpen, setMobileRightPanelOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  const [playerPool, setPlayerPool] = useState<PlayerStats[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<string>(VENUES[0]);
  const [weather, setWeather] = useState<WeatherReport | null>(null);
  const [pitch, setPitch] = useState<PitchReport | null>(null);
  const [injuries, setInjuries] = useState<InjuryReport[]>([]);
  const [strategy, setStrategy] = useState<string>("balanced");
  const [maxCredits, setMaxCredits] = useState<number>(100.0);

  const [lockedPlayers, setLockedPlayers] = useState<string[]>([]);
  const [excludedPlayers, setExcludedPlayers] = useState<string[]>([]);

  const [optimizedTeam, setOptimizedTeam] = useState<OptimizedTeam | null>(null);

  const [isLoadingOptimization, setIsLoadingOptimization] = useState<boolean>(false);
  const [backendHealthy, setBackendHealthy] = useState<boolean | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessageData[]>([]);
  const [sessionHistory, setSessionHistory] = useState<string[]>([]);

  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>('dark');

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastQuery, setLastQuery] = useState<string | null>(null);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else if (theme === 'dark') {
      root.classList.remove('light');
      root.classList.add('dark');
    } else {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (systemDark) {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }
    }
  }, [theme]);

  const addToast = (text: string, type: 'error' | 'success' | 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, type, text }]);
    setTimeout(() => removeToast(id), 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const checkHealth = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_BASE_URL}/api/health`);
      if (res.ok) {
        setBackendHealthy(true);
      } else {
        setBackendHealthy(false);
      }
    } catch {
      setBackendHealthy(false);
    }
  };

  useEffect(() => {
    checkHealth();
    const saved = localStorage.getItem('cricketmind_sessions');
    if (saved) {
      try {
        setSessionHistory(JSON.parse(saved));
      } catch {
        
      }
    }
  }, []);

  const loadBaseData = async () => {
    try {
      const [mcqSquad, strikersSquad] = await Promise.all([
        fetchSquad("MC Queen"),
        fetchSquad("Strikers")
      ]);
      const merged = [...mcqSquad, ...strikersSquad];
      setPlayerPool(merged);

      const [weatherRep, pitchRep, mcqInj, stkInj] = await Promise.all([
        fetchWeather(selectedVenue),
        fetchPitch(selectedVenue),
        fetchInjuries("MC Queen"),
        fetchInjuries("Strikers")
      ]);

      setWeather(weatherRep);
      setPitch(pitchRep);
      setInjuries([...mcqInj, ...stkInj]);
      setBackendHealthy(true);
    } catch (err: any) {
      console.error("Initialization failed:", err);
      setBackendHealthy(false);
      addToast("Failed to load match datasets from API server.", "error");
    }
  };

  useEffect(() => {
    loadBaseData();
  }, []);

  useEffect(() => {
    async function updateVenueData() {
      try {
        const [weatherRep, pitchRep] = await Promise.all([
          fetchWeather(selectedVenue),
          fetchPitch(selectedVenue)
        ]);
        setWeather(weatherRep);
        setPitch(pitchRep);
      } catch (err) {
        console.error("Failed to update venue details:", err);
        addToast("Failed to retrieve new venue reports.", "error");
      }
    }
    if (playerPool.length > 0) {
      updateVenueData();
    }
  }, [selectedVenue, playerPool.length]);

  const handleOptimize = async () => {
    if (playerPool.length === 0) return;
    setIsLoadingOptimization(true);
    try {
      const response = await optimizeTeam({
        players: playerPool,
        weather,
        pitch,
        injuries,
        max_credits: maxCredits,
        max_players_per_team: 7,
        locked_players: lockedPlayers,
        excluded_players: excludedPlayers,
        strategy
      });
      setOptimizedTeam(response);
    } catch (err: any) {
      console.error("Optimization query failed:", err);
      addToast("Optimization failed. Verify budget constraints.", "error");
    } finally {
      setIsLoadingOptimization(false);
    }
  };

  useEffect(() => {
    if (playerPool.length > 0 && weather && pitch) {
      handleOptimize();
    }
  }, [playerPool, weather, pitch, strategy, lockedPlayers, excludedPlayers, maxCredits]);

  useEffect(() => {
    if (conversationId && !sessionHistory.includes(conversationId)) {
      const updated = [conversationId, ...sessionHistory].slice(0, 10);
      setSessionHistory(updated);
      localStorage.setItem('cricketmind_sessions', JSON.stringify(updated));
    }
  }, [conversationId, sessionHistory]);

  const handleToggleLock = (playerName: string) => {
    setLockedPlayers(prev => {
      if (prev.includes(playerName)) {
        return prev.filter(name => name !== playerName);
      } else {
        setExcludedPlayers(ex => ex.filter(name => name !== playerName));
        addToast(`${playerName} locked in team.`, "success");
        return [...prev, playerName];
      }
    });
  };

  const handleToggleExclude = (playerName: string) => {
    setExcludedPlayers(prev => {
      if (prev.includes(playerName)) {
        return prev.filter(name => name !== playerName);
      } else {
        setLockedPlayers(lk => lk.filter(name => name !== playerName));
        addToast(`${playerName} excluded from team.`, "info");
        return [...prev, playerName];
      }
    });
  };

  const handleSyncData = (type: string, data: any) => {
    try {
      if (type === 'optimized_team') {
        setOptimizedTeam(data);
        addToast("Optimal fantasy lineup synchronized from strategist AI.", "success");
      } else if (type === 'weather') {
        setWeather(data);
        addToast("Weather cards updated from strategist AI.", "info");
      } else if (type === 'pitch') {
        setPitch(data);
        addToast("Pitch reports updated from strategist AI.", "info");
      }
    } catch (err) {
      console.error("Failed to sync structured data payload:", err);
    }
  };

  const handleNewChat = () => {
    setConversationId(null);
    setChatMessages([]);
    setLockedPlayers([]);
    setExcludedPlayers([]);
    addToast("Started new strategy session.", "success");
  };

  const handleSelectSession = (id: string) => {
    setConversationId(id);
    setChatMessages([
      { id: '1', sender: 'assistant', text: `Resumed previous strategy session: **Session ${id.slice(0, 8)}**.`, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);
    addToast(`Resumed session ${id.slice(0, 8)}`, "success");
  };

  const executeChat = async (queryText: string) => {
    const assistantMsgId = (Date.now() + 1).toString();
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const placeholderMessage: ChatMessageData = {
      id: assistantMsgId,
      sender: 'assistant',
      text: '',
      timestamp,
      isStreaming: true,
    };

    setChatMessages(prev => [...prev, placeholderMessage]);
    setIsSending(true);
    setLastQuery(queryText);

    try {
      let currentResponse = '';
      const stream = streamChat(queryText, conversationId);

      for await (const chunk of stream) {
        if (chunk.type === 'id') {
          setConversationId(chunk.content);
        } else if (chunk.type === 'text') {
          currentResponse += chunk.content;
          setChatMessages(prev =>
            prev.map(m => (m.id === assistantMsgId ? { ...m, text: currentResponse } : m))
          );
          
          const jsonRegex = /```json\s*([\s\S]*?)\s*```/g;
          let match;
          while ((match = jsonRegex.exec(currentResponse)) !== null) {
            try {
              const parsed = JSON.parse(match[1].trim());
              if (parsed && parsed.sync_type && parsed.data) {
                handleSyncData(parsed.sync_type, parsed.data);
              }
            } catch (e) {
              
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = '⚠️ [Connection Error]: The strategist backend is unavailable or offline. Please check your connection and retry.';
      
      if (err && err.status) {
        if (err.status === 401) {
          friendlyMessage = '⚠️ [Authentication Error]: Invalid Gemini API key. Please check your configuration settings.';
          addToast("Invalid API Key (401)", "error");
        } else if (err.status === 429) {
          friendlyMessage = '⚠️ [Rate Limit Error]: Gemini API quota or rate limit exceeded. Please wait a moment and try again.';
          addToast("Quota Exceeded (429)", "error");
        } else if (err.status === 500) {
          friendlyMessage = '⚠️ [Server Error]: Internal server error on the strategist backend. Please inspect backend terminal logs.';
          addToast("Internal Server Error (500)", "error");
        } else {
          friendlyMessage = `⚠️ [Server Error]: Request failed with status code ${err.status}.`;
          addToast(`API Error (${err.status})`, "error");
        }
      } else {
        addToast("Backend server unavailable", "error");
      }

      setChatMessages(prev =>
        prev.map(m => m.id === assistantMsgId ? { ...m, text: friendlyMessage } : m)
      );
    } finally {
      setChatMessages(prev =>
        prev.map(m => (m.id === assistantMsgId ? { ...m, isStreaming: false } : m))
      );
      setIsSending(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessageData = {
      id: Date.now().toString(),
      sender: 'user',
      text: input.trim(),
      timestamp
    };

    setChatMessages(prev => [...prev, userMessage]);
    setInput('');
    
    await executeChat(userMessage.text);
  };

  const handleEditSubmit = async (id: string, newText: string) => {
    const msgIndex = chatMessages.findIndex(m => m.id === id);
    if (msgIndex === -1) return;
    
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const updatedUserMsg: ChatMessageData = {
      ...chatMessages[msgIndex],
      text: newText.trim(),
      timestamp
    };

    const truncatedHistory = [...chatMessages.slice(0, msgIndex), updatedUserMsg];
    setChatMessages(truncatedHistory);
    
    await executeChat(updatedUserMsg.text);
  };

  const handleCopyText = (_id: string, text: string) => {
    const cleanText = text.replace(/```json[\s\S]*?```/g, '').trim();
    navigator.clipboard.writeText(cleanText);
    addToast("Copied to clipboard.", "success");
  };

  const handleRetryLastQuery = async () => {
    if (!lastQuery || isSending) return;
    setChatMessages(prev => prev.slice(0, -1));
    await executeChat(lastQuery);
  };

  const handleMicClick = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      addToast("Speech recognition is not supported in this browser.", "info");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const textResult = event.results[0][0].transcript;
      setInput(textResult);
      addToast(`Voice input: "${textResult}"`, "success");
      setIsListening(false);
    };

    recognition.onerror = () => {
      addToast("Speech recognition error occurred.", "error");
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleQuickAction = async (promptText: string) => {
    if (isSending || backendHealthy === false) return;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessageData = {
      id: Date.now().toString(),
      sender: 'user',
      text: promptText,
      timestamp
    };
    setChatMessages(prev => [...prev, userMessage]);
    await executeChat(promptText);
  };

  const handleExportConversation = () => {
    if (chatMessages.length === 0) {
      addToast("No conversation to export.", "info");
      return;
    }
    const dataStr = JSON.stringify(chatMessages, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cricketmind_session_${conversationId || 'new'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast("Conversation exported successfully.", "success");
  };

  const isLastError = chatMessages.length > 0 && chatMessages[chatMessages.length - 1].text.includes('[Connection Error]');

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {}
      <Toast toasts={toasts} onClose={removeToast} />

      {}
      <AppLayout
        sidebarOpen={mobileSidebarOpen}
        onCloseSidebar={() => setMobileSidebarOpen(false)}
        sidebar={
          <SidebarContainer
            activeSessionId={conversationId}
            history={sessionHistory}
            onSelectSession={handleSelectSession}
            onNewChat={handleNewChat}
            onOpenSettings={() => setSettingsOpen(true)}
            onCloseSidebar={() => setMobileSidebarOpen(false)}
            onBackToLanding={onBackToLanding}
          />
        }
        rightPanelOpen={mobileRightPanelOpen}
        onCloseRightPanel={() => setMobileRightPanelOpen(false)}
        rightPanel={
          <RightPanelContainer
            optimizedTeam={optimizedTeam}
            isLoading={isLoadingOptimization}
            weather={weather}
            pitch={pitch}
            lockedPlayers={lockedPlayers}
            excludedPlayers={excludedPlayers}
            onToggleLock={handleToggleLock}
            onToggleExclude={handleToggleExclude}
            maxCredits={maxCredits}
          />
        }
      >
        {}
        <TopHeader
          onToggleSidebar={() => setMobileSidebarOpen(prev => !prev)}
          onToggleRightPanel={() => setMobileRightPanelOpen(prev => !prev)}
          backendHealthy={backendHealthy}
          selectedVenue={selectedVenue}
          onRetryConnection={checkHealth}
          isOptimizing={isLoadingOptimization}
        />

        {}
        <div className="px-6 py-2.5 bg-brand-card/35 border-b border-white/5 flex items-center justify-between text-xs shrink-0 select-none">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-extrabold">Active Stadium:</span>
            <span className="text-gray-300 font-bold">{selectedVenue}</span>
          </div>
          
          <select
            value={selectedVenue}
            onChange={e => setSelectedVenue(e.target.value)}
            className="bg-[#0B1120] text-xs font-bold text-slate-200 focus:outline-none border border-white/5 rounded-lg px-2.5 py-1 focus:border-brand-primary/50"
          >
            {VENUES.map(v => (
              <option key={v} value={v}>
                {v.split(',')[0]}
              </option>
            ))}
          </select>
        </div>

        {}
        <ChatContainer
          messages={chatMessages}
          isSending={isSending}
          onQuickAction={handleQuickAction}
          onCopy={handleCopyText}
          onEdit={handleEditSubmit}
          onRetry={handleRetryLastQuery}
          onLike={() => addToast("Thank you for your feedback!", "success")}
          onDislike={() => addToast("Feedback received. Retuning strategist suggestions.", "info")}
        />

        {}
        <ChatInput
          input={input}
          onInputChange={setInput}
          onSubmit={handleSend}
          isSending={isSending}
          isListening={isListening}
          onMicClick={handleMicClick}
          backendHealthy={backendHealthy}
          onRetryConnection={checkHealth}
          isLastError={isLastError}
          onRetryLastQuery={handleRetryLastQuery}
        />
      </AppLayout>

      {}
      <AnimatePresence>
        {settingsOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#151D2F] border border-white/5 rounded-2xl w-full max-w-md p-6 space-y-5 text-left relative shadow-2xl"
            >
              <button
                onClick={() => setSettingsOpen(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1.5">
                <h3 className="font-black text-sm text-white uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-brand-primary" /> Optimization Parameters
                </h3>
                <p className="text-[11px] text-gray-500 leading-relaxed font-semibold">
                  Adjust default parameters utilized in the backtracking search scoring equation.
                </p>
              </div>

              <div className="space-y-4">
                {}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider block font-bold">Optimization Profile Strategy</label>
                  <select
                    value={strategy}
                    onChange={e => setStrategy(e.target.value)}
                    className="w-full bg-[#0B1120] border border-white/5 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-brand-primary/50 text-white"
                  >
                    <option value="balanced">Balanced (Standard risk adjustment)</option>
                    <option value="aggressive">Aggressive (Favors high-variance volatility)</option>
                    <option value="conservative">Conservative (Penalizes risky picks heavily)</option>
                  </select>
                </div>

                {}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] text-gray-550 uppercase tracking-wider font-bold">
                    <span>Fantasy Credits Cap</span>
                    <span className="text-white">{maxCredits} Cr</span>
                  </div>
                  <input
                    type="range"
                    min="80"
                    max="110"
                    step="0.5"
                    value={maxCredits}
                    onChange={e => setMaxCredits(parseFloat(e.target.value))}
                    className="w-full h-1 bg-[#0B1120] rounded-lg appearance-none cursor-pointer accent-brand-primary"
                  />
                </div>

                {}
                <div className="bg-[#0B1120]/50 border border-white/5 rounded-xl p-3.5 text-[11px] text-gray-400 space-y-2 font-medium">
                  <span className="font-bold text-indigo-400 uppercase tracking-wider block text-[9px] mb-1">
                    Simulation Algorithm Weights (Dynamic)
                  </span>
                  <div className="flex justify-between">
                    <span>Recent Form Average</span>
                    <span className="text-gray-200">40% Weight</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Overall Career Average</span>
                    <span className="text-gray-200">30% Weight</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Opponent Matchup History</span>
                    <span className="text-gray-200">30% Weight</span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-white/5">
                    <span>Pitch Suitability Bonus</span>
                    <span className="text-brand-accent">+8.0 Points</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Weather Seam/Swing Bonus</span>
                    <span className="text-brand-accent">+10.0 Points</span>
                  </div>
                </div>

                {}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider block font-bold">App Appearance Theme</label>
                  <select
                    value={theme}
                    onChange={e => setTheme(e.target.value as any)}
                    className="w-full bg-[#0B1120] border border-white/5 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-brand-primary/50 text-white"
                  >
                    <option value="dark">Dark Theme (Recommended)</option>
                    <option value="light">Light Theme</option>
                    <option value="system">Use System Default</option>
                  </select>
                </div>

                {}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => {
                      handleNewChat();
                      setSettingsOpen(false);
                    }}
                    className="py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border border-white/5 cursor-pointer"
                  >
                    Clear Chat Room
                  </button>
                  <button
                    onClick={() => {
                      handleExportConversation();
                      setSettingsOpen(false);
                    }}
                    className="py-2.5 bg-brand-primary/10 hover:bg-brand-primary/20 text-indigo-300 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border border-brand-primary/20 cursor-pointer"
                  >
                    Export Chat
                  </button>
                </div>
              </div>

              <button
                onClick={() => setSettingsOpen(false)}
                className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-brand-primary/10 cursor-pointer"
              >
                Save Configuration
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
