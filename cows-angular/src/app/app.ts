import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from './game.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  guess = '';
  message = '';
  messageType: 'error' | 'info' | 'success' | '' = '';

  constructor(public game: GameService) {}

  onCheck(): void {
    const value = this.guess.trim();
    const res = this.game.makeGuess(value);

    this.message = res.message;
    this.messageType = res.type;

    // Очищаем поле после любой проверки, кроме ошибки ввода
    if (res.type !== 'error') {
      this.guess = '';
    }
  }

  onNewGame(): void {
    this.game.startNewGame();
    this.guess = '';
    this.message = 'Новая игра! Введите 4 цифры.';
    this.messageType = 'info';
  }
}