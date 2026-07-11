import React, { createContext, useContext, useState, useEffect } from 'react';
import { playSynthSound, startMusicSynth, setSynthMusicVolume } from '../utils/audio';

// Type Definitions
export type ScreenType = 'intro' | 'home' | 'ai-difficulty' | 'lobby' | 'battle' | 'leaderboard';
export type DifficultyType = 'easy' | 'medium' | 'hard' | 'impossible';
export type MoveType = 'rock' | 'paper' | 'scissors';

export interface MatchRecord {
  id: string;
  opponent: string; // 'AI (Easy/Medium/Hard/Impossible)' or Player Name
  playerMove: MoveType;
  opponentMove: MoveType;
  result: 'win' | 'lose' | 'draw';
  timestamp: string;
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  badge: string; // Icon identifier
  unlocked: boolean;
  unlockedAt?: string;
}

export interface PlayerProfile {
  name: string;
  avatar: string; // Avatar URL or SVGs style
  level: number;
  xp: number;
  xpNeeded: number;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  maxStreak: number;
  totalGames: number;
  recentMatches: MatchRecord[];
  achievements: Achievement[];
  aiDifficultyStats: Record<DifficultyType, { wins: number; losses: number; draws: number }>;
}

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  darkMode: boolean;
  graphicsQuality: 'low' | 'medium' | 'high';
  animationQuality: 'low' | 'medium' | 'high';
  cursorEffects: boolean;
  particleEffects: boolean;
  language: 'EN' | 'JP' | 'ES';
}

interface GameContextProps {
  currentScreen: ScreenType;
  setScreen: (screen: ScreenType) => void;
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  settings: GameSettings;
  updateSettings: (newSettings: Partial<GameSettings>) => void;
  // Game session properties
  gameMode: 'ai' | 'multiplayer' | null;
  setGameMode: (mode: 'ai' | 'multiplayer' | null) => void;
  aiDifficulty: DifficultyType;
  setAiDifficulty: (diff: DifficultyType) => void;
  roomCode: string;
  setRoomCode: (code: string) => void;
  isHost: boolean;
  setIsHost: (host: boolean) => void;
  opponentName: string;
  setOpponentName: (name: string) => void;
  // Methods
  triggerSfx: (type: 'hover' | 'click' | 'countdown' | 'match-found' | 'victory' | 'defeat' | 'pulse') => void;
  addXP: (amount: number) => void;
  recordMatch: (opponent: string, playerMove: MoveType, opponentMove: MoveType, result: 'win' | 'lose' | 'draw', difficulty?: DifficultyType) => void;
}

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_win', title: 'First Blood', desc: 'Win your first battle', badge: '🥇', unlocked: false },
  { id: 'wins_10', title: 'Cyber Warrior', desc: 'Accumulate 10 total victories', badge: '⚔️', unlocked: false },
  { id: 'wins_50', title: 'Arena Master', desc: 'Accumulate 50 total victories', badge: '👑', unlocked: false },
  { id: 'wins_100', title: 'God of the Arena', desc: 'Accumulate 100 total victories', badge: '💥', unlocked: false },
  { id: 'streak_5', title: 'Unstoppable', desc: 'Reach a 5-win streak', badge: '🔥', unlocked: false },
  { id: 'streak_20', title: 'Dominator', desc: 'Reach a 20-win streak', badge: '⚡', unlocked: false },
  { id: 'defeat_impossible', title: 'Deus Ex Machina', desc: 'Defeat the Impossible AI bot', badge: '🧠', unlocked: false },
  { id: 'matches_500', title: 'Veteran Gladiator', desc: 'Play 500 total matches', badge: '☠️', unlocked: false }
];

const DEFAULT_PROFILE: PlayerProfile = {
  name: 'CYBER_GLADIATOR',
  avatar: 'avatar_1',
  level: 1,
  xp: 0,
  xpNeeded: 100,
  wins: 0,
  losses: 0,
  draws: 0,
  winStreak: 0,
  maxStreak: 0,
  totalGames: 0,
  recentMatches: [],
  achievements: DEFAULT_ACHIEVEMENTS,
  aiDifficultyStats: {
    easy: { wins: 0, losses: 0, draws: 0 },
    medium: { wins: 0, losses: 0, draws: 0 },
    hard: { wins: 0, losses: 0, draws: 0 },
    impossible: { wins: 0, losses: 0, draws: 0 }
  }
};

const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.3,
  sfxVolume: 0.5,
  darkMode: true,
  graphicsQuality: 'high',
  animationQuality: 'high',
  cursorEffects: true,
  particleEffects: true,
  language: 'EN'
};

