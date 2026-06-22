import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthTransitionService } from '../../services/auth-transition.service';

@Component({
  selector: 'app-auth-transition',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="state().type !== null" 
         class="fixed inset-0 z-[10000] flex items-center justify-center transition-all duration-500 backdrop-blur-xl"
         [ngClass]="{
            'opacity-100': state().isActive,
            'opacity-0 pointer-events-none': !state().isActive,
            'bg-white/80 dark:bg-[#060913]/90': state().type === 'login',
            'bg-black/95 dark:bg-[#060913]/95': state().type === 'logout'
         }">
      
      <!-- Premium Login Content -->
      <div *ngIf="state().type === 'login'" class="flex flex-col items-center gap-5 animate-fade-in-up text-center relative z-10 w-full max-w-sm px-4">
        
        <!-- Glowing Ambient Backdrop -->
        <div class="absolute inset-0 bg-emerald-500/5 blur-[60px] w-full h-[200px] rounded-full top-1/2 -translate-y-1/2 pointer-events-none"></div>

        <!-- 3D Success Icon - Scaled Down -->
        <div class="relative w-16 h-16 flex items-center justify-center">
          <!-- Outer Pulsing Glow -->
          <div class="absolute inset-0 bg-emerald-400 rounded-2xl opacity-10 animate-ping" style="animation-duration: 3s"></div>
          
          <!-- Inner Premium Box -->
          <div class="absolute inset-0 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl shadow-[0_8px_30px_rgba(16,185,129,0.3)] border border-emerald-300/30 flex items-center justify-center overflow-hidden">
            <!-- Inner Glass Highlight -->
            <div class="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none"></div>
            
            <span class="material-icons-outlined text-white text-3xl font-black drop-shadow-md">check</span>
          </div>
        </div>
        
        <!-- Typography - More Elegant Scale -->
        <div class="space-y-3 mt-1 relative z-10">
          <h2 class="text-3xl font-black text-slate-800 dark:text-white tracking-tight drop-shadow-sm">
            Bienvenido
          </h2>
          <!-- Username Pill - Cleaner -->
          <div class="inline-flex items-center px-4 py-1.5 rounded-full bg-slate-100/50 dark:bg-gray-800/50 border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-md">
            <div class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2 shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
            <span class="text-sm font-bold text-slate-600 dark:text-slate-300 tracking-wide">{{ state().userName }}</span>
          </div>
        </div>
        
        <!-- Loading Dots - Subtle -->
        <div class="mt-2 flex gap-2 relative z-10">
          <div class="w-1.5 h-1.5 rounded-full bg-emerald-400/80 animate-bounce" style="animation-delay: 0ms"></div>
          <div class="w-1.5 h-1.5 rounded-full bg-emerald-400/80 animate-bounce" style="animation-delay: 150ms"></div>
          <div class="w-1.5 h-1.5 rounded-full bg-emerald-400/80 animate-bounce" style="animation-delay: 300ms"></div>
        </div>
      </div>
      
      <!-- Logout Content -->
      <div *ngIf="state().type === 'logout'" class="flex flex-col items-center gap-8 animate-fade-in-up text-center">
        <!-- Spinner -->
        <div class="relative w-20 h-20 flex items-center justify-center">
          <!-- Static Background Ring -->
          <div class="absolute inset-0 rounded-full border-4 border-white/10"></div>
          
          <!-- Spinning Ring -->
          <div class="absolute inset-0 rounded-full border-4 border-rose-500 border-t-transparent animate-spin"></div>
          
          <!-- Center Icon -->
          <div class="relative z-10 w-12 h-12 flex items-center justify-center rounded-full bg-rose-500/10 shadow-[0_0_40px_rgba(244,63,94,0.3)]">
             <span class="material-icons-outlined text-rose-500 text-3xl">lock</span>
          </div>
        </div>
        
        <div class="space-y-2">
          <h2 class="text-3xl font-black text-white tracking-tight">Cerrando sesión de forma segura...</h2>
          <p class="text-base font-medium text-slate-400">Protegiendo tu información</p>
        </div>
      </div>
      
    </div>
  `
})
export class AuthTransitionComponent {
  private transitionService = inject(AuthTransitionService);
  state = this.transitionService.state;

  private scrollLock = effect(() => {
    if (this.state().isActive) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  });
}
