import React from 'react';
import { useGame } from '../context/GameContext';
import { FaTimes, FaVolumeUp, FaPalette, FaDesktop, FaLanguage } from 'react-icons/fa';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings, triggerSfx } = useGame();

  if (!isOpen) return null;

  const handleQualityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    triggerSfx('click');
    updateSettings({ graphicsQuality: e.target.value as any });
  };

  const handleAnimationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    triggerSfx('click');
    updateSettings({ animationQuality: e.target.value as any });
  };

  const handleLangChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    triggerSfx('click');
    updateSettings({ language: e.target.value as any });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md px-4">
      {/* Modal Card */}
      <div 
        className="w-full max-w-lg glass-panel p-6 rounded-2xl border border-cyber-blue/30 shadow-neon-blue relative overflow-hidden animate-float"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header decoration */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-pink" />

        {/* Modal Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-orbitron font-black text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-white flex items-center gap-2">
            ⚙️ SYSTEM SETTINGS
          </h2>
          <button 
            onClick={() => { triggerSfx('click'); onClose(); }}
            className="p-1.5 rounded-full hover:bg-cyber-blue/20 text-cyber-blue border border-transparent hover:border-cyber-blue/30 transition-all duration-200"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
          {/* Audio controls */}
          <div className="space-y-3">
            <h3 className="font-orbitron text-sm font-bold text-cyber-purple tracking-wide flex items-center gap-2">
              <FaVolumeUp /> AUDIO SYNTHESIS
            </h3>
            
            {/* Music Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-gray-400">MUSIC VOLUME</span>
                <span className="text-cyber-blue">{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={settings.musicVolume * 100}
                onChange={(e) => updateSettings({ musicVolume: parseFloat(e.target.value) / 100 })}
                className="w-full h-1 bg-cyber-dark rounded-lg appearance-none cursor-pointer accent-cyber-blue"
              />
            </div>

            {/* SFX Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-gray-400">SFX VOLUME</span>
                <span className="text-cyber-blue">{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={settings.sfxVolume * 100}
                onChange={(e) => updateSettings({ sfxVolume: parseFloat(e.target.value) / 100 })}
                className="w-full h-1 bg-cyber-dark rounded-lg appearance-none cursor-pointer accent-cyber-blue"
              />
            </div>
          </div>

          <hr className="border-cyber-blue/10" />

          {/* Graphics Settings */}
          <div className="space-y-3">
            <h3 className="font-orbitron text-sm font-bold text-cyber-blue tracking-wide flex items-center gap-2">
              <FaDesktop /> PERFORMANCE
            </h3>

            {/* 3D background quality */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 font-semibold">3D BACKGROUND GRAPHICS</span>
              <select 
                value={settings.graphicsQuality}
                onChange={handleQualityChange}
                className="bg-cyber-dark border border-cyber-blue/20 text-xs rounded-md px-3 py-1.5 focus:border-cyber-blue text-cyber-blue focus:outline-none"
              >
                <option value="low">LOW (STATIC BG)</option>
                <option value="medium">MEDIUM (STD PARTICLES)</option>
                <option value="high">HIGH (AAA SPACE FIELD)</option>
              </select>
            </div>

            {/* Framer motion quality */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 font-semibold">ANIMATION COMPONENT QUALITY</span>
              <select 
                value={settings.animationQuality}
                onChange={handleAnimationChange}
                className="bg-cyber-dark border border-cyber-blue/20 text-xs rounded-md px-3 py-1.5 focus:border-cyber-blue text-cyber-blue focus:outline-none"
              >
                <option value="low">LOW (MAX PERFORMANCE)</option>
                <option value="medium">MEDIUM (STANDARD)</option>
                <option value="high">HIGH (60FPS DECORATIVE)</option>
              </select>
            </div>
          </div>

          <hr className="border-cyber-blue/10" />

          {/* Interactive Effects */}
          <div className="space-y-3">
            <h3 className="font-orbitron text-sm font-bold text-cyber-pink tracking-wide flex items-center gap-2">
              <FaPalette /> VISUAL FX
            </h3>

            {/* Custom Cursor toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 font-semibold">FUTURISTIC CUSTOM CURSOR</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={settings.cursorEffects} 
                  onChange={(e) => { triggerSfx('click'); updateSettings({ cursorEffects: e.target.checked }); }}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyber-pink"></div>
              </label>
            </div>

            {/* Particle trail toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 font-semibold">CURSOR PARTICLES EMITTER</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={settings.particleEffects} 
                  onChange={(e) => { triggerSfx('click'); updateSettings({ particleEffects: e.target.checked }); }}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyber-blue"></div>
              </label>
            </div>
          </div>

          <hr className="border-cyber-blue/10" />

          {/* Localization */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-semibold flex items-center gap-2">
              <FaLanguage size={16} className="text-cyber-blue" /> INTERFACE LANGUAGE
            </span>
            <select 
              value={settings.language}
              onChange={handleLangChange}
              className="bg-cyber-dark border border-cyber-blue/20 text-xs rounded-md px-3 py-1.5 focus:border-cyber-blue text-cyber-blue focus:outline-none"
            >
              <option value="EN">ENGLISH (US)</option>
              <option value="JP">日本語 (JP)</option>
              <option value="ES">ESPAÑOL (ES)</option>
            </select>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="mt-6 flex justify-end">
          <button 
            onClick={() => { triggerSfx('click'); onClose(); }}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-cyber-blue to-cyber-purple hover:opacity-90 font-exo font-bold text-sm tracking-wider"
          >
            APPLY SYSTEM CONFIGS
          </button>
        </div>
      </div>
    </div>
  );
};
