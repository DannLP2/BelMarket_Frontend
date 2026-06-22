import { Component, EventEmitter, Input, Output, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppButtonComponent } from '../app-button/app-button.component';

@Component({
  selector: 'app-sticky-action-bar',
  standalone: true,
  imports: [CommonModule, AppButtonComponent],
  template: `
    <div 
      [ngClass]="mode === 'floating' ? floatingClasses : inlineClasses"
      [class.opacity-0]="!show"
      [class.translate-y-10]="!show && mode === 'floating'"
      [class.translate-y-4]="!show && mode === 'inline'"
      [class.scale-95]="!show"
      [class.pointer-events-none]="!show">
      
      <!-- Info Left Section (Only in floating mode) -->
      <div *ngIf="mode === 'floating'" class="flex items-center gap-4 shrink-0">
        <div class="w-11 h-11 rounded-full bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-400 shrink-0">
          <span class="material-icons-outlined text-[22px]">save_as</span>
        </div>
        <div class="hidden md:block">
          <h4 class="text-xs font-black text-white uppercase tracking-wider mb-0.5 leading-none">{{ title }}</h4>
          <p class="text-[9px] font-bold text-slate-400 tracking-widest uppercase leading-none">{{ message }}</p>
        </div>
      </div>

      <!-- Action Section -->
      <div class="flex items-center gap-4 sm:gap-8 shrink-0" [class.w-full]="mode === 'inline'" [class.justify-between]="mode === 'inline'" [class.ml-auto]="mode === 'floating'">
        <button 
          *ngIf="showDiscard"
          (click)="discard.emit()"
          [disabled]="loading"
          class="text-[10px] font-black uppercase tracking-[0.2em] transition-all disabled:opacity-30 whitespace-nowrap"
          [class.text-slate-400]="mode === 'floating'"
          [class.hover:text-white]="mode === 'floating'"
          [class.text-muted]="mode === 'inline'"
          [class.hover:text-main]="mode === 'inline'">
          {{ discardLabel }}
        </button>

        <app-button
          (click)="save.emit()"
          [loading]="loading"
          [label]="saveLabel"
          [icon]="saveIcon"
          variant="primary"
          size="md"
          rounded="full"
          class="min-w-[160px] sm:min-w-[200px]">
        </app-button>
      </div>

    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class AppStickyActionBarComponent {
  @Input() mode: 'floating' | 'inline' = 'floating';
  @Input() show = false;
  @Input() loading = false;

  get floatingClasses(): string {
    return 'fixed bottom-10 left-1/2 -translate-x-1/2 z-[1110] flex items-center gap-6 sm:gap-10 px-8 sm:px-12 py-3.5 sm:py-5 rounded-[3rem] shadow-2xl border border-white/10 bg-slate-900/95 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] origin-bottom animate-in slide-in-from-bottom-12 w-fit min-w-[320px] sm:min-w-[760px] max-w-[96vw]';
  }

  get inlineClasses(): string {
    return 'flex items-center w-full px-2 py-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] origin-top';
  }

  @Input() title = 'Cambios Pendientes';
  @Input() message = 'Tienes modificaciones sin guardar';
  @Input() saveLabel = 'Guardar Cambios';
  @Input() saveIcon = 'rocket_launch';
  @Input() showDiscard = true;
  @Input() discardLabel = 'DESCARTAR CAMBIOS';

  @Output() save = new EventEmitter<void>();
  @Output() discard = new EventEmitter<void>();
}
