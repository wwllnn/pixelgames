export interface SudokuCell {
    row: number;
    col: number;
    value: number | null;
    solution: number;
    isFixed: boolean;
    isError: boolean;
    notes: number[];
}