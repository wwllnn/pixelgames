import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Integrated Header for Home -->
    <header class="flex flex-col gap-4 border-b-4 border-slate-800 pb-4 w-full max-w-2xl mx-auto mb-6">
      <div class="flex justify-between items-center gap-4">
        <h1 class="text-2xl text-slate-300 drop-shadow-[2px_2px_0_theme(colors.slate.800)]">
          PIXEL<br/><span class="text-slate-500">ARCADE</span>
        </h1>
        <div class="text-5xl">☽</div>
      </div>
    </header>

    <!-- Game Grid (2 Columns) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-8 max-w-2xl mx-auto w-full">
       
       <!-- Sudoku -->
       <button (click)="navigateTo('sudoku')" class="group relative bg-slate-900 border-4 border-slate-700 p-6 hover:bg-slate-800 transition-all active:translate-y-1 active:border-slate-800 shadow-[4px_4px_0_0_theme(colors.slate.950)] text-left min-h-[120px]">
          <div class="text-slate-50 text-xl font-bold mb-2 group-hover:text-sky-400 transition-colors">SUDOKU</div>
          <div class="text-slate-500 text-xs">CLASSIC LOGIC PUZZLE</div>
          <div class="absolute bottom-2 right-2 opacity-20 group-hover:opacity-100 transition-opacity text-4xl text-sky-400 font-bold">9</div>
       </button>
       
       <!-- Minesweeper -->
       <button (click)="navigateTo('minesweeper')" class="group relative bg-slate-900 border-4 border-slate-700 p-6 hover:bg-slate-800 transition-all active:translate-y-1 active:border-slate-800 shadow-[4px_4px_0_0_theme(colors.slate.950)] text-left min-h-[120px]">
          <div class="text-slate-50 text-xl font-bold mb-2 group-hover:text-red-400 transition-colors">MINESWEEPER</div>
          <div class="text-slate-500 text-xs">AVOID THE EXPLOSIVES</div>
          <div class="absolute bottom-2 right-2 opacity-20 group-hover:opacity-100 transition-opacity text-4xl text-red-400 font-bold">*</div>
       </button>

       <!-- Wordle -->
       <button (click)="navigateTo('wordle')" class="group relative bg-slate-900 border-4 border-slate-700 p-6 hover:bg-slate-800 transition-all active:translate-y-1 active:border-slate-800 shadow-[4px_4px_0_0_theme(colors.slate.950)] text-left min-h-[120px]">
          <div class="text-slate-50 text-xl font-bold mb-2 group-hover:text-green-400 transition-colors">WORDLE</div>
          <div class="text-slate-500 text-xs">GUESS THE HIDDEN WORD</div>
          <div class="absolute bottom-2 right-2 opacity-20 group-hover:opacity-100 transition-opacity text-4xl text-green-400 font-bold">W</div>
       </button>

       <!-- Solitaire -->
       <button (click)="navigateTo('solitaire')" class="group relative bg-slate-900 border-4 border-slate-700 p-6 hover:bg-slate-800 transition-all active:translate-y-1 active:border-slate-800 shadow-[4px_4px_0_0_theme(colors.slate.950)] text-left min-h-[120px]">
          <div class="text-slate-50 text-xl font-bold mb-2 group-hover:text-indigo-400 transition-colors">SOLITAIRE</div>
          <div class="text-slate-500 text-xs">CLASSIC CARD GAME</div>
          <div class="absolute bottom-2 right-2 opacity-20 group-hover:opacity-100 transition-opacity text-4xl text-indigo-400 font-bold">♠</div>
       </button>

       <!-- 2048 -->
       <button (click)="navigateTo('game-2048')" class="group relative bg-slate-900 border-4 border-slate-700 p-6 hover:bg-slate-800 transition-all active:translate-y-1 active:border-slate-800 shadow-[4px_4px_0_0_theme(colors.slate.950)] text-left min-h-[120px]">
          <div class="text-slate-50 text-xl font-bold mb-2 group-hover:text-amber-400 transition-colors">2048</div>
          <div class="text-slate-500 text-xs">SLIDE TO MULTIPLY</div>
          <div class="absolute bottom-2 right-2 opacity-20 group-hover:opacity-100 transition-opacity text-4xl text-amber-400 font-bold">2</div>
       </button>

       <!-- Type Racer -->
       <button (click)="navigateTo('typeracer')" class="group relative bg-slate-900 border-4 border-slate-700 p-6 hover:bg-slate-800 transition-all active:translate-y-1 active:border-slate-800 shadow-[4px_4px_0_0_theme(colors.slate.950)] text-left min-h-[120px]">
          <div class="text-slate-50 text-xl font-bold mb-2 group-hover:text-pink-400 transition-colors">TYPE RACER</div>
          <div class="text-slate-500 text-xs">TEST YOUR WPM</div>
          <div class="absolute bottom-2 right-2 opacity-20 group-hover:opacity-100 transition-opacity text-4xl text-pink-400 font-bold">⌨</div>
       </button>
    </div>
  `
})
export class HomeComponent {
  private router = inject(Router);

  navigateTo(path: 'sudoku' | 'minesweeper' | 'wordle' | 'solitaire' | 'game-2048' | 'typeracer') {
    this.router.navigate([path]);
  }
}