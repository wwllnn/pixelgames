import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { GameStateService } from '../../core/services/game-state.service';
import { TimerService } from '../../core/services/timer.service';
import { Firework } from '../../core/models/game.types';
import { generateFireworks } from '../ui/fireworks';

@Component({
  selector: 'app-game-overlay',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Victory Overlay -->
    @if (gameState.isWon()) {
      <div class="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm animate-in fade-in duration-500"></div>
      
      <!-- Fireworks -->
      <div class="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
        @for (fw of fireworks(); track fw.id) {
          <div class="absolute w-0 h-0" [style.left]="fw.left" [style.top]="fw.top">
            @for (p of fw.particles; track $index) {
              <div class="absolute w-1.5 h-1.5 particle" [style.backgroundColor]="p.color" [style.boxShadow]="'0 0 4px ' + p.color" [style.--tx]="p.tx" [style.--ty]="p.ty" [style.animationDelay]="fw.animationDelay"></div>
            }
          </div>
        }
      </div>

      <div class="fixed inset-0 z-[70] flex items-center justify-center pointer-events-none p-4 animate-in fade-in zoom-in duration-300">
        <div class="pointer-events-auto bg-slate-900 border-4 border-slate-300 p-8 max-w-sm w-full text-center shadow-[0_0_20px_rgba(203,213,225,0.2)]">
          <h2 class="text-3xl text-slate-50 mb-4 font-bold drop-shadow-md">VICTORY!</h2>
          <p class="text-slate-400 text-xs mb-8 uppercase">Time: {{ timerService.formattedTime() }}</p>
          <div class="flex gap-2">
              <button (click)="goHome()" class="flex-1 py-3 bg-slate-900 text-slate-400 text-sm border-b-4 border-slate-800 active:border-0 active:translate-y-1 hover:brightness-125">MENU</button>
              <button (click)="replay()" class="flex-1 py-3 bg-slate-700 text-slate-50 text-sm border-b-4 border-slate-800 active:border-0 active:translate-y-1 hover:brightness-110">REPLAY</button>
          </div>
        </div>
      </div>
    }

    <!-- Game Over Overlay -->
    @if (gameState.isLost()) {
        <div class="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div class="bg-slate-900 border-4 border-red-500 p-8 max-w-sm w-full text-center shadow-[0_0_20px_rgba(239,68,68,0.2)]">
            <h2 class="text-3xl text-red-500 mb-4 font-bold">GAME OVER</h2>
            <p class="text-slate-400 text-xs mb-8 uppercase">{{ lossMessage() }}</p>
            <div class="flex gap-2">
                <button (click)="goHome()" class="flex-1 py-3 bg-slate-900 text-slate-400 text-sm border-b-4 border-slate-800 active:border-0 active:translate-y-1 hover:brightness-125">MENU</button>
                <button (click)="replay()" class="flex-1 py-3 bg-slate-700 text-slate-50 text-sm border-b-4 border-slate-800 active:border-0 active:translate-y-1 hover:brightness-110">RETRY</button>
            </div>
          </div>
        </div>
    }
  `
})
export class GameOverlayComponent {
  gameState = inject(GameStateService);
  timerService = inject(TimerService);
  private router = inject(Router);
  
  fireworks = signal<Firework[]>([]);

  constructor() {
    effect(() => {
      if (this.gameState.isWon()) {
        this.fireworks.set(generateFireworks());
      }
    });
  }

  lossMessage() {
    const url = this.router.url;
    if (url.includes('minesweeper')) return 'Hit a mine!';
    if (url.includes('wordle')) return 'Out of guesses!';
    return 'Game Over';
  }

  goHome() {
    // Navigate first, then reset state once the new page (Home) is loaded.
    // This prevents the modal from disappearing while still on the Game page.
    this.router.navigate(['/']).then(() => {
      this.gameState.reset();
    });
  }

  replay() {
    this.gameState.reset();
    const currentUrl = this.router.url;
    this.router.navigateByUrl('/', {skipLocationChange: true}).then(() => {
        this.router.navigate([currentUrl]);
    });
  }
}