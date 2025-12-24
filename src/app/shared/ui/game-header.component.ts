import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TimerService } from '../../core/services/timer.service';

@Component({
  selector: 'app-game-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header 
      class="flex flex-col gap-4 border-b-4 border-slate-800 pb-4 w-full mx-auto mb-6"
      [ngClass]="maxWidthClass"
    >
      <div class="flex justify-between items-center gap-4">
        <!-- Logo / Home Link -->
        <h1 
          class="text-2xl text-slate-300 drop-shadow-[2px_2px_0_theme(colors.slate.800)] cursor-pointer hover:text-slate-50 transition-colors whitespace-nowrap" 
          (click)="goHome()"
        >
          PIXEL<br/><span [class]="titleColorClass">{{ title }}</span>
        </h1>
        
        <!-- Right Side: Custom Tools + Timer -->
        <div class="flex gap-4 items-center">
          <!-- Slot for buttons like "Rules" or Stats -->
          <ng-content></ng-content>

          <!-- Standard Timer -->
          @if (showTimer) {
            <div class="text-right">
              <div class="text-[10px] text-slate-500 mb-1">TIME</div>
              <div class="text-xl font-bold tracking-widest text-slate-50">{{ timerService.formattedTime() }}</div>
            </div>
          }
        </div>
      </div>

      <!-- Slot for Bottom Row (e.g. Difficulty Tabs) -->
      <ng-content select="[bottom-row]"></ng-content>
    </header>
  `
})
export class GameHeaderComponent {
  public timerService = inject(TimerService);
  private router = inject(Router);

  @Input() title = '';
  @Input() titleColorClass = 'text-slate-500';
  @Input() maxWidthClass = 'max-w-md'; // Default width, overrideable for Solitaire
  @Input() showTimer = true;

  goHome() {
    this.router.navigate(['/']);
  }
}