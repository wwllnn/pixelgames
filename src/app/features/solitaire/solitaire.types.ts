export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export interface Card {
  id: string;
  suit: Suit;
  rank: number; // 1 (Ace) to 13 (King)
  faceUp: boolean;
}

export interface DragPayload {
  cards: Card[];
  sourceType: 'tableau' | 'waste' | 'foundation';
  sourceIndex: number; // For tableau/foundation column index
}