import React, { useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
}

export const CustomCursor: React.FC = () => {
  const { settings } = useGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: -100, y: -100, targetX: -100, targetY: -100 });
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    if (!settings.cursorEffects) {
      document.body.classList.remove('custom-cursor-active');
      return;
    }

    // Hide normal cursor
    document.body.classList.add('custom-cursor-active');

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
      
      const target = e.target as HTMLElement;
      const isInteractive = target && (
        target.tagName === 'INPUT' || 
        target.tagName === 'SELECT' || 
        target.tagName === 'TEXTAREA' || 
        target.tagName === 'OPTION'
      );
      if (ringRef.current) {
        ringRef.current.style.opacity = isInteractive ? '0' : '1';
      }
      
      // Spawn trail particles
      if (Math.random() < 0.4) {
        const colors = ['#00f0ff', '#bd00ff', '#ff007f'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          size: Math.random() * 3 + 2,
          color: randomColor,
          alpha: 1,
          decay: Math.random() * 0.02 + 0.015,
        });
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      // Scale down ring
      if (ringRef.current) {
        ringRef.current.style.transform = 'translate(-50%, -50%) scale(0.6)';
      }

      // Explosion particles
      const colors = ['#00f0ff', '#bd00ff', '#ffbd39', '#ff007f'];
      for (let i = 0; i < 15; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 4 + 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          decay: Math.random() * 0.03 + 0.02,
        });
      }
    };

    const handleMouseUp = () => {
      if (ringRef.current) {
        ringRef.current.style.transform = 'translate(-50%, -50%) scale(1)';
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    // Canvas drawing loop
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let animId: number;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const updateAndDraw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Smooth cursor ring movement
      const m = mouseRef.current;
      m.x += (m.targetX - m.x) * 0.15;
      m.y += (m.targetY - m.y) * 0.15;

      if (ringRef.current) {
        ringRef.current.style.left = `${m.x}px`;
        ringRef.current.style.top = `${m.y}px`;
      }

      // Draw and update trail particles
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(updateAndDraw);
    };
    updateAndDraw();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animId);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [settings.cursorEffects]);

  if (!settings.cursorEffects) return null;

  return (
    <>
      <canvas 
        ref={canvasRef} 
        className="fixed inset-0 pointer-events-none z-50 w-full h-full"
      />
      <div 
        ref={ringRef}
        className="fixed w-6 h-6 border-2 border-cyber-blue rounded-full pointer-events-none z-50 -translate-x-1/2 -translate-y-1/2 transition-transform duration-100 ease-out shadow-neon-blue"
        style={{ left: '-100px', top: '-100px' }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-cyber-pink rounded-full shadow-neon-pink" />
      </div>
    </>
  );
};
