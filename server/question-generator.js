class QuestionGenerator {
  constructor() {
    this.questionId = 0;
  }

  generate(difficulty = 'medium') {
    this.questionId++;

    switch(difficulty) {
      case 'easy':
        return this.generateEasy();
      case 'medium':
        return this.generateMedium();
      case 'hard':
        return this.generateHard();
      default:
        return this.generateMedium();
    }
  }

  generateEasy() {
    const operations = [
      () => {
        // Single digit multiplication
        const a = this.randomInt(2, 9);
        const b = this.randomInt(2, 9);
        return {
          text: `${a} × ${b}`,
          answer: a * b
        };
      },
      () => {
        // Two digit addition
        const a = this.randomInt(10, 99);
        const b = this.randomInt(10, 99);
        return {
          text: `${a} + ${b}`,
          answer: a + b
        };
      },
      () => {
        // Single digit addition
        const a = this.randomInt(5, 20);
        const b = this.randomInt(5, 20);
        return {
          text: `${a} + ${b}`,
          answer: a + b
        };
      }
    ];

    const op = operations[Math.floor(Math.random() * operations.length)]();
    return {
      id: this.questionId,
      text: op.text,
      answer: op.answer,
      difficulty: 'easy'
    };
  }

  generateMedium() {
    const operations = [
      () => {
        // Two digit multiplication
        const a = this.randomInt(10, 25);
        const b = this.randomInt(2, 12);
        return {
          text: `${a} × ${b}`,
          answer: a * b
        };
      },
      () => {
        // Three digit addition
        const a = this.randomInt(100, 999);
        const b = this.randomInt(100, 999);
        return {
          text: `${a} + ${b}`,
          answer: a + b
        };
      },
      () => {
        // Two operations
        const a = this.randomInt(5, 15);
        const b = this.randomInt(2, 9);
        const c = this.randomInt(10, 50);
        return {
          text: `${a} × ${b} + ${c}`,
          answer: a * b + c
        };
      }
    ];

    const op = operations[Math.floor(Math.random() * operations.length)]();
    return {
      id: this.questionId,
      text: op.text,
      answer: op.answer,
      difficulty: 'medium'
    };
  }

  generateHard() {
    const operations = [
      () => {
        // Large multiplication
        const a = this.randomInt(50, 150);
        const b = this.randomInt(10, 25);
        return {
          text: `${a} × ${b}`,
          answer: a * b
        };
      },
      () => {
        // Multi-step with subtraction
        const a = this.randomInt(10, 25);
        const b = this.randomInt(5, 15);
        const c = this.randomInt(20, 100);
        return {
          text: `${a} × ${b} - ${c}`,
          answer: a * b - c
        };
      },
      () => {
        // Complex addition and multiplication
        const a = this.randomInt(15, 30);
        const b = this.randomInt(3, 12);
        const c = this.randomInt(50, 200);
        return {
          text: `${a} × ${b} + ${c}`,
          answer: a * b + c
        };
      }
    ];

    const op = operations[Math.floor(Math.random() * operations.length)]();
    return {
      id: this.questionId,
      text: op.text,
      answer: op.answer,
      difficulty: 'hard'
    };
  }

  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  getRandomDifficulty() {
    const difficulties = ['easy', 'medium', 'hard'];
    const weights = [0.3, 0.5, 0.2]; // 30% easy, 50% medium, 20% hard

    const random = Math.random();
    let sum = 0;

    for (let i = 0; i < weights.length; i++) {
      sum += weights[i];
      if (random < sum) {
        return difficulties[i];
      }
    }

    return 'medium';
  }
}

module.exports = QuestionGenerator;
