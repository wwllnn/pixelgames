import { Injectable } from '@angular/core';
import { Letter, LetterState } from './wordle.types';

@Injectable({ providedIn: 'root' })
export class WordleService {

  private readonly words = [
    'PIXEL', 'GAMES', 'RETRO', 'BLOCK', 'CLICK', 'START', 'LEVEL', 'SCORE', 
    'SPACE', 'ALIEN', 'GHOST', 'POWER', 'SUPER', 'WORLD', 'MARIO', 'SONIC',
    'ZELDA', 'TETRIS', 'INPUT', 'LOGIC', 'BOARD', 'QUEST', 'STAGE', 'FINAL',
    'BOSS', 'ITEMS', 'HEART', 'SWORD', 'MAGIC', 'MANA', 'SPEED', 'FRAME'
  ];

  private targetWord = '';

  startNewGame() {
    this.targetWord = this.words[Math.floor(Math.random() * this.words.length)];
    console.log('Target:', this.targetWord); // For debugging
  }

  checkGuess(guess: string): Letter[] {
    const result: Letter[] = guess.split('').map(char => ({ char, state: 'absent' }));
    const targetArr = this.targetWord.split('');
    const guessArr = guess.split('');

    // 1. Check for Correct (Green)
    for (let i = 0; i < 5; i++) {
      if (guessArr[i] === targetArr[i]) {
        result[i].state = 'correct';
        targetArr[i] = ''; // Mark as used
        guessArr[i] = '';
      }
    }

    // 2. Check for Present (Yellow)
    for (let i = 0; i < 5; i++) {
      if (guessArr[i] !== '' && targetArr.includes(guessArr[i])) {
        result[i].state = 'present';
        // Remove the first occurrence of this letter from target to prevent double counting
        const targetIndex = targetArr.indexOf(guessArr[i]);
        targetArr[targetIndex] = ''; 
      }
    }

    return result;
  }

  isValidWord(word: string): boolean {
    // For this simple version, we accept any 5-letter string or check against list.
    // Checking against list is harder without a huge dictionary.
    // Let's just check length for now to keep it "arcade" style fun.
    return word.length === 5;
  }

  getTargetWord(): string {
    return this.targetWord;
  }
}