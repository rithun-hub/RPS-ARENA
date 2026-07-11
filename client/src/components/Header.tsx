import React from 'react';
import { useGame } from '../context/GameContext';
import { FaCog, FaUser, FaVolumeMute, FaVolumeUp, FaSun, FaMoon } from 'react-icons/fa';

interface HeaderProps {
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings, onOpenProfile }) => {
  const { profile, settings, updateSettings, triggerSfx, setScreen } = useGame();

  const toggleSound = () => {
    triggerSfx('click');
    const isMuted = settings.musicVolume === 0 && settings.sfxVolume === 0;
    if (isMuted) {
      updateSettings({ musicVolume: 0.3, sfxVolume: 0.5 });
    } else {
      updateSettings({ musicVolume: 0, sfxVolume: 0 });
    }
  };

  const toggleDarkMode = () => {
    triggerSfx('click');
    updateSettings({ darkMode: !settings.darkMode });
  };

  const handleLogoClick = () => {
    triggerSfx('click');
    setScreen('home');
  };

  const isMuted = settings.musicVolume === 0 && settings.sfxVolume === 0;

  return (
    <header className="w-full flex items-center justify-between px-6 py-4 fixed top-0 left-0 z-40 bg-gradient-to-b from-cyber-darker via-cyber-dark/40 to-transparent backdrop-blur-[2px] border-b border-cyber-border/20">
      {/* Metallic/Neon Title Logo */}
      <div 
        onClick={handleLogoClick}
        className="font-orbitron font-black text-2xl tracking-wider cursor-pointer bg-clip-text text-transparent bg-gradient-to-r from-cyber-blue to-cyber-purple hover:scale-105 transition-all duration-300 drop-shadow-[0_0_8px_rgba(0,240,255,0.4)]"
      >
        ⚡ RPS ARENA
      </div>

      {/* Control panel buttons */}
      <div className="flex items-center gap-3 md:gap-5">
        {/* Dark Mode toggle */}
        <button 
          onClick={toggleDarkMode}
          className="p-2.5 rounded-lg border border-cyber-blue/30 bg-cyber-card hover:bg-cyber-blue/20 hover:border-cyber-blue transition-all duration-200"
          title="Toggle Theme"
        >
          {settings.darkMode ? <FaSun className="text-cyber-blue text-lg" /> : <FaMoon className="text-cyber-purple text-lg" />}
        </button>

        {/* Audio Mute toggle */}
        <button 
          onClick={toggleSound}
          className="p-2.5 rounded-lg border border-cyber-blue/30 bg-cyber-card hover:bg-cyber-blue/20 hover:border-cyber-blue transition-all duration-200"
          title="Toggle Sound"
        >
          {isMuted ? <FaVolumeMute className="text-red-500 text-lg animate-pulse" /> : <FaVolumeUp className="text-cyber-blue text-lg" />}
        </button>

        {/* Settings modal trigger */}
        <button 
          onClick={() => { triggerSfx('click'); onOpenSettings(); }}
          className="p-2.5 rounded-lg border border-cyber-blue/30 bg-cyber-card hover:bg-cyber-blue/20 hover:border-cyber-blue transition-all duration-200"
          title="Settings"
        >
          <FaCog className="text-cyber-blue text-lg" />
        </button>

        {/* Profile Card / XP indicator */}
        <div 
          onClick={() => { triggerSfx('click'); onOpenProfile(); }}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-cyber-purple/30 bg-cyber-card hover:bg-cyber-purple/20 hover:border-cyber-purple transition-all duration-200 cursor-pointer shadow-sm hover:shadow-neon-purple"
        >
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-bold text-cyber-blue tracking-wide">{profile.name}</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] text-gray-400">LVL {profile.level}</span>
              {/* Mini XP progress bar */}
              <div className="w-12 h-1 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-cyber-purple" 
                  style={{ width: `${(profile.xp / profile.xpNeeded) * 100}%` }}
                />
              </div>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full border border-cyber-blue flex items-center justify-center bg-cyber-dark text-cyber-purple text-base font-bold shadow-neon-blue">
            <FaUser className="text-cyber-blue" />
          </div>
        </div>
      </div>
    </header>
  );
};
