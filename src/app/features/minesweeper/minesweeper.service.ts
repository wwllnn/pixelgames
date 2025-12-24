import { Injectable } from '@angular/core';
import { Difficulty } from '../../core/models/game.types';
import { MineCell } from './minesweeper.types';

@Injectable({ providedIn: 'root' })
export class MinesweeperService {
  
  generate(difficulty: Difficulty): MineCell[][] {
    let rows = 9;
    let cols = 9;
    let mineCount = 10;

    switch (difficulty) {
      case 'Easy':
        rows = 10;
        cols = 10;
        mineCount = 5;
        break;
      case 'Medium':
        rows = 14;
        cols = 18;
        mineCount = 10;
        break;
      case 'Hard':
        rows = 16;
        cols = 24;
        mineCount = 20;
        break;
    }
    
    // Init empty board
    let board: MineCell[][] = Array.from({ length: rows }, (_, r) => 
      Array.from({ length: cols }, (_, c) => ({
        row: r, col: c, isMine: false, isRevealed: false, isFlagged: false, neighborCount: 0, isExploded: false, revealDelay: '0ms'
      }))
    );

    // Place Mines
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      if (!board[r][c].isMine) {
        board[r][c].isMine = true;
        minesPlaced++;
      }
    }

    this.calculateNeighbors(board);
    return board;
  }

  // Ensures the first click is safe by moving a mine if necessary
  ensureSafeStart(board: MineCell[][], r: number, c: number): MineCell[][] {
    if (!board[r][c].isMine) return board;

    const rows = board.length;
    const cols = board[0].length;
    const newBoard = board.map(row => row.map(cell => ({...cell})));

    // Find the first safe spot to move the mine to
    let moved = false;
    for(let tr=0; tr<rows; tr++) {
      for(let tc=0; tc<cols; tc++) {
         // Must not be a mine, and must not be the clicked cell
         if (!newBoard[tr][tc].isMine && !(tr === r && tc === c)) {
           newBoard[tr][tc].isMine = true;
           newBoard[r][c].isMine = false;
           moved = true;
           break;
         }
      }
      if (moved) break;
    }

    this.calculateNeighbors(newBoard);
    return newBoard;
  }

  private calculateNeighbors(board: MineCell[][]) {
    const rows = board.length;
    const cols = board[0].length;
    const dirs = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];
    
    for(let r=0; r<rows; r++){
      for(let c=0; c<cols; c++){
        if(board[r][c].isMine) continue;
        let count = 0;
        dirs.forEach(([dr, dc]) => {
          const nr = r + dr, nc = c + dc;
          if(nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].isMine) count++;
        });
        board[r][c].neighborCount = count;
      }
    }
  }
  
  // BFS Reveal for consistent "Wave" effect
  reveal(board: MineCell[][], startR: number, startC: number): MineCell[][] {
    const rows = board.length;
    const cols = board[0].length;

    if (startR < 0 || startR >= rows || startC < 0 || startC >= cols || board[startR][startC].isRevealed || board[startR][startC].isFlagged) return board;

    const queue: {r: number, c: number, depth: number}[] = [{r: startR, c: startC, depth: 0}];
    const visited = new Set<string>();
    visited.add(`${startR},${startC}`);

    while (queue.length > 0) {
      const {r, c, depth} = queue.shift()!;
      const cell = board[r][c];

      cell.isRevealed = true;
      // Stagger animation based on graph distance (wave effect)
      cell.revealDelay = (depth * 40) + 'ms'; 

      if (cell.neighborCount === 0 && !cell.isMine) {
        const dirs = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            const key = `${nr},${nc}`;
            if (!visited.has(key) && !board[nr][nc].isRevealed && !board[nr][nc].isFlagged) {
              visited.add(key);
              queue.push({r: nr, c: nc, depth: depth + 1});
            }
          }
        }
      }
    }
    return board;
  }
}