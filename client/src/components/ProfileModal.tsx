import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { FaTimes, FaUserEdit, FaTrophy, FaHistory, FaCheckCircle } from 'react-icons/fa';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { profile, setProfile, triggerSfx } = useGame();
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(profile.name);

  if (!isOpen) return null;

  const handleNameSave = () => {
    triggerSfx('click');
    if (tempName.trim().length > 2) {
      setProfile(prev => ({ ...prev, name: tempName.trim().toUpperCase() }));
      setIsEditingName(false);
    }
  };

  const winRate = profile.totalGames > 0 ? Math.round((profile.wins / profile.totalGames) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md px-4">
      {/* Scrollable Modal Box */}
      <div 
        className="w-full max-w-2xl glass-panel p-6 rounded-2xl border border-cyber-purple/30 shadow-neon-purple relative overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-cyber-purple via-cyber-pink to-cyber-blue" />

        {/* Modal Header */}
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <h2 className="font-orbitron font-black text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple to-white flex items-center gap-2">
            👤 COMBAT IDENTIFICATION
          </h2>
          <button 
            onClick={() => { triggerSfx('click'); onClose(); }}
            className="p-1.5 rounded-full hover:bg-cyber-purple/20 text-cyber-purple border border-transparent hover:border-cyber-purple/30 transition-all duration-200"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="space-y-6 overflow-y-auto pr-1 flex-grow">
          {/* User Profile Card */}
          <div className="flex flex-col md:flex-row gap-4 items-center p-4 bg-cyber-darker/60 rounded-xl border border-cyber-purple/10">
            {/* Avatar block */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyber-purple to-cyber-blue flex items-center justify-center text-4xl shadow-neon-purple flex-shrink-0">
              ⚡
            </div>

            {/* Name and Level */}
            <div className="flex-grow text-center md:text-left space-y-1.5 w-full">
              <div className="flex items-center justify-center md:justify-start gap-2">
                {isEditingName ? (
                  <div className="flex gap-2 w-full max-w-xs">
                    <input 
                      type="text" 
                      value={tempName} 
                      onChange={(e) => setTempName(e.target.value)}
                      maxLength={16}
                      className="bg-cyber-dark border border-cyber-purple/40 rounded px-2.5 py-1 text-sm text-cyber-blue font-bold tracking-wide focus:outline-none focus:border-cyber-purple w-full uppercase"
                    />
                    <button 
                      onClick={handleNameSave}
                      className="px-3 py-1 bg-cyber-purple rounded text-xs font-bold hover:opacity-90"
                    >
                      SAVE
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="text-xl font-bold tracking-wide text-cyber-blue">{profile.name}</h3>
                    <button 
                      onClick={() => { triggerSfx('click'); setIsEditingName(true); }}
                      className="text-gray-400 hover:text-cyber-purple transition-colors"
                    >
                      <FaUserEdit size={16} />
                    </button>
                  </>
                )}
              </div>

              {/* XP Gauge */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-gray-400">
                  <span>LEVEL {profile.level}</span>
                  <span>{profile.xp} / {profile.xpNeeded} XP</span>
                </div>
                <div className="w-full h-2.5 bg-cyber-dark rounded-full overflow-hidden border border-cyber-purple/20">
                  <div 
                    className="h-full bg-gradient-to-r from-cyber-purple to-cyber-blue shadow-neon-purple"
                    style={{ width: `${(profile.xp / profile.xpNeeded) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'TOTAL DUELS', value: profile.totalGames, color: 'text-gray-400' },
              { label: 'VICTORIES', value: profile.wins, color: 'text-cyber-green font-bold' },
              { label: 'DEFEATS', value: profile.losses, color: 'text-cyber-pink font-bold' },
              { label: 'WIN RATE', value: `${winRate}%`, color: 'text-cyber-blue font-bold shadow-neon-blue' },
              { label: 'CURR STREAK', value: profile.winStreak, color: 'text-cyber-gold font-bold' },
              { label: 'BEST STREAK', value: profile.maxStreak, color: 'text-cyber-gold font-bold shadow-neon-gold' },
              { label: 'DRAWS', value: profile.draws, color: 'text-gray-500' },
              { label: 'AI IMPOSSIBLE WINS', value: profile.aiDifficultyStats.impossible.wins, color: 'text-cyber-purple font-bold' },
            ].map((stat, idx) => (
              <div key={idx} className="bg-cyber-dark/50 border border-cyber-border/10 p-3 rounded-lg text-center flex flex-col justify-between">
                <span className="text-[10px] font-bold text-gray-400 tracking-wider mb-1">{stat.label}</span>
                <span className={`text-lg font-orbitron ${stat.color}`}>{stat.value}</span>
              </div>
            ))}
          </div>

          {/* Achievements Area */}
          <div className="space-y-3">
            <h3 className="font-orbitron text-sm font-bold text-cyber-gold tracking-wide flex items-center gap-2">
              <FaTrophy className="text-cyber-gold" /> ACQUIRED TROPHIES & BADGES
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {profile.achievements.map((ach) => (
                <div 
                  key={ach.id} 
                  className={`border p-3 rounded-xl flex flex-col items-center justify-center text-center relative overflow-hidden transition-all duration-300 ${
                    ach.unlocked 
                      ? 'bg-cyber-purple/10 border-cyber-purple/40 shadow-neon-purple' 
                      : 'bg-cyber-darker/50 border-gray-800 opacity-40'
                  }`}
                >
                  <span className="text-3xl mb-1">{ach.badge}</span>
                  <span className="text-xs font-bold text-white tracking-wide">{ach.title}</span>
                  <span className="text-[10px] text-gray-400 mt-1 leading-tight">{ach.desc}</span>
                  {ach.unlocked && (
                    <FaCheckCircle className="absolute top-1.5 right-1.5 text-[10px] text-cyber-blue" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Match Log */}
          <div className="space-y-3">
            <h3 className="font-orbitron text-sm font-bold text-cyber-blue tracking-wide flex items-center gap-2">
              <FaHistory className="text-cyber-blue" /> RECENT MATCH HISTORY
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {profile.recentMatches.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-4">No match data logged yet. Play an AI or online opponent.</p>
              ) : (
                profile.recentMatches.map((match) => (
                  <div 
                    key={match.id} 
                    className="flex justify-between items-center p-2.5 rounded-lg bg-cyber-dark/40 border border-cyber-border/10 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                        match.result === 'win' 
                          ? 'bg-cyber-green/10 text-cyber-green border border-cyber-green/30' 
                          : match.result === 'lose' 
                          ? 'bg-cyber-pink/10 text-cyber-pink border border-cyber-pink/30' 
                          : 'bg-gray-700/20 text-gray-400 border border-gray-600/30'
                      }`}>
                        {match.result}
                      </span>
                      <span className="font-semibold text-gray-300">vs {match.opponent}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-gray-400 font-bold uppercase">{match.playerMove} vs {match.opponentMove}</span>
                      <span className="text-[10px] text-gray-500">{match.timestamp}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="mt-4 flex justify-end flex-shrink-0">
          <button 
            onClick={() => { triggerSfx('click'); onClose(); }}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-cyber-purple to-cyber-blue hover:opacity-90 font-exo font-bold text-sm tracking-wider"
          >
            DISMISS CARD
          </button>
        </div>
      </div>
    </div>
  );
};
