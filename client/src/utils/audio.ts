let audioCtx: AudioContext | null = null;
let musicInterval: any = null;
let musicGain: GainNode | null = null;

// Initialize audio context lazily on user gesture
const getAudioContext = (): AudioContext => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

// Play synthesized sound effects
export const playSynthSound = (type: 'hover' | 'click' | 'countdown' | 'match-found' | 'victory' | 'defeat' | 'pulse', volume: number) => {
  try {
    const ctx = getAudioContext();
    const dest = ctx.destination;
    
    // Master gain
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume, ctx.currentTime);
    masterGain.connect(dest);

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } 
    else if (type === 'hover') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(450, ctx.currentTime + 0.05);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } 
    else if (type === 'countdown') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } 
    else if (type === 'match-found') {
      // Arpeggio
      const notes = [440, 554, 659, 880];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        
        gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.08 + 0.2);
        
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.2);
      });
    } 
    else if (type === 'victory') {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C Major
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);
        
        gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.1);
        gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + idx * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.1 + 0.6);
        
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(ctx.currentTime + idx * 0.1);
        osc.stop(ctx.currentTime + idx * 0.1 + 0.6);
      });
    } 
    else if (type === 'defeat') {
      const notes = [220, 207.65, 196, 174.61]; // Descending gloom
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.15);
        osc.frequency.linearRampToValueAtTime(freq - 30, ctx.currentTime + idx * 0.15 + 0.3);
        
        gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.15);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + idx * 0.15 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.15 + 0.4);
        
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(ctx.currentTime + idx * 0.15);
        osc.stop(ctx.currentTime + idx * 0.15 + 0.45);
      });
    } 
    else if (type === 'pulse') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(90, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.3);
      
      gain.gain.setValueAtTime(0.6, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch (error) {
    console.warn('Audio synthesis warning: ', error);
  }
};

// Futuristic Cyberpunk Ambient Background Music Sequencer
export const startMusicSynth = (volume: number) => {
  try {
    const ctx = getAudioContext();
    if (musicInterval) return; // Music is already playing
    
    musicGain = ctx.createGain();
    musicGain.gain.setValueAtTime(volume, ctx.currentTime);
    musicGain.connect(ctx.destination);
    
    let step = 0;
    // Simple Cyberpunk bassline: A2 -> C3 -> G2 -> D3 etc.
    const bassline = [110, 110, 130.81, 130.81, 98.0, 98.0, 146.83, 146.83];
    // Ambient pad melody notes
    const padNotes = [220, 261.63, 293.66, 329.63, 392.00, 440.00];

    const playStep = () => {
      if (!ctx || !musicGain) return;
      const now = ctx.currentTime;
      
      // Bass Note (Triggered every quarter beat)
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'triangle';
      
      const bassFreq = bassline[step % bassline.length];
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      
      bassGain.gain.setValueAtTime(0.12, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      
      bassOsc.connect(bassGain);
      bassGain.connect(musicGain);
      
      bassOsc.start(now);
      bassOsc.stop(now + 0.5);

      // Hi-hat/noise synth (Triggered on offbeats)
      if (step % 2 === 1) {
        const noiseOsc = ctx.createOscillator();
        const noiseGain = ctx.createGain();
        noiseOsc.type = 'triangle';
        noiseOsc.frequency.setValueAtTime(10000, now);
        
        noiseGain.gain.setValueAtTime(0.015, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        
        noiseOsc.connect(noiseGain);
        noiseGain.connect(musicGain);
        
        noiseOsc.start(now);
        noiseOsc.stop(now + 0.06);
      }

      // Ambient Melodic Note (Triggered every 4 beats)
      if (step % 4 === 0) {
        const padOsc = ctx.createOscillator();
        const padGain = ctx.createGain();
        padOsc.type = 'sine';
        
        // Pick a semi-random note from the cyberpunk pad scale
        const noteIdx = Math.floor(Math.random() * padNotes.length);
        padOsc.frequency.setValueAtTime(padNotes[noteIdx], now);
        
        padGain.gain.setValueAtTime(0.0, now);
        padGain.gain.linearRampToValueAtTime(0.05, now + 0.2);
        padGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
        
        padOsc.connect(padGain);
        padGain.connect(musicGain);
        
        padOsc.start(now);
        padOsc.stop(now + 2.0);
      }

      step++;
    };

    // Run sequencer at 120 BPM (0.5 seconds per step)
    musicInterval = setInterval(playStep, 500);
  } catch (error) {
    console.warn('Synth music starting failed: ', error);
  }
};

export const stopMusicSynth = () => {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
  if (musicGain) {
    musicGain.disconnect();
    musicGain = null;
  }
};

export const setSynthMusicVolume = (volume: number) => {
  if (musicGain && audioCtx) {
    musicGain.gain.setValueAtTime(volume, audioCtx.currentTime);
  }
};
