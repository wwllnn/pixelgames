import { Injectable } from '@angular/core';
import { Difficulty } from '../../core/models/game.types';
import { SudokuCell } from './sudoku.types';

@Injectable({ providedIn: 'root' })
export class SudokuService {
  generate(difficulty: Difficulty): SudokuCell[][] {
    const emptyBoard = Array.from({ length: 9 }, () => Array(9).fill(0));
    const solvedBoard = this.solve(emptyBoard);
    
    // Clues remaining: Easy: ~63, Medium: ~40, Hard: ~25
    let attempts = difficulty === 'Easy' ? 1 : difficulty === 'Medium' ? 10 : 15;
    
    const puzzleBoard = solvedBoard.map(row => [...row]);
    
    while (attempts > 0) {
      let row = Math.floor(Math.random() * 9);
      let col = Math.floor(Math.random() * 9);
      while (puzzleBoard[row][col] === 0) {
        row = Math.floor(Math.random() * 9);
        col = Math.floor(Math.random() * 9);
      }
      puzzleBoard[row][col] = 0;
      attempts--;
    }

    return puzzleBoard.map((r, rIdx) => 
      r.map((val, cIdx) => ({
        row: rIdx,
        col: cIdx,
        value: val === 0 ? null : val,
        solution: solvedBoard[rIdx][cIdx],
        isFixed: val !== 0,
        isError: false,
        notes: []
      }))
    );
  }

  private solve(board: number[][]): number[][] {
    this.fillBoard(board);
    return board;
  }

  private fillBoard(board: number[][]): boolean {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board[row][col] === 0) {
          const nums = this.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
          for (const num of nums) {
            if (this.isValid(board, row, col, num)) {
              board[row][col] = num;
              if (this.fillBoard(board)) return true;
              board[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  private isValid(board: number[][], row: number, col: number, num: number): boolean {
    for (let x = 0; x < 9; x++) if (board[row][x] === num) return false;
    for (let x = 0; x < 9; x++) if (board[x][col] === num) return false;
    const startRow = row - row % 3;
    const startCol = col - col % 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[i + startRow][j + startCol] === num) return false;
      }
    }
    return true;
  }

  private shuffle(array: number[]): number[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
}