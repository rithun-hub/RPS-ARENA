import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { FaChevronLeft, FaCopy, FaShareAlt, FaSpinner } from 'react-icons/fa';
import { io, Socket } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

export const Lobby: React.FC = () => {
  const { 
    setScreen, 
    profile, 
    roomCode, 
    setRoomCode, 
    setIsHost, 
    opponentName, 
    setOpponentName, 
    triggerSfx 
  } = useGame();

  const [mode, setMode] = useState<'selection' | 'creating' | 'joining' | 'waiting'>('selection');
  const [inputCode, setInputCode] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // Generate 6 character random room code
  const generateRoomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  useEffect(() => {
    return () => {
      // Disconnect socket on page unmount
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const initSocket = (code: string, hosting: boolean) => {
    const socket = io(SERVER_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to multiplayer socket: ', socket.id);
      socket.emit('joinRoom', { roomCode: code, name: profile.name, isHost: hosting });
    });

    socket.on('roomCreated', (assignedCode: string) => {
      setRoomCode(assignedCode);
      setMode('waiting');
      setStatusMessage('WAITING FOR CHALLENGER...');
    });

    socket.on('roomJoined', ({ players }) => {
      setMode('waiting');
      if (hosting) {
        setStatusMessage('WAITING FOR CHALLENGER...');
      } else {
        setStatusMessage('CONNECTING TO COMBAT SECTOR...');
        const host = players.find((p: any) => p.isHost);
        if (host) setOpponentName(host.name);
      }
    });

    socket.on('playerJoined', ({ name }) => {
      triggerSfx('match-found');
      setOpponentName(name);
      setStatusMessage('PLAYER FOUND! SYNCING ARENA...');
      
      // Short delay for "Player Found" dramatic entry
      setTimeout(() => {
        setScreen('battle');
      }, 2000);
    });

    socket.on('error', (err: string) => {
      triggerSfx('defeat');
      alert(err);
      setMode('selection');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });
  };

  const handleCreateRoom = () => {
    triggerSfx('click');
    const newCode = generateRoomCode();
    setRoomCode(newCode);
    setIsHost(true);
    setMode('creating');
    initSocket(newCode, true);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = inputCode.trim().toUpperCase();
    if (cleanCode.length !== 6) {
      triggerSfx('defeat');
      alert('Room code must be exactly 6 characters.');
      return;
    }

    triggerSfx('click');
    setRoomCode(cleanCode);
    setIsHost(false);
    setMode('joining');
    setStatusMessage('SEARCHING FOR COMBAT GRID...');
    initSocket(cleanCode, false);
  };

  const copyRoomCode = () => {
    triggerSfx('click');
    navigator.clipboard.writeText(roomCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const shareRoom = () => {
    triggerSfx('click');
    const shareText = `Join my RPS ARENA battle grid! Code: ${roomCode}`;
    if (navigator.share) {
      navigator.share({
        title: 'RPS ARENA Duel',
        text: shareText,
        url: window.location.origin
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Invite link copied to clipboard!');
    }
  };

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
          MULTIPLAYER LOBBY
        </h2>
        <p className="font-orbitron text-[10px] md:text-xs tracking-widest text-cyber-purple font-bold glow-purple">
          CROSS-CHANNEL DUEL GRID SENSORS
        </p>
      </div>

      <div className="w-full max-w-lg z-10">
        {mode === 'selection' && (
          <div className="space-y-6">
            {/* Create Card */}
            <div 
              onClick={handleCreateRoom}
              onMouseEnter={() => triggerSfx('hover')}
              className="glass-panel p-6 rounded-2xl border border-cyber-blue/20 hover:border-cyber-blue/60 hover:shadow-neon-blue cursor-pointer transition-all duration-300 text-center select-none"
            >
              <h3 className="font-orbitron font-black text-2xl text-cyber-blue glow-blue mb-2">CREATE A SECTOR</h3>
              <p className="text-xs text-gray-400 font-semibold leading-relaxed">
                Open a new multiplayer lobby. System generates a 6-digit access code for peers to connect.
              </p>
            </div>

            {/* Join Form Card */}
            <div className="glass-panel p-6 rounded-2xl border border-cyber-purple/20 hover:border-cyber-purple/60 hover:shadow-neon-purple transition-all duration-300">
              <h3 className="font-orbitron font-black text-2xl text-cyber-purple glow-purple text-center mb-4 uppercase">JOIN COORDS</h3>
              <form onSubmit={handleJoinSubmit} className="space-y-4">
                <input 
                  type="text" 
                  value={inputCode} 
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  placeholder="ENTER 6-CHARACTER CODE (e.g. A7X9QK)"
                  className="w-full bg-cyber-darker border border-cyber-purple/40 rounded-xl px-4 py-3 text-center text-cyber-blue font-orbitron font-bold tracking-widest focus:outline-none focus:border-cyber-purple focus:shadow-neon-purple placeholder-gray-600 uppercase"
                />
                <button 
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-cyber-purple to-cyber-blue hover:opacity-90 font-exo font-bold text-sm tracking-widest rounded-xl transition-all duration-200"
                >
                  INITIALIZE CONNECT
                </button>
              </form>
            </div>
          </div>
        )}

        {(mode === 'creating' || mode === 'joining') && (
          <div className="glass-panel p-8 rounded-2xl border border-cyber-blue/30 text-center space-y-6">
            <FaSpinner className="animate-spin text-4xl text-cyber-blue mx-auto" />
            <h3 className="font-orbitron font-black text-xl text-cyber-blue tracking-wide">{statusMessage}</h3>
            <p className="text-xs text-gray-400 font-semibold font-orbitron">ESTABLISHING CRYPTO HANDSHAKE...</p>
          </div>
        )}

        {mode === 'waiting' && (
          <div className="glass-panel p-8 rounded-2xl border border-cyber-blue/30 text-center space-y-6">
            {/* Animated Radar Scanning circles */}
            <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 border border-cyber-blue/20 rounded-full animate-pulse-ring" />
              <div className="absolute w-36 h-36 border border-cyber-blue/40 rounded-full" />
              <div className="absolute w-24 h-24 border border-cyber-blue/60 rounded-full" />
              <div className="absolute inset-0 radar-sweep opacity-30" />
              {/* Center Dot */}
              <div className="w-4 h-4 bg-cyber-blue rounded-full shadow-neon-blue z-10 animate-ping" />
            </div>

            <div className="space-y-2">
              <h3 className="font-orbitron font-black text-xl text-cyber-blue tracking-wide">{statusMessage}</h3>
              {opponentName && opponentName !== 'QUANTUM_BOT' && (
                <div className="text-cyber-green font-bold text-sm tracking-wider animate-pulse">
                  PEER CONNECTED: {opponentName}
                </div>
              )}
            </div>

            {/* Room Code Display Block */}
            <div className="bg-cyber-darker p-4 rounded-xl border border-cyber-blue/20 flex flex-col items-center justify-center space-y-3">
              <span className="text-[10px] text-gray-500 font-bold tracking-widest font-orbitron">SECTOR COORDINATES</span>
              <div className="font-orbitron text-3xl font-black text-white tracking-widest glow-blue">
                {roomCode}
              </div>
              <div className="flex gap-3 w-full">
                <button 
                  onClick={copyRoomCode}
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-cyber-dark border border-cyber-blue/30 rounded-lg text-xs font-bold hover:bg-cyber-blue/10 hover:border-cyber-blue transition-colors text-cyber-blue"
                >
                  <FaCopy /> {isCopied ? 'COPIED!' : 'COPY'}
                </button>
                <button 
                  onClick={shareRoom}
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-cyber-dark border border-cyber-purple/30 rounded-lg text-xs font-bold hover:bg-cyber-purple/10 hover:border-cyber-purple transition-colors text-cyber-purple"
                >
                  <FaShareAlt /> SHARE
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
