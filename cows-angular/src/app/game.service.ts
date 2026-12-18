import { Injectable } from '@angular/core';

export interface Attempt {
  guess: string;
  bulls: number;
  cows: number;
}

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private secret = '';
  history: Attempt[] = [];
  attempts = 0;
  isFinished = false;

  constructor() {
    this.startNewGame();
  }

  startNewGame(): void {
    this.secret = this.generateSecret();
    this.history = [];
    this.attempts = 0;
    this.isFinished = false;
  }

  private generateSecret(): string {
    const digits = ['0','1','2','3','4','5','6','7','8','9'];
    digits.sort(() => Math.random() - 0.5);
    return digits.slice(0, 4).join('');
  }

  validateInput(value: string): string | null {
    if (!value) return 'Введите 4 цифры';
    if (!/^\d+$/.test(value)) return 'Разрешены только цифры';
    if (value.length !== 4) return 'Нужно ровно 4 цифры';
    if (new Set(value).size !== 4) return 'Цифры не должны повторяться';
    return null;
  }

  countBullsAndCows(guess: string): { bulls: number; cows: number } {
    let bulls = 0, cows = 0;
    for (let i = 0; i < 4; i++) {
      if (guess[i] === this.secret[i]) bulls++;
      else if (this.secret.includes(guess[i])) cows++;
    }
    return { bulls, cows };
  }

  makeGuess(value: string): { message: string; type: 'error' | 'info' | 'success' } {
    if (this.isFinished) {
      return { message: 'Игра окончена. Начните новую.', type: 'info' };
    }

    const error = this.validateInput(value);
    if (error) {
      return { message: error, type: 'error' };
    }

    const result = this.countBullsAndCows(value);
    this.history.push({ guess: value, bulls: result.bulls, cows: result.cows });
    this.attempts++;

    if (result.bulls === 4) {
      this.isFinished = true;
      return {
        message: `Победа! Угадано за ${this.attempts} попыток.`,
        type: 'success'
      };
    }

    return {
      message: `${value} → ${result.bulls} бык(а), ${result.cows} коров(а)`,
      type: 'info'
    };
  }
}