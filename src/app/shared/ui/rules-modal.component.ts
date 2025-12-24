import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rules-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4" (click)="close.emit()">
      <div class="bg-slate-900 border-4 border-slate-700 max-w-sm w-full shadow-[8px_8px_0_0_theme(colors.black)] p-6 text-sm text-slate-400" (click)="$event.stopPropagation()">
        <h2 class="font-bold text-lg mb-4 font-mono" [ngClass]="titleColorClass">> {{ title }}</h2>
        
        <!-- Game-specific rules go here -->
        <div class="space-y-4 font-mono">
          <ng-content></ng-content>
        </div>

        <button (click)="close.emit()" class="mt-6 w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold border-2 border-slate-600 shadow-[4px_4px_0_0_theme(colors.black)] active:translate-y-1 active:shadow-none transition-all">
          CLOSE
        </button>
      </div>
    </div>
  `
})
export class RulesModalComponent {
  @Input() title = 'RULES.TXT';
  @Input() titleColorClass = 'text-slate-200'; // Allow overriding the title color (e.g. Amber for 2048)
  @Output() close = new EventEmitter<void>();
}