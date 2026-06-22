import { Component, Input, Output, EventEmitter, effect, signal, ViewChild, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../core/services/app-portal.service';

@Component({
  selector: 'app-mobile-modal',
  standalone: true,
  imports: [CommonModule, PortalModule],
  template: `
    <ng-template cdkPortal>
      <div *ngIf="isOpenSignal()" class="fixed inset-0 z-[1000] flex items-end justify-center overflow-hidden">
      <!-- Backdrop -->
      <div 
        class="fixed inset-0 bg-black/60 backdrop-blur-md animate-backdrop-fade cursor-pointer" 
        (click)="onBackdropClick()">
      </div>
      
      <!-- Modal Content Container -->
      <div 
        class="relative w-full z-10 animate-modal-slide-up"
        (click)="$event.stopPropagation()">
        
        <div class="bg-white dark:bg-gray-900 rounded-t-[2.5rem] w-full shadow-2xl relative overflow-hidden ring-1 ring-white/10">
          <!-- Main Content Area (Mobile Optimized) -->
          <div class="flex flex-col h-full max-h-[92vh]">
            
            <!-- Header -->
            <div class="relative shrink-0 px-6 py-4 flex justify-between items-center z-20 border-b border-gray-100 dark:border-white/5 bg-white dark:bg-gray-900">
              <div class="space-y-0.5">
                <h2 *ngIf="title" class="text-xl font-black brand-font tracking-tight text-main dark:text-white uppercase leading-tight flex items-center gap-2">
                  {{ title }}
                  <div *ngIf="showModeBadge && isEditing" 
                       class="w-6 h-6 rounded-lg bg-primary-500/10 text-primary-600 border border-primary-500/20 flex items-center justify-center shrink-0 animate-in fade-in zoom-in duration-300">
                    <span class="material-icons-outlined text-sm">edit</span>
                  </div>
                  <div *ngIf="showModeBadge && !isEditing && variant === 'form'" 
                       class="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center shrink-0 animate-in fade-in zoom-in duration-300">
                    <span class="material-icons-outlined text-sm">add</span>
                  </div>
                </h2>
                <p *ngIf="subtitle" class="text-muted text-[9px] font-black tracking-[0.2em] uppercase">
                  {{ subtitle }}
                </p>
                <ng-content select="[modal-header]"></ng-content>
              </div>

              <!-- Close Button -->
              <button 
                *ngIf="closable" 
                (click)="onClose()" 
                class="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 active:scale-90 transition-transform">
                <span class="material-icons-outlined text-lg">close</span>
              </button>
            </div>

            <!-- Subheader -->
            <div class="relative shrink-0 z-20 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-white/5">
               <ng-content select="[modal-subheader]"></ng-content>
            </div>

            <!-- Body -->
            <div [class]="bodyClasses" class="flex-1">
              <ng-content select="[modal-body]"></ng-content>
              <ng-content></ng-content>
            </div>

            <div *ngIf="hasFooter" 
                 [class]="footerClasses"
                 class="transition-all duration-500">
              <ng-content select="[modal-footer]"></ng-content>
            </div>
          </div>
        </div>
      </div>
      </div>
    </ng-template>
  `,
  styles: [`
    .animate-modal-slide-up { 
      animation: modalSlideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1); 
    }
    .animate-backdrop-fade {
      animation: backdropFade 0.4s ease-out forwards;
    }
    @keyframes backdropFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes modalSlideUp { 
      from { opacity: 0; transform: translateY(100%); } 
      to { opacity: 1; transform: translateY(0); } 
    }
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
  `]
})
export class AppMobileModalComponent implements OnDestroy {
  @Input() set isOpen(value: boolean) { this.isOpenSignal.set(value); }
  get isOpen() { return this.isOpenSignal(); }
  isOpenSignal = signal(false);

  @Input() title = '';
  @Input() subtitle = '';
  @Input() closable = true;
  @Input() hasFooter = true;
  @Input() variant: 'standard' | 'form' = 'standard';
  @Input() isEditing = false;
  @Input() showModeBadge = true;
  @Input() hasChanges = false;
  /** When true, uses the secondary overlay portal channel so this modal
   * can stack on top of another modal without replacing it. */
  @Input() useOverlayPortal = false;

  private portalService = inject(AppPortalService);
  @ViewChild(CdkPortal) portal!: CdkPortal;

  @Output() close = new EventEmitter<void>();

  constructor() {
    effect(() => {
      if (this.isOpenSignal()) {
        setTimeout(() => {
          if (this.portal) {
            if (this.useOverlayPortal) {
              this.portalService.setOverlayPortal(this.portal);
            } else {
              this.portalService.setPortal(this.portal);
            }
          }
        });
      } else {
        if (this.useOverlayPortal) {
          this.portalService.clearOverlayPortal();
        } else {
          this.portalService.clearPortal();
        }
      }
    }, { allowSignalWrites: true });
  }

  ngOnDestroy() {
    if (this.isOpenSignal()) {
      if (this.useOverlayPortal) {
        this.portalService.clearOverlayPortal();
      } else {
        this.portalService.clearPortal();
      }
    }
  }

  get bodyClasses(): string {
    const base = 'px-6 relative z-10 custom-scrollbar overflow-y-auto max-h-[80vh]';
    const padding = this.variant === 'form' ? 'py-2' : 'py-4';
    return `${base} ${padding}`;
  }

  get footerClasses(): string {
    if (this.variant === 'form') {
      return 'px-6 py-4 bg-gray-50/80 dark:bg-gray-800/90 border-t border-gray-100 dark:border-white/5 relative z-10 min-h-[80px] flex items-center shadow-[0_-4px_15px_-3px_rgba(0,0,0,0.05)]';
    }
    return 'px-6 pb-8 relative z-10';
  }

  onClose() {
    if (this.closable) {
      this.close.emit();
    }
  }

  onBackdropClick() {
    if (this.closable) {
      this.onClose();
    }
  }
}
