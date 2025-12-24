import { Component, inject, signal, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Game2048Service } from './game-2048.service';
import { GameStateService } from '../../core/services/game-state.service';
import { TimerService } from '../../core/services/timer.service';
import { Tile } from './game-2048.types';
import { GameHeaderComponent } from '../../shared/ui/game-header.component';
import { RulesModalComponent } from '../../shared/ui/rules-modal.component';

@Component({
  selector: 'app-game-2048',
  standalone: true,
  imports: [CommonModule, GameHeaderComponent, RulesModalComponent],
  template: `
    <!-- Integrated Header -->
    <app-game-header title="2048" titleColorClass="text-amber-400">
      <button (click)="toggleRules()" class="px-3 py-2 border-2 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300 rounded-sm text-xs font-bold transition-colors">
        RULES
      </button>

      <div class="px-3 py-1 border-2 border-slate-800 bg-slate-900 rounded-sm min-w-[80px] text-center">
        <div class="text-[10px] text-slate-500 font-bold leading-none mb-1">SCORE</div>
        <div class="text-lg font-bold text-white leading-none">{{ score() }}</div>
      </div>
    </app-game-header>

    <!-- Main Game Board -->
    <!-- Added overflow-hidden to clip sliding tiles -->
    <!-- p-1 on main + p-1 on cells = 8px edge gap. -->
    <!-- p-1 on cell + p-1 on neighbor = 8px internal gap. -->
    <!-- Result: Perfectly uniform grid. -->
    <main class="relative bg-slate-900 p-1 border-4 border-slate-800 shadow-[8px_8px_0_0_theme(colors.black)] w-full max-w-[340px] mx-auto aspect-square select-none touch-none overflow-hidden">
       
       <!-- Grid Background -->
       <!-- Removed extra p-2 to align edges with container padding -->
       <div class="absolute inset-0 w-full h-full">
          @for (row of [0,1,2,3]; track row) {
             @for (col of [0,1,2,3]; track col) {
                <div 
                   class="absolute w-1/4 h-1/4 p-1"
                   [style.top.%]="row * 25"
                   [style.left.%]="col * 25"
                >
                   <div class="w-full h-full bg-slate-800/50 border-2 border-slate-800/50"></div>
                </div>
             }
          }
       </div>

       <!-- Tiles Layer -->
       <div class="absolute inset-0 w-full h-full"> 
          @for (tile of tiles(); track tile.id) {
             <div 
                class="absolute w-1/4 h-1/4 p-1 transition-all duration-100 ease-in-out"
                [style.top.%]="tile.row * 25"
                [style.left.%]="tile.col * 25"
                [style.z-index]="tile.isMerged ? 20 : 10"
             >
                <!-- Inner Tile Content -->
                <div 
                  class="w-full h-full flex items-center justify-center font-bold text-2xl"
                  [class.animate-pop]="tile.isNew"
                  [class.animate-merge]="tile.isMerged"
                  [ngClass]="getTileColor(tile.value)"
                >
                  {{ tile.value }}
                </div>
             </div>
          }
       </div>

       <!-- Play Overlay -->
       @if (!gameStarted()) {
        <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300">
           <button (click)="play()" class="px-8 py-4 bg-slate-700 text-slate-50 text-xl font-bold border-b-4 border-r-4 border-slate-800 active:border-0 active:translate-y-1 transition-all hover:brightness-110 shadow-[4px_4px_0_0_theme(colors.slate.950)]">PLAY</button>
        </div>
      }
    </main>

    <!-- On-Screen Controls (D-Pad) -->
    <div class="grid grid-cols-3 gap-2 mt-6 w-[180px] mx-auto select-none">
       <div></div>
       <button (click)="move('up')" class="h-12 border-2 border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white rounded-sm active:bg-slate-600 active:border-slate-500 transition-all flex items-center justify-center shadow-[2px_2px_0_0_theme(colors.black)] active:translate-y-0.5 active:shadow-none font-bold">▲</button>
       <div></div>
       
       <button (click)="move('left')" class="h-12 border-2 border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white rounded-sm active:bg-slate-600 active:border-slate-500 transition-all flex items-center justify-center shadow-[2px_2px_0_0_theme(colors.black)] active:translate-y-0.5 active:shadow-none font-bold">◀</button>
       <button (click)="move('down')" class="h-12 border-2 border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white rounded-sm active:bg-slate-600 active:border-slate-500 transition-all flex items-center justify-center shadow-[2px_2px_0_0_theme(colors.black)] active:translate-y-0.5 active:shadow-none font-bold">▼</button>
       <button (click)="move('right')" class="h-12 border-2 border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white rounded-sm active:bg-slate-600 active:border-slate-500 transition-all flex items-center justify-center shadow-[2px_2px_0_0_theme(colors.black)] active:translate-y-0.5 active:shadow-none font-bold">▶</button>
    </div>

    <div class="text-center mt-6 text-xs text-slate-500 hidden sm:block">
        USE <span class="text-slate-300 font-bold">ARROW KEYS</span> OR BUTTONS TO SLIDE
    </div>

    <!-- Rules Modal using Shared Component -->
    @if (showRules()) {
      <app-rules-modal title="2048.TXT" titleColorClass="text-amber-400" (close)="toggleRules()">
        <ul class="list-disc pl-4 space-y-2">
          <li>Use <span class="text-slate-200">Arrow Keys</span> to move tiles.</li>
          <li>Tiles with the <span class="text-slate-200">same number</span> merge into one when they touch.</li>
          <li>Add them up to reach <span class="text-amber-400 font-bold">2048</span>!</li>
        </ul>
      </app-rules-modal>
    }
  `,
  styles: [`
    @keyframes pop {
      0% { transform: scale(0); opacity: 0; }
      80% { transform: scale(1.1); opacity: 1; }
      100% { transform: scale(1); opacity: 1; }
    }
    .animate-pop { animation: pop 0.2s ease-out backwards; }

    @keyframes merge {
      0% { transform: scale(1); filter: brightness(1.5); }
      50% { transform: scale(1.1); }
      100% { transform: scale(1); }
    }
    .animate-merge { animation: merge 0.2s ease-in-out; }
  `]
})
export class Game2048Component implements OnInit, OnDestroy {
  private service = inject(Game2048Service);
  public timerService = inject(TimerService);
  private gameState = inject(GameStateService);
  private router = inject(Router);

  tiles = signal<Tile[]>([]);
  score = signal(0);
  gameStarted = signal(false);
  showRules = signal(false);
  
  ngOnInit() {
    this.startNewGame();
  }

  ngOnDestroy() {
    this.timerService.stop();
    this.timerService.timer.set(0);
  }

  goHome() {
    this.router.navigate(['/']);
  }

  startNewGame() {
    this.tiles.set(this.service.initGame());
    this.score.set(0);
    this.gameStarted.set(false);
    this.timerService.stop();
    this.timerService.timer.set(0);
    this.gameState.reset();
  }

  play() {
    this.gameStarted.set(true);
    this.timerService.start();
  }

  toggleRules() {
    this.showRules.update(v => !v);
  }

  @HostListener('window:keydown', ['$event'])
  handleInput(event: KeyboardEvent) {
    if (!this.gameStarted() || this.gameState.isWon() || this.gameState.isLost() || this.showRules()) return;

    let direction: 'up' | 'down' | 'left' | 'right' | null = null;

    if (event.key === 'ArrowUp') direction = 'up';
    if (event.key === 'ArrowDown') direction = 'down';
    if (event.key === 'ArrowLeft') direction = 'left';
    if (event.key === 'ArrowRight') direction = 'right';

    if (direction) {
      event.preventDefault();
      this.move(direction);
    }
  }

  move(direction: 'up' | 'down' | 'left' | 'right') {
    if (!this.gameStarted() || this.gameState.isWon() || this.gameState.isLost()) return;

    const result = this.service.move(this.tiles(), direction);
    
    if (result.moved) {
      this.tiles.set(result.grid);
      this.score.update(s => s + result.scoreIncrease);
      
      setTimeout(() => {
        this.service.spawnTile(this.tiles());
        this.tiles.set([...this.tiles()]); 
        this.checkStatus();
      }, 100);
    }
  }

  checkStatus() {
    if (this.tiles().some(t => t.value === 2048) && !this.gameState.isWon()) {
      this.timerService.stop();
      this.gameState.triggerWin();
    }
    else if (this.service.checkGameOver(this.tiles())) {
      this.timerService.stop();
      this.gameState.triggerLoss({ score: this.score() });
    }
  }

  getTileColor(value: number): string {
    const colors: Record<number, string> = {
      2: 'bg-slate-700 text-slate-300',
      4: 'bg-slate-600 text-slate-100',
      8: 'bg-amber-900 text-amber-100',
      16: 'bg-amber-800 text-amber-50',
      32: 'bg-orange-900 text-orange-100',
      64: 'bg-orange-800 text-orange-50',
      128: 'bg-red-900 text-red-100',
      256: 'bg-red-800 text-red-50',
      512: 'bg-yellow-900 text-yellow-100',
      1024: 'bg-yellow-800 text-yellow-50',
      2048: 'bg-emerald-900 text-emerald-100 shadow-[0_0_15px_theme(colors.emerald.900)]',
    };
    return colors[value] || 'bg-slate-950 text-slate-600';
  }
}