import { Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    title: 'Pixel Arcade' 
  },
  { 
    path: 'sudoku', 
    loadComponent: () => import('./features/sudoku/sudoku.component').then(m => m.SudokuComponent),
    title: 'Sudoku' 
  },
  { 
    path: 'minesweeper', 
    loadComponent: () => import('./features/minesweeper/minesweeper.component').then(m => m.MinesweeperComponent),
    title: 'Minesweeper' 
  },
  { 
    path: 'wordle', 
    loadComponent: () => import('./features/wordle/wordle.component').then(m => m.WordleComponent),
    title: 'Wordle' 
  },
  { 
    path: 'solitaire', 
    loadComponent: () => import('./features/solitaire/solitaire.component').then(m => m.SolitaireComponent),
    title: 'Solitaire' 
  },
  {
    path: 'game-2048',
    loadComponent: () => import('./features/game-2048/game-2048.component').then(m => m.Game2048Component),
    title: '2048'
  },
  {
    path: 'typeracer',
    loadComponent: () => import('./features/typeracer/typeracer.component').then(m => m.TypeRacerComponent),
    title: 'Type Racer'
  }
];