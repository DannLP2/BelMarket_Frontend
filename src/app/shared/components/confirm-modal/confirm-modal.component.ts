import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmService } from '../../../core/services/confirm.service';
import { AppButtonComponent } from '../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../shared/components/app-modal/app-modal.component';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule, AppButtonComponent, AppModalComponent],
  template: `
    <app-modal 
      [isOpen]="confirmService.isOpen()" 
      (close)="confirmService.handleResolve(false)" 
      size="sm"
      [closable]="true">
      
      <div modal-body class="text-center space-y-6 pt-2">
        <!-- Icon/Visual -->
        <div [class]="'mx-auto w-16 h-16 rounded-3xl flex items-center justify-center mb-2 ' + 
                     (confirmService.options().isDanger ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-500' : 'bg-primary-50 dark:bg-primary-900/20 text-primary-500')">
          <span class="material-icons-outlined text-3xl">
            {{ confirmService.options().isDanger ? 'report_problem' : 'help_outline' }}
          </span>
        </div>

        <div class="space-y-2">
          <h3 class="text-xl font-black text-gray-900 dark:text-white brand-font tracking-tight">
            {{ confirmService.options().title }}
          </h3>
          <p *ngIf="confirmService.options().subtitle" class="text-[10px] font-black uppercase tracking-[0.2em] text-primary-500 mb-1">
            {{ confirmService.options().subtitle }}
          </p>
          <p class="text-[11px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest leading-relaxed">
            {{ confirmService.options().message }}
          </p>
        </div>

        <!-- Address Card (If present) -->
        <div *ngIf="confirmService.options().address" 
             class="bg-gray-50 dark:bg-gray-900/50 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 text-left animate-slide-up">
          <div class="flex items-start gap-4">
            <div class="w-10 h-10 rounded-2xl bg-primary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/20">
              <span class="material-icons-outlined text-xl">
                {{ confirmService.options().address?.title?.toLowerCase() === 'casa' ? 'home' : 'business' }}
              </span>
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="text-xs font-black uppercase tracking-tight text-gray-900 dark:text-white mb-0.5">
                {{ confirmService.options().address?.title }}
              </h4>
              <p class="text-[11px] font-bold text-gray-500 line-clamp-2">
                {{ confirmService.options().address?.street }}
              </p>
              <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mt-1">
                {{ confirmService.options().address?.city }}
              </p>
            </div>
          </div>
        </div>

        <!-- Password Requirement -->
        <div *ngIf="confirmService.options().requirePassword" class="space-y-3 animate-slide-up px-2 pb-2">
           <div class="relative group">
             <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-rose-500 transition-colors pointer-events-none">lock_outline</span>
             <input [type]="confirmService.showPassword() ? 'text' : 'password'" 
                    [value]="confirmService.passwordValue()"
                    (input)="confirmService.passwordValue.set($any($event.target).value)"
                    placeholder="Contraseña de confirmación" 
                    class="form-input-premium !pl-12 !pr-14 !py-4">
             <button type="button" (click)="confirmService.showPassword.set(!confirmService.showPassword())" 
                     class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-black/20 text-muted/40 hover:text-rose-500 transition-all active:scale-90">
               <span class="material-icons-outlined text-[18px]">{{ confirmService.showPassword() ? 'visibility_off' : 'visibility' }}</span>
             </button>
           </div>
           <p class="text-[9px] font-black uppercase tracking-widest text-rose-500/60">Esta acción requiere tu clave original</p>
        </div>

        <!-- Actions -->
        <div class="grid grid-cols-2 gap-3 pt-2">
          <app-button
                  (click)="confirmService.handleResolve(false)"
                  [label]="confirmService.options().cancelText || 'Cancelar'"
                  variant="white"
                  [fullWidth]="true"
                  size="sm">
          </app-button>
          
          <app-button
                  (click)="confirmService.handleResolve(true)"
                  [label]="confirmService.options().confirmText || 'Confirmar'"
                  [variant]="confirmService.options().isDanger ? 'danger' : 'primary'"
                  [fullWidth]="true"
                  [disabled]="!!confirmService.options().requirePassword && !confirmService.passwordValue().trim()"
                  size="sm">
          </app-button>
        </div>
      </div>
    </app-modal>
  `,
  styles: [`
    :host { display: block; }
    .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
    .brand-font { font-family: 'Outfit', sans-serif; }
    
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `]
})
export class ConfirmModalComponent {
  public confirmService = inject(ConfirmService);
}
