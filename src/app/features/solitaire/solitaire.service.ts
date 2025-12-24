import { Injectable } from '@angular/core';
import { Card, Suit } from './solitaire.types';

@Injectable({ providedIn: 'root' })
export class SolitaireService {
  readonly SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

  createDeck(): Card[] {
    const deck: Card[] = [];
    for (const suit of this.SUITS) {
      for (let rank = 1; rank <= 13; rank++) {
        deck.push({
          id: `${suit}-${rank}`,
          suit,
          rank,
          faceUp: false
        });
      }
    }
    return deck;
  }

  shuffle(array: any[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  getRankLabel(rank: number): string {
    switch (rank) {
      case 1: return 'A';
      case 11: return 'J';
      case 12: return 'Q';
      case 13: return 'K';
      default: return rank.toString();
    }
  }

  getSuitSymbol(suit: Suit): string {
    switch (suit) {
      case 'hearts': return '♥';
      case 'diamonds': return '♦';
      case 'clubs': return '♣';
      case 'spades': return '♠';
      default: return '';
    }
  }
}