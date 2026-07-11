import React, { useRef } from 'react';
import { useGame } from '../context/GameContext';
import { FaRobot, FaPlus, FaSignInAlt, FaListOl } from 'react-icons/fa';

// Interactive Tilt Card Component
interface TiltCardProps {
  onClick: () => void;
  title: string;
  desc: string;
  icon: React.ReactNode;
  colorClass: string; // 'blue', 'purple', 'pink', 'gold'
  glowClass: string;
}

const TiltCard: React.FC<TiltCardProps> = ({ onClick, title, desc, icon, colorClass, glowClass }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { triggerSfx } = useGame();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // x coordinate within client
    const y = e.clientY - rect.top;  // y coordinate within client

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = -(y - centerY) / 8; // Adjust denominator for tilt depth
    const rotateY = (x - centerX) / 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    
    // Set custom properties for lighting angle
    card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
    card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
  };

  return (
    <div 
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => triggerSfx('hover')}
      className={`relative w-full aspect-[4/3] rounded-2xl border bg-cyber-card flex flex-col justify-between p-6 cursor-pointer overflow-hidden transition-all duration-300 ease-out group select-none ${glowClass}`}
      style={{
        transition: 'transform 0.15s ease-out, border-color 0.3s, box-shadow 0.3s',
        backgroundImage: 'radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,0.06) 0%, transparent 80%)'
      }}
    >
      {/* Glow highlight */}
      <div className={`absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r ${
        colorClass === 'blue' ? 'from-cyber-blue to-cyan-400' :
        colorClass === 'purple' ? 'from-cyber-purple to-pink-500' :
        colorClass === 'pink' ? 'from-cyber-pink to-red-400' :
        'from-cyber-gold to-yellow-300'
      } opacity-50 group-hover:opacity-100 transition-opacity`} />

      {/* Floating Card Content */}
      <div className="flex justify-between items-start">
        <div className={`p-3 rounded-xl bg-cyber-darker border border-cyber-border/20 text-2xl ${
          colorClass === 'blue' ? 'text-cyber-blue' :
          colorClass === 'purple' ? 'text-cyber-purple' :
          colorClass === 'pink' ? 'text-cyber-pink' :
          'text-cyber-gold'
        }`}>
          {icon}
        </div>
        <div className="text-[10px] tracking-widest text-gray-500 font-bold font-orbitron group-hover:text-white/60 transition-colors uppercase">
          0{colorClass === 'blue' ? '1' : colorClass === 'purple' ? '2' : colorClass === 'pink' ? '3' : '4'} / SECURE
        </div>
      </div>

      <div className="space-y-1.5 mt-8">
        <h3 className="font-orbitron font-black text-xl md:text-2xl tracking-wider text-white group-hover:text-cyber-blue transition-colors">
          {title}
        </h3>
        <p className="text-xs text-gray-400 font-semibold group-hover:text-gray-300 transition-colors">
          {desc}
        </p>
      </div>

      {/* Subtle bottom light effect */}
      <div className={`absolute -bottom-16 -right-16 w-32 h-32 rounded-full blur-[40px] opacity-10 group-hover:opacity-40 transition-opacity duration-500 ${
        colorClass === 'blue' ? 'bg-cyber-blue' :
        colorClass === 'purple' ? 'bg-cyber-purple' :
        colorClass === 'pink' ? 'bg-cyber-pink' :
        'bg-cyber-gold'
      }`} />
    </div>
  );
};

export const Home: React.FC = () => {
  const { setScreen, setGameMode, triggerSfx } = useGame();

  const handleModeSelect = (mode: 'ai' | 'create-room' | 'join-room' | 'leaderboard') => {
    triggerSfx('click');
    if (mode === 'ai') {
      setGameMode('ai');
      setScreen('ai-difficulty');
    } else if (mode === 'create-room') {
      setGameMode('multiplayer');
      setScreen('lobby');
    } else if (mode === 'join-room') {
      setGameMode('multiplayer');
      setScreen('lobby');
    } else if (mode === 'leaderboard') {
      setScreen('leaderboard');
    }
  };

  return (
    <div className="w-full h-full min-h-screen flex flex-col items-center justify-center px-4 relative overflow-y-auto pt-24 pb-12">
      
      {/* Title Header */}
      <div className="text-center mb-8 md:mb-12 space-y-2 select-none z-10">
        <h1 className="font-orbitron font-black text-5xl md:text-7xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue via-white to-cyber-purple drop-shadow-[0_0_15px_rgba(0,240,255,0.3)] animate-pulse-ring">
          RPS ARENA
        </h1>
        <p className="font-orbitron font-bold text-[10px] md:text-xs tracking-[0.3em] text-cyber-blue glow-blue">
          AAA MULTIPLAYER FUTURISTIC COMBAT MODULE
        </p>
      </div>

      {/* Dashboard cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl z-10">
        <TiltCard 
          onClick={() => handleModeSelect('ai')}
          title="PLAY VS AI"
          desc="Battle our neural networks. Adaptive algorithm tests your predictions."
          icon={<FaRobot />}
          colorClass="blue"
          glowClass="border-cyber-blue/30 hover:border-cyber-blue/80 hover:shadow-neon-blue"
        />

        <TiltCard 
          onClick={() => handleModeSelect('create-room')}
          title="CREATE ROOM"
          desc="Generate a unique room sector code. Invite players for live match updates."
          icon={<FaPlus />}
          colorClass="purple"
          glowClass="border-cyber-purple/30 hover:border-cyber-purple/80 hover:shadow-neon-purple"
        />

        <TiltCard 
          onClick={() => handleModeSelect('join-room')}
          title="JOIN ROOM"
          desc="Enter terminal room coordinates. Jump straight into active battle grid."
          icon={<FaSignInAlt />}
          colorClass="pink"
          glowClass="border-cyber-pink/30 hover:border-cyber-pink/80 hover:shadow-neon-pink"
        />

        <TiltCard 
          onClick={() => handleModeSelect('leaderboard')}
          title="LEADERBOARD"
          desc="Inspect rankings, trophies, badges, and top-tier global gladiators."
          icon={<FaListOl />}
          colorClass="gold"
          glowClass="border-cyber-gold/30 hover:border-cyber-gold/80 hover:shadow-neon-gold"
        />
      </div>

      {/* Footer system details */}
      <div className="mt-12 text-[10px] tracking-wider text-gray-500 font-bold font-orbitron text-center select-none z-10">
        SYSTEM STATUS: <span className="text-cyber-green">ONLINE</span> | ONLINE PLAYERS: <span className="text-cyber-blue">8,421</span>
      </div>
    </div>
  );
};
