import { Component, inject, signal, computed, effect, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SudokuService } from './sudoku.service';
import { TimerService } from '../../core/services/timer.service';
import { GameStateService } from '../../core/services/game-state.service';
import { GameSettingsService } from '../../core/services/game-settings.service';
import { SudokuCell } from './sudoku.types';
import { Difficulty } from '../../core/models/game.types';
import { GameHeaderComponent } from '../../shared/ui/game-header.component';
import { RulesModalComponent } from '../../shared/ui/rules-modal.component';

@Component({
  selector: 'app-sudoku',
  standalone: true,
  imports: [CommonModule, GameHeaderComponent, RulesModalComponent],
  template: `
    <!-- Reusable Header -->
    <app-game-header title="SUDOKU" titleColorClass="text-slate-500">
      
      <!-- Content Slot: Rules Button -->
      <button (click)="toggleRules()" class="px-3 py-2 border-2 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300 rounded-sm text-xs font-bold transition-colors">
        RULES
      </button>

      <!-- Bottom Row Slot: Difficulty Tabs -->
      <div bottom-row class="flex gap-0 border-2 border-slate-800 bg-slate-950">
        @for (diff of ['Easy', 'Medium', 'Hard']; track diff) {
          <button 
            (click)="startNewGame($any(diff))"
            [class.bg-slate-700]="difficulty() === diff"
            [class.text-slate-50]="difficulty() === diff"
            [class.text-slate-500]="difficulty() !== diff"
            class="flex-1 py-2 text-[10px] uppercase hover:bg-slate-800 hover:text-slate-400 transition-colors">
            {{ diff }}
          </button>
        }
      </div>
    </app-game-header>

    <main class="relative bg-slate-900 p-1 border-4 border-slate-800 shadow-[8px_8px_0_0_theme(colors.black)] w-fit mx-auto max-w-full overflow-x-auto">
      <div class="grid grid-cols-9 gap-[1px] bg-slate-800 border-2 border-slate-800">
        @for (row of board(); track $index; let r = $index) {
          @for (cell of row; track cell.col; let c = $index) {
            <div 
              (click)="selectCell(r, c)"
              class="w-10 h-10 flex items-center justify-center text-lg font-bold cursor-pointer relative transition-colors duration-75 select-none"
              [class.bg-slate-950]="!isSelected(r,c) && !isRelated(r,c) && !cell.isError"
              [class.bg-slate-900]="isRelated(r,c) && !isSelected(r,c)"
              [class.bg-slate-800]="isSameValue(r,c) && cell.value !== null"
              [class.bg-slate-600]="isSelected(r,c)"
              [class.text-slate-50]="isSelected(r,c)"
              [class.text-slate-400]="!isSelected(r,c) && cell.isFixed"
              [class.text-white]="!isSelected(r,c) && !cell.isFixed"
              [class.font-bold]="!isSelected(r,c) && !cell.isFixed"
              [class.bg-red-950]="cell.isError && !isSelected(r,c)"
              [class.text-red-400]="cell.isError && !isSelected(r,c)"
              [class.mb-[2px]]="(r + 1) % 3 === 0 && r !== 8"
              [class.mr-[2px]]="(c + 1) % 3 === 0 && c !== 8"
              [style.marginBottom]="(r + 1) % 3 === 0 && r !== 8 ? '2px' : '0'"
              [style.marginRight]="(c + 1) % 3 === 0 && c !== 8 ? '2px' : '0'"
            >
              @if (cell.value !== null) { {{ cell.value }} } 
              @else if (cell.notes.length > 0) {
                 <div class="grid grid-cols-3 gap-0 w-full h-full p-[1px] pointer-events-none">
                   @for (n of [1,2,3,4,5,6,7,8,9]; track n) {
                     <div class="flex items-center justify-center text-[6px] leading-none text-slate-500">
                       @if (cell.notes.includes(n)) { {{ n }} }
                     </div>
                   }
                 </div>
              }
            </div>
          }
        }
      </div>
      
      @if (!gameStarted()) {
        <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300">
           <button (click)="play()" class="px-8 py-4 bg-slate-700 text-slate-50 text-xl font-bold border-b-4 border-r-4 border-slate-800 active:border-0 active:translate-y-1 transition-all hover:brightness-110 shadow-[4px_4px_0_0_theme(colors.slate.950)]">PLAY</button>
        </div>
      }
    </main>

    <!-- Rules Modal -->
    @if (showRules()) {
      <app-rules-modal title="SUDOKU.TXT" (close)="toggleRules()">
        <ul class="list-disc pl-4 space-y-2">
          <li>Fill the grid with numbers <span class="text-slate-200">1 to 9</span>.</li>
          <li>Each <span class="text-slate-200">Row</span>, <span class="text-slate-200">Column</span>, and <span class="text-slate-200">3x3 Box</span> must contain unique numbers.</li>
          <li>Use <span class="text-slate-500">Notes Mode</span> to track candidates.</li>
        </ul>
      </app-rules-modal>
    }

    <div class="flex flex-col gap-4 max-w-md mx-auto w-full mt-6" [class.opacity-50]="!gameStarted()" [class.pointer-events-none]="!gameStarted()">
      <div class="flex gap-2">
        <button (click)="undo()" class="px-4 py-3 bg-slate-900 text-slate-400 border-b-2 border-slate-950 active:border-0 active:translate-y-[2px] hover:bg-slate-800 flex-1 text-[10px]">UNDO</button>
        <button (click)="erase()" class="px-4 py-3 bg-slate-900 text-slate-400 border-b-2 border-slate-950 active:border-0 active:translate-y-[2px] hover:bg-slate-800 flex-1 text-[10px]">ERASE</button>
        <button (click)="toggleNoteMode()" [class.bg-slate-600]="noteMode()" [class.text-slate-50]="noteMode()" [class.border-slate-700]="noteMode()" [class.bg-slate-900]="!noteMode()" [class.text-slate-400]="!noteMode()" [class.border-slate-950]="!noteMode()" class="px-4 py-3 border-b-2 active:border-0 active:translate-y-[2px] flex-1 text-[10px] transition-colors">NOTES {{ noteMode() ? 'ON' : 'OFF' }}</button>
      </div>
      <div class="grid grid-cols-9 gap-1 sm:gap-2">
        @for (num of [1,2,3,4,5,6,7,8,9]; track num) {
          <button (click)="inputNumber(num)" class="aspect-[4/5] flex items-center justify-center text-lg sm:text-xl text-white font-bold bg-slate-900 border-b-4 border-slate-950 hover:bg-slate-800 hover:-translate-y-1 active:translate-y-0 active:border-b-0 transition-all">{{ num }}</button>
        }
      </div>
    </div>
  `
})
export class SudokuComponent implements OnInit, OnDestroy {
  private service = inject(SudokuService);
  public timerService = inject(TimerService); // Public for template
  private gameState = inject(GameStateService);
  private settings = inject(GameSettingsService);
  
  board = signal<SudokuCell[][]>([]);
  selectedCell = signal<{r: number, c: number} | null>(null);
  noteMode = signal<boolean>(false);
  gameStarted = signal<boolean>(false);
  showRules = signal<boolean>(false);
  history: SudokuCell[][][] = [];

  difficulty = computed(() => this.settings.difficulty());

  constructor() {
    effect(() => {
      const diff = this.difficulty();
      this.startNewGame(diff);
    });
  }

  ngOnInit() {
    window.addEventListener('keydown', this.handleKeydown.bind(this));
  }

  ngOnDestroy() {
    this.timerService.stop();
    this.timerService.timer.set(0); 
    window.removeEventListener('keydown', this.handleKeydown.bind(this));
  }

  toggleRules() {
    this.showRules.update(v => !v);
  }

  startNewGame(diff: Difficulty) {
    this.settings.setDifficulty(diff); // Update service state
    this.board.set(this.service.generate(diff));
    this.history = [];
    this.selectedCell.set(null);
    this.gameStarted.set(false); 
    this.timerService.stop();
    this.timerService.timer.set(0);
    this.gameState.reset();
  }

  play() {
    this.gameStarted.set(true);
    this.timerService.start();
  }

  // --- Core Game Logic ---

  selectCell(r: number, c: number) {
    if (this.gameState.isWon()) return;
    this.selectedCell.set({ r, c });
    
    if (!this.gameStarted()) {
        this.gameStarted.set(true);
        this.timerService.start();
    }
  }

  inputNumber(num: number) {
    if (this.showRules()) return;
    const sel = this.selectedCell();
    if (!sel || !this.gameStarted() || this.gameState.isWon()) return;

    const currentBoard = this.board();
    const cell = currentBoard[sel.r][sel.c];
    if (cell.isFixed) return;

    this.history.push(currentBoard.map(row => row.map(c => ({...c, notes: [...c.notes]}))));
    if (this.history.length > 20) this.history.shift();

    const newBoard = currentBoard.map(row => row.map(c => ({...c})));
    const target = newBoard[sel.r][sel.c];

    if (this.noteMode()) {
      target.notes = target.notes.includes(num) ? target.notes.filter(n => n !== num) : [...target.notes, num].sort();
    } else {
      if (target.value === num) return;
      target.value = num;
      target.notes = [];
      target.isError = num !== target.solution;
      
      if (!target.isError) this.clearNotes(newBoard, sel.r, sel.c, num);
    }
    
    this.board.set(newBoard);
    this.checkWin(newBoard);
  }

  erase() {
    const sel = this.selectedCell();
    if (!sel || !this.gameStarted() || this.gameState.isWon()) return;
    const b = this.board();
    if (b[sel.r][sel.c].isFixed) return;

    this.history.push(b.map(r => r.map(c => ({...c, notes: [...c.notes]}))));
    const nb = b.map(r => r.map(c => ({...c})));
    nb[sel.r][sel.c].value = null;
    nb[sel.r][sel.c].isError = false;
    nb[sel.r][sel.c].notes = [];
    this.board.set(nb);
  }

  undo() {
    if (this.history.length === 0 || !this.gameStarted()) return;
    this.board.set(this.history.pop()!);
  }

  toggleNoteMode() { this.noteMode.update(v => !v); }

  private checkWin(board: SudokuCell[][]) {
    const won = board.every(row => row.every(c => c.value === c.solution));
    if (won) {
        this.timerService.stop();
        this.gameState.triggerWin();
    }
  }

  private clearNotes(board: SudokuCell[][], r: number, c: number, num: number) {
    for (let i = 0; i < 9; i++) {
      board[r][i].notes = board[r][i].notes.filter(n => n !== num);
      board[i][c].notes = board[i][c].notes.filter(n => n !== num);
    }
    const sr = r - r%3, sc = c - c%3;
    for(let i=0; i<3; i++) for(let j=0; j<3; j++) 
      board[sr+i][sc+j].notes = board[sr+i][sc+j].notes.filter(n => n !== num);
  }

  isSelected(r: number, c: number) { const s = this.selectedCell(); return s?.r === r && s?.c === c; }
  
  isRelated(r: number, c: number) {
    const s = this.selectedCell();
    if (!s) return false;
    if (s.r === r || s.c === c) return true;
    const sr = s.r - s.r%3, sc = s.c - s.c%3;
    return r >= sr && r < sr+3 && c >= sc && c < sc+3;
  }
  
  isSameValue(r: number, c: number) {
    const s = this.selectedCell();
    const b = this.board();
    if (!s) return false;
    return b[s.r][s.c].value !== null && b[r][c].value === b[s.r][s.c].value;
  }

  private handleKeydown(e: KeyboardEvent) {
    if (this.showRules()) return;
    const num = parseInt(e.key);
    if (!isNaN(num) && num >= 1 && num <= 9) this.inputNumber(num);
    if (e.key === 'Backspace' || e.key === 'Delete') this.erase();
    if (e.key.toLowerCase() === 'n') this.toggleNoteMode();
    
    const s = this.selectedCell();
    if (e.key.startsWith('Arrow') && s) {
      e.preventDefault();
      let nr = s.r, nc = s.c;
      if (e.key === 'ArrowUp') nr = Math.max(0, nr - 1);
      if (e.key === 'ArrowDown') nr = Math.min(8, nr + 1);
      if (e.key === 'ArrowLeft') nc = Math.max(0, nc - 1);
      if (e.key === 'ArrowRight') nc = Math.min(8, nc + 1);
      this.selectCell(nr, nc);
    }
  }
}