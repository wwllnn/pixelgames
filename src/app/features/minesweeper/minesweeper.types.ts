export interface MineCell {
    row: number;
    col: number;
    isMine: boolean;
    isRevealed: boolean;
    isFlagged: boolean;
    neighborCount: number;
    isExploded: boolean;
    revealDelay: string;
}