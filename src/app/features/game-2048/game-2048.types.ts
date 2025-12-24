export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Tile {
  id: number; // Unique ID for tracking animations
  value: number;
  row: number;
  col: number;
  isNew: boolean;   // For pop-in animation
  isMerged: boolean; // For merge pop animation
}

export interface GameState2048 {
  grid: Tile[];
  score: number;
  gameOver: boolean;
  won: boolean;
}