import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // Allow all origins for easy staging/local development
    methods: ['GET', 'POST']
  }
});

// In-memory rooms manager
// Structure:
// rooms[roomCode] = {
//   roomCode: string,
//   players: [ { id: string, name: string, isHost: boolean, move: string | null } ]
// }
const rooms = new Map();

io.on('connection', (socket) => {
  console.log('User connected to socket:', socket.id);

  // 1. Join or Create Room
  socket.on('joinRoom', ({ roomCode, name, isHost }) => {
    const code = roomCode.toUpperCase();
    
    if (isHost) {
      // Create new room if host
      rooms.set(code, {
        roomCode: code,
        players: [{ id: socket.id, name, isHost: true, move: null }]
      });
      socket.join(code);
      socket.emit('roomCreated', code);
      console.log(`Room created by host: ${code} - Player: ${name}`);
    } else {
      // Try to join room as guest
      const room = rooms.get(code);
      if (!room) {
        socket.emit('error', 'Combat sector coordinates not found.');
        return;
      }

      if (room.players.length >= 2) {
        socket.emit('error', 'Combat sector is already at maximum capacity.');
        return;
      }

      // Add guest player
      room.players.push({ id: socket.id, name, isHost: false, move: null });
      socket.join(code);
      
      socket.emit('roomJoined', { players: room.players });
      // Notify the host
      socket.to(code).emit('playerJoined', { name });
      console.log(`Player ${name} joined room ${code}`);
    }
  });

  // 2. Rejoin active game (e.g. page refreshes or battle updates)
  socket.on('rejoinRoom', ({ roomCode, name }) => {
    const code = roomCode.toUpperCase();
    const room = rooms.get(code);
    if (room) {
      const existingIdx = room.players.findIndex(p => p.name === name);
      if (existingIdx !== -1) {
        room.players[existingIdx].id = socket.id; // Update socket id
      }
      socket.join(code);
    }
  });

  // 3. Make battle choice
  socket.on('makeMove', ({ roomCode, name, move }) => {
    const code = roomCode.toUpperCase();
    const room = rooms.get(code);
    if (!room) return;

    const player = room.players.find(p => p.name === name);
    if (player) {
      player.move = move;
      console.log(`Move registered in ${code} - ${name}: ${move}`);
    }

    // Inform other player that move has been received
    socket.to(code).emit('opponentMoved');

    // If both players have moved, resolve the outcome
    const p1 = room.players[0];
    const p2 = room.players[1];

    if (p1 && p2 && p1.move && p2.move) {
      const moves = {
        host: p1.isHost ? p1.move : p2.move,
        guest: !p1.isHost ? p1.move : p2.move
      };

      const winner = getWinner(moves.host, moves.guest);
      
      // Send result back to room
      io.to(code).emit('roundCompleted', { winner, moves });
      console.log(`Round completed in ${code}. Winner: ${winner}. Moves: Host(${moves.host}) vs Guest(${moves.guest})`);
      
      // Reset moves for next round
      p1.move = null;
      p2.move = null;
    }
  });

  // 4. Handle Disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    for (const [code, room] of rooms.entries()) {
      const idx = room.players.findIndex(p => p.id === socket.id);
      if (idx !== -1) {
        const disconnectedPlayer = room.players[idx];
        room.players.splice(idx, 1);
        
        if (room.players.length === 0) {
          rooms.delete(code);
          console.log(`Room ${code} deleted (empty)`);
        } else {
          // Notify remaining player
          socket.to(code).emit('error', `${disconnectedPlayer.name} has left the battle arena.`);
          console.log(`Player ${disconnectedPlayer.name} left room ${code}. Remaining player notified.`);
        }
        break;
      }
    }
  });
});

// Helper to determine winner based on standard RPS rules
// Returns 'host', 'guest', or 'draw'
function getWinner(hostMove, guestMove) {
  if (hostMove === guestMove) return 'draw';
  
  if (
    (hostMove === 'rock' && guestMove === 'scissors') ||
    (hostMove === 'paper' && guestMove === 'rock') ||
    (hostMove === 'scissors' && guestMove === 'paper')
  ) {
    return 'host';
  }
  return 'guest';
}

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
