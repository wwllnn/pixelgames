import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TimerService } from '../../core/services/timer.service';
import { GameSettingsService } from '../../core/services/game-settings.service';
import { View, Difficulty } from '../../core/models/game.types';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="flex flex-col gap-4 border-slate-800 pb-4 min-w-[300px]">
      <div class="flex justify-between items-center gap-4">
        <!-- Title Section -->
        <h1 
          class="text-2xl text-slate-300 drop-shadow-[2px_2px_0_theme(colors.slate.800)] cursor-pointer hover:text-slate-50 transition-colors whitespace-nowrap" 
          (click)="goHome()"
        >
          PIXEL<br/>
          @if (view === 'home') { <span class="text-slate-500">ARCADE</span> }
          @if (view === 'sudoku') { <span class="text-slate-500">SUDOKU</span> }
          @if (view === 'minesweeper') { <span class="text-slate-500">MINES</span> }
        </h1>
        
        <!-- Timer Section -->
        @if (view !== 'home') {
          <div class="text-right">
            <div class="text-[10px] text-slate-500 mb-1">TIME</div>
            <div class="text-xl font-bold tracking-widest text-slate-50">{{ timerService.formattedTime() }}</div>
          </div>
        }
      </div>

      <!-- Difficulty Tabs -->
      @if (view !== 'home') {
        <div class="flex gap-0 border-2 border-slate-800 bg-slate-950">
          @for (diff of difficulties; track diff) {
            <button 
              (click)="settings.setDifficulty(diff)"
              [class.bg-slate-700]="settings.difficulty() === diff"
              [class.text-slate-50]="settings.difficulty() === diff"
              [class.text-slate-500]="settings.difficulty() !== diff"
              class="flex-1 py-2 text-[10px] uppercase hover:bg-slate-800 hover:text-slate-400 transition-colors">
              {{ diff }}
            </button>
          }
        </div>
      }
    </header>
  `
})
export class HeaderComponent {
  timerService = inject(TimerService);
  settings = inject(GameSettingsService);
  private router = inject(Router);

  @Input() view: View = 'home';
  
  difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard'];

  goHome() {
    this.router.navigate(['/']);
  }
}