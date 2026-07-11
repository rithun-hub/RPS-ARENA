import React, { useState } from 'react';
import { useGame } from './context/GameContext';
import { ThreeBackground } from './components/ThreeBackground';
import { CustomCursor } from './components/CustomCursor';
import { CinematicIntro } from './components/CinematicIntro';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { ProfileModal } from './components/ProfileModal';

// Pages
import { Home } from './pages/Home';
import { AIDifficulty } from './pages/AIDifficulty';
import { Lobby } from './pages/Lobby';
import { BattleArena } from './pages/BattleArena';
import { LeaderboardView } from './pages/LeaderboardView';

const App: React.FC = () => {
  const { currentScreen } = useGame();
  
  // Modals Visibility
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <div className="relative w-full h-full min-h-screen text-white select-none overflow-hidden">
      {/* 1. Interactive 3D Particles Background */}
      {currentScreen !== 'intro' && <ThreeBackground />}

      {/* 2. Custom Glowing Mouse Trails & Pointer */}
      <CustomCursor />

      {/* 3. Header HUD Bar */}
      {currentScreen !== 'intro' && (
        <Header 
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
        />
      )}

      {/* 4. Active Screen Router */}
      <main className="w-full h-full relative z-10">
        {currentScreen === 'intro' && <CinematicIntro />}
        {currentScreen === 'home' && <Home />}
        {currentScreen === 'ai-difficulty' && <AIDifficulty />}
        {currentScreen === 'lobby' && <Lobby />}
        {currentScreen === 'battle' && <BattleArena />}
        {currentScreen === 'leaderboard' && <LeaderboardView />}
      </main>

      {/* 5. Base System Modals */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
      <ProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
      />
    </div>
  );
};

export default App;
