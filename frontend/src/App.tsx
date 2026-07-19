import React, { useState } from 'react';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'chat'>('landing');

  if (view === 'landing') {
    return <LandingPage onStart={() => setView('chat')} />;
  }

  return <DashboardPage onBackToLanding={() => setView('landing')} />;
};

export default App;
