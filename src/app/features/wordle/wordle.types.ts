export type LetterState = 'correct' | 'present' | 'absent' | 'empty' | 'tbd';

export interface Letter {
  char: string;
  state: LetterState;
}