import React from 'react';
import { useGame, DifficultyType } from '../context/GameContext';
import { FaChevronLeft, FaBrain } from 'react-icons/fa';

// Animated Bot SVG component
interface BotAvatarProps {
  difficulty: DifficultyType;
  className?: string;
}

const BotAvatar: React.FC<BotAvatarProps> = ({ difficulty, className = '' }) => {
  // SVG designs for bots based on difficulty
  if (difficulty === 'easy') {
    return (
      <svg className={`w-28 h-28 animate-robot-breath ${className}`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="25" y="30" width="50" height="40" rx="10" fill="#12132e" stroke="#00f0ff" strokeWidth="3" />
        <rect x="35" y="15" width="30" height="15" rx="5" fill="#00f0ff" opacity="0.3" />
        <line x1="50" y1="30" x2="50" y2="20" stroke="#00f0ff" strokeWidth="3" />
        <circle cx="50" cy="15" r="4" fill="#00f0ff" className="animate-pulse shadow-neon-blue" />
        {/* Friendly eyes */}
        <circle cx="42" cy="50" r="5" fill="#00f0ff" style={{ filter: 'drop-shadow(0 0 4px #00f0ff)' }} />
        <circle cx="58" cy="50" r="5" fill="#00f0ff" style={{ filter: 'drop-shadow(0 0 4px #00f0ff)' }} />
        {/* Smiling mouth */}
        <path d="M40 60 Q50 66 60 60" stroke="#00f0ff" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  
  if (difficulty === 'medium') {
    return (
      <svg className={`w-28 h-28 animate-robot-breath ${className}`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 35 L50 20 L80 35 L75 75 L25 75 Z" fill="#1b1c3f" stroke="#bd00ff" strokeWidth="3" />
        <line x1="50" y1="20" x2="50" y2="10" stroke="#bd00ff" strokeWidth="3" />
        <polygon points="45,10 55,10 50,5" fill="#bd00ff" />
        {/* Glowing eyes visor */}
        <rect x="30" y="38" width="40" height="10" rx="3" fill="#0a0a1a" stroke="#bd00ff" strokeWidth="1.5" />
        <line x1="33" y1="43" x2="67" y2="43" stroke="#bd00ff" strokeWidth="3" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 6px #bd00ff)' }} />
        {/* Grid mouth */}
        <rect x="40" y="58" width="20" height="6" rx="1" fill="#0a0a1a" stroke="#bd00ff" strokeWidth="1" />
        <line x1="45" y1="58" x2="45" y2="64" stroke="#bd00ff" strokeWidth="1" />
        <line x1="50" y1="58" x2="50" y2="64" stroke="#bd00ff" strokeWidth="1" />
        <line x1="55" y1="58" x2="55" y2="64" stroke="#bd00ff" strokeWidth="1" />
      </svg>
    );
  }

  if (difficulty === 'hard') {
    return (
      <svg className={`w-28 h-28 animate-robot-breath ${className}`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 25 L50 15 L85 25 L80 65 L50 85 L20 65 Z" fill="#1b1d44" stroke="#ff007f" strokeWidth="3.5" />
        {/* Side Horns */}
        <path d="M15 25 L5 15 L18 20" stroke="#ff007f" strokeWidth="2.5" />
        <path d="M85 25 L95 15 L82 20" stroke="#ff007f" strokeWidth="2.5" />
        {/* Aggressive Glowing Eyes */}
        <polygon points="30,40 45,43 43,47" fill="#ff007f" style={{ filter: 'drop-shadow(0 0 8px #ff007f)' }} />
        <polygon points="70,40 55,43 57,47" fill="#ff007f" style={{ filter: 'drop-shadow(0 0 8px #ff007f)' }} />
        {/* Breathing chest light */}
        <circle cx="50" cy="68" r="7" fill="#ff007f" opacity="0.8" className="animate-ping" />
        <circle cx="50" cy="68" r="5" fill="#ff007f" style={{ filter: 'drop-shadow(0 0 6px #ff007f)' }} />
      </svg>
    );
  }

  // Quantum AI Bot (Impossible)
  return (
    <svg className={`w-28 h-28 animate-robot-breath ${className}`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer orbits */}
      <circle cx="50" cy="50" r="42" stroke="#ffbd39" strokeWidth="1" strokeDasharray="5 5" className="animate-slow-rotate" />
      <circle cx="50" cy="50" r="35" stroke="#ffbd39" strokeWidth="1" strokeDasharray="8 4" className="animate-slow-rotate-reverse" />
      {/* Crystal core */}
      <polygon points="50,22 75,50 50,78 25,50" fill="#292010" stroke="#ffbd39" strokeWidth="3" />
      <polygon points="50,30 68,50 50,70 32,50" fill="#0c0702" stroke="#ffbd39" strokeWidth="1.5" />
      {/* Pulsing singularity */}
      <circle cx="50" cy="50" r="8" fill="#ffbd39" style={{ filter: 'drop-shadow(0 0 12px #ffbd39)' }} className="animate-pulse" />
    </svg>
  );
};

export const AIDifficulty: React.FC = () => {
  const { setScreen, setAiDifficulty, setOpponentName, triggerSfx } = useGame();

  const handleDifficultySelect = (diff: DifficultyType) => {
    triggerSfx('click');
    setAiDifficulty(diff);
    
    // Choose opponent names based on difficulty
    const names = {
      easy: 'AUTO_BOT',
      medium: 'CYBER_BOT',
      hard: 'APEX_INTELLIGENCE',
      impossible: 'QUANTUM_AI_CORE'
    };
    
    setOpponentName(names[diff]);
    setScreen('battle');
  };

  const cardsData = [
    {
      id: 'easy' as DifficultyType,
      title: 'EASY MODE',
      botName: 'AUTO_BOT',
      desc: 'Friendly simulation. Great for training controls and learning basic flow mechanics.',
      colorClass: 'border-cyber-blue hover:shadow-neon-blue bg-cyber-blue/5',
      textColor: 'text-cyber-blue',
      glowShadow: 'glow-blue',
    },
    {
      id: 'medium' as DifficultyType,
      title: 'MEDIUM MODE',
      botName: 'CYBER_BOT',
      desc: 'Standard AI logic. Plays random patterns with basic statistical balancing.',
      colorClass: 'border-cyber-purple hover:shadow-neon-purple bg-cyber-purple/5',
      textColor: 'text-cyber-purple',
      glowShadow: 'glow-purple',
    },
    {
      id: 'hard' as DifficultyType,
      title: 'ELITE MODE',
      botName: 'APEX_INTELLIGENCE',
      desc: 'Elite tactical AI. Dynamically weights selections to catch repetitive gameplay patterns.',
      colorClass: 'border-cyber-pink hover:shadow-neon-pink bg-cyber-pink/5',
      textColor: 'text-cyber-pink',
      glowShadow: 'glow-pink',
    },
    {
      id: 'impossible' as DifficultyType,
      title: 'QUANTUM MODE',
      botName: 'QUANTUM_AI_CORE',
      desc: 'Highly adaptive. Analyzes current game round inputs to predict and counter your next move.',
      colorClass: 'border-cyber-gold hover:shadow-neon-gold bg-cyber-gold/5',
      textColor: 'text-cyber-gold',
      glowShadow: 'glow-gold',
      isImpossible: true
    }
  ];

  return (
    <div className="w-full h-full min-h-screen flex flex-col items-center justify-center px-4 relative overflow-y-auto pt-24 pb-12">
      {/* Return button */}
      <button 
        onClick={() => { triggerSfx('click'); setScreen('home'); }}
        className="absolute top-24 left-6 flex items-center gap-2 px-3 py-1.5 text-sm font-bold text-gray-400 hover:text-cyber-blue transition-colors border border-gray-800 rounded bg-cyber-dark/40 z-10"
      >
        <FaChevronLeft /> RETURN TO MAIN
      </button>

      {/* Title */}
      <div className="text-center mb-8 md:mb-12 space-y-1 z-10">
        <h2 className="font-orbitron font-black text-4xl md:text-5xl tracking-wider text-white">
          SELECT AI DIFFICULTY
        </h2>
        <p className="font-orbitron text-[10px] md:text-xs tracking-widest text-cyber-blue font-bold">
          SECURE SECTOR MODULE CONNECTION
        </p>
      </div>

      {/* Robot Selection Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl z-10">
        {cardsData.map((card) => (
          <div
            key={card.id}
            onClick={() => handleDifficultySelect(card.id)}
            onMouseEnter={() => triggerSfx('hover')}
            className={`border rounded-2xl p-6 flex flex-col items-center justify-between text-center cursor-pointer transition-all duration-300 transform hover:-translate-y-2 select-none group glass-panel ${card.colorClass}`}
          >
            {/* Bot Avatar Section */}
            <div className="p-4 rounded-full bg-cyber-darker border border-cyber-border/10 mb-4 group-hover:scale-105 transition-transform">
              <BotAvatar difficulty={card.id} />
            </div>

            {/* Details */}
            <div className="space-y-2 mt-4 flex-grow flex flex-col justify-between">
              <div>
                <h3 className={`font-orbitron font-black text-xl tracking-wide ${card.textColor} ${card.glowShadow}`}>
                  {card.title}
                </h3>
                <span className="text-[10px] font-bold text-gray-500 font-orbitron block mt-0.5 tracking-widest">
                  AVATAR: {card.botName}
                </span>
                <p className="text-xs text-gray-400 mt-3 font-semibold leading-relaxed">
                  {card.desc}
                </p>
              </div>

              {card.isImpossible && (
                <div className="mt-4 flex items-center justify-center gap-1.5 text-[9px] font-bold text-cyber-gold font-orbitron border border-cyber-gold/30 bg-cyber-gold/5 py-1 px-2.5 rounded shadow-neon-gold">
                  <FaBrain className="animate-pulse" /> ADAPTIVE ALGORITHM ACTIVE
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
