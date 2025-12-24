import { Injectable, signal } from '@angular/core';
import { Difficulty } from '../models/game.types';

@Injectable({ providedIn: 'root' })
export class GameSettingsService {
  difficulty = signal<Difficulty>('Easy');

  setDifficulty(diff: Difficulty) {
    this.difficulty.set(diff);
  }
}