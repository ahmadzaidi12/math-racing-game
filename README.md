# Math Racing Game

A multiplayer math racing game where two players compete by solving math problems. The faster and more accurately you solve problems, the faster your car goes!

## Features

- Real-time multiplayer gameplay
- Three difficulty levels (Easy, Medium, Hard)
- Speed-based racing mechanics
- Beautiful UI with Canvas rendering
- Session-based room system
- Live game statistics

## Game Mechanics

### Speed Calculation
- Your car's speed increases with correct answers
- Speed bonus based on:
  - Question difficulty (Easy: 1x, Medium: 2x, Hard: 3x)
  - Response time (faster = higher speed)
- Wrong answers slow you down

### Question Types
- **Easy**: Single digit multiplication (3×4), two-digit addition
- **Medium**: Two-digit multiplication (12×15), multi-step problems
- **Hard**: Large multiplications (145×23), complex multi-step problems

## Installation

1. Navigate to the project directory:
```bash
cd math-racing-game
```

2. Install dependencies:
```bash
npm install
```

## Running the Game

1. Start the server:
```bash
npm start
```

Or use nodemon for development:
```bash
npm run dev
```

2. Open your browser and go to:
```
http://localhost:3000
```

3. To play with someone:
   - Player 1: Click "Create Game" and share the session code
   - Player 2: Enter the session code and click "Join Game"
   - Game starts automatically when both players join!

## Project Structure

```
math-racing-game/
├── server/
│   ├── index.js              # Main server with Express & Socket.io
│   ├── game-manager.js       # Game session management
│   └── question-generator.js # Math question generator
├── public/
│   ├── index.html           # Main HTML structure
│   ├── game.js              # Client-side game logic
│   ├── renderer.js          # Canvas rendering
│   └── styles.css           # Styling
├── package.json
└── README.md
```

## How to Play

1. **Create or Join**: One player creates a game and shares the code, the other joins
2. **Countdown**: A 3-second countdown starts when both players are ready
3. **Race**: Solve math problems as quickly as possible
4. **Win**: First player to reach the finish line (1000 units) wins!

## Tips

- Focus on accuracy first - wrong answers slow you down
- Harder questions give more speed boost
- Type your answer and press Enter to submit quickly

## Technologies Used

- **Backend**: Node.js, Express, Socket.io
- **Frontend**: Vanilla JavaScript, HTML5 Canvas
- **Real-time Communication**: WebSockets via Socket.io

## Port Configuration

Default port is 3000. To change it, set the PORT environment variable:
```bash
PORT=8080 npm start
```

Enjoy racing! 🏎️
