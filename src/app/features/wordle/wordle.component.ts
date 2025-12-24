import { Component, inject, signal, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { WordleService } from './wordle.service';
import { GameStateService } from '../../core/services/game-state.service';
import { TimerService } from '../../core/services/timer.service';
import { Letter, LetterState } from './wordle.types';
import { GameHeaderComponent } from '../../shared/ui/game-header.component';
import { RulesModalComponent } from '../../shared/ui/rules-modal.component';

@Component({
  selector: 'app-wordle',
  standalone: true,
  imports: [CommonModule, GameHeaderComponent, RulesModalComponent],
  template: `

    <app-game-header title="WORDLE" titleColorClass="text-slate-500">
      <button (click)="toggleRules()" class="px-3 py-2 border-2 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300 rounded-sm text-xs font-bold transition-colors">
        RULES
      </button>
    </app-game-header>

    <main class="relative flex flex-col items-center w-full max-w-md mx-auto gap-6">
      <!-- Game Grid Wrapper (Relative for overlay positioning) -->
      <div class="relative bg-slate-900 p-1 border-4 border-slate-800 shadow-[8px_8px_0_0_theme(colors.black)]">
        <!-- Game Grid -->
        <div class="grid grid-rows-6 gap-2 p-2 border-2 border-slate-800 bg-slate-900">
          @for (row of rows; track $index; let r = $index) {
            <div class="grid grid-cols-5 gap-2">
              @for (col of [0,1,2,3,4]; track col) {
                <div 
                  class="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center text-2xl font-bold border-4 select-none transition-all duration-300"
                  
                  [class.bg-slate-950]="!getRowLetter(r, col).char"
                  [class.bg-slate-900]="getRowLetter(r, col).char && getRowLetter(r, col).state === 'tbd'"
                  
                  [class.border-slate-800]="!getRowLetter(r, col).char || getRowLetter(r, col).state === 'empty'"
                  [class.border-slate-600]="getRowLetter(r, col).state === 'tbd'"
                  
                  [class.bg-green-600]="getRowLetter(r, col).state === 'correct'"
                  [class.border-green-800]="getRowLetter(r, col).state === 'correct'"
                  
                  [class.bg-yellow-600]="getRowLetter(r, col).state === 'present'"
                  [class.border-yellow-800]="getRowLetter(r, col).state === 'present'"
                  
                  [class.bg-slate-700]="getRowLetter(r, col).state === 'absent'"
                  [class.border-slate-800]="getRowLetter(r, col).state === 'absent'"
                  
                  [class.text-slate-50]="getRowLetter(r, col).state === 'tbd'"
                  [class.text-white]="getRowLetter(r, col).state === 'correct' || getRowLetter(r, col).state === 'present' || getRowLetter(r, col).state === 'absent'"
                >
                  {{ getRowLetter(r, col).char }}
                </div>
              }
            </div>
          }
        </div>

        <!-- Play Overlay (Scoped to the grid only) -->
        @if (!gameStarted()) {
          <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300 rounded-sm">
             <button (click)="play()" class="px-8 py-4 bg-slate-700 text-slate-50 text-xl font-bold border-b-4 border-r-4 border-slate-800 active:border-0 active:translate-y-1 transition-all hover:brightness-110 shadow-[4px_4px_0_0_theme(colors.slate.950)]">PLAY</button>
          </div>
        }
      </div>

      <!-- Keyboard -->
      <div 
        class="flex flex-col gap-2 w-full transition-opacity duration-300"
        [class.opacity-50]="!gameStarted()" 
        [class.pointer-events-none]="!gameStarted()"
      >
        @for (row of keyboardLayout; track $index) {
          <div class="flex justify-center gap-1">
            @for (key of row; track key) {
              <button 
                (click)="handleKeyInput(key)"
                class="h-12 flex-1 rounded-sm text-sm font-bold border-b-4 active:border-b-0 active:translate-y-1 transition-colors min-w-[2rem]"
                
                [class.bg-slate-900]="getKeyState(key) === 'empty'"
                [class.text-slate-50]="getKeyState(key) === 'empty'"
                [class.border-slate-950]="getKeyState(key) === 'empty'"
                [class.hover:bg-slate-800]="getKeyState(key) === 'empty'"
                
                [class.bg-green-600]="getKeyState(key) === 'correct'"
                [class.text-white]="getKeyState(key) === 'correct'"
                [class.border-green-800]="getKeyState(key) === 'correct'"
                
                [class.bg-yellow-600]="getKeyState(key) === 'present'"
                [class.text-white]="getKeyState(key) === 'present'"
                [class.border-yellow-800]="getKeyState(key) === 'present'"
                
                [class.bg-slate-950]="getKeyState(key) === 'absent'"
                [class.text-slate-600]="getKeyState(key) === 'absent'"
                [class.border-slate-950]="getKeyState(key) === 'absent'"
              >
                @if (key === 'Backspace') { ⌫ }
                @else if (key === 'Enter') { ↵ }
                @else { {{ key }} }
              </button>
            }
          </div>
        }
      </div>
    </main>

    <!-- Rules Modal -->
    @if (showRules()) {
      <app-rules-modal title="WORDLE.TXT" (close)="toggleRules()">
        <ul class="space-y-4 font-mono">
          <li>Guess the 5-letter word in 6 tries.</li>
          <li>
            <div class="flex items-center gap-2 mb-2"><span class="text-green-400 font-bold">GREEN</span> matches letter & spot.</div>
            <div class="flex gap-1">
              <div class="w-8 h-8 bg-green-600 border-4 border-green-800 text-white flex items-center justify-center font-bold text-xs">A</div>
              <div class="w-8 h-8 bg-slate-950 border-4 border-slate-800 text-slate-50 flex items-center justify-center font-bold text-xs">B</div>
              <div class="w-8 h-8 bg-slate-950 border-4 border-slate-800 text-slate-50 flex items-center justify-center font-bold text-xs">C</div>
            </div>
          </li>
          <li>
            <div class="flex items-center gap-2 mb-2"><span class="text-yellow-400 font-bold">YELLOW</span> matches letter only.</div>
            <div class="flex gap-1">
              <div class="w-8 h-8 bg-slate-950 border-4 border-slate-800 text-slate-50 flex items-center justify-center font-bold text-xs">A</div>
              <div class="w-8 h-8 bg-yellow-600 border-4 border-yellow-800 text-white flex items-center justify-center font-bold text-xs">B</div>
              <div class="w-8 h-8 bg-slate-950 border-4 border-slate-800 text-slate-50 flex items-center justify-center font-bold text-xs">C</div>
            </div>
          </li>
          <li>
            <div class="flex items-center gap-2 mb-2"><span class="text-slate-500 font-bold">GRAY</span> is not in the word.</div>
            <div class="flex gap-1">
              <div class="w-8 h-8 bg-slate-950 border-4 border-slate-800 text-slate-50 flex items-center justify-center font-bold text-xs">A</div>
              <div class="w-8 h-8 bg-slate-950 border-4 border-slate-800 text-slate-50 flex items-center justify-center font-bold text-xs">B</div>
              <div class="w-8 h-8 bg-slate-700 border-4 border-slate-800 text-white flex items-center justify-center font-bold text-xs">C</div>
            </div>
          </li>
        </ul>
      </app-rules-modal>
    }
  `
})
export class WordleComponent implements OnInit, OnDestroy {
  private service = inject(WordleService);
  public timerService = inject(TimerService);
  private gameState = inject(GameStateService);
  private router = inject(Router);

  // Game State
  readonly rows = Array(6).fill(0);
  currentRow = signal<number>(0);
  currentGuess = signal<string>('');
  guesses = signal<Letter[][]>(Array(6).fill([])); // Stores completed guesses
  gameStarted = signal<boolean>(false);
  showRules = signal<boolean>(false);
  
  // Keyboard State
  keyStates = signal<Map<string, LetterState>>(new Map());

  readonly keyboardLayout = [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['Enter','Z','X','C','V','B','N','M','Backspace']
  ];

  ngOnInit() {
    this.startNewGame();
  }

  ngOnDestroy() {
    this.timerService.stop();
    this.timerService.timer.set(0);
  }

  startNewGame() {
    this.service.startNewGame();
    this.currentRow.set(0);
    this.currentGuess.set('');
    this.guesses.set(Array(6).fill([]));
    this.keyStates.set(new Map());
    this.gameState.reset();
    
    // Stop timer and wait for Play
    this.timerService.stop();
    this.timerService.timer.set(0);
    this.gameStarted.set(false);
  }

  play() {
    this.gameStarted.set(true);
    this.timerService.start();
  }

  goHome() {
    this.router.navigate(['/']);
  }

  toggleRules() {
    this.showRules.update(v => !v);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (this.gameState.isWon() || this.gameState.isLost()) return;
    if (!this.gameStarted()) return;
    
    const key = event.key.toUpperCase();
    if (key === 'ENTER') this.submitGuess();
    else if (key === 'BACKSPACE') this.removeLetter();
    else if (/^[A-Z]$/.test(key) && key.length === 1) this.addLetter(key);
  }

  handleKeyInput(key: string) {
    if (this.gameState.isWon() || this.gameState.isLost()) return;
    if (!this.gameStarted()) return;

    if (key === 'Enter') this.submitGuess();
    else if (key === 'Backspace') this.removeLetter();
    else this.addLetter(key);
  }

  addLetter(char: string) {
    if (this.currentGuess().length < 5) {
      this.currentGuess.update(g => g + char);
    }
  }

  removeLetter() {
    this.currentGuess.update(g => g.slice(0, -1));
  }

  submitGuess() {
    const guess = this.currentGuess();
    if (guess.length !== 5) return; // Must be 5 letters

    // Process Guess
    const result = this.service.checkGuess(guess);
    
    // Update Board
    this.guesses.update(g => {
      const newGuesses = [...g];
      newGuesses[this.currentRow()] = result;
      return newGuesses;
    });

    // Update Keyboard
    this.updateKeyboard(result);

    // Check Win/Loss
    if (guess === this.service.getTargetWord()) {
      this.timerService.stop();
      this.gameState.triggerWin();
    } else if (this.currentRow() === 5) {
      this.timerService.stop();
      this.gameState.triggerLoss({ answer: this.service.getTargetWord() });
    } else {
      this.currentRow.update(r => r + 1);
      this.currentGuess.set('');
    }
  }

  updateKeyboard(result: Letter[]) {
    this.keyStates.update(map => {
      const newMap = new Map(map);
      result.forEach(l => {
        const current = newMap.get(l.char);
        if (l.state === 'correct') newMap.set(l.char, 'correct');
        else if (l.state === 'present' && current !== 'correct') newMap.set(l.char, 'present');
        else if (l.state === 'absent' && !current) newMap.set(l.char, 'absent');
      });
      return newMap;
    });
  }

  getRowLetter(rowIndex: number, colIndex: number): { char: string, state: LetterState } {
    // If checking a completed row
    if (rowIndex < this.currentRow()) {
      return this.guesses()[rowIndex][colIndex] || { char: '', state: 'empty' };
    }
    // If checking current row being typed
    if (rowIndex === this.currentRow()) {
      const char = this.currentGuess()[colIndex] || '';
      return { char, state: char ? 'tbd' : 'empty' };
    }
    // Future rows
    return { char: '', state: 'empty' };
  }

  getKeyState(key: string): LetterState {
    return this.keyStates().get(key) || 'empty';
  }
}