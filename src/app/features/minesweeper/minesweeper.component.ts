import { Component, inject, signal, computed, effect, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MinesweeperService } from './minesweeper.service';
import { MineCell } from './minesweeper.types';
import { Difficulty } from '../../core/models/game.types';
import { TimerService } from '../../core/services/timer.service';
import { GameSettingsService } from '../../core/services/game-settings.service';
import { GameStateService } from '../../core/services/game-state.service';
import { GameHeaderComponent } from '../../shared/ui/game-header.component';

@Component({
  selector: 'app-minesweeper',
  standalone: true,
  imports: [CommonModule, GameHeaderComponent],
  template: `
    <!-- Reusable Header -->
    <app-game-header title="MINES" titleColorClass="text-slate-500">
      
      <!-- Content Slot: Rules Button -->
      <button (click)="toggleRules()" class="px-3 py-2 border-2 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300 rounded-sm text-xs font-bold transition-colors">
        RULES
      </button>

      <!-- Bottom Row Slot: Difficulty Tabs -->
      <div bottom-row class="flex gap-0 border-2 border-slate-800 bg-slate-950">
        @for (diff of ['Easy', 'Medium', 'Hard']; track diff) {
          <button 
            (click)="setDifficulty($any(diff))"
            [class.bg-slate-700]="difficulty() === diff"
            [class.text-slate-50]="difficulty() === diff"
            [class.text-slate-500]="difficulty() !== diff"
            class="flex-1 py-2 text-[10px] uppercase hover:bg-slate-800 hover:text-slate-400 transition-colors">
            {{ diff }}
          </button>
        }
      </div>
    </app-game-header>

    <main class="relative bg-slate-950 p-1 border-4 border-slate-800 shadow-[8px_8px_0_0_theme(colors.black)] overflow-x-auto w-fit mx-auto max-w-full">
       <!-- Dynamic grid columns based on board size -->
       <div 
         class="grid gap-0 bg-slate-800 border-2 border-slate-800 mx-auto" 
         [style.grid-template-columns]="'repeat(' + (board()[0]?.length || 9) + ', 2.5rem)'"
       >
         @for (row of board(); track $index; let r = $index) {
           @for (cell of row; track cell.col; let c = $index) {
             <div 
               (click)="handleClick(r, c)"
               (contextmenu)="handleRightClick($event, r, c)"
               class="w-10 h-10 flex items-center justify-center font-bold cursor-pointer relative select-none transition-colors duration-300 ease-out"
               [class.text-sm]="board().length > 10"
               [class.text-lg]="board().length <= 10"
               [class.bg-slate-800]="!cell.isRevealed"
               [class.bg-slate-700]="cell.isRevealed && !cell.isMine"
               [class.bg-red-500]="cell.isRevealed && cell.isMine"
               [class.bg-red-600]="cell.isExploded"
               
               [class.border-4]="!cell.isRevealed || (cell.isRevealed && cell.isMine)"
               [class.border-2]="cell.isRevealed && !cell.isMine && board().length > 10"
               
               [class.border-t-slate-600]="!cell.isRevealed"
               [class.border-l-slate-600]="!cell.isRevealed"
               [class.border-b-slate-950]="!cell.isRevealed"
               [class.border-r-slate-950]="!cell.isRevealed"
               
               [class.border-t-slate-950]="cell.isRevealed && cell.isMine"
               [class.border-l-slate-950]="cell.isRevealed && cell.isMine"
               [class.border-b-slate-600]="cell.isRevealed && cell.isMine"
               [class.border-r-slate-600]="cell.isRevealed && cell.isMine"
               
               [class.border-[1px]]="cell.isRevealed && !cell.isMine"
               [class.border-slate-800]="cell.isRevealed && !cell.isMine"
               
               [class.animate-bomb-pop]="cell.isRevealed && cell.isMine && !cell.isExploded"
               [class.animate-active-explosion]="cell.isExploded"
               
               [style.transition-delay]="!cell.isMine ? cell.revealDelay : '0ms'"
               [style.animation-delay]="cell.isMine ? cell.revealDelay : '0ms'"
             >
                <!-- Neighbor Count -->
                @if (cell.isRevealed && !cell.isMine && cell.neighborCount > 0) {
                  <span class="animate-in zoom-in duration-200" [style.animation-delay]="cell.revealDelay" [class]="getMineColor(cell.neighborCount)">{{ cell.neighborCount }}</span>
                }
                
                <!-- Mine Emoji -->
                @if (cell.isRevealed && cell.isMine) {
                  <div class="fill-mode-both leading-none drop-shadow-[2px_2px_0_theme(colors.slate.800)] w-full h-full flex items-center justify-center" 
                       [class.text-2xl]="board().length <= 10"
                       [class.text-xl]="board().length > 10"
                       [style.animation-delay]="cell.revealDelay">
                     @if(cell.isExploded) { 💥 } @else { 💣 }
                  </div>
                }
                
                <!-- Flag Emoji -->
                @if (!cell.isRevealed && cell.isFlagged) {
                   <div class="leading-none animate-in fade-in duration-200"
                        [class.text-base]="board().length <= 10"
                        [class.text-sm]="board().length > 10">🚩</div>
                }
             </div>
           }
         }
       </div>
       
       <!-- Play Overlay -->
       @if (!gameStarted()) {
        <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300">
           <button (click)="play()" class="px-8 py-4 bg-slate-700 text-slate-50 text-xl font-bold border-b-4 border-r-4 border-slate-800 active:border-0 active:translate-y-1 transition-all hover:brightness-110 shadow-[4px_4px_0_0_theme(colors.slate.950)]">PLAY</button>
        </div>
      }
    </main>

    <!-- Rules Modal (Fixed positioning to cover screen) -->
    @if (showRules()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" (click)="toggleRules()">
        <div class="bg-slate-900 border-4 border-slate-700 max-w-sm w-full shadow-[8px_8px_0_0_theme(colors.black)] p-6 text-sm text-slate-400" (click)="$event.stopPropagation()">
          <h2 class="text-slate-200 font-bold text-lg mb-4 font-mono">> RULES.TXT</h2>
          <ul class="space-y-2 list-disc pl-4 font-mono">
              <li>Reveal all <span class="text-slate-200">Safe Tiles</span> to win.</li>
              <li>Avoid the <span class="text-red-500">Mines</span>.</li>
              <li>Numbers show how many mines are adjacent to that square.</li>
              <li>Use <span class="text-red-400">Flags</span> (Right Click) to mark suspected mines.</li>
          </ul>
          <button (click)="toggleRules()" class="mt-6 w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold border-2 border-slate-600 font-mono">CLOSE</button>
        </div>
      </div>
    }

    <div class="flex flex-col gap-4 max-w-md mx-auto w-full mt-6">
       <div class="flex gap-2">
          <button 
            (click)="toggleFlagMode()" 
            [class.bg-red-400]="flagMode()"
            [class.text-slate-900]="flagMode()"
            [class.border-red-500]="flagMode()"
            [class.bg-slate-900]="!flagMode()"
            [class.text-slate-400]="!flagMode()"
            [class.border-slate-950]="!flagMode()"
            class="px-4 py-4 w-full border-b-2 active:border-0 active:translate-y-[2px] text-sm font-bold transition-colors">
            FLAG MODE {{ flagMode() ? 'ON' : 'OFF' }}
          </button>
       </div>
       <div class="text-center text-xs text-slate-500">TIP: LONG PRESS OR RIGHT CLICK TO FLAG</div>
    </div>
  `
})
export class MinesweeperComponent implements OnDestroy {
  private service = inject(MinesweeperService);
  public timerService = inject(TimerService);
  private gameState = inject(GameStateService);
  private settings = inject(GameSettingsService); 
  
  board = signal<MineCell[][]>([]);
  flagMode = signal<boolean>(false);
  isFirstMove = signal<boolean>(true);
  gameStarted = signal<boolean>(false);
  showRules = signal<boolean>(false);
  
  difficulty = computed(() => this.settings.difficulty());

  constructor() {
    effect(() => {
      const diff = this.difficulty();
      this.startNewGame(diff);
    });
  }

  ngOnDestroy() {
    this.timerService.stop();
    this.timerService.timer.set(0); 
  }

  setDifficulty(diff: Difficulty) {
    this.settings.setDifficulty(diff);
  }

  toggleRules() {
    this.showRules.update(v => !v);
  }

  startNewGame(diff: Difficulty) {
    this.board.set(this.service.generate(diff));
    this.isFirstMove.set(true);
    this.gameStarted.set(false);
    this.timerService.stop();
    this.timerService.timer.set(0);
    this.gameState.reset();
  }

  play() {
    this.gameStarted.set(true);
    this.timerService.start();
  }

  handleClick(r: number, c: number) {
    if (this.flagMode()) {
      this.toggleFlag(r, c);
      return;
    }

    let b = this.board();
    const cell = b[r][c];
    if (cell.isRevealed || cell.isFlagged) return;

    if (!this.gameStarted()) {
      this.gameStarted.set(true);
      this.timerService.start();
    }

    // Safe Start
    if (this.isFirstMove()) {
      b = this.service.ensureSafeStart(b, r, c);
      this.board.set(b);
      this.isFirstMove.set(false);
    }

    if (b[r][c].isMine) {
      this.handleGameOver(b, r, c);
    } else {
      const newBoard = this.service.reveal(b.map(row => row.map(cell => ({...cell}))), r, c);
      this.board.set(newBoard);
      this.checkWin(newBoard);
    }
  }

  handleRightClick(e: Event, r: number, c: number) {
    e.preventDefault();
    this.toggleFlag(r, c);
  }

  toggleFlag(r: number, c: number) {
    const b = this.board();
    if (b[r][c].isRevealed) return;
    const newBoard = b.map(row => row.map(cell => ({...cell})));
    newBoard[r][c].isFlagged = !newBoard[r][c].isFlagged;
    this.board.set(newBoard);
  }

  toggleFlagMode() {
    this.flagMode.update(v => !v);
  }

  private checkWin(board: MineCell[][]) {
    const nonMines = board.flat().filter(c => !c.isMine);
    const allRevealed = nonMines.every(c => c.isRevealed);
    if (allRevealed) {
      this.timerService.stop();
      this.gameState.triggerWin();
    }
  }

  private handleGameOver(b: MineCell[][], r: number, c: number) {
    this.timerService.stop();
    
    // Calculate animation delays
    let maxDelay = 0;
    const mines: {r: number, c: number, dist: number}[] = [];
    b.forEach((row, rIdx) => row.forEach((cell, cIdx) => {
      if (cell.isMine) {
         const dist = Math.sqrt(Math.pow(r - rIdx, 2) + Math.pow(c - cIdx, 2));
         mines.push({r: rIdx, c: cIdx, dist});
      }
    }));

    mines.sort((a, b) => a.dist - b.dist);
    const delayMap = new Map<string, string>();
    mines.forEach((m, idx) => {
       const delay = idx * 100;
       delayMap.set(`${m.r},${m.c}`, delay + 'ms');
       if (delay > maxDelay) maxDelay = delay;
    });

    // Update board state for visual reveal
    const revealed = b.map((row, rIdx) => row.map((cell, cIdx) => {
      if (cell.isMine) {
         return {
           ...cell,
           isRevealed: true,
           revealDelay: delayMap.get(`${rIdx},${cIdx}`) || '0ms',
           isExploded: r === rIdx && c === cIdx
         };
      }
      return cell;
    }));
    this.board.set(revealed);
    
    // Trigger global loss state after animation finishes
    setTimeout(() => {
      this.gameState.triggerLoss();
    }, maxDelay + 1000);
  }

  getMineColor(count: number): string {
    const colors = ['', 'text-blue-400', 'text-green-400', 'text-red-400', 'text-violet-400', 'text-amber-400', 'text-teal-400', 'text-white', 'text-gray-500'];
    return colors[count] || 'text-white';
  }
}