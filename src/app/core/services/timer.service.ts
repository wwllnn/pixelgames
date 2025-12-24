import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TimerService {
  timer = signal<number>(0);
  private interval: any;

  start() {
    this.stop();
    this.timer.set(0);
    this.interval = setInterval(() => {
      this.timer.update(t => t + 1);
    }, 1000);
  }

  stop() {
    if (this.interval) clearInterval(this.interval);
  }

  formattedTime() {
    const t = this.timer();
    const m = Math.floor(t / 60);
    const s = t % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
}