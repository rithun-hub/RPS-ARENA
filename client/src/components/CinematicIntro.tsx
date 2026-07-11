import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';

export const CinematicIntro: React.FC = () => {
  const { setScreen, triggerSfx } = useGame();
  const [step, setStep] = useState<'particles' | 'logo' | 'pulse' | 'ready'>('particles');

  useEffect(() => {
    // Check if user has already visited and skipped the intro
    const hasVisited = localStorage.getItem('rps_arena_intro_visited');
    if (hasVisited) {
      setScreen('home');
      return;
    }

    // Sequence timing
    // 0s - 1.2s: Blue particles zoom
    const t1 = setTimeout(() => {
      setStep('logo');
      triggerSfx('pulse');
    }, 1200);

    // 1.2s - 2.4s: Metallic title appear + Glow
    const t2 = setTimeout(() => {
      setStep('pulse');
      triggerSfx('match-found');
    }, 2400);

    // 2.4s: Energy Pulse spreads + "PRESS ANYWHERE TO START"
    const t3 = setTimeout(() => {
      setStep('ready');
      triggerSfx('victory');
    }, 3200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [setScreen]);

  const handleStart = () => {
    localStorage.setItem('rps_arena_intro_visited', 'true');
    triggerSfx('click');
    setScreen('home');
  };

  return (
    <div 
      className="fixed inset-0 w-full h-full bg-black z-50 flex flex-col items-center justify-center overflow-hidden"
      onClick={step === 'ready' ? handleStart : undefined}
    >
      <AnimatePresence mode="wait">
        {step === 'particles' && (
          <motion.div 
            key="particles"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1.8 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            {/* Array of glowing electric blue particles */}
            <div className="relative w-80 h-80">
              {[...Array(20)].map((_, i) => (
                <div 
                  key={i} 
                  className="absolute rounded-full bg-cyber-blue"
                  style={{
                    width: `${Math.random() * 8 + 4}px`,
                    height: `${Math.random() * 8 + 4}px`,
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    boxShadow: '0 0 12px #00f0ff, 0 0 24px #00f0ff',
                    opacity: Math.random() * 0.8 + 0.2
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        {(step === 'logo' || step === 'pulse' || step === 'ready') && (
          <div className="flex flex-col items-center justify-center">
            {/* Energy pulse circle */}
            {step === 'pulse' && (
              <motion.div 
                initial={{ scale: 0.1, opacity: 1 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="absolute w-40 h-40 rounded-full border-4 border-cyber-blue shadow-neon-blue"
              />
            )}

            {/* Glowing Logo */}
            <motion.h1
              initial={{ scale: 0.7, opacity: 0, filter: 'brightness(0)' }}
              animate={{ 
                scale: 1, 
                opacity: 1, 
                filter: 'brightness(1)',
                textShadow: '0 0 25px rgba(0, 240, 255, 0.8), 0 0 50px rgba(189, 0, 255, 0.6)'
              }}
              transition={{ duration: 0.8, type: 'spring', stiffness: 80 }}
              className="font-orbitron font-black text-6xl md:text-8xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue via-white to-cyber-purple drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)]"
            >
              RPS ARENA
            </motion.h1>

            {/* Subtitle / Press Start */}
            {step === 'ready' && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: [0, 1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                className="mt-16 text-cyber-blue font-orbitron tracking-widest text-lg md:text-xl font-bold cursor-pointer"
              >
                &lt; PRESS ANYWHERE TO ENTER &gt;
              </motion.div>
            )}
          </div>
        )}
      </AnimatePresence>
      
      {/* Decorative energy grid line in background */}
      <div className="absolute bottom-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyber-blue to-transparent opacity-30 shadow-neon-blue" />
    </div>
  );
};
