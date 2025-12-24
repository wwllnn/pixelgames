import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { GameOverlayComponent } from './shared/ui/game-overlay.component';
import { Star } from './core/models/game.types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, GameOverlayComponent],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-400 font-pixel flex flex-col items-center justify-center p-4 selection:bg-slate-700 selection:text-slate-50 overflow-x-auto relative overflow-hidden">
      
      <!-- Space Background (Pixel Stars) - Z-Index 0 -->
      <div class="absolute inset-0 pointer-events-none z-0">
        @for (star of stars(); track $index) {
          <div class="absolute bg-white star"
               [style.top]="star.top"
               [style.left]="star.left"
               [style.width]="star.size"
               [style.height]="star.size"
               [style.opacity]="star.opacity"
               [style.animation-delay]="star.animationDelay"
               [style.animation-duration]="star.duration">
          </div>
        }
      </div>

      <div class="relative z-10 w-full flex flex-col items-center">
        <router-outlet></router-outlet>
      </div>
      
      <app-game-overlay></app-game-overlay>
    </div>
  `
})
export class App implements OnInit {
  // Signal to hold star data for the background
  stars = signal<Star[]>([]);

  ngOnInit() {
    this.generateStars();
  }

  generateStars() {
    const count = 100;
    const newStars: Star[] = [];
    for(let i=0; i<count; i++) {
      newStars.push({
        top: Math.random() * 100 + '%',
        left: Math.random() * 100 + '%',
        size: Math.random() > 0.9 ? '3px' : '2px', 
        animationDelay: -(Math.random() * 5) + 's', // Changed to negative
        duration: (3 + Math.random() * 4) + 's',
        opacity: Math.random() * 0.5 + 0.3
      });
    }
    this.stars.set(newStars);
  }
}