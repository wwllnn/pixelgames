export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type View = 'home' | 'sudoku' | 'minesweeper' | 'wordle' | 'solitaire' | 'game-2048';

export interface Particle {
  tx: string;
  ty: string;
  color: string;
}

export interface Firework {
  id: number;
  left: string;
  top: string;
  particles: Particle[];
  animationDelay: string;
}

export interface Star {
  top: string;
  left: string;
  size: string;
  animationDelay: string;
  duration: string;
  opacity: number;
}