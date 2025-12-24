import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GameStateService {
  isWon = signal<boolean>(false);
  isLost = signal<boolean>(false);

  metadata = signal<any>(null);

  triggerWin(data?: any) {
    if (data) this.metadata.set(data);
    this.isWon.set(true);
  }

  triggerLoss(data?: any) {
    if (data) this.metadata.set(data);
    this.isLost.set(true);
  }

  reset() {
    this.isWon.set(false);
    this.isLost.set(false);
    this.metadata.set(null);
  }
}