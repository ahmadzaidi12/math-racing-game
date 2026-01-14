class Game {
  constructor() {
    this.socket = io();
    this.sessionId = null;
    this.playerId = null;
    this.playerName = null;
    this.currentQuestion = null;
    this.gameState = null;
    this.renderer = null;
    this.FINISH_LINE = 1000;

    this.init();
    this.setupSocketListeners();
  }

  init() {
    // Get DOM elements
    this.screens = {
      lobby: document.getElementById('lobby-screen'),
      waiting: document.getElementById('waiting-screen'),
      countdown: document.getElementById('countdown-screen'),
      game: document.getElementById('game-screen'),
      gameover: document.getElementById('gameover-screen')
    };

    // Setup event listeners
    document.getElementById('create-btn').addEventListener('click', () => this.createGame());
    document.getElementById('join-btn').addEventListener('click', () => this.joinGame());
    document.getElementById('submit-btn').addEventListener('click', () => this.submitAnswer());
    document.getElementById('play-again-btn').addEventListener('click', () => this.playAgain());

    // Allow Enter key to submit answer
    document.getElementById('answer-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.submitAnswer();
      }
    });

    // Allow Enter key in lobby
    document.getElementById('create-name').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.createGame();
      }
    });

    const sessionCodeInput = document.getElementById('session-code');
    sessionCodeInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.joinGame();
      }
    });

    // Auto-uppercase session code as user types
    sessionCodeInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.toUpperCase();
    });

    // Initialize renderer
    this.renderer = new Renderer('game-canvas');
  }

  setupSocketListeners() {
    // Session created
    this.socket.on('session-created', (data) => {
      console.log('Session created:', data);
      this.sessionId = data.sessionId;
      this.playerId = data.player.id;
      this.gameState = data.session;
      this.showWaitingScreen();
    });

    // Session joined
    this.socket.on('session-joined', (data) => {
      console.log('Session joined:', data);
      this.sessionId = data.sessionId;
      this.playerId = data.player.id;
      this.gameState = data.session;
      this.showWaitingScreen();
    });

    // Join error
    this.socket.on('join-error', (data) => {
      this.showError(data.error + ' - Please check the code and try again');
      this.showScreen('lobby');
    });

    // Player joined
    this.socket.on('player-joined', (data) => {
      console.log('Player joined:', data);
      this.gameState = data.session;
      this.updateWaitingScreen();
    });

    // Countdown
    this.socket.on('countdown', (data) => {
      this.showCountdown(data.count);
    });

    // Game started
    this.socket.on('game-started', (data) => {
      console.log('Game started:', data);
      this.gameState = data;
      this.showGameScreen();
      this.startGameLoop();
    });

    // New question
    this.socket.on('question', (data) => {
      console.log('New question:', data);
      this.currentQuestion = data.question;
      this.displayQuestion(data.question);
    });

    // Answer result
    this.socket.on('answer-result', (data) => {
      console.log('Answer result:', data);
      this.showFeedback(data.isCorrect, data.speed);
      this.currentQuestion = data.question;
      this.displayQuestion(data.question);
    });

    // Game update
    this.socket.on('game-update', (data) => {
      this.gameState = data;
      this.updateGameUI();
    });

    // Game finished
    this.socket.on('game-finished', (data) => {
      console.log('Game finished:', data);
      this.showGameOver(data.winner);
    });

    // Player left
    this.socket.on('player-left', (data) => {
      console.log('Player left:', data);
      this.gameState = data.session;

      if (this.gameState.status === 'waiting') {
        this.updateWaitingScreen();
      } else if (this.gameState.status === 'active') {
        alert('Other player disconnected. Returning to lobby.');
        this.playAgain();
      }
    });
  }

  createGame() {
    const nameInput = document.getElementById('create-name');
    const name = nameInput.value.trim();

    if (!name) {
      this.showError('Please enter your name');
      return;
    }

    this.playerName = name;
    this.socket.emit('create-session', { playerName: name });
  }

  joinGame() {
    const nameInput = document.getElementById('join-name');
    const codeInput = document.getElementById('session-code');
    const name = nameInput.value.trim();
    const code = codeInput.value.trim().toUpperCase();

    if (!name) {
      this.showError('Please enter your name');
      return;
    }

    if (!code) {
      this.showError('Please enter session code');
      return;
    }

    this.playerName = name;
    this.socket.emit('join-session', {
      sessionId: code,
      playerName: name
    });
  }

  submitAnswer() {
    const input = document.getElementById('answer-input');
    const answer = input.value.trim();

    if (!answer) {
      return;
    }

    this.socket.emit('submit-answer', {
      sessionId: this.sessionId,
      answer: parseInt(answer)
    });

    input.value = '';
    input.focus();
  }

  showScreen(screenName) {
    Object.values(this.screens).forEach(screen => {
      screen.classList.remove('active');
    });
    this.screens[screenName].classList.add('active');
  }

  showWaitingScreen() {
    document.getElementById('session-code-display').textContent = this.sessionId;
    this.updateWaitingScreen();
    this.showScreen('waiting');
  }

  updateWaitingScreen() {
    const playerCards = document.querySelectorAll('#players-waiting .player-card');

    if (this.gameState && this.gameState.players) {
      this.gameState.players.forEach((player, index) => {
        if (playerCards[index]) {
          playerCards[index].querySelector('.player-name').textContent = player.name;
          playerCards[index].classList.add('filled');
        }
      });
    }
  }

  showCountdown(count) {
    const countdownElement = document.getElementById('countdown-number');
    countdownElement.textContent = count === 0 ? 'GO!' : count;
    this.showScreen('countdown');
  }

  showGameScreen() {
    this.showScreen('game');
    setTimeout(() => {
      this.renderer.setupCanvas();
      document.getElementById('answer-input').focus();
    }, 100);
  }

  displayQuestion(question) {
    if (!question) return;

    document.getElementById('question-text').textContent = question.text;

    // Add difficulty indicator
    const questionElement = document.getElementById('question-text');
    questionElement.className = 'question-text ' + question.difficulty;
  }

  showFeedback(isCorrect, speed) {
    const feedback = document.getElementById('feedback');
    feedback.textContent = isCorrect ? `✓ Correct! +${speed} speed` : '✗ Wrong answer!';
    feedback.className = 'feedback ' + (isCorrect ? 'correct' : 'wrong');

    setTimeout(() => {
      feedback.textContent = '';
      feedback.className = 'feedback';
    }, 1500);
  }

  updateGameUI() {
    if (!this.gameState || !this.gameState.players) return;

    // Update player stats
    this.gameState.players.forEach((player, index) => {
      const prefix = index === 0 ? 'p1' : 'p2';
      const speedEl = document.getElementById(`${prefix}-speed`);
      const scoreEl = document.getElementById(`${prefix}-score`);

      if (speedEl) speedEl.textContent = player.currentSpeed;
      if (scoreEl) scoreEl.textContent = player.score;

      // Update player names
      const nameTag = document.querySelectorAll('.player-name-tag')[index];
      if (nameTag) {
        nameTag.textContent = player.name + (player.id === this.playerId ? ' (You)' : '');
      }
    });

    // Render track and cars
    this.renderGame();
  }

  startGameLoop() {
    this.gameLoop = setInterval(() => {
      this.renderGame();
    }, 100);
  }

  renderGame() {
    if (!this.gameState || !this.gameState.players || this.gameState.players.length < 2) {
      return;
    }

    const canvas = this.renderer.canvas;
    const ctx = this.renderer.ctx;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    ctx.fillStyle = '#2a2a3e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw track lanes
    const laneHeight = canvas.height / 2;

    // Lane 1
    ctx.fillStyle = '#3a3a4e';
    ctx.fillRect(0, 0, canvas.width, laneHeight - 5);

    // Lane 2
    ctx.fillStyle = '#3a3a4e';
    ctx.fillRect(0, laneHeight + 5, canvas.width, laneHeight - 5);

    // Draw lane divider
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([20, 10]);
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw finish line
    const finishX = canvas.width - 50;
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(finishX, 0);
    ctx.lineTo(finishX, canvas.height);
    ctx.stroke();

    // Draw checkered pattern
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#000' : '#fff';
      ctx.fillRect(finishX - 10, i * (canvas.height / 8), 10, canvas.height / 8);
    }

    // Calculate car positions on screen
    const trackLength = canvas.width - 100;
    const player1 = this.gameState.players[0];
    const player2 = this.gameState.players[1];

    const p1X = 50 + (player1.position / this.FINISH_LINE) * trackLength;
    const p2X = 50 + (player2.position / this.FINISH_LINE) * trackLength;

    const p1Y = laneHeight / 2;
    const p2Y = laneHeight + (laneHeight / 2);

    // Draw cars
    this.drawCar(ctx, p1X, p1Y, '#FF4444', player1.id === this.playerId);
    this.drawCar(ctx, p2X, p2Y, '#4444FF', player2.id === this.playerId);

    // Draw progress indicators
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${Math.round(player1.position / this.FINISH_LINE * 100)}%`, p1X - 15, p1Y - 30);
    ctx.fillText(`${Math.round(player2.position / this.FINISH_LINE * 100)}%`, p2X - 15, p2Y + 50);
  }

  drawCar(ctx, x, y, color, isCurrentPlayer) {
    // Car body
    ctx.fillStyle = color;
    ctx.fillRect(x - 25, y - 15, 50, 30);

    // Car roof
    ctx.fillStyle = isCurrentPlayer ? '#FFD700' : color;
    ctx.fillRect(x - 15, y - 25, 30, 15);

    // Windows
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(x - 12, y - 22, 10, 10);
    ctx.fillRect(x + 2, y - 22, 10, 10);

    // Wheels
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(x - 18, y + 18, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 18, y + 18, 6, 0, Math.PI * 2);
    ctx.fill();

    // Highlight for current player
    if (isCurrentPlayer) {
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 28, y - 28, 56, 46);
    }
  }

  showGameOver(winner) {
    clearInterval(this.gameLoop);

    const announcement = document.getElementById('winner-announcement');
    const stats = document.getElementById('final-stats');

    if (winner.id === this.playerId) {
      announcement.innerHTML = '<h2>🎉 You Won! 🎉</h2>';
    } else {
      announcement.innerHTML = `<h2>${winner.name} Won!</h2>`;
    }

    // Display final stats
    let statsHTML = '<div class="stats-grid">';
    this.gameState.players.forEach(player => {
      statsHTML += `
        <div class="player-final-stats">
          <h3>${player.name}</h3>
          <p>Score: ${player.score}</p>
          <p>Correct: ${player.correctAnswers}</p>
          <p>Wrong: ${player.wrongAnswers}</p>
          <p>Final Position: ${Math.round(player.position / this.FINISH_LINE * 100)}%</p>
        </div>
      `;
    });
    statsHTML += '</div>';
    stats.innerHTML = statsHTML;

    this.showScreen('gameover');
  }

  showError(message) {
    const errorEl = document.getElementById('error-message');
    errorEl.textContent = message;
    errorEl.style.display = 'block';

    setTimeout(() => {
      errorEl.style.display = 'none';
    }, 3000);
  }

  playAgain() {
    location.reload();
  }
}

// Start the game when page loads
window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
