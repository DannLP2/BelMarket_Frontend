import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ToastService, ToastType, Toast } from '../../../core/services/toast.service';
import { NotificationCategory } from '../../../core/models/notification.model';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- ── Regular toasts: top-right ─────────────────────────────── -->
    <div class="fixed top-24 right-6 z-[999999] flex flex-col pointer-events-none w-[90vw] max-w-sm">
      <div *ngFor="let toast of regularToasts(); trackBy: trackById"
           class="pointer-events-auto relative overflow-hidden flex items-center gap-4 px-6 rounded-2xl backdrop-blur-xl border shadow-2xl transition-all duration-300"
           [ngClass]="[getToastClasses(toast.type), toast.isClosing ? 'animate-toast-out' : 'animate-toast-in']">
        
        <!-- Progress Bar -->
        <div class="absolute bottom-0 left-0 h-1 bg-current opacity-30 progress-bar-animation"
             [style.--toast-duration.ms]="toast.duration || 5000">
        </div>

        <div class="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-lg"
             [ngClass]="getIconContainerClasses(toast.type)">
          <span class="material-icons-outlined text-xl">{{ getIcon(toast.type) }}</span>
        </div>

        <div class="flex-grow min-w-0">
          <p class="text-[10px] font-black uppercase tracking-widest opacity-60 mb-0.5 leading-none">
            {{ getTitle(toast.type) }}
          </p>
          <p class="text-[13px] font-bold leading-tight text-main dark:text-white pb-1">
            {{ toast.message }}
          </p>
        </div>

        <button (click)="toastService.remove(toast.id)" 
                class="flex-shrink-0 w-8 h-8 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center transition-colors">
          <span class="material-icons-outlined text-lg opacity-40 hover:opacity-100">close</span>
        </button>
      </div>
    </div>

    <!-- ── Notification toasts (CLIENT SIDE): bottom-right ──────────────────────── -->
     <div class="fixed bottom-6 right-6 z-[999999] flex flex-col-reverse gap-4 pointer-events-none w-[90vw] max-w-[380px]">
      <div *ngFor="let toast of notificationToasts(); trackBy: trackById"
           class="pointer-events-auto relative overflow-hidden rounded-[2rem] border shadow-[0_20px_50px_rgba(0,0,0,0.15)] backdrop-blur-3xl transition-all duration-500 notif-card"
           [ngClass]="[getCategoryClasses(toast.category), toast.isClosing ? 'animate-notif-out' : 'animate-notif-in']"
           [ngStyle]="{'border-color': getNotifStyles(toast.category).border}">

        <!-- Shimmering top bar -->
        <div class="absolute top-0 left-0 right-0 h-[3px] animate-shimmer"
             [ngStyle]="{'background': 'linear-gradient(to right, transparent, ' + getNotifStyles(toast.category).accent + ', transparent)'}"></div>

        <!-- Progress bar at bottom -->
        <div class="absolute bottom-0 left-0 right-0 h-[4px] bg-black/5 dark:bg-white/5">
          <div class="h-full rounded-full progress-bar-animation"
               [ngStyle]="{'background': getNotifStyles(toast.category).gradient}"
               [style.--toast-duration.ms]="toast.duration || 7000">
          </div>
        </div>

        <div class="flex items-center gap-5 px-6 py-5">
          <!-- Icon container -->
          <div class="flex-shrink-0 w-14 h-14 rounded-[1.4rem] flex items-center justify-center shadow-lg transition-all"
               [ngStyle]="{'background': getNotifStyles(toast.category).gradient, 'box-shadow': '0 8px 20px -4px ' + getNotifStyles(toast.category).accent + '66'}">
            <span class="material-icons-outlined text-white text-2xl">{{ toast.icon || 'notifications' }}</span>
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1.5 text-xs font-black uppercase tracking-[0.2em]"
                 [ngClass]="getCategoryTextClasses(toast.category)">
              <span>{{ getCategoryLabel(toast.category) }}</span>
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" [ngStyle]="{'background-color': getNotifStyles(toast.category).accent}"></span>
                <span class="relative inline-flex rounded-full h-2 w-2" [ngStyle]="{'background-color': getNotifStyles(toast.category).accent}"></span>
              </span>
            </div>
            <h4 class="text-[15px] font-black text-slate-900 dark:text-white mt-1 leading-tight tracking-tight truncate">
              {{ toast.title }}
            </h4>
            <p class="text-[13px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed line-clamp-2 mt-0.5">
              {{ toast.message }}
            </p>

            <div class="flex items-center gap-4 mt-3.5" *ngIf="toast.link">
              <button (click)="openLink(toast)"
                      class="group/btn text-[11px] font-bold uppercase tracking-widest transition-all flex items-center gap-1.5"
                      [ngClass]="getCategoryTextClasses(toast.category)">
                Ver detalle 
                <span class="material-icons-outlined text-sm transition-transform group-hover/btn:translate-x-1">arrow_forward</span>
              </button>
            </div>
          </div>

          <!-- Close button -->
          <button (click)="toastService.remove(toast.id)"
                  class="flex-shrink-0 self-start w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center transition-all group/close mt-1">
            <span class="material-icons-outlined text-lg text-slate-300 group-hover/close:text-slate-600 dark:group-hover/close:text-white rotate-0 group-hover/close:rotate-90 transition-transform">close</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ── Admin Alerts (ADMIN ONLY): top-center ────────────────────── -->
    <div class="fixed top-6 left-1/2 -translate-x-1/2 z-[999999] flex flex-col gap-3 pointer-events-none w-[95vw] max-w-md">
      <div *ngFor="let toast of adminToasts(); trackBy: trackById"
           class="pointer-events-auto group relative overflow-hidden bg-slate-950/90 backdrop-blur-3xl rounded-[2rem] border shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] transition-all duration-700 admin-card"
           [ngClass]="toast.isClosing ? 'animate-admin-out' : 'animate-admin-in'"
           [ngStyle]="{'border-color': getNotifStyles(toast.category).accent + '33', 'box-shadow': '0 0 30px -5px ' + getNotifStyles(toast.category).accent + '44'}">
        
        <!-- Pulsing background glow -->
        <div class="absolute -inset-10 opacity-30 animate-pulse-slow pointer-events-none"
             [ngStyle]="{'background': 'radial-gradient(circle at center, ' + getNotifStyles(toast.category).accent + '22, transparent 70%)'}"></div>

        <div class="flex items-center gap-4 p-4 relative z-10">
          <!-- Icon with dynamic glass container -->
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-2xl relative overflow-hidden group-hover:scale-110 transition-transform duration-500"
               [ngStyle]="{'background': getNotifStyles(toast.category).gradient}">
            <div class="absolute inset-0 bg-white/10 animate-shimmer-fast"></div>
            <span class="material-icons-outlined text-white text-2xl">{{ toast.icon || 'admin_panel_settings' }}</span>
          </div>
          
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <div class="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                <span class="w-1.5 h-1.5 rounded-full animate-pulse" [ngStyle]="{'background-color': getNotifStyles(toast.category).accent}"></span>
                <span class="text-[8px] font-black uppercase tracking-[0.2em] text-white/80">Dispatch</span>
              </div>
              <span class="text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full bg-primary-500/10 border border-primary-500/20" 
                    [ngStyle]="{'color': getNotifStyles(toast.category).accent}">
                {{ getCategoryLabel(toast.category) }}
              </span>
            </div>
            
            <h5 class="text-sm font-black text-white leading-tight truncate tracking-tight mb-0.5">{{ toast.title }}</h5>
            <p class="text-[11px] text-slate-400 font-medium leading-relaxed line-clamp-1">{{ toast.message }}</p>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-1.5">
            <button *ngIf="toast.link" (click)="openLink(toast)"
                    class="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95">
              <span class="material-icons-outlined text-lg">open_in_new</span>
            </button>
            <button (click)="toastService.remove(toast.id)"
                    class="w-9 h-9 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-500 flex items-center justify-center transition-all hover:scale-110 active:scale-95">
              <span class="material-icons-outlined text-lg">close</span>
            </button>
          </div>
        </div>

        <!-- Progress at bottom -->
        <div class="h-1 bg-white/5 overflow-hidden">
          <div class="h-full progress-bar-animation"
               [ngStyle]="{'background': getNotifStyles(toast.category).gradient}"
               [style.--toast-duration.ms]="toast.duration || 8000">
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* ── Regular toast animations ─────────────────────────── */
    @keyframes toast-in {
      0% { opacity: 0; transform: translateX(100%) scale(0.9); max-height: 0; margin-bottom: 0; padding-top: 0; padding-bottom: 0; border-width: 0; }
      40% { opacity: 0; transform: translateX(100%) scale(0.9); max-height: 150px; margin-bottom: 0.75rem; padding-top: 1rem; padding-bottom: 1rem; border-width: 1px; }
      100% { opacity: 1; transform: translateX(0) scale(1); max-height: 150px; margin-bottom: 0.75rem; padding-top: 1rem; padding-bottom: 1rem; border-width: 1px; }
    }
    @keyframes toast-out {
      0% { opacity: 1; transform: translateX(0) scale(1); max-height: 150px; margin-bottom: 0.75rem; padding-top: 1rem; padding-bottom: 1rem; border-width: 1px; }
      60% { opacity: 0; transform: translateX(100%) scale(0.9); max-height: 150px; margin-bottom: 0.75rem; padding-top: 1rem; padding-bottom: 1rem; border-width: 1px; }
      100% { opacity: 0; transform: translateX(100%) scale(0.9); max-height: 0; margin-bottom: 0; padding-top: 0; padding-bottom: 0; border-width: 0; }
    }
    .animate-toast-in { animation: toast-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .animate-toast-out { animation: toast-out 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    /* ── Notification toast animations ───────────────────── */
    @keyframes notif-in {
      0%   { opacity: 0; transform: translateY(40px) scale(0.9) blur(10px); }
      70%  { opacity: 1; transform: translateY(-4px) scale(1.02) blur(0); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes notif-out {
      0%   { opacity: 1; transform: scale(1); filter: blur(0); }
      100% { opacity: 0; transform: scale(0.9) translateX(100px); filter: blur(10px); }
    }
    .animate-notif-in  { animation: notif-in  0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .animate-notif-out { animation: notif-out 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    /* ── Admin toast animations ──────────────────────────── */
    @keyframes admin-in {
      from { opacity: 0; transform: translateY(-30px) scale(0.95); filter: blur(4px); }
      to   { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
    }
    @keyframes admin-out {
      from { opacity: 1; transform: translateY(0) scale(1); }
      to   { opacity: 0; transform: translateY(-30px) scale(0.9); }
    }
    .animate-admin-in  { animation: admin-in  0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .animate-admin-out { animation: admin-out 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    .animate-shimmer { animation: shimmer 2.5s infinite linear; }

    @keyframes shimmer-fast {
      0% { transform: translateX(-150%) skewX(-15deg); }
      100% { transform: translateX(150%) skewX(-15deg); }
    }
    .animate-shimmer-fast { animation: shimmer-fast 1.5s infinite linear; }

    @keyframes pulse-slow {
      0%, 100% { opacity: 0.1; transform: scale(1); }
      50% { opacity: 0.3; transform: scale(1.1); }
    }
    .animate-pulse-slow { animation: pulse-slow 4s infinite ease-in-out; }

    /* Notification card base style */
    .notif-card {
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid rgba(99, 102, 241, 0.2);
    }
    :host-context(.dark) .notif-card {
      background: rgba(15, 15, 25, 0.8);
      border: 1px solid rgba(99, 102, 241, 0.3);
    }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Progress bar */
    @keyframes progress-shrink {
      from { width: 100%; }
      to   { width: 0%; }
    }
    .progress-bar-animation {
      animation: progress-shrink var(--toast-duration, 7000ms) linear forwards;
    }
    :host { display: block; }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);
  private router = inject(Router);

  trackById(index: number, toast: Toast) {
    return toast.id;
  }

  regularToasts() {
    return this.toastService.toasts().filter(t => t.type !== 'notification' && t.type !== 'admin-alert');
  }

  notificationToasts() {
    return this.toastService.toasts().filter(t => t.type === 'notification');
  }

  adminToasts() {
    return this.toastService.toasts().filter(t => t.type === 'admin-alert');
  }

  openLink(toast: Toast) {
    this.toastService.remove(toast.id);
    if (toast.link) {
      this.router.navigateByUrl(toast.link);
    }
  }

  getNotifStyles(category: string | NotificationCategory | undefined) {
    switch (category) {
      case NotificationCategory.SUCCESS:
        return {
          gradient: 'linear-gradient(to bottom right, #10b981, #0d9488)',
          accent: '#10b981',
          border: 'rgba(16, 185, 129, 0.1)'
        };
      case NotificationCategory.WARNING:
        return {
          gradient: 'linear-gradient(to bottom right, #f59e0b, #d97706)',
          accent: '#f59e0b',
          border: 'rgba(245, 158, 11, 0.1)'
        };
      case NotificationCategory.ERROR:
        return {
          gradient: 'linear-gradient(to bottom right, #f43f5e, #dc2626)',
          accent: '#f43f5e',
          border: 'rgba(244, 63, 94, 0.1)'
        };
      case NotificationCategory.SECURITY:
        return {
          gradient: 'linear-gradient(to bottom right, #dc2626, #991b1b)',
          accent: '#dc2626',
          border: 'rgba(220, 38, 38, 0.1)'
        };
      case NotificationCategory.ORDER:
        return {
          gradient: 'linear-gradient(to bottom right, #6366f1, #2563eb)',
          accent: '#6366f1',
          border: 'rgba(99, 102, 241, 0.1)'
        };
      case NotificationCategory.PROMO:
        return {
          gradient: 'linear-gradient(to bottom right, #d946ef, #9333ea)',
          accent: '#d946ef',
          border: 'rgba(217, 70, 239, 0.1)'
        };
      default: // INFO
        return {
          gradient: 'linear-gradient(to bottom right, #334155, #1e293b)',
          accent: '#64748b',
          border: 'rgba(100, 116, 139, 0.1)'
        };
    }
  }

  getCategoryClasses(category: string | NotificationCategory | undefined): string {
    const base = 'border-white/20 dark:border-white/5';
    switch (category) {
      case NotificationCategory.SUCCESS:  return `bg-emerald-50/90 dark:bg-emerald-950/80 ${base}`;
      case NotificationCategory.WARNING:  return `bg-amber-50/90 dark:bg-amber-950/80 ${base}`;
      case NotificationCategory.ERROR:    return `bg-rose-50/90 dark:bg-rose-950/80 ${base}`;
      case NotificationCategory.SECURITY: return `bg-red-50/90 dark:bg-red-950/80 ${base}`;
      case NotificationCategory.ORDER:    return `bg-indigo-50/90 dark:bg-indigo-950/80 ${base}`;
      case NotificationCategory.PROMO:    return `bg-fuchsia-50/90 dark:bg-fuchsia-950/80 ${base}`;
      default: return `bg-slate-50/90 dark:bg-slate-900/80 ${base}`;
    }
  }

  getCategoryTextClasses(category: string | NotificationCategory | undefined): string {
    switch (category) {
      case NotificationCategory.SUCCESS:  return 'text-emerald-600 dark:text-emerald-400';
      case NotificationCategory.WARNING:  return 'text-amber-600 dark:text-amber-400';
      case NotificationCategory.ERROR:    return 'text-rose-600 dark:text-rose-400';
      case NotificationCategory.SECURITY: return 'text-red-700 dark:text-red-400';
      case NotificationCategory.ORDER:    return 'text-indigo-600 dark:text-indigo-400';
      case NotificationCategory.PROMO:    return 'text-fuchsia-600 dark:text-fuchsia-400';
      default: return 'text-slate-600 dark:text-slate-400';
    }
  }

  getCategoryLabel(category: string | NotificationCategory | undefined): string {
    switch (category) {
      case NotificationCategory.SUCCESS: return 'Éxito';
      case NotificationCategory.WARNING: return 'Aviso';
      case NotificationCategory.ERROR: return 'Error';
      case NotificationCategory.SECURITY: return 'Seguridad';
      case NotificationCategory.ORDER: return 'Pedido';
      case NotificationCategory.PROMO: return 'Promoción';
      default: return 'Nueva Notificación';
    }
  }

  getToastClasses(type: ToastType): string {
    switch (type) {
      case 'success': return 'bg-white/90 dark:bg-emerald-950/80 border-emerald-500/30 text-emerald-600 dark:text-emerald-400';
      case 'error':   return 'bg-white/90 dark:bg-rose-950/80 border-rose-500/30 text-rose-600 dark:text-rose-400';
      case 'warning': return 'bg-white/90 dark:bg-amber-950/80 border-amber-500/30 text-amber-600 dark:text-amber-400';
      case 'info':    return 'bg-white/90 dark:bg-sky-950/80 border-sky-500/30 text-sky-600 dark:text-sky-400';
      default:        return 'bg-white/90 dark:bg-gray-900/80 border-white/20 text-gray-600 dark:text-gray-400';
    }
  }

  getIconContainerClasses(type: ToastType): string {
    switch (type) {
      case 'success': return 'bg-emerald-500 text-white shadow-emerald-500/20';
      case 'error':   return 'bg-rose-500 text-white shadow-rose-500/20';
      case 'warning': return 'bg-amber-500 text-white shadow-amber-500/20';
      case 'info':    return 'bg-sky-500 text-white shadow-sky-500/20';
      default:        return 'bg-gray-500 text-white shadow-gray-500/20';
    }
  }

  getIcon(type: ToastType): string {
    switch (type) {
      case 'success': return 'check_circle';
      case 'error':   return 'error';
      case 'warning': return 'warning';
      case 'info':    return 'info';
      default:        return 'notifications';
    }
  }

  getTitle(type: ToastType): string {
    switch (type) {
      case 'success': return 'Éxito';
      case 'error':   return 'Error';
      case 'warning': return 'Atención';
      case 'info':    return 'Info';
      default:        return 'Mensaje';
    }
  }
}
