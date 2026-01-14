const QuestionGenerator = require('./question-generator');

class GameManager {
  constructor() {
    this.sessions = new Map();
    this.questionGenerator = new QuestionGenerator();
    this.FINISH_LINE = 1000;
    this.BASE_SPEED = 10;
  }

  createSession(sessionId) {
    const session = {
      id: sessionId,
      players: [],
      status: 'waiting',
      startTime: null,
      winner: null,
      createdAt: Date.now()
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  joinSession(sessionId, playerId, playerName) {
    const session = this.sessions.get(sessionId);

    if (!session) {
      return { success: false, error: 'Session not found' };
    }

    if (session.players.length >= 2) {
      return { success: false, error: 'Session is full' };
    }

    if (session.status !== 'waiting') {
      return { success: false, error: 'Game already started' };
    }

    // Check if player already in session
    const existingPlayer = session.players.find(p => p.id === playerId);
    if (existingPlayer) {
      return { success: true, session, player: existingPlayer };
    }

    const player = {
      id: playerId,
      name: playerName,
      position: 0,
      currentSpeed: 0,
      score: 0,
      currentQuestion: null,
      questionStartTime: null,
      correctAnswers: 0,
      wrongAnswers: 0
    };

    session.players.push(player);

    return { success: true, session, player };
  }

  startGame(sessionId) {
    const session = this.sessions.get(sessionId);

    if (!session) {
      return { success: false, error: 'Session not found' };
    }

    if (session.players.length !== 2) {
      return { success: false, error: 'Need 2 players to start' };
    }

    session.status = 'active';
    session.startTime = Date.now();

    // Give each player their first question
    session.players.forEach(player => {
      this.assignNewQuestion(player);
    });

    return { success: true, session };
  }

  assignNewQuestion(player) {
    const difficulty = this.questionGenerator.getRandomDifficulty();
    player.currentQuestion = this.questionGenerator.generate(difficulty);
    player.questionStartTime = Date.now();
  }

  submitAnswer(sessionId, playerId, answer) {
    const session = this.sessions.get(sessionId);

    if (!session || session.status !== 'active') {
      return { success: false, error: 'Invalid session or game not active' };
    }

    const player = session.players.find(p => p.id === playerId);

    if (!player || !player.currentQuestion) {
      return { success: false, error: 'Player or question not found' };
    }

    const responseTime = (Date.now() - player.questionStartTime) / 1000;
    const isCorrect = parseInt(answer) === player.currentQuestion.answer;

    // Calculate speed based on correctness and response time
    const speed = this.calculateSpeed(
      isCorrect,
      player.currentQuestion.difficulty,
      responseTime
    );

    if (isCorrect) {
      player.correctAnswers++;
      player.score += this.getScoreForDifficulty(player.currentQuestion.difficulty);
      player.currentSpeed = speed;
    } else {
      player.wrongAnswers++;
      player.currentSpeed = Math.max(0, player.currentSpeed - 20); // Penalty for wrong answer
    }

    // Update position based on speed
    player.position += speed;

    // Check for winner
    if (player.position >= this.FINISH_LINE && !session.winner) {
      session.winner = player;
      session.status = 'finished';
    }

    // Assign new question
    this.assignNewQuestion(player);

    return {
      success: true,
      isCorrect,
      speed,
      player,
      session
    };
  }

  calculateSpeed(isCorrect, difficulty, responseTime) {
    if (!isCorrect) {
      return 0;
    }

    const difficultyMultiplier = {
      'easy': 1,
      'medium': 2,
      'hard': 3
    };

    const multiplier = difficultyMultiplier[difficulty] || 1;

    // Speed calculation: faster response = higher speed
    // Diminishing returns for very fast responses
    const timeBonus = Math.max(0, 10 - responseTime);
    const speed = this.BASE_SPEED + (multiplier * 20) + (timeBonus * 5);

    return Math.round(speed);
  }

  getScoreForDifficulty(difficulty) {
    const scores = {
      'easy': 10,
      'medium': 25,
      'hard': 50
    };
    return scores[difficulty] || 10;
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  removePlayer(sessionId, playerId) {
    const session = this.sessions.get(sessionId);

    if (!session) {
      return;
    }

    session.players = session.players.filter(p => p.id !== playerId);

    // Clean up empty sessions
    if (session.players.length === 0) {
      this.sessions.delete(sessionId);
    }
  }

  getGameState(sessionId) {
    const session = this.sessions.get(sessionId);

    if (!session) {
      return null;
    }

    return {
      status: session.status,
      players: session.players.map(p => ({
        id: p.id,
        name: p.name,
        position: p.position,
        currentSpeed: p.currentSpeed,
        score: p.score,
        correctAnswers: p.correctAnswers,
        wrongAnswers: p.wrongAnswers
      })),
      winner: session.winner ? {
        id: session.winner.id,
        name: session.winner.name
      } : null
    };
  }
}

module.exports = GameManager;
