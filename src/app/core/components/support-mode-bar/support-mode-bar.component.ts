import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-support-mode-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="authService.isImpersonating()" 
         class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[2000] animate-bounce-in">
      
      <div class="flex items-center gap-4 px-6 py-3 bg-gray-900/90 dark:bg-black/90 backdrop-blur-xl rounded-full border border-white/20 shadow-2xl ring-4 ring-indigo-500/20">
        
        <!-- User Info -->
        <div class="flex items-center gap-3 pr-4 border-r border-white/10">
          <div class="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-black shadow-lg">
            <img *ngIf="authService.currentUser()?.profilePictureUrl" 
                 [src]="authService.currentUser()?.profilePictureUrl" 
                 class="w-full h-full object-cover rounded-full">
            <span *ngIf="!authService.currentUser()?.profilePictureUrl">
              {{ authService.currentUser()?.name?.charAt(0) }}
            </span>
          </div>
          <div class="flex flex-col">
            <p class="text-[9px] font-black uppercase tracking-widest text-indigo-400 leading-none mb-0.5">Modo Soporte Activo</p>
            <p class="text-xs font-bold text-white leading-none">Viendo como {{ authService.currentUser()?.name }}</p>
          </div>
        </div>

        <!-- Stop Button -->
        <button (click)="authService.stopImpersonating()" 
                class="flex items-center gap-2 px-4 py-2 bg-white rounded-full text-gray-900 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 hover:text-white transition-all active:scale-95 group">
          <span class="material-icons-outlined text-sm group-hover:rotate-180 transition-transform duration-500">logout</span>
          <span>Volver a mi Cuenta</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .animate-bounce-in {
      animation: bounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    }
    @keyframes bounceIn {
      0% { opacity: 0; transform: translate(-50%, 100px) scale(0.3); }
      70% { transform: translate(-50%, -10px) scale(1.05); }
      100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
    }
  `]
})
export class SupportModeBarComponent {
  authService = inject(AuthService);
}
