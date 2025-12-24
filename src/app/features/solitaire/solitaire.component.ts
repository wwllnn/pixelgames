import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SolitaireService } from './solitaire.service';
import { Card, DragPayload, Suit } from './solitaire.types';
import { TimerService } from '../../core/services/timer.service';
import { GameStateService } from '../../core/services/game-state.service';

@Component({
  selector: 'app-solitaire',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Integrated Header -->
    <header class="flex flex-col gap-4 border-b-4 border-slate-800 pb-4 w-full max-w-7xl mx-auto mb-6">
      <div class="flex justify-between items-center gap-4">
        <h1 class="text-2xl text-slate-300 drop-shadow-[2px_2px_0_theme(colors.slate.800)] cursor-pointer hover:text-slate-50 transition-colors whitespace-nowrap" (click)="goHome()">
          PIXEL<br/><span class="text-indigo-400">SOLITAIRE</span>
        </h1>
        
        <div class="flex gap-4 sm:gap-6 items-center">
            <!-- Desktop Rules Button -->
            <button (click)="toggleRules()" class="hidden sm:block px-3 py-2 border-2 border-indigo-900 text-indigo-400 hover:bg-indigo-900/30 hover:text-indigo-300 rounded-sm text-xs font-bold transition-colors h-[52px]">
                RULES
            </button>

            <!-- Game Stats (Stacked & Compacted) -->
            <div class="hidden sm:flex flex-col gap-1 font-bold">
                <div class="flex items-center justify-between gap-2 px-2 py-1 border-2 border-slate-800 bg-slate-900/50 rounded-sm w-32">
                    <span class="text-[10px] text-slate-500">SCORE</span>
                    <span class="text-xs text-slate-200">{{ score() }}</span>
                </div>
                <div class="flex items-center justify-between gap-2 px-2 py-1 border-2 border-slate-800 bg-slate-900/50 rounded-sm w-32">
                    <span class="text-[10px] text-slate-500">MOVES</span>
                    <span class="text-xs text-slate-200">{{ moves() }}</span>
                </div>
            </div>

            <!-- Timer -->
            <div class="text-right">
                <div class="text-[10px] text-slate-500 mb-1">TIME</div>
                <div class="text-2xl font-bold tracking-widest text-slate-50">{{ timerService.formattedTime() }}</div>
            </div>
        </div>
      </div>
      
      <!-- Mobile Stats Row -->
      <div class="flex sm:hidden justify-between text-xs text-slate-500 font-bold border-t-2 border-slate-900 pt-2">
         <span>SCORE: <span class="text-slate-300">{{ score() }}</span></span>
         <button (click)="toggleRules()" class="text-indigo-400 hover:text-indigo-300 underline">RULES</button>
         <span>MOVES: <span class="text-slate-300">{{ moves() }}</span></span>
      </div>
    </header>

    <main class="flex-1 p-2 max-w-7xl mx-auto w-full flex flex-col gap-6 relative">
        
        <!-- Rules Modal -->
        @if (showRules()) {
        <div class="absolute inset-0 z-50 flex items-start justify-center pt-10" (click)="toggleRules()">
          <div class="bg-slate-900 border-4 border-slate-700 max-w-md w-full shadow-[8px_8px_0_0_theme(colors.black)] p-6 text-sm text-slate-400" (click)="$event.stopPropagation()">
            <h2 class="text-indigo-400 font-bold text-lg mb-4">> RULES.TXT</h2>
            <ul class="space-y-2 list-disc pl-4">
                <li>Build <span class="text-slate-200">Foundations</span> (top right) up from Ace to King by suit.</li>
                <li>Build <span class="text-slate-200">Tableau</span> (bottom) down by alternating colors.</li>
                <li>Only <span class="text-yellow-400">Kings</span> can fill empty spaces.</li>
                <li>Drag and drop cards or double-click to auto-move.</li>
            </ul>
            <button (click)="toggleRules()" class="mt-6 w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold border-2 border-slate-600">CLOSE</button>
          </div>
        </div>
        }

        <!-- Top Row (Stock, Waste, Foundations) -->
        <div class="grid grid-cols-7 gap-2 sm:gap-4 items-start">
          
          <!-- Stock Pile -->
          <div class="relative w-full aspect-[5/7]">
            @if (stock().length > 0) {
              <div 
                (click)="drawCard()"
                class="absolute w-full h-full rounded-sm border-2 cursor-pointer flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] active:shadow-none active:translate-y-1 active:translate-x-1 transition-all bg-indigo-950 border-indigo-800 text-indigo-900">
                <div class="font-bold text-2xl select-none opacity-50">&lt;/&gt;</div>
              </div>
            } @else {
              <div 
                (click)="resetStock()"
                class="absolute w-full h-full rounded-sm border-2 border-dashed border-slate-800 flex items-center justify-center cursor-pointer hover:bg-slate-900 text-slate-700">
                <span class="text-xs sm:text-sm font-bold">RESET</span>
              </div>
            }
          </div>

          <!-- Waste Pile -->
          <div class="relative w-full aspect-[5/7]">
            @if (waste().length > 0) {
              @for (card of waste(); track card.id; let i = $index; let last = $last) {
                @if (i >= waste().length - 3) {
                  <div 
                    [class.cursor-grab]="last"
                    [draggable]="last"
                    (dragstart)="last ? onDragStart($event, [card], 'waste', 0) : null"
                    (dblclick)="last ? autoMove(card, 'waste', 0) : null"
                    class="absolute w-full h-full rounded-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] border-2 flex flex-col justify-between p-1 sm:p-2 transition-transform bg-slate-800 border-slate-600"
                    [class.text-cyan-400]="getCardColor(card.suit) === 'red'"
                    [class.text-slate-400]="getCardColor(card.suit) === 'black'"
                    [style.transform]="'translateX(' + (i - (waste().length > 3 ? waste().length - 3 : 0)) * 4 + 'px)'">
                    
                    <div class="flex justify-between leading-none">
                      <span class="font-bold text-sm sm:text-base">{{ service.getRankLabel(card.rank) }}</span>
                      <span class="text-xs sm:text-sm">{{ service.getSuitSymbol(card.suit) }}</span>
                    </div>
                    <div class="absolute inset-0 flex items-center justify-center text-4xl sm:text-5xl opacity-20 pointer-events-none">
                      {{ service.getSuitSymbol(card.suit) }}
                    </div>
                  </div>
                }
              }
            }
          </div>

          <!-- Spacer -->
          <div></div>

          <!-- Foundations -->
          @for (foundation of foundations(); track $index; let i = $index) {
            <div 
              (dragover)="onDragOver($event)"
              (drop)="onDrop($event, 'foundation', i)"
              class="relative w-full aspect-[5/7] rounded-sm border-2 flex items-center justify-center bg-slate-900/50 border-slate-800 text-slate-800">
              
              <!-- Placeholder Icon -->
              @if (foundation.length === 0) {
                <span class="text-3xl sm:text-4xl opacity-20">{{ service.getSuitSymbol(service.SUITS[i]) }}</span>
              }

              <!-- Top Card -->
              @if (foundation.length > 0) {
                <div 
                  [draggable]="true"
                  (dragstart)="onDragStart($event, [foundation[foundation.length - 1]], 'foundation', i)"
                  class="absolute inset-0 rounded-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] border-2 flex flex-col justify-between p-1 sm:p-2 bg-slate-800 border-slate-600"
                  [class.text-cyan-400]="getCardColor(foundation[foundation.length - 1].suit) === 'red'"
                  [class.text-slate-400]="getCardColor(foundation[foundation.length - 1].suit) === 'black'">
                  <div class="flex justify-between leading-none">
                    <span class="font-bold text-sm sm:text-base">{{ service.getRankLabel(foundation[foundation.length - 1].rank) }}</span>
                    <span class="text-xs sm:text-sm">{{ service.getSuitSymbol(foundation[foundation.length - 1].suit) }}</span>
                  </div>
                  <div class="absolute inset-0 flex items-center justify-center text-4xl sm:text-5xl opacity-20 pointer-events-none">
                    {{ service.getSuitSymbol(foundation[foundation.length - 1].suit) }}
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Tableau -->
        <div class="grid grid-cols-7 gap-2 sm:gap-4 flex-1 h-full min-h-[500px]">
          @for (column of tableau(); track $index; let colIndex = $index) {
            <div 
              (dragover)="onDragOver($event)"
              (drop)="onDrop($event, 'tableau', colIndex)"
              class="relative w-full h-full">
              
              <!-- Empty Column Placeholder -->
              <div class="w-full aspect-[5/7] rounded-sm border-2 border-dashed border-slate-800 opacity-30"></div>

              <!-- Cards -->
              @for (card of column; track card.id; let cardIndex = $index) {
                <div 
                  class="absolute w-full aspect-[5/7] transition-all"
                  [style.top]="getCardTop(colIndex, cardIndex)"
                  [style.z-index]="cardIndex">
                  
                  @if (!card.faceUp) {
                    <!-- Face Down Card -->
                    <div 
                      (click)="revealCard(colIndex, cardIndex)"
                      class="w-full h-full rounded-sm border-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] flex items-center justify-center cursor-pointer bg-indigo-950 border-indigo-800 text-indigo-900">
                      <div class="text-lg font-bold opacity-40">#</div>
                    </div>
                  } @else {
                    <!-- Face Up Card -->
                    <div 
                      [draggable]="true"
                      (dragstart)="onDragStart($event, column.slice(cardIndex), 'tableau', colIndex)"
                      (dblclick)="autoMove(card, 'tableau', colIndex)"
                      class="w-full h-full rounded-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] border-2 flex flex-col justify-between p-1 sm:p-2 cursor-grab active:cursor-grabbing bg-slate-800 border-slate-600"
                      [class.text-cyan-400]="getCardColor(card.suit) === 'red'"
                      [class.text-slate-400]="getCardColor(card.suit) === 'black'">
                      
                      <div class="flex justify-between leading-none">
                        <span class="font-bold text-sm sm:text-base">{{ service.getRankLabel(card.rank) }}</span>
                        <span class="text-xs sm:text-sm">{{ service.getSuitSymbol(card.suit) }}</span>
                      </div>
                      <div class="absolute inset-0 flex items-center justify-center text-4xl sm:text-5xl opacity-20 pointer-events-none">
                        {{ service.getSuitSymbol(card.suit) }}
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>
      </main>
  `
})
export class SolitaireComponent implements OnInit, OnDestroy {
  public service = inject(SolitaireService);
  public timerService = inject(TimerService);
  private gameState = inject(GameStateService);
  private router = inject(Router);

  // State
  stock = signal<Card[]>([]);
  waste = signal<Card[]>([]);
  foundations = signal<Card[][]>([[], [], [], []]);
  tableau = signal<Card[][]>([[], [], [], [], [], [], []]);
  
  score = signal(0);
  moves = signal(0);
  showRules = signal(false);
  gameStarted = signal(false);

  ngOnInit() {
    this.newGame();
  }

  ngOnDestroy() {
    this.timerService.stop();
    this.timerService.timer.set(0);
  }

  goHome() {
    this.router.navigate(['/']);
  }

  // --- Logic ---

  getCardColor(suit: Suit): 'red' | 'black' {
    return (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black';
  }

  getCardTop(colIndex: number, cardIndex: number): string {
    const column = this.tableau()[colIndex];
    let top = 0;
    for (let i = 0; i < cardIndex; i++) {
        // Face up cards need more vertical spacing to show rank/suit
        // Face down cards can be stacked tighter
        top += column[i].faceUp ? 30 : 8; 
    }
    return `${top}px`;
  }

  newGame() {
    const deck = this.service.createDeck();
    this.service.shuffle(deck);
    
    this.stock.set([]);
    this.waste.set([]);
    this.foundations.set([[], [], [], []]);
    const newTableau: Card[][] = [[], [], [], [], [], [], []];
    this.score.set(0);
    this.moves.set(0);
    this.gameStarted.set(false);
    this.gameState.reset();
    this.timerService.stop();
    this.timerService.timer.set(0);

    // Deal
    let cardIndex = 0;
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j <= i; j++) {
        const card = deck[cardIndex++];
        if (j === i) card.faceUp = true; 
        newTableau[i].push(card);
      }
    }

    this.stock.set(deck.slice(cardIndex));
    this.tableau.set(newTableau);
  }

  checkGameStart() {
    if (!this.gameStarted()) {
        this.gameStarted.set(true);
        this.timerService.start();
    }
  }

  toggleRules() {
    this.showRules.update(v => !v);
  }

  drawCard() {
    this.checkGameStart();
    const currentStock = this.stock();
    const currentWaste = this.waste();

    if (currentStock.length === 0) return;

    const card = currentStock[0];
    card.faceUp = true;

    this.stock.set(currentStock.slice(1));
    this.waste.set([...currentWaste, card]);
    this.moves.update(m => m + 1);
  }

  resetStock() {
    this.checkGameStart();
    const currentWaste = this.waste();
    if (currentWaste.length === 0) return;

    const newStock = currentWaste.reverse().map(c => ({ ...c, faceUp: false }));
    this.stock.set(newStock);
    this.waste.set([]);
    this.moves.update(m => m + 1);
  }

  revealCard(colIndex: number, cardIndex: number) {
    this.checkGameStart();
    const tableau = this.tableau();
    const column = tableau[colIndex];
    
    if (cardIndex === column.length - 1 && !column[cardIndex].faceUp) {
      const newTableau = [...tableau];
      newTableau[colIndex] = [...column];
      newTableau[colIndex][cardIndex] = { ...newTableau[colIndex][cardIndex], faceUp: true };
      
      this.tableau.set(newTableau);
      this.score.update(s => s + 5);
    }
  }

  // --- Logic & Validation ---

  canMoveToFoundation(card: Card, foundationIndex: number): boolean {
    const pile = this.foundations()[foundationIndex];
    if (pile.length === 0) {
      return card.rank === 1 && card.suit === this.service.SUITS[foundationIndex];
    }
    const topCard = pile[pile.length - 1];
    return card.suit === topCard.suit && card.rank === topCard.rank + 1;
  }

  canMoveToTableau(card: Card, colIndex: number): boolean {
    const column = this.tableau()[colIndex];
    if (column.length === 0) {
      return card.rank === 13;
    }
    const topCard = column[column.length - 1];
    const cardColor = this.getCardColor(card.suit);
    const topCardColor = this.getCardColor(topCard.suit);

    return cardColor !== topCardColor && card.rank === topCard.rank - 1;
  }

  // --- Drag & Drop ---

  dragData: DragPayload | null = null;

  onDragStart(e: DragEvent, cards: Card[], sourceType: 'tableau' | 'waste' | 'foundation', sourceIndex: number) {
    if (!cards[0].faceUp) return;
    this.dragData = { cards, sourceType, sourceIndex };
    e.dataTransfer?.setData('text/plain', '');
    e.dataTransfer!.effectAllowed = 'move';
  }

  onDragOver(e: DragEvent) {
    e.preventDefault();
    e.dataTransfer!.dropEffect = 'move';
  }

  onDrop(e: DragEvent, targetType: 'tableau' | 'foundation', targetIndex: number) {
    e.preventDefault();
    if (!this.dragData) return;
    this.checkGameStart();

    const { cards, sourceType, sourceIndex } = this.dragData;
    const movingCard = cards[0];
    let success = false;

    if (targetType === 'foundation') {
      if (cards.length === 1 && this.canMoveToFoundation(movingCard, targetIndex)) {
        this.executeMoveToFoundation(movingCard, sourceType, sourceIndex, targetIndex);
        success = true;
      }
    } else if (targetType === 'tableau') {
      if (this.canMoveToTableau(movingCard, targetIndex)) {
        this.executeMoveToTableau(cards, sourceType, sourceIndex, targetIndex);
        success = true;
      }
    }

    if (success) {
      this.moves.update(m => m + 1);
      this.checkAutoFlip(sourceType, sourceIndex);
      this.checkVictory();
    }
    this.dragData = null;
  }

  // --- Auto Move ---

  autoMove(card: Card, sourceType: 'tableau' | 'waste', sourceIndex: number) {
    this.checkGameStart();
    for (let i = 0; i < 4; i++) {
      if (this.canMoveToFoundation(card, i)) {
        if (sourceType === 'tableau') {
          const col = this.tableau()[sourceIndex];
          if (col[col.length - 1].id !== card.id) return; 
        }
        this.executeMoveToFoundation(card, sourceType, sourceIndex, i);
        this.moves.update(m => m + 1);
        this.checkAutoFlip(sourceType, sourceIndex);
        this.checkVictory();
        return;
      }
    }
  }

  // --- Execution Helpers ---

  executeMoveToFoundation(card: Card, sourceType: string, sourceIndex: number, foundationIndex: number) {
    if (sourceType === 'waste') {
      this.waste.update(w => w.slice(0, -1));
    } else if (sourceType === 'tableau') {
      this.tableau.update(t => {
        const newT = [...t];
        newT[sourceIndex] = newT[sourceIndex].slice(0, -1);
        return newT;
      });
    } else if (sourceType === 'foundation') {
       this.foundations.update(f => {
         const newF = [...f];
         newF[sourceIndex] = newF[sourceIndex].slice(0, -1);
         return newF;
       });
    }

    this.foundations.update(f => {
      const newF = [...f];
      newF[foundationIndex] = [...newF[foundationIndex], card];
      return newF;
    });
    this.score.update(s => s + 10);
  }

  executeMoveToTableau(cards: Card[], sourceType: string, sourceIndex: number, targetIndex: number) {
    if (sourceType === 'waste') {
      this.waste.update(w => w.slice(0, -1));
    } else if (sourceType === 'tableau') {
      this.tableau.update(t => {
        const newT = [...t];
        newT[sourceIndex] = newT[sourceIndex].slice(0, newT[sourceIndex].length - cards.length);
        return newT;
      });
    } else if (sourceType === 'foundation') {
       this.foundations.update(f => {
         const newF = [...f];
         newF[sourceIndex] = newF[sourceIndex].slice(0, -1);
         return newF;
       });
       this.score.update(s => s - 10);
    }

    this.tableau.update(t => {
      const newT = [...t];
      newT[targetIndex] = [...newT[targetIndex], ...cards];
      return newT;
    });
  }

  checkAutoFlip(sourceType: string, sourceIndex: number) {
    if (sourceType === 'tableau') {
      const col = this.tableau()[sourceIndex];
      if (col.length > 0) {
        const topCard = col[col.length - 1];
        if (!topCard.faceUp) {
          this.revealCard(sourceIndex, col.length - 1);
        }
      }
    }
  }

  checkVictory() {
    if (this.foundations().every(pile => pile.length === 13)) {
        this.timerService.stop();
        this.gameState.triggerWin();
    }
  }
}