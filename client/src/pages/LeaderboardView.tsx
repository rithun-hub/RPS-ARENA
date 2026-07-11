import React from 'react';
import { useGame } from '../context/GameContext';
import { FaChevronLeft, FaTrophy, FaMedal } from 'react-icons/fa';

interface LeaderboardUser {
  rank: number;
  name: string;
  wins: number;
  level: number;
  badge: string;
}

export const LeaderboardView: React.FC = () => {
  const { setScreen, profile, triggerSfx } = useGame();

  // Mock global leaderboard
  const rawLeaderboard: Omit<LeaderboardUser, 'rank'>[] = [
    { name: 'X_MATRIX_OP', wins: 2420, level: 82, badge: '👑' },
    { name: 'QUANTUM_AI_CORE', wins: 1895, level: 75, badge: '🧠' },
    { name: 'CYBER_GLADIATOR_9', wins: 1104, level: 50, badge: '⚡' },
    { name: 'NEON_SAMURAI', wins: 852, level: 41, badge: '⚔️' },
    { name: 'SHADOW_STEPPER', wins: 642, level: 32, badge: '🥇' },
    { name: 'SYS_ADMIN', wins: 512, level: 28, badge: '🥇' },
  ];

  // Inject current player into the standings based on their wins
  const playerEntry = {
    name: profile.name,
    wins: profile.wins,
    level: profile.level,
    badge: '🥇'
  };

  const sortedLeaderboard = [...rawLeaderboard, playerEntry]
    .sort((a, b) => b.wins - a.wins)
    .map((item, index) => ({
      ...item,
      rank: index + 1
    }));

  const topThree = sortedLeaderboard.slice(0, 3);
  const remaining = sortedLeaderboard.slice(3);

  const playerRank = sortedLeaderboard.find(p => p.name === profile.name)?.rank || 999;

  return (
    <div className="w-full h-full min-h-screen flex flex-col items-center justify-center px-4 relative overflow-y-auto pt-24 pb-12">
      {/* Return button */}
      <button 
        onClick={() => { triggerSfx('click'); setScreen('home'); }}
        className="absolute top-24 left-6 flex items-center gap-2 px-3 py-1.5 text-sm font-bold text-gray-400 hover:text-cyber-blue transition-colors border border-gray-800 rounded bg-cyber-dark/40 z-10"
      >
        <FaChevronLeft /> RETURN TO MAIN
      </button>

      {/* Screen Title */}
      <div className="text-center mb-8 md:mb-12 space-y-1 z-10 select-none">
        <h2 className="font-orbitron font-black text-4xl md:text-5xl tracking-wider text-white">
          GLOBAL STANDINGS
        </h2>
        <p className="font-orbitron text-[10px] md:text-xs tracking-widest text-cyber-gold font-bold glow-gold">
          LEADERBOARD SECTOR RANKINGS
        </p>
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-5 gap-8 items-start z-10">
        {/* Left Side: Podium Area (Covers 3 cols) */}
        <div className="md:col-span-3 flex flex-col items-center">
          <span className="font-orbitron text-xs font-bold text-cyber-gold tracking-widest mb-6">ARENA PODIUM</span>
          
          <div className="flex items-end justify-center w-full max-w-sm h-64 relative mb-4">
            {/* 2nd Place */}
            {topThree[1] && (
              <div className="flex flex-col items-center w-1/3 group">
                <span className="text-xs font-bold text-gray-300 font-orbitron truncate w-full text-center">{topThree[1].name}</span>
                <span className="text-[10px] text-gray-500 font-bold mb-2">{topThree[1].wins} WINS</span>
                <div className="w-full bg-gradient-to-t from-cyber-darker via-gray-700/30 to-gray-500/20 border-t border-gray-400/40 rounded-t-xl h-28 flex items-center justify-center relative shadow-sm group-hover:shadow-neon-blue transition-shadow duration-300">
                  <span className="font-orbitron font-black text-3xl text-gray-400">2</span>
                  <FaMedal className="absolute -top-4 text-gray-400 text-lg" />
                </div>
              </div>
            )}

            {/* 1st Place */}
            {topThree[0] && (
              <div className="flex flex-col items-center w-1/3 mx-2 group">
                <span className="text-xs font-bold text-cyber-gold font-orbitron truncate w-full text-center">{topThree[0].name}</span>
                <span className="text-[10px] text-cyber-gold font-bold mb-2">{topThree[0].wins} WINS</span>
                <div className="w-full bg-gradient-to-t from-cyber-darker via-cyber-gold/20 to-cyber-gold/40 border-t-2 border-cyber-gold/60 rounded-t-xl h-36 flex items-center justify-center relative shadow-sm group-hover:shadow-neon-gold transition-shadow duration-300">
                  <span className="font-orbitron font-black text-4xl text-cyber-gold glow-gold">1</span>
                  <FaTrophy className="absolute -top-5 text-cyber-gold text-2xl animate-bounce" />
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {topThree[2] && (
              <div className="flex flex-col items-center w-1/3 group">
                <span className="text-xs font-bold text-orange-400 font-orbitron truncate w-full text-center">{topThree[2].name}</span>
                <span className="text-[10px] text-gray-500 font-bold mb-2">{topThree[2].wins} WINS</span>
                <div className="w-full bg-gradient-to-t from-cyber-darker via-orange-950/20 to-orange-700/20 border-t border-orange-500/40 rounded-t-xl h-20 flex items-center justify-center relative shadow-sm group-hover:shadow-neon-pink transition-shadow duration-300">
                  <span className="font-orbitron font-black text-2xl text-orange-600">3</span>
                  <FaMedal className="absolute -top-4 text-orange-600 text-lg" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Scroll Standings (Covers 2 cols) */}
        <div className="md:col-span-2 glass-panel p-5 rounded-2xl border border-cyber-purple/20 flex flex-col h-[340px] w-full">
          <span className="font-orbitron text-xs font-bold text-cyber-purple tracking-widest mb-4">REMAINING RANKS</span>
          
          <div className="space-y-2 overflow-y-auto flex-grow pr-1">
            {remaining.map((player) => (
              <div 
                key={player.name}
                className={`flex justify-between items-center p-2 rounded-lg bg-cyber-dark/40 border text-xs ${
                  player.name === profile.name 
                    ? 'border-cyber-blue shadow-neon-blue bg-cyber-blue/5' 
                    : 'border-cyber-border/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-orbitron font-black text-gray-500 w-5">{player.rank}</span>
                  <span className={`font-bold ${player.name === profile.name ? 'text-cyber-blue' : 'text-gray-300'}`}>
                    {player.name}
                  </span>
                </div>
                <span className="font-orbitron text-[10px] font-bold text-gray-400">{player.wins} WINS</span>
              </div>
            ))}
          </div>

          {/* Player stats box */}
          <div className="mt-4 pt-3 border-t border-cyber-purple/20 flex justify-between items-center text-xs">
            <span className="font-semibold text-gray-400 uppercase">YOUR SECTOR RANK</span>
            <span className="font-orbitron font-black text-cyber-blue glow-blue">#{playerRank}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
