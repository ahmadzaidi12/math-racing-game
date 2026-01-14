class Renderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.FINISH_LINE = 1000;

    this.setupCanvas();
    this.carColors = ['#FF4444', '#4444FF'];
    this.animationFrame = null;
  }

  setupCanvas() {
    const container = this.canvas.parentElement;
    this.canvas.width = container.clientWidth;
    this.canvas.height = 400;
    this.width = this.canvas.width;
    this.height = this.canvas.height;
  }

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');

    // Set canvas size
    this.canvas = this.canvas || document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.resizeCanvas();

    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
  }

  drawTrack(canvas, ctx, players, finishLine) {
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw track lanes
    const laneHeight = canvas.height / 3;
    const lane1Y = canvas.height / 3;
    const lane2Y = canvas.height * 2 / 3;

    // Draw track lanes
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 5]);

    // Lane divider
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw finish line
    const finishLineX = canvas.width - 50;
    ctx.strokeStyle = '#ffffff';
    ctx.setLineDash([10, 5]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(finishLineX, 0);
    ctx.lineTo(finishLineX, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw checkered flag pattern at finish line
    ctx.fillStyle = '#000';
    ctx.font = '30px Arial';
    ctx.fillText('🏁', canvas.width - 40, canvas.height / 4);
    ctx.fillText('🏁', canvas.width - 40, canvas.height * 0.75);
  }

  drawCar(x, y, color, isCurrentPlayer = false) {
    const ctx = this.ctx;

    // Car body
    ctx.fillStyle = color;
    ctx.fillRect(x - 20, y - 10, 40, 20);

    // Car windows
    ctx.fillStyle = '#333';
    ctx.fillRect(x - 10, y - 8, 8, 6);
    ctx.fillRect(x + 5, y - 8, 6, 6);

    // Wheels
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(x - 15, y + 15, 5, 0, Math.PI * 2);
    ctx.arc(x + 15, y + 15, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawFinishLine() {
    const x = this.trackLength;
    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = 3;

    // Checkered pattern
    for (let i = 0; i < 10; i++) {
      this.ctx.fillStyle = i % 2 === 0 ? '#000' : '#fff';
      this.ctx.fillRect(x, this.trackY1 + i * 5, 10, 5);
      this.ctx.fillRect(x, this.trackY2 + i * 10, 10, 50);
    }
  }

  drawFinishLine() {
    const finishX = (this.FINISH_LINE / 1000) * this.canvas.width;

    // Checkered pattern
    this.ctx.fillStyle = '#000';
    for (let i = 0; i < 10; i++) {
      const y = i * 10;
      this.ctx.fillRect(finishX, y, 10, 10);
      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(finishX + 10, y, 10, 10);
    }
  }

  drawCar(x, y, color, name) {
    const ctx = this.ctx;

    // Car body
    ctx.fillStyle = color;
    ctx.fillRect(x - 30, y - 10, 60, 20);

    // Car windows
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(x - 15, y - 8, 10, 8);
    ctx.fillRect(x + 5, y - 8, 10, 8);

    // Wheels
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(x - 15, y + 12, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 15, y + 12, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFinishLine() {
    const { ctx, canvas } = this;
    const finishX = this.trackPadding + this.trackWidth;

    ctx.fillStyle = '#000';
    ctx.fillRect(finishX - 5, 50, 10, this.canvas.height - 150);

    // Checkered flag pattern
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 10; i++) {
      if (i % 2 === 0) {
        ctx.fillRect(finishX - 5, i * 20, 10, 20);
      }
    }
  }

  drawCar(x, y, color, isPlayer) {
    const ctx = this.ctx;

    // Car body
    ctx.fillStyle = color;
    ctx.fillRect(x - 20, y - 10, 40, 20);

    // Car top
    ctx.fillStyle = isPlayer ? '#4a90e2' : '#e74c3c';
    ctx.fillRect(x - 15, y - 15, 30, 15);

    // Wheels
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(x - 15, y + 15, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 15, y + 15, 5, 0, Math.PI * 2);
    ctx.fill();

    // Window
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(x + 5, y - 15, 30, 10);

    ctx.restore();
  }

  drawCheckeredFlag(x, y) {
    const size = 60;
    const squareSize = 10;

    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        this.ctx.fillStyle = (row + col) % 2 === 0 ? '#000' : '#fff';
        this.ctx.fillRect(x + col * squareSize, y + row * squareSize, squareSize, squareSize);
      }
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
