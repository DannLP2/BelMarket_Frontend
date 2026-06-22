import { Component, Input, Output, EventEmitter, effect, signal, ViewChild, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../core/services/app-portal.service';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule, PortalModule],
  template: `
    <ng-template cdkPortal>
      <div *ngIf="isOpenSignal()" class="fixed inset-0 z-[1000] flex items-center justify-center p-4 overflow-hidden">
      <!-- Backdrop -->
      <div 
        class="fixed inset-0 bg-black/60 backdrop-blur-md animate-backdrop-fade cursor-pointer" 
        (click)="onBackdropClick()">
      </div>
      
      <!-- Modal Content Container -->
      <div 
        [class]="'relative w-full z-10 animate-modal-in ' + sizeClasses"
        (click)="$event.stopPropagation()">
        
        <div [class]="modalClasses">
          <!-- Horizontal Split Container -->
          <div class="flex flex-col lg:flex-row h-full max-h-[90vh]">
            
            <!-- Sidebar (Desktop only) -->
            <div *ngIf="layout === 'horizontal'" 
                 class="hidden lg:block w-full lg:w-[35%] xl:w-[30%] shrink-0 p-6 lg:p-8 bg-gray-50/50 dark:bg-white/[0.03] lg:border-r border-gray-100 dark:border-white/5 relative z-10 overflow-y-auto no-scrollbar lg:rounded-l-[2.5rem]">
              <ng-content select="[modal-sidebar]"></ng-content>
            </div>

            <!-- Main Content Area (Header + Body + Footer) -->
            <div class="flex-1 flex flex-col min-w-0 relative bg-white dark:bg-gray-900 shadow-2xl">
              
              <!-- Decorative background elements -->
              <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 dark:bg-primary-500/20 blur-[80px] rounded-full pointer-events-none"></div>

              <!-- Header -->
              <div class="relative shrink-0 px-6 py-4 md:px-8 md:py-5 flex justify-between items-center z-20 border-b border-gray-100 dark:border-white/5 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
                <div class="space-y-1 w-full">
                  <h2 *ngIf="title" class="text-2xl md:text-3xl font-black brand-font tracking-tight text-main dark:text-white flex items-center gap-3">
                    {{ title }}
                    <!-- Mode Icon (Minimalist) -->
                    <div *ngIf="showModeBadge && isEditing" 
                         class="w-7 h-7 rounded-full bg-primary-500/10 text-primary-600 border border-primary-500/20 flex items-center justify-center shrink-0 animate-in fade-in zoom-in duration-300">
                      <span class="material-icons-outlined text-base">edit</span>
                    </div>
                    <div *ngIf="showModeBadge && !isEditing && variant === 'form'" 
                         class="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center shrink-0 animate-in fade-in zoom-in duration-300">
                      <span class="material-icons-outlined text-base">add</span>
                    </div>
                  </h2>
                  <p *ngIf="subtitle" class="text-muted text-[10px] font-black tracking-[0.2em] uppercase">
                    {{ subtitle }}
                  </p>
                  <ng-content select="[modal-header]"></ng-content>
                </div>

                <!-- Close Button -->
                <button 
                  *ngIf="closable" 
                  (click)="onClose()" 
                  class="w-8 h-8 md:w-10 md:h-10 shrink-0 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 hover:bg-rose-500 hover:text-white transition-all active:scale-95 group">
                  <span class="material-icons-outlined text-lg md:text-xl group-hover:rotate-90 transition-transform">close</span>
                </button>
              </div>

              <!-- Subheader -->
              <div class="relative shrink-0 z-20 bg-white dark:bg-gray-900">
                <ng-content select="[modal-subheader]"></ng-content>
              </div>

              <!-- Body -->
              <div [class]="bodyClasses + ' ' + bodyClassSignal()" class="flex-1">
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
      </div>
    </ng-template>
  `,
  styles: [`
    .animate-modal-in { 
      animation: modalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1); 
    }
    .animate-backdrop-fade {
      animation: backdropFade 0.4s ease-out forwards;
    }
    @keyframes backdropFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes modalIn { 
      from { opacity: 0; transform: scale(0.9) translateY(20px); } 
      to { opacity: 1; transform: scale(1) translateY(0); } 
    }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class AppModalComponent implements OnDestroy {
  @Input() set isOpen(value: boolean) { this.isOpenSignal.set(value); }
  get isOpen() { return this.isOpenSignal(); }
  isOpenSignal = signal(false);

  @Input() title = '';
  @Input() subtitle = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' | 'full' = 'md';
  @Input() closable = true;
  @Input() hasFooter = true;
  @Input() layout: 'vertical' | 'horizontal' = 'vertical';
  @Input() variant: 'standard' | 'form' = 'standard';
  @Input() isEditing = false;
  @Input() showModeBadge = true;
  @Input() hasChanges = false;
  @Input() set bodyClass(value: string) { this.bodyClassSignal.set(value); }
  bodyClassSignal = signal('');
  /** When true, uses the secondary overlay portal channel so this modal
   * can stack on top of another modal without replacing it. */
  @Input() useOverlayPortal = false;

  private portalService = inject(AppPortalService);
  @ViewChild(CdkPortal) portal!: CdkPortal;

  // Outputs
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

  // Computed size classes
  get sizeClasses(): string {
    const sizes = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-2xl',
      xl: 'max-w-4xl',
      full: 'max-w-[95vw] h-[90vh]'
    };
    return sizes[this.size];
  }

  get modalClasses(): string {
    const base = 'bg-white dark:bg-gray-900 rounded-[2.5rem] w-full animate-modal-pop shadow-2xl border border-white/10 relative overflow-hidden my-auto';
    const variantClasses = this.variant === 'form'
      ? 'border-gray-100 dark:border-gray-800'
      : '';
    return `${base} ${variantClasses} ${this.sizeClasses}`;
  }

  get bodyClasses(): string {
    const base = 'px-8 relative z-10 custom-scrollbar overflow-y-auto max-h-[85vh]';
    const padding = this.variant === 'form' ? 'py-4' : 'py-6';
    return `${base} ${padding}`;
  }

  get footerClasses(): string {
    if (this.variant === 'form') {
      return 'px-8 py-6 bg-gray-50/80 dark:bg-gray-800/90 border-t border-gray-100 dark:border-white/5 relative z-10 min-h-[100px] flex items-center shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.05)]';
    }
    return 'px-8 pb-8 relative z-10';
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