const GameContext = createContext<GameContextProps | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Screen routing
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('intro');
  
  // Settings & Profile loading from LocalStorage
  const [settings, setSettings] = useState<GameSettings>(() => {
    const saved = localStorage.getItem('rps_arena_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [profile, setProfile] = useState<PlayerProfile>(() => {
    const saved = localStorage.getItem('rps_arena_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure accomplishments/achievements list is synced with new schemas
      if (!parsed.achievements || parsed.achievements.length === 0) {
        parsed.achievements = DEFAULT_ACHIEVEMENTS;
      }
      return parsed;
    }
    return DEFAULT_PROFILE;
  });

  // Active game session properties
  const [gameMode, setGameMode] = useState<'ai' | 'multiplayer' | null>(null);
  const [aiDifficulty, setAiDifficulty] = useState<DifficultyType>('easy');
  const [roomCode, setRoomCode] = useState<string>('');
  const [isHost, setIsHost] = useState<boolean>(false);
  const [opponentName, setOpponentName] = useState<string>('QUANTUM_BOT');

  // Sync settings & profile with local storage
  useEffect(() => {
    localStorage.setItem('rps_arena_settings', JSON.stringify(settings));
    setSynthMusicVolume(settings.musicVolume);
    if (!settings.darkMode) {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('rps_arena_profile', JSON.stringify(profile));
  }, [profile]);

  // Audio system triggers
  const triggerSfx = (type: 'hover' | 'click' | 'countdown' | 'match-found' | 'victory' | 'defeat' | 'pulse') => {
    playSynthSound(type, settings.sfxVolume);
  };

  const setScreen = (screen: ScreenType) => {
    triggerSfx('click');
    setCurrentScreen(screen);
  };

  // Profile triggers
  const addXP = (amount: number) => {
    setProfile(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      let newXpNeeded = prev.xpNeeded;

      while (newXp >= newXpNeeded) {
        newXp -= newXpNeeded;
        newLevel += 1;
        newXpNeeded = Math.floor(newXpNeeded * 1.5);
        triggerSfx('victory'); // Level up sound
      }

      return {
        ...prev,
        level: newLevel,
        xp: newXp,
        xpNeeded: newXpNeeded
      };
    });
  };

  const updateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  // Check and unlock achievements
  const checkAchievements = (p: PlayerProfile, _opponent: string, result: 'win' | 'lose' | 'draw', difficulty?: DifficultyType) => {
    const updatedAchievements = p.achievements.map(ach => {
      if (ach.unlocked) return ach;

      let unlock = false;
      if (ach.id === 'first_win' && result === 'win') {
        unlock = true;
      } else if (ach.id === 'wins_10' && p.wins >= 10) {
        unlock = true;
      } else if (ach.id === 'wins_50' && p.wins >= 50) {
        unlock = true;
      } else if (ach.id === 'wins_100' && p.wins >= 100) {
        unlock = true;
      } else if (ach.id === 'streak_5' && p.winStreak >= 5) {
        unlock = true;
      } else if (ach.id === 'streak_20' && p.winStreak >= 20) {
        unlock = true;
      } else if (ach.id === 'defeat_impossible' && result === 'win' && difficulty === 'impossible') {
        unlock = true;
      } else if (ach.id === 'matches_500' && p.totalGames >= 500) {
        unlock = true;
      }

      if (unlock) {
        triggerSfx('victory');
        return {
          ...ach,
          unlocked: true,
          unlockedAt: new Date().toLocaleDateString()
        };
      }
      return ach;
    });

    return updatedAchievements;
  };

  const recordMatch = (
    opponent: string,
    playerMove: MoveType,
    opponentMove: MoveType,
    result: 'win' | 'lose' | 'draw',
    difficulty?: DifficultyType
  ) => {
    setProfile(prev => {
      const match: MatchRecord = {
        id: Math.random().toString(36).substring(2, 9),
        opponent,
        playerMove,
        opponentMove,
        result,
        timestamp: new Date().toLocaleDateString()
      };

      const newWins = prev.wins + (result === 'win' ? 1 : 0);
      const newLosses = prev.losses + (result === 'lose' ? 1 : 0);
      const newDraws = prev.draws + (result === 'draw' ? 1 : 0);
      const newStreak = result === 'win' ? prev.winStreak + 1 : result === 'lose' ? 0 : prev.winStreak;
      const newMaxStreak = Math.max(prev.maxStreak, newStreak);
      const newTotal = prev.totalGames + 1;

      // Handle Bot difficulty specific stats
      const diffStats = { ...prev.aiDifficultyStats };
      if (difficulty) {
        diffStats[difficulty] = {
          wins: diffStats[difficulty].wins + (result === 'win' ? 1 : 0),
          losses: diffStats[difficulty].losses + (result === 'lose' ? 1 : 0),
          draws: diffStats[difficulty].draws + (result === 'draw' ? 1 : 0)
        };
      }

      // Check XP gains
      let xpGain = 10; // Draw
      if (result === 'win') xpGain = 25;
      if (result === 'lose') xpGain = 5;

      let tempProfile = {
        ...prev,
        wins: newWins,
        losses: newLosses,
        draws: newDraws,
        winStreak: newStreak,
        maxStreak: newMaxStreak,
        totalGames: newTotal,
        aiDifficultyStats: diffStats,
        recentMatches: [match, ...prev.recentMatches].slice(0, 20) // cap at 20
      };

      // Add XP updates inside
      let updatedXp = tempProfile.xp + xpGain;
      let updatedLevel = tempProfile.level;
      let updatedXpNeeded = tempProfile.xpNeeded;
      while (updatedXp >= updatedXpNeeded) {
        updatedXp -= updatedXpNeeded;
        updatedLevel += 1;
        updatedXpNeeded = Math.floor(updatedXpNeeded * 1.5);
      }
      tempProfile.xp = updatedXp;
      tempProfile.level = updatedLevel;
      tempProfile.xpNeeded = updatedXpNeeded;

      // Check Achievements
      tempProfile.achievements = checkAchievements(tempProfile, opponent, result, difficulty);

      return tempProfile;
    });
  };

  // Music Synth setup on user interactions
  useEffect(() => {
    const handleGesture = () => {
      startMusicSynth(settings.musicVolume);
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };

    window.addEventListener('click', handleGesture);
    window.addEventListener('keydown', handleGesture);
    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, [settings.musicVolume]);

  return (
    <GameContext.Provider value={{
      currentScreen,
      setScreen,
      profile,
      setProfile,
      settings,
      updateSettings,
      gameMode,
      setGameMode,
      aiDifficulty,
      setAiDifficulty,
      roomCode,
      setRoomCode,
      isHost,
      setIsHost,
      opponentName,
      setOpponentName,
      triggerSfx,
      addXP,
      recordMatch
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
