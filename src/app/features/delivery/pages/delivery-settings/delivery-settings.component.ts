import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../../../core/services/theme.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AuthService } from '../../../../core/services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-delivery-settings',
  standalone: true,
  imports: [CommonModule, AppButtonComponent, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <!-- Header -->
      <div class="flex flex-col gap-2">
        <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Ajustes</h2>
        <p class="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Personaliza tu experiencia logística</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <!-- Sidebar context -->
        <div class="md:col-span-1 space-y-4">
          <div class="bg-white dark:bg-gray-800 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm">
            <div class="flex flex-col items-center text-center space-y-4">
              <div class="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-orange-600 p-[2px] shadow-lg shadow-primary-500/20">
                <div class="w-full h-full rounded-[22px] bg-white dark:bg-gray-900 flex items-center justify-center font-black text-3xl text-primary-600">
                  {{ (authService.currentUser()?.name || 'D').charAt(0).toUpperCase() }}
                </div>
              </div>
              <div>
                <h3 class="text-lg font-black text-gray-900 dark:text-white leading-tight">{{ authService.currentUser()?.name }}</h3>
                <p class="text-xs font-medium text-gray-400 mt-1">{{ authService.currentUser()?.email }}</p>
              </div>
              <app-button 
                (click)="authService.openProfile()"
                label="Editar Perfil"
                variant="white"
                size="sm"
                [fullWidth]="true">
              </app-button>
            </div>
          </div>

          <div class="bg-primary-500/5 border border-primary-500/10 rounded-3xl p-5">
            <div class="flex items-center gap-3 mb-2 text-primary-600 dark:text-primary-400">
              <span class="material-icons-outlined text-sm">info</span>
              <span class="text-[10px] font-black uppercase tracking-widest">Estado del Sistema</span>
            </div>
            <p class="text-[11px] text-primary-800/60 dark:text-primary-400/60 leading-relaxed">
              Tu cuenta está verificada para realizar entregas en todas las zonas activas de BelMarket.
            </p>
          </div>
        </div>

        <!-- Settings Options -->
        <div class="md:col-span-2 space-y-6">
          
          <!-- Operativos -->
          <div class="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-slate-200 dark:border-gray-700 shadow-sm overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 dark:border-gray-700/50 flex items-center gap-3 bg-slate-50/50 dark:bg-gray-900/20">
              <span class="material-icons-outlined text-primary-500">sensors</span>
              <h3 class="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white">Panel Operativo</h3>
            </div>
            
            <div class="p-8 space-y-6">
              <!-- Disponibilidad -->
              <div class="flex items-center justify-between group">
                <div class="space-y-1">
                  <p class="text-sm font-black text-gray-800 dark:text-gray-200 group-hover:text-primary-600 transition-colors">Modo Recibir Pedidos</p>
                  <p class="text-[11px] text-gray-400 font-medium max-w-[280px]">Activa o desactiva tu disponibilidad para que el sistema te asigne nuevos repartos.</p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" [checked]="isAvailable()" (change)="isAvailable.set(!isAvailable())" class="sr-only peer">
                  <div class="w-14 h-7 bg-gray-200 peer-focus:outline-none dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-[22px] after:transition-all dark:border-gray-600 peer-checked:bg-primary-500 rounded-full shadow-inner"></div>
                </label>
              </div>

              <div class="h-px bg-slate-100 dark:bg-gray-700/50"></div>

              <!-- Sonidos -->
              <div class="flex items-center justify-between group">
                <div class="space-y-1">
                  <p class="text-sm font-black text-gray-800 dark:text-gray-200 group-hover:text-primary-600 transition-colors">Alertas Sonoras</p>
                  <p class="text-[11px] text-gray-400 font-medium max-w-[280px]">Reproducir un sonido cuando llegue un nuevo pedido disponible en tu zona.</p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" [checked]="soundAlerts()" (change)="soundAlerts.set(!soundAlerts())" class="sr-only peer">
                  <div class="w-14 h-7 bg-gray-200 peer-focus:outline-none dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-[22px] after:transition-all dark:border-gray-600 peer-checked:bg-indigo-500 rounded-full shadow-inner"></div>
                </label>
              </div>
            </div>
          </div>

          <!-- Visualización -->
          <div class="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-slate-200 dark:border-gray-700 shadow-sm overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 dark:border-gray-700/50 flex items-center gap-3 bg-slate-50/50 dark:bg-gray-900/20">
              <span class="material-icons-outlined text-indigo-500">palette</span>
              <h3 class="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white">Interfaz y Tema</h3>
            </div>
            
            <div class="p-8 space-y-6">
              <div class="flex items-center justify-between">
                <div class="space-y-1">
                  <p class="text-sm font-black text-gray-800 dark:text-gray-200">Modo Oscuro</p>
                  <p class="text-[11px] text-gray-400 font-medium">Reduce la fatiga visual durante las entregas nocturnas.</p>
                </div>
                <button 
                  (click)="themeService.toggleTheme()"
                  [class]="themeService.isDarkMode() ? 'bg-primary-500/10 text-primary-500 border-primary-500/20' : 'bg-gray-100 text-gray-400 border-transparent'"
                  class="flex items-center gap-2 px-4 py-2 rounded-2xl border transition-all font-black text-[10px] uppercase tracking-widest active:scale-95">
                  <span class="material-icons-outlined text-sm">{{ themeService.isDarkMode() ? 'dark_mode' : 'light_mode' }}</span>
                  {{ themeService.isDarkMode() ? 'Activado' : 'Desactivado' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Soporte -->
          <div class="p-6 rounded-[2rem] bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 flex items-center justify-between group overflow-hidden relative">
            <div class="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <div class="relative z-10 flex flex-col gap-1">
              <h4 class="text-sm font-black uppercase tracking-widest">¿Necesitas ayuda?</h4>
              <p class="text-[10px] font-medium text-white/70">Contacta con soporte técnico de BelMarket Logistics.</p>
            </div>
            <app-button 
                label="Ayuda"
                icon="support_agent"
                variant="white"
                size="sm"
                class="relative z-10">
            </app-button>
          </div>

        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class DeliverySettingsComponent {
  authService = inject(AuthService);
  themeService = inject(ThemeService);

  isAvailable = signal(true);
  soundAlerts = signal(true);
}
