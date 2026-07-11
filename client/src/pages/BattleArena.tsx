import React, { useState, useEffect, useRef } from 'react';
import { useGame, MoveType } from '../context/GameContext';
import { io, Socket } from 'socket.io-client';
import { FaChevronLeft, FaRobot, FaUser } from 'react-icons/fa';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

// SVGs for hands in Rock, Paper, Scissors modes
interface HandSVGProps {
  move: MoveType | 'fist';
  isPlayer: boolean;
  className?: string;
}

const HandSVG: React.FC<HandSVGProps> = ({ move, isPlayer, className = '' }) => {
  const transform = isPlayer ? 'scaleX(1)' : 'scaleX(-1)';
  const strokeColor = isPlayer ? '#00f0ff' : '#ff007f';
  const shadowColor = isPlayer ? 'drop-shadow(0 0 10px #00f0ff)' : 'drop-shadow(0 0 10px #ff007f)';

  // Rock or shaking fist state
  if (move === 'rock' || move === 'fist') {
    return (
      <svg className={`w-32 h-32 md:w-48 md:h-48 transition-all ${className}`} style={{ transform, filter: shadowColor }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 70 C 20 60, 30 50, 45 50 C 45 45, 55 45, 55 50 C 55 45, 65 45, 65 50 C 65 45, 75 45, 75 50 C 75 50, 85 55, 80 65 L 75 85 L 35 85 Z" fill="#1b1c3f" stroke={strokeColor} strokeWidth="3" />
        <circle cx="35" cy="55" r="4" fill={strokeColor} />
      </svg>
    );
  }

  if (move === 'paper') {
    return (
      <svg className={`w-32 h-32 md:w-48 md:h-48 transition-all ${className}`} style={{ transform, filter: shadowColor }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 70 C 20 50, 40 40, 50 20 C 52 20, 58 22, 55 35 C 55 25, 65 25, 62 42 C 62 25, 72 25, 68 45 C 68 30, 78 30, 74 50 L 78 70 L 70 85 L 30 85 Z" fill="#1b1c3f" stroke={strokeColor} strokeWidth="3" />
      </svg>
    );
  }

  // Scissors
  return (
    <svg className={`w-32 h-32 md:w-48 md:h-48 transition-all ${className}`} style={{ transform, filter: shadowColor }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 70 C 20 60, 30 50, 45 50 C 45 35, 55 25, 50 15 C 55 15, 60 20, 55 35 C 55 25, 65 15, 60 10 C 65 10, 70 15, 65 40 L 75 55 L 72 85 L 32 85 Z" fill="#1b1c3f" stroke={strokeColor} strokeWidth="3" />
    </svg>
  );
};

export const BattleArena: React.FC = () => {
  const { 
    setScreen, 
    gameMode, 
    aiDifficulty, 
    roomCode, 
    isHost, 
    opponentName, 
    triggerSfx, 
    recordMatch,
    profile
  } = useGame();

  const [gameState, setGameState] = useState<'countdown' | 'selecting' | 'shaking' | 'result'>('countdown');
  const [counter, setCounter] = useState<'3' | '2' | '1' | 'GO'>('3');
  const [playerMove, setPlayerMove] = useState<MoveType | null>(null);
  const [opponentMove, setOpponentMove] = useState<MoveType | null>(null);
  const [roundWinner, setRoundWinner] = useState<'player' | 'opponent' | 'draw' | null>(null);
  const [isImpact, setIsImpact] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // Markov chain AI strategy variables
  const [history, setHistory] = useState<MoveType[]>([]);

  useEffect(() => {
    // 1. Initial Countdown
    triggerSfx('countdown');
    const t3 = setTimeout(() => {
      setCounter('2');
      triggerSfx('countdown');
    }, 1000);
    const t2 = setTimeout(() => {
      setCounter('1');
      triggerSfx('countdown');
    }, 2000);
    const t1 = setTimeout(() => {
      setCounter('GO');
      triggerSfx('pulse');
    }, 3000);
    const tStart = setTimeout(() => {
      setGameState('selecting');
    }, 3800);

    // 2. Set up multiplayer sockets if active
    if (gameMode === 'multiplayer') {
      const socket = io(SERVER_URL);
      socketRef.current = socket;

      socket.emit('rejoinRoom', { roomCode, name: profile.name });

      socket.on('opponentMoved', () => {
        // Optional: show a loading indicator that peer made selection
      });

      socket.on('roundCompleted', ({ winner, moves }) => {
        const clientOpponentMove = isHost ? moves.guest : moves.host;
        const clientPlayerMove = isHost ? moves.host : moves.guest;
        
        setOpponentMove(clientOpponentMove);
        setPlayerMove(clientPlayerMove);
        
        // Trigger shaking animation
        setGameState('shaking');
        triggerSfx('pulse');

        setTimeout(() => {
          setGameState('result');
          setIsImpact(true);
          setTimeout(() => setIsImpact(false), 500);

          let gameResult: 'win' | 'lose' | 'draw' = 'draw';
          if (winner === 'draw') {
            setRoundWinner('draw');
            triggerSfx('pulse');
          } else if ((isHost && winner === 'host') || (!isHost && winner === 'guest')) {
            setRoundWinner('player');
            triggerSfx('victory');
            gameResult = 'win';
          } else {
            setRoundWinner('opponent');
            triggerSfx('defeat');
            gameResult = 'lose';
          }

          // Record locally
          recordMatch(opponentName, clientPlayerMove, clientOpponentMove, gameResult);
        }, 1200);
      });
    }

    return () => {
      clearTimeout(t3);
      clearTimeout(t2);
      clearTimeout(t1);
      clearTimeout(tStart);
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [gameMode]);

  // AI Opponent Decision Engine
  const makeAIMove = (userMove: MoveType): MoveType => {
    if (aiDifficulty === 'easy') {
      const choices: MoveType[] = ['rock', 'paper', 'scissors'];
      return choices[Math.floor(Math.random() * choices.length)];
    }

    if (aiDifficulty === 'medium') {
      // Counter player's last choice 33% of the time, otherwise random
      if (history.length > 0 && Math.random() < 0.33) {
        const last = history[history.length - 1];
        return last === 'rock' ? 'paper' : last === 'paper' ? 'scissors' : 'rock';
      }
      const choices: MoveType[] = ['rock', 'paper', 'scissors'];
      return choices[Math.floor(Math.random() * choices.length)];
    }

    if (aiDifficulty === 'hard') {
      // Counter player's last choice 60% of the time
      if (history.length > 0 && Math.random() < 0.6) {
        const last = history[history.length - 1];
        return last === 'rock' ? 'paper' : last === 'paper' ? 'scissors' : 'rock';
      }
      const choices: MoveType[] = ['rock', 'paper', 'scissors'];
      return choices[Math.floor(Math.random() * choices.length)];
    }

    // IMPOSSIBLE MODE: Markov Chain predictor
    // Track transition patterns. If player plays X, what is their next choice Y?
    if (history.length >= 2) {
      const lastMove = history[history.length - 1];
      const prevMove = history[history.length - 2];

      // Count transitions from prevMove -> lastMove to nextMove
      const counts = { rock: 0, paper: 0, scissors: 0 };
      for (let i = 0; i < history.length - 1; i++) {
        if (history[i] === prevMove && history[i+1] === lastMove && i + 2 < history.length) {
          counts[history[i+2]]++;
        }
      }

      let predictedNext: MoveType = 'rock';
      if (counts.paper > counts.rock && counts.paper > counts.scissors) predictedNext = 'paper';
      else if (counts.scissors > counts.rock && counts.scissors > counts.paper) predictedNext = 'scissors';
      else {
        // Fallback: Counter last move
        predictedNext = lastMove === 'rock' ? 'paper' : lastMove === 'paper' ? 'scissors' : 'rock';
      }

      // Play the counter to predictedNext
      return predictedNext === 'rock' ? 'paper' : predictedNext === 'paper' ? 'scissors' : 'rock';
    }

    // Default first round in impossible
    return userMove === 'rock' ? 'paper' : userMove === 'paper' ? 'scissors' : 'rock';
  };

  const handlePlayerChoice = (choice: MoveType) => {
    if (gameState !== 'selecting') return;

    triggerSfx('click');
    setPlayerMove(choice);
    setHistory(prev => [...prev, choice]);

    if (gameMode === 'ai') {
      const botChoice = makeAIMove(choice);
      setOpponentMove(botChoice);
      setGameState('shaking');
      triggerSfx('pulse');

      // Shaking hands simulation
      setTimeout(() => {
        setGameState('result');
        setIsImpact(true);
        setTimeout(() => setIsImpact(false), 500);

        // Determine local winner
        let gameResult: 'win' | 'lose' | 'draw' = 'draw';
        if (choice === botChoice) {
          setRoundWinner('draw');
          triggerSfx('pulse');
        } else if (
          (choice === 'rock' && botChoice === 'scissors') ||
          (choice === 'paper' && botChoice === 'rock') ||
          (choice === 'scissors' && botChoice === 'paper')
        ) {
          setRoundWinner('player');
          triggerSfx('victory');
          gameResult = 'win';
        } else {
          setRoundWinner('opponent');
          triggerSfx('defeat');
          gameResult = 'lose';
        }

        // Record stats
        recordMatch(`AI (${aiDifficulty.toUpperCase()})`, choice, botChoice, gameResult, aiDifficulty);
      }, 1200);
    } else {
      // Multiplayer move emit
      if (socketRef.current) {
        socketRef.current.emit('makeMove', { roomCode, name: profile.name, move: choice });
        setGameState('shaking'); // Shake until server resolves
      }
    }
  };

  const resetRound = () => {
    triggerSfx('click');
    setPlayerMove(null);
    setOpponentMove(null);
    setRoundWinner(null);
    setGameState('selecting');
  };

  return (
    <div className={`w-full h-full min-h-screen flex flex-col items-center justify-center px-4 relative overflow-y-auto pt-24 pb-12 transition-all duration-300 ${
      isImpact ? 'scale-95 blur-[1px]' : 'scale-100'
    }`}>
      
      {/* Return button */}
      <button 
        onClick={() => { triggerSfx('click'); setScreen('home'); }}
        className="absolute top-24 left-6 flex items-center gap-2 px-3 py-1.5 text-sm font-bold text-gray-400 hover:text-cyber-blue transition-colors border border-gray-800 rounded bg-cyber-dark/40 z-10"
      >
        <FaChevronLeft /> EXIT FIGHT
      </button>

      {/* Screen Title */}
      <div className="text-center mb-6 z-10 select-none">
        <h2 className="font-orbitron font-black text-3xl md:text-4xl tracking-wider text-white">
          ARENA SECTOR GRID
        </h2>
        <span className="text-[10px] tracking-widest text-cyber-blue font-bold font-orbitron">
          {gameMode === 'ai' ? `DIFFICULTY: ${aiDifficulty.toUpperCase()}` : `ROOM CODE: ${roomCode}`}
        </span>
      </div>

      {/* Main Duel Interface */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 items-center gap-8 z-10 my-4">
        {/* Left Side: Player */}
        <div className="flex flex-col items-center space-y-4">
          <div className="flex items-center gap-2 font-orbitron font-bold text-cyber-blue text-sm border border-cyber-blue/30 bg-cyber-blue/5 py-1.5 px-4 rounded-xl shadow-neon-blue">
            <FaUser /> {profile.name}
          </div>
          <div className="relative w-full aspect-square max-w-[240px] rounded-2xl bg-cyber-darker border border-cyber-blue/15 flex items-center justify-center overflow-hidden">
            <HandSVG 
              move={gameState === 'selecting' ? 'fist' : gameState === 'shaking' ? 'fist' : playerMove || 'fist'} 
              isPlayer={true} 
              className={gameState === 'shaking' ? 'animate-player-shake' : ''}
            />
            {gameState === 'selecting' && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-xs text-cyber-blue font-orbitron tracking-wider animate-pulse">
                AWAITING INPUT...
              </div>
            )}
          </div>
        </div>

        {/* Center: Status / Countdown / Controls */}
        <div className="flex flex-col items-center justify-center py-6">
          {gameState === 'countdown' && (
            <div className="font-orbitron text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-tr from-cyber-blue to-cyber-purple glow-blue animate-bounce">
              {counter}
            </div>
          )}

          {gameState === 'selecting' && (
            <div className="space-y-4 w-full text-center">
              <span className="font-orbitron text-[10px] font-bold text-gray-500 tracking-[0.2em] block">CHOOSE YOUR COMBAT MOVE</span>
              <div className="flex justify-center gap-3">
                {(['rock', 'paper', 'scissors'] as MoveType[]).map((move) => (
                  <button
                    key={move}
                    onClick={() => handlePlayerChoice(move)}
                    className="px-4 py-3 rounded-xl border border-cyber-blue/30 bg-cyber-dark hover:bg-cyber-blue/10 hover:border-cyber-blue transition-all duration-200 font-exo font-bold text-xs uppercase tracking-wider hover:scale-105 shadow-sm hover:shadow-neon-blue"
                  >
                    {move}
                  </button>
                ))}
              </div>
            </div>
          )}

          {gameState === 'shaking' && (
            <div className="text-center space-y-2">
              <span className="font-orbitron text-2xl font-black text-cyber-purple tracking-widest animate-pulse">CLASHING...</span>
              <p className="text-[10px] font-bold font-orbitron text-gray-500">INITIATING COLLISION SENSORS</p>
            </div>
          )}

          {gameState === 'result' && (
            <div className="text-center space-y-5 animate-float">
              {roundWinner === 'player' && (
                <div className="space-y-2">
                  <h3 className="font-orbitron font-black text-4xl md:text-5xl text-cyber-gold glow-gold tracking-widest">VICTORY</h3>
                  <p className="text-xs text-cyber-green font-semibold">+25 XP EARNED</p>
                </div>
              )}
              {roundWinner === 'opponent' && (
                <div className="space-y-2">
                  <h3 className="font-orbitron font-black text-4xl md:text-5xl text-cyber-pink glow-pink tracking-widest">DEFEAT</h3>
                  <p className="text-xs text-gray-500 font-semibold">+5 XP RETRIEVED</p>
                </div>
              )}
              {roundWinner === 'draw' && (
                <div className="space-y-2">
                  <h3 className="font-orbitron font-black text-4xl md:text-5xl text-cyber-blue glow-blue tracking-widest">DRAW</h3>
                  <p className="text-xs text-gray-400 font-semibold">+10 XP EARNED</p>
                </div>
              )}

              {gameMode === 'ai' && (
                <button
                  onClick={resetRound}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyber-blue to-cyber-purple hover:opacity-90 font-exo font-bold text-xs tracking-widest rounded-lg"
                >
                  NEXT CLASH
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Opponent */}
        <div className="flex flex-col items-center space-y-4">
          <div className="flex items-center gap-2 font-orbitron font-bold text-cyber-pink text-sm border border-cyber-pink/30 bg-cyber-pink/5 py-1.5 px-4 rounded-xl shadow-neon-pink">
            {gameMode === 'ai' ? <FaRobot /> : <FaUser />} {opponentName}
          </div>
          <div className="relative w-full aspect-square max-w-[240px] rounded-2xl bg-cyber-darker border border-cyber-pink/15 flex items-center justify-center overflow-hidden">
            <HandSVG 
              move={gameState === 'selecting' ? 'fist' : gameState === 'shaking' ? 'fist' : opponentMove || 'fist'} 
              isPlayer={false} 
              className={gameState === 'shaking' ? 'animate-opponent-shake' : ''}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
