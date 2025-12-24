export interface RaceState {
    originalText: string;
    typedText: string;
    currentIndex: number;
    errors: number[]; // Indices of incorrect characters
    wpm: number;
    accuracy: number;
    progress: number; // 0 to 100
    isFinished: boolean;
}
  
export interface Quote {
    text: string;
    author: string;
    source: string;
    year: string;
}