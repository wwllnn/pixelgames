import { Component, inject, signal, computed, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TypeRacerService } from './typeracer.service';
import { GameStateService } from '../../core/services/game-state.service';
import { TimerService } from '../../core/services/timer.service';
import { GameHeaderComponent } from '../../shared/ui/game-header.component';
import { RulesModalComponent } from '../../shared/ui/rules-modal.component';
import { Quote } from './typeracer.types';

@Component({
  selector: 'app-typeracer',
  standalone: true,
  imports: [CommonModule, GameHeaderComponent, RulesModalComponent],
  template: `
    <app-game-header title="TYPE RACER" titleColorClass="text-pink-400" maxWidthClass="max-w-4xl">
      <button (click)="toggleRules()" class="px-3 py-2 border-2 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300 rounded-sm text-xs font-bold transition-colors">
        RULES
      </button>

      <!-- Stats Display -->
      <div class="flex gap-2">
        <div class="px-3 py-1 border-2 border-slate-800 bg-slate-900 rounded-sm min-w-[60px] text-center">
            <div class="text-[10px] text-slate-500 font-bold leading-none mb-1">WPM</div>
            <div class="text-lg font-bold text-white leading-none">{{ wpm() }}</div>
        </div>
        <div class="px-3 py-1 border-2 border-slate-800 bg-slate-900 rounded-sm min-w-[60px] text-center hidden sm:block">
            <div class="text-[10px] text-slate-500 font-bold leading-none mb-1">ACC</div>
            <div class="text-lg font-bold text-white leading-none">{{ accuracy() }}%</div>
        </div>
      </div>
    </app-game-header>

    <main class="relative w-full max-w-4xl mx-auto flex flex-col gap-6">
      
      <!-- Progress Track -->
      <div class="relative w-full h-20 bg-slate-900 border-4 border-slate-800 shadow-[4px_4px_0_0_theme(colors.black)] px-4 overflow-hidden">
        
        <!-- Track Line (Below Car) -->
        <div class="absolute bottom-3 left-0 w-full border-b-4 border-dashed border-slate-700"></div>

        <!-- Racer -->
        <div 
          class="absolute bottom-4 transition-all duration-300 ease-out z-10"
          [style.left]="'calc(' + progress() + '% - ' + (progress() * 0.03) + 'rem)'" 
          style="transform: scaleX(-1);" 
        >
          <span class="text-4xl filter drop-shadow-md leading-none block">🏎️</span>
        </div>
      </div>

      <!-- Text Display Area -->
      <div 
        (click)="focusInput()"
        class="relative bg-slate-900 p-8 border-4 border-slate-800 shadow-[8px_8px_0_0_theme(colors.black)] min-h-[200px] cursor-text"
        [class.border-pink-500]="isInputFocused"
      >
        <!-- Text Content: Standard wrapping with whitespace-pre-wrap -->
        <div class="font-mono text-xl sm:text-2xl leading-relaxed tracking-wider whitespace-pre-wrap break-words">
          @for (char of currentQuote()?.text?.split('') || []; track $index) {
            <span 
              [class.text-green-400]="isCorrect($index)"
              [class.text-red-400]="isIncorrect($index)"
              [class.text-slate-600]="isPending($index)"
              [class.bg-red-900]="isIncorrect($index)"
              [class.bg-slate-700]="isCurrent($index)"
              [class.animate-pulse]="isCurrent($index)"
              class="transition-colors"
            >{{ char }}</span>
          }
        </div>

        <!-- Quote Metadata -->
        <div class="mt-8 pt-4 border-t-2 border-slate-800 flex flex-col sm:flex-row justify-between text-xs sm:text-sm text-slate-500 font-mono gap-2 animate-in fade-in duration-500">
            <div>
                <span class="text-pink-400 font-bold block sm:inline">{{ currentQuote()?.author }}</span>
            </div>
            <div class="flex flex-col sm:flex-row sm:gap-2">
                <span class="italic text-slate-400">{{ currentQuote()?.source }}</span>
                <span class="text-slate-600">({{ currentQuote()?.year }})</span>
            </div>
        </div>

        <!-- Hidden Input -->
        <input 
          #hiddenInput
          type="text" 
          class="absolute opacity-0 top-0 left-0 h-full w-full cursor-text"
          (input)="handleInput($event)"
          (blur)="isInputFocused = false"
          (focus)="isInputFocused = true"
          autocomplete="off" 
          autocorrect="off" 
          autocapitalize="off" 
          spellcheck="false"
        >

        <!-- Focus Overlay -->
        @if (!isInputFocused && gameStarted()) {
          <div class="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center z-10">
             <div class="text-pink-400 font-bold text-sm animate-pulse">CLICK TO TYPE</div>
          </div>
        }
      </div>
      
      <!-- Play Overlay -->
      @if (!gameStarted()) {
        <div class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm rounded-lg">
           <button (click)="play()" class="px-8 py-4 bg-slate-700 text-slate-50 text-xl font-bold border-b-4 border-r-4 border-slate-800 active:border-0 active:translate-y-1 transition-all hover:brightness-110 shadow-[4px_4px_0_0_theme(colors.slate.950)]">START RACE</button>
        </div>
      }
    </main>

    <!-- Rules Modal -->
    @if (showRules()) {
      <app-rules-modal title="RACE.TXT" titleColorClass="text-pink-400" (close)="toggleRules()">
        <ul class="list-disc pl-4 space-y-2 font-mono">
          <li>Type the text exactly as shown.</li>
          <li><span class="text-green-400">Green</span> letters are correct.</li>
          <li><span class="text-red-400">Red</span> letters are mistakes. Fix them!</li>
          <li>Be fast! Speed matters.</li>
        </ul>
      </app-rules-modal>
    }
  `
})
export class TypeRacerComponent implements OnInit, OnDestroy {
  @ViewChild('hiddenInput') inputElement!: ElementRef<HTMLInputElement>;

  private service = inject(TypeRacerService);
  public timerService = inject(TimerService);
  private gameState = inject(GameStateService);
  private router = inject(Router);

  currentQuote = signal<Quote | null>(null);
  userInput = signal('');
  
  wpm = signal(0);
  accuracy = signal(100);
  progress = signal(0);
  
  gameStarted = signal(false);
  showRules = signal(false);
  isInputFocused = false;
  
  private startTime = 0;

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
    this.currentQuote.set(this.service.getNewQuote());
    this.userInput.set('');
    this.wpm.set(0);
    this.accuracy.set(100);
    this.progress.set(0);
    this.gameStarted.set(false);
    this.timerService.stop();
    this.timerService.timer.set(0);
    this.gameState.reset();
    if (this.inputElement) this.inputElement.nativeElement.value = '';
  }

  play() {
    this.gameStarted.set(true);
    this.startTime = Date.now();
    this.timerService.start();
    setTimeout(() => this.focusInput(), 0);
  }

  toggleRules() {
    this.showRules.update(v => !v);
  }

  focusInput() {
    if (this.gameStarted() && this.inputElement) {
      this.inputElement.nativeElement.focus();
    }
  }

  handleInput(event: any) {
    if (!this.gameStarted() || this.gameState.isWon()) return;

    let val = event.target.value;
    const targetText = this.currentQuote()?.text || '';
    
    // Prevent typing past the length of the quote
    if (val.length > targetText.length) {
      val = val.slice(0, targetText.length);
      event.target.value = val; // Force input element value back
    }
    
    this.userInput.set(val);
    this.updateStats();
    this.checkWin();
  }

  updateStats() {
    const text = this.currentQuote()?.text || '';
    const stats = this.service.calculateStats(text, this.userInput(), this.startTime);
    this.wpm.set(stats.wpm);
    this.accuracy.set(stats.accuracy);
    
    let correctCount = 0;
    const input = this.userInput();
    
    for (let i = 0; i < input.length; i++) {
        if (input[i] === text[i]) correctCount++;
    }
    
    const percentage = Math.min(100, (correctCount / text.length) * 100);
    this.progress.set(percentage);
  }

  checkWin() {
    if (this.userInput() === this.currentQuote()?.text) {
      this.timerService.stop();
      this.gameState.triggerWin();
      this.progress.set(100);
      if (this.inputElement) this.inputElement.nativeElement.blur();
    }
  }

  // --- Template Helpers ---

  isCorrect(index: number): boolean {
    const text = this.currentQuote()?.text || '';
    return index < this.userInput().length && this.userInput()[index] === text[index];
  }

  isIncorrect(index: number): boolean {
    const text = this.currentQuote()?.text || '';
    return index < this.userInput().length && this.userInput()[index] !== text[index];
  }

  isPending(index: number): boolean {
    return index >= this.userInput().length;
  }

  isCurrent(index: number): boolean {
    return index === this.userInput().length;
  }
}