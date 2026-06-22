import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { DashboardType } from '../../../models/user.model';

interface DashboardOption {
  value: DashboardType;
  label: string;
  icon: string;
  gradient: string;
  hoverClass: string;
  spinClass: string;
  description: string;
}

@Component({
  selector: 'app-dashboard-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (authService.showDashboardSelector()) {
      <div
        class="fixed inset-0 z-[9999] flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.75); backdrop-filter: blur(12px);">

        <div
          class="relative w-full max-w-lg"
          style="animation: selectorIn 0.4s cubic-bezier(0.34,1.56,0.64,1);">

          <!-- Glow accent -->
          <div class="absolute -inset-1 rounded-[2.5rem] opacity-30 blur-xl"
               style="background: linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7);"></div>

          <div class="relative rounded-[2rem] border border-white/10 overflow-hidden"
               style="background: linear-gradient(145deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);">

            <!-- Header -->
            <div class="px-8 pt-8 pb-6 text-center">
              <div class="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
                   style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
                <span class="material-icons-outlined text-white text-3xl">dynamic_feed</span>
              </div>
              <h2 class="text-2xl font-black text-white mb-2">¿A dónde vamos?</h2>
              <p class="text-sm text-slate-400">Elige tu panel de inicio. Puedes cambiarlo desde tu perfil en cualquier momento.</p>
            </div>

            <!-- Dynamic Options -->
            <div class="px-6 pb-6 grid grid-cols-1 gap-3">
              <button
                *ngFor="let opt of dashboardOptions"
                [id]="'select-dashboard-' + opt.value.toLowerCase()"
                (click)="select(opt.value)"
                [disabled]="saving()"
                class="group relative overflow-hidden rounded-2xl border border-white/10 p-5 text-left transition-all duration-200 focus:outline-none"
                [ngClass]="[opt.hoverClass, saving() && selected() !== opt.value ? 'opacity-50' : '']">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                       [style.background]="opt.gradient">
                    <span class="material-icons-outlined text-white text-xl">{{ opt.icon }}</span>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="font-black text-white text-sm">{{ opt.label }}</p>
                    <p class="text-xs text-slate-400 mt-0.5">{{ opt.description }}</p>
                  </div>
                  <span *ngIf="saving() && selected() === opt.value"
                        class="material-icons-outlined animate-spin text-xl" [ngClass]="opt.spinClass">sync</span>
                  <span *ngIf="!(saving() && selected() === opt.value)"
                        class="material-icons-outlined text-slate-600 text-xl transition-colors group-hover:text-slate-400">arrow_forward_ios</span>
                </div>
              </button>
            </div>

            <!-- Footer -->
            <div class="px-6 pb-8 text-center">
              <p class="text-[10px] text-slate-600 uppercase tracking-widest">Tu elección se guardará automáticamente</p>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    @keyframes selectorIn {
      from { opacity: 0; transform: scale(0.85) translateY(20px); }
      to   { opacity: 1; transform: scale(1)   translateY(0); }
    }
  `]
})
export class DashboardSelectorComponent {
  authService = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpClient);

  saving = signal(false);
  selected = signal<DashboardType | null>(null);

  get dashboardOptions(): DashboardOption[] {
    const roles = this.authService.currentUser()?.roles || [];
    const isAdmin = roles.includes('ADMIN');
    const isDeliverer = roles.includes('DELIVERER');
    const opts: DashboardOption[] = [];

    if (isAdmin) {
      opts.push({
        value: 'ADMIN',
        label: 'Panel Administrativo',
        icon: 'admin_panel_settings',
        gradient: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
        hoverClass: 'hover:border-violet-500/60 hover:bg-violet-500/10',
        spinClass: 'text-violet-400',
        description: 'Gestiona productos, pedidos, usuarios y más.'
      });
    }
    if (isDeliverer) {
      opts.push({
        value: 'DELIVERY',
        label: 'Panel de Entregas',
        icon: 'electric_scooter',
        gradient: 'linear-gradient(135deg,#f59e0b,#d97706)',
        hoverClass: 'hover:border-amber-500/60 hover:bg-amber-500/10',
        spinClass: 'text-amber-400',
        description: 'Gestiona y rastrea tus pedidos de entrega.'
      });
    }
    opts.push({
      value: 'CLIENT',
      label: 'Tienda / Modo Cliente',
      icon: 'storefront',
      gradient: 'linear-gradient(135deg,#10b981,#059669)',
      hoverClass: 'hover:border-emerald-500/60 hover:bg-emerald-500/10',
      spinClass: 'text-emerald-400',
      description: 'Navega la tienda como cualquier comprador.'
    });

    return opts;
  }

  select(type: DashboardType) {
    if (this.saving()) return;
    this.saving.set(true);
    this.selected.set(type);

    this.http.put(`${environment.apiUrl}/api/users/profile`, { defaultDashboard: type }).subscribe({
      next: () => {
        const user = this.authService.currentUser();
        if (user) {
          const updated: typeof user = { ...user, defaultDashboard: type };
          localStorage.setItem('user', JSON.stringify(updated));
          this.authService.currentUser.set(updated);
        }
        this.authService.showDashboardSelector.set(false);
        this.saving.set(false);
        this.navigate(type);
      },
      error: () => {
        this.authService.showDashboardSelector.set(false);
        this.saving.set(false);
        this.navigate(type);
      }
    });
  }

  private navigate(type: DashboardType) {
    if (type === 'ADMIN') {
      this.router.navigate(['/admin/dashboard']);
    } else if (type === 'DELIVERY') {
      this.router.navigate(['/delivery/dashboard']);
    } else {
      this.router.navigate(['/']);
    }
  }
}
