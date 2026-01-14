const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const GameManager = require('./game-manager');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const gameManager = new GameManager();

const PORT = process.env.PORT || 3000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  // Create a new game session
  socket.on('create-session', (data) => {
    const { playerName } = data;
    const sessionId = generateSessionId();
    const session = gameManager.createSession(sessionId);

    // Join the session
    const result = gameManager.joinSession(sessionId, socket.id, playerName);

    if (result.success) {
      socket.join(sessionId);
      socket.emit('session-created', {
        sessionId,
        player: result.player,
        session: gameManager.getGameState(sessionId)
      });

      // Notify room about player joining
      io.to(sessionId).emit('player-joined', {
        player: {
          id: result.player.id,
          name: result.player.name
        },
        session: gameManager.getGameState(sessionId)
      });

      console.log(`Session created: ${sessionId} by ${playerName}`);
    }
  });

  // Join an existing session
  socket.on('join-session', (data) => {
    const { sessionId, playerName } = data;
    console.log(`${playerName} attempting to join session: ${sessionId}`);
    console.log(`Available sessions: ${Array.from(gameManager.sessions.keys()).join(', ')}`);

    const result = gameManager.joinSession(sessionId, socket.id, playerName);

    if (result.success) {
      socket.join(sessionId);
      socket.emit('session-joined', {
        sessionId,
        player: result.player,
        session: gameManager.getGameState(sessionId)
      });

      // Notify room about player joining
      io.to(sessionId).emit('player-joined', {
        player: {
          id: result.player.id,
          name: result.player.name
        },
        session: gameManager.getGameState(sessionId)
      });

      console.log(`${playerName} successfully joined session: ${sessionId}`);

      // If 2 players, auto-start countdown after a brief delay
      const session = gameManager.getSession(sessionId);
      if (session && session.players.length === 2) {
        console.log(`Both players ready. Starting countdown for session: ${sessionId}`);
        // Small delay to ensure both clients are ready
        setTimeout(() => {
          startCountdown(sessionId);
        }, 500);
      }
    } else {
      console.log(`Join failed for ${playerName}: ${result.error}`);
      socket.emit('join-error', { error: result.error });
    }
  });

  // Submit answer
  socket.on('submit-answer', (data) => {
    const { sessionId, answer } = data;
    const result = gameManager.submitAnswer(sessionId, socket.id, answer);

    if (result.success) {
      // Send feedback to the player
      socket.emit('answer-result', {
        isCorrect: result.isCorrect,
        speed: result.speed,
        question: result.player.currentQuestion
      });

      // Broadcast updated game state to all players in the session
      io.to(sessionId).emit('game-update', gameManager.getGameState(sessionId));

      // If game finished, notify all
      if (result.session.status === 'finished') {
        io.to(sessionId).emit('game-finished', {
          winner: result.session.winner
        });
        console.log(`Game finished in session ${sessionId}. Winner: ${result.session.winner.name}`);
      }
    } else {
      socket.emit('answer-error', { error: result.error });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);

    // Find and remove player from all sessions
    gameManager.sessions.forEach((session, sessionId) => {
      const player = session.players.find(p => p.id === socket.id);

      if (player) {
        gameManager.removePlayer(sessionId, socket.id);

        // Notify other players
        io.to(sessionId).emit('player-left', {
          playerId: socket.id,
          session: gameManager.getGameState(sessionId)
        });
      }
    });
  });
});

// Start countdown before game begins
function startCountdown(sessionId) {
  const session = gameManager.getSession(sessionId);

  if (!session) {
    console.error(`Cannot start countdown: session ${sessionId} not found`);
    return;
  }

  if (session.players.length !== 2) {
    console.error(`Cannot start countdown: session ${sessionId} needs 2 players`);
    return;
  }

  let count = 3;

  const countdownInterval = setInterval(() => {
    io.to(sessionId).emit('countdown', { count });

    if (count === 0) {
      clearInterval(countdownInterval);

      // Start the game
      const result = gameManager.startGame(sessionId);

      if (result.success) {
        // Send initial questions to each player
        result.session.players.forEach(player => {
          io.to(player.id).emit('question', {
            question: player.currentQuestion
          });
        });

        // Notify game started
        io.to(sessionId).emit('game-started', gameManager.getGameState(sessionId));
        console.log(`Game started in session: ${sessionId}`);
      } else {
        console.error(`Failed to start game in session ${sessionId}: ${result.error}`);
        io.to(sessionId).emit('game-error', { error: 'Failed to start game' });
      }
    }

    count--;
  }, 1000);
}

// Generate random session ID (4 characters, no confusing chars)
function generateSessionId() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Removed 0,O,1,I to avoid confusion
  let id = '';
  for (let i = 0; i < 4; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

// Start server
server.listen(PORT, () => {
  console.log(`Math Racing Game server running on http://localhost:${PORT}`);
});
