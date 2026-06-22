import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppSettingsService } from '../../../../core/services/app-settings.service';

@Component({
  selector: 'app-admin-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="mt-auto py-8 px-4 border-t border-slate-200 dark:border-white/5 bg-white/50 dark:bg-[#060913]/50 backdrop-blur-sm transition-all duration-300">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        <!-- Left: Brand & Status -->
        <div class="flex flex-col md:flex-row items-center gap-4 md:gap-8">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 to-primary-600 flex items-center justify-center text-white shadow-sm overflow-hidden">
              <ng-container *ngIf="appSettingsService.effectiveLogoUrl(); else noLogo">
                <img [src]="appSettingsService.effectiveLogoUrl()" class="w-full h-full object-contain p-1">
              </ng-container>
              <ng-template #noLogo>
                <span class="text-[10px] font-black">BM</span>
              </ng-template>
            </div>
            <div class="flex flex-col">
              <span class="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">{{ settings()?.storeName || 'BelMarket' }}</span>
              <span class="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">Admin Central</span>
            </div>
          </div>

          <div class="hidden md:block w-px h-6 bg-slate-200 dark:bg-white/10"></div>

          <!-- System Status -->
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 shadow-sm">
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span class="text-[10px] font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">Sistema en Línea</span>
          </div>
        </div>

        <!-- Right: Version & Links -->
        <div class="flex flex-col items-center md:items-end gap-2">
          <div class="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <a href="javascript:void(0)" class="hover:text-primary-500 transition-colors">Documentación</a>
            <span class="w-1 h-1 rounded-full bg-slate-300 dark:bg-white/10"></span>
            <a href="javascript:void(0)" class="hover:text-primary-500 transition-colors">Soporte Técnico</a>
          </div>
          <p class="text-[9px] font-medium text-slate-400 dark:text-slate-500">
            &copy; {{ currentYear }} BelMarket Premium v2.1.0 • Todos los derechos reservados
          </p>
        </div>

      </div>
    </footer>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class AdminFooterComponent {
  public appSettingsService = inject(AppSettingsService);
  settings = this.appSettingsService.settings;
  currentYear = new Date().getFullYear();
}
