import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../../core/services/notification.service';
import { AppEmptyStateComponent } from '../../../../shared/components/app-empty-state/app-empty-state.component';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NotificationCategory } from '../../../../core/models/notification.model';

@Component({
  selector: 'app-delivery-notifications',
  standalone: true,
  imports: [CommonModule, AppEmptyStateComponent, FormsModule],
  template: `
    <div class="max-w-[1440px] mx-auto px-4 lg:px-8 py-4 sm:py-8 animate-in fade-in duration-500 overflow-x-hidden">
      
      <!-- Header Row (Title & Search) -->
      <div class="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start mb-6 lg:mb-4 px-0 relative z-[70]">
         
         <!-- Left: Title Area -->
         <div class="w-full lg:w-80 shrink-0 px-4 relative lg:top-[84px] z-10">
            <div class="inline-flex items-center gap-3 px-3 py-1.5 rounded-2xl bg-primary-500/5 border border-primary-500/10 mb-5">
              <div class="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></div>
              <span class="text-[10px] font-black uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Centro Logístico</span>
            </div>
            <h1 class="text-3xl md:text-4xl font-black text-gray-950 dark:text-white brand-font tracking-tight uppercase leading-[0.95]">
               <div class="flex items-center gap-3">
                  Mis <br> <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-amber-500">Avisos</span>
                  <div class="relative group/help inline-block z-50">
                     <button class="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-all shadow-sm">
                        <span class="material-icons-outlined text-base">help_outline</span>
                     </button>
                     <!-- minimalist assist tooltip -->
                     <div class="absolute left-0 top-full mt-2 w-64 p-5 bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-800 opacity-0 invisible group-hover/help:opacity-100 group-hover/help:visible transition-all duration-300 z-[100] transform group-hover/help:translate-y-0 translate-y-2 whitespace-normal">
                        <div class="space-y-4 font-sans normal-case tracking-normal text-left">
                           <div class="flex items-start gap-3">
                              <span class="material-icons-outlined text-lg text-primary-500 mt-0.5">local_shipping</span> 
                              <p class="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                                 Alertas operativas sobre tus entregas y rutas.
                              </p>
                           </div>
                           <div class="flex items-start gap-3">
                              <span class="material-icons-outlined text-lg text-amber-500 mt-0.5">touch_app</span> 
                              <p class="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                                 Toca para acceder a la gestión del pedido.
                              </p>
                           </div>
                        </div>
                        <div class="absolute -top-1.5 left-10 w-3 h-3 bg-white dark:bg-gray-900 border-t border-l border-gray-100 dark:border-gray-800 rotate-45"></div>
                     </div>
                  </div>
               </div>
            </h1>
         </div>

         <!-- Right: Search Bar -->
         <div class="flex-1 w-full min-w-0 mt-4 lg:mt-0 flex flex-col justify-end h-full pt-4 lg:pt-14">
            <div class="bg-white/90 dark:bg-gray-900/90 rounded-3xl sm:rounded-full p-1 sm:p-1.5 border border-transparent focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/20 shadow-xl flex items-center gap-2 sm:gap-3 transition-all duration-300">
               <div class="flex-1 relative group">
                  <span class="absolute left-6 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 group-focus-within:text-primary-500 transition-colors">search</span>
                  <input type="text" 
                         [(ngModel)]="searchQuery"
                         placeholder="Buscar por contenido..."
                         class="w-full h-12 pl-16 pr-6 bg-transparent border-none text-sm font-bold focus:ring-0 outline-none placeholder:text-gray-400 dark:text-white">
                 
                  <div class="absolute right-6 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200/50 dark:border-gray-700/50">
                     <span class="w-1.5 h-1.5 bg-brand-500 rounded-full animate-pulse"></span>
                     <span class="text-[9px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">{{ filteredNotifications().length }} Items</span>
                  </div>
               </div>
            </div>
         </div>
      </div>

      <!-- Layout Container (Body) -->
      <div class="flex flex-col lg:flex-row gap-10 items-start">
        
        <!-- SIDEBAR: Filters & Stats (Sticky on Desktop) -->
        <aside class="w-full lg:w-80 shrink-0 space-y-10 lg:sticky lg:top-10 z-[60] lg:mt-[88px]">

           <!-- Filter Cards & Stats -->
           <div class="bg-white/80 dark:bg-gray-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white dark:border-gray-800 shadow-2xl p-6 space-y-7">
              
              <!-- Filter Selector -->
              <div class="space-y-4">
                 <h4 class="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400 px-1">Ver Filtrado</h4>
                 <div class="grid grid-cols-2 gap-3">
                    <button (click)="filterBy('all')" 
                            class="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl transition-all border-2 text-[9px] font-black uppercase tracking-widest group"
                            [class]="currentFilter() === 'all' ? 'bg-primary-600 border-primary-600 text-white shadow-xl shadow-primary-500/20' : 'bg-transparent text-gray-400 border-gray-50 dark:border-gray-800/40 hover:border-primary-500/30'">
                       <span class="material-icons-outlined text-xl transition-transform">apps</span>
                       <span>General</span>
                    </button>
                    <button (click)="filterBy('unread')" 
                            class="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl transition-all border-2 text-[9px] font-black uppercase tracking-widest relative group"
                            [class]="currentFilter() === 'unread' ? 'bg-rose-500 border-rose-500 text-white shadow-xl shadow-rose-500/20' : 'bg-transparent text-gray-400 border-gray-50 dark:border-gray-800/40 hover:border-rose-500/30'">
                       <span class="material-icons-outlined text-xl transition-transform">mark_email_unread</span>
                       <span>No leídas</span>
                       <span *ngIf="notificationService.deliveryUnreadCount() > 0" 
                             class="absolute -top-1.5 -right-1.5 px-1.5 min-w-[20px] h-[20px] rounded-full bg-white text-rose-500 text-[10px] flex items-center justify-center font-black shadow-lg">
                          {{ notificationService.deliveryUnreadCount() }}
                       </span>
                    </button>
                 </div>
              </div>

              <!-- Quick Stats Insight -->
              <div class="space-y-4">
                 <h4 class="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400 px-1">Resumen Hoy</h4>
                 <div class="grid grid-cols-1 gap-3">
                    <div class="bg-gray-50/50 dark:bg-gray-950/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-800 transition-all hover:shadow-md group">
                       <div class="flex items-center justify-between">
                          <div>
                             <p class="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Recibidas</p>
                             <span class="text-2xl font-black text-gray-900 dark:text-white tabular-nums">{{ countToday() }}</span>
                          </div>
                          <div class="w-10 h-10 rounded-2xl bg-primary-500/10 text-primary-500 flex items-center justify-center transition-transform">
                             <span class="material-icons-outlined">today</span>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

              <!-- General Actions -->
              <div class="pt-4 border-t border-gray-100 dark:border-gray-800/50">
                 <button (click)="markAllAsRead()" 
                         *ngIf="notificationService.deliveryUnreadCount() > 0"
                         class="w-full h-12 rounded-3xl bg-gray-950 dark:bg-white text-white dark:text-gray-950 text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl dark:shadow-white/5">
                   <span class="material-icons-outlined text-base">done_all</span>
                   Marcar todas
                 </button>
              </div>
           </div>
        </aside>

        <!-- MAIN CONTENT AREA -->
        <div class="flex-1 w-full min-w-0">
           
           <!-- NOTIFICATIONS LIST -->
           <div class="min-h-[500px] space-y-6 pb-20">
              
              <!-- Empty States -->
              <div *ngIf="paginatedNotifications().length === 0" class="pt-4 lg:pt-0 pb-10 lg:mt-[88px]">
                 <app-empty-state *ngIf="searchQuery()"
                    icon="search_off"
                    title="Búsqueda sin resultados"
                    description="No hay avisos que coincidan con tu búsqueda."
                    [showAction]="true"
                    actionLabel="Limpiar Filtros"
                    (actionClick)="searchQuery.set('')"
                 ></app-empty-state>

                 <app-empty-state *ngIf="!searchQuery()"
                    icon="mark_email_read"
                    title="Todo despejado"
                    description="No hay avisos operativos pendientes. ¡Buena ruta!"
                    [showAction]="true"
                    actionLabel="Ir al Dashboard"
                    actionLink="/delivery/dashboard"
                 ></app-empty-state>
              </div>

              <!-- Grouped Items -->
              <div *ngFor="let group of groupedNotifications()" class="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                 <div class="flex items-center gap-4 py-4 px-2">
                    <span class="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 whitespace-nowrap bg-gray-100 dark:bg-gray-800 px-5 py-2 rounded-full">
                      {{ group.title }}
                    </span>
                    <div class="h-px flex-1 bg-gray-100 dark:bg-gray-800/50"></div>
                 </div>

                 <div class="grid grid-cols-1 gap-4">
                    <div *ngFor="let notif of group.items; let i = index" 
                         (click)="handleNotificationClick(notif)"
                         class="group relative bg-white dark:bg-gray-900/60 rounded-[2.5rem] border border-gray-100 dark:border-gray-800/50 transition-all duration-300 cursor-pointer overflow-hidden"
                         [ngClass]="notif.isRead ? 'opacity-70 dark:opacity-60' : 'shadow-xl shadow-primary-500/5 dark:shadow-primary-600/5 border-primary-500/10 dark:border-primary-500/20'">
                      
                       <!-- Status Pillar Indicator -->
                       <div class="absolute left-0 top-0 bottom-0 w-1.5 transition-all duration-500"
                            [ngClass]="notif.isRead ? 'bg-gray-200 dark:bg-gray-700' : getCategoryStyles(notif.category).indicator"></div>

                       <div class="flex items-center gap-5 md:gap-8 p-5 md:p-7">
                          <!-- Icon Container -->
                          <div class="relative flex-shrink-0">
                             <div class="w-14 h-14 md:w-16 md:h-16 rounded-[1.6rem] flex items-center justify-center transition-all duration-500 shadow-lg border"
                                  [ngClass]="notif.isRead ? 'bg-gray-50 dark:bg-gray-800/80 border-gray-100 dark:border-gray-700 text-gray-400' : getCategoryStyles(notif.category).iconBox">
                                <span class="material-icons-outlined text-2xl md:text-3xl">{{ notif.icon || 'notifications' }}</span>
                             </div>
                             <span *ngIf="!notif.isRead" 
                                   class="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"
                                   [ngClass]="getCategoryStyles(notif.category).dot"></span>
                          </div>

                          <!-- Text Content -->
                          <div class="flex-1 min-w-0">
                             <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                <div class="flex items-center gap-3">
                                   <h4 class="text-sm md:text-lg font-black text-gray-950 dark:text-white uppercase tracking-tight leading-none transition-colors"
                                       [ngClass]="notif.isRead ? '' : 'group-hover:' + getCategoryStyles(notif.category).text">
                                      {{ notif.title }}
                                   </h4>
                                   <div class="flex items-center gap-1.5">
                                      <span *ngIf="!notif.isRead" 
                                            class="text-[8px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest"
                                            [ngClass]="getCategoryStyles(notif.category).badge">Nuevo</span>
                                      <span class="text-[8px] font-black bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-2.5 py-1 rounded-lg uppercase tracking-widest border border-gray-200/50 dark:border-gray-700/50">
                                        {{ getCategoryLabel(notif.category) }}
                                      </span>
                                   </div>
                                </div>
                                <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                   <span class="material-icons-outlined text-sm">event</span>
                                   <p class="text-[10px] sm:text-[11px] font-black uppercase tracking-wider">{{ notif.createdAt | date:'d MMMM, y' }}</p>
                                </div>
                             </div>
                             
                             <p class="text-[11px] md:text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-bold uppercase tracking-tight opacity-90 group-hover:opacity-100 transition-opacity">
                                {{ notif.description }}
                             </p>

                             <div class="mt-4 flex items-center gap-3">
                                <div class="px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-sm"
                                     [ngClass]="notif.isRead ? 'bg-gray-100 dark:bg-gray-800 text-gray-400' : (getCategoryStyles(notif.category).action + ' hover:brightness-110')">
                                  {{ getNotificationActionLabel(notif) }}
                                </div>
                                <span class="material-icons-outlined text-sm opacity-0 transform -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                                      [ngClass]="notif.isRead ? 'text-gray-400' : getCategoryStyles(notif.category).text">arrow_forward</span>
                             </div>
                          </div>
                       </div>

                       <!-- Interactions Overlay (Glass) -->
                       <div class="absolute inset-0 bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    </div>
                 </div>
              </div>

              <!-- Pagination -->
              <div *ngIf="totalPages() > 1" class="flex items-center justify-center gap-4 pt-10">
                <button (click)="goToPage(currentPage() - 1)" 
                        [disabled]="currentPage() === 1"
                        class="w-12 h-12 rounded-2xl flex items-center justify-center bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-400 disabled:opacity-30 hover:text-primary-500 hover:border-primary-500/30 hover:bg-primary-50/10 transition-all shadow-sm">
                  <span class="material-icons-outlined">west</span>
                </button>

                <div class="flex items-center gap-2 p-1.5 bg-gray-50 dark:bg-gray-950/40 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <button *ngFor="let page of [].constructor(totalPages()); let i = index"
                          (click)="goToPage(i + 1)"
                          [class]="'w-10 h-10 rounded-xl text-[10px] font-black transition-all ' + 
                                   (currentPage() === i + 1 ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/20 scale-105' : 'text-gray-400 hover:text-gray-600 dark:hover:text-white')">
                    {{ i + 1 }}
                  </button>
                </div>

                <button (click)="goToPage(currentPage() + 1)" 
                        [disabled]="currentPage() === totalPages()"
                        class="w-12 h-12 rounded-2xl flex items-center justify-center bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-400 disabled:opacity-30 hover:text-primary-500 hover:border-primary-500/30 hover:bg-primary-50/10 transition-all shadow-sm">
                  <span class="material-icons-outlined">east</span>
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/icon?family=Material+Icons+Outlined');
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;900&display=swap');
    
    :host { display: block; min-height: 100vh; background: transparent; }
    .brand-font { font-family: 'Outfit', sans-serif; }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-in { animation: fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    
    .aside-sticky {
      position: sticky;
      top: 8rem;
    }

    button { outline: none !important; }
  `]
})
export class DeliveryNotificationsComponent implements OnInit {
  notificationService = inject(NotificationService);
  router = inject(Router);

  // States for filtering & pagination
  searchQuery = signal('');
  currentFilter = signal<'all' | 'unread'>('all');
  currentPage = signal(1);
  pageSize = signal(10);

  // Computed: Filtered list based on current filter and search query
  filteredNotifications = computed(() => {
    let list = this.notificationService.deliveryNotifications();

    // Sort by date (newest first)
    list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    if (this.currentFilter() === 'unread') {
      list = list.filter(n => !n.isRead);
    }

    const query = this.searchQuery().toLowerCase().trim();
    if (query) {
      list = list.filter(n =>
        n.title.toLowerCase().includes(query) ||
        n.description.toLowerCase().includes(query)
      );
    }

    return list;
  });

  // Computed: Final paginated list
  paginatedNotifications = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    const end = start + this.pageSize();
    return this.filteredNotifications().slice(start, end);
  });

  // Computed: Stats
  countToday = computed(() => {
    const today = new Date().toDateString();
    return this.notificationService.deliveryNotifications().filter(n => new Date(n.createdAt).toDateString() === today).length;
  });

  totalPages = computed(() => {
    const total = this.filteredNotifications().length;
    return Math.ceil(total / this.pageSize());
  });

  // Grouping helper
  getGroup(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const dDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((dNow.getTime() - dDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return 'Esta Semana';
    return 'Anteriores';
  }

  // Computed: Grouped and paginated notifications
  groupedNotifications = computed(() => {
    const list = this.paginatedNotifications();
    const groups: { title: string, items: any[] }[] = [];

    list.forEach(n => {
      const groupName = this.getGroup(n.createdAt);
      let group = groups.find(g => g.title === groupName);
      if (!group) {
        group = { title: groupName, items: [] };
        groups.push(group);
      }
      group.items.push(n);
    });

    return groups;
  });

  ngOnInit() {
    this.notificationService.loadNotifications();
  }

  filterBy(type: 'all' | 'unread') {
    this.currentFilter.set(type);
    this.currentPage.set(1); // Reset to first page
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  handleNotificationClick(item: any) {
    // 1. Mark as read immediately
    if (!item.isRead) {
      this.notificationService.markAsRead(item.id);
    }

    // 2. Redirect
    if (item.link && item.link !== '#') {
      this.router.navigateByUrl(item.link);
    }
  }

  getNotificationActionLabel(n: any): string {
    if (n.link && n.link.startsWith('/delivery/orders')) return 'Gestionar Entrega';
    if (n.link && n.link.startsWith('/delivery/history')) return 'Ver en Historial';
    return 'Ver detalles';
  }

  getCategoryStyles(category: string | NotificationCategory) {
    switch (category) {
      case NotificationCategory.SUCCESS:
        return {
          indicator: 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]',
          iconBox: 'bg-gradient-to-br from-emerald-600 to-teal-600 border-emerald-400/30 text-white shadow-emerald-500/20',
          dot: 'bg-emerald-500',
          badge: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
          text: 'text-emerald-600',
          action: 'bg-emerald-500 text-white'
        };
      case NotificationCategory.WARNING:
        return {
          indicator: 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]',
          iconBox: 'bg-gradient-to-br from-amber-500 to-orange-500 border-amber-400/30 text-white shadow-amber-500/20',
          dot: 'bg-amber-500',
          badge: 'bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400',
          text: 'text-amber-600',
          action: 'bg-amber-500 text-white'
        };
      case NotificationCategory.ERROR:
        return {
          indicator: 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]',
          iconBox: 'bg-gradient-to-br from-rose-600 to-red-600 border-rose-400/30 text-white shadow-rose-500/20',
          dot: 'bg-rose-500',
          badge: 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400',
          text: 'text-rose-600',
          action: 'bg-rose-500 text-white'
        };
      case NotificationCategory.ORDER:
        return {
          indicator: 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]',
          iconBox: 'bg-gradient-to-br from-indigo-600 to-blue-600 border-indigo-400/30 text-white shadow-indigo-500/20',
          dot: 'bg-indigo-500',
          badge: 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400',
          text: 'text-indigo-600',
          action: 'bg-indigo-600 text-white'
        };
      default: // INFO
        return {
          indicator: 'bg-slate-500 shadow-[0_0_15px_rgba(100,116,139,0.5)]',
          iconBox: 'bg-gradient-to-br from-slate-600 to-gray-700 border-slate-400/30 text-white shadow-slate-500/20',
          dot: 'bg-slate-500',
          badge: 'bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-400',
          text: 'text-slate-600',
          action: 'bg-slate-600 text-white'
        };
    }
  }

  getCategoryLabel(category: string | NotificationCategory): string {
    switch (category) {
      case NotificationCategory.SUCCESS: return 'Exitoso';
      case NotificationCategory.WARNING: return 'Aviso';
      case NotificationCategory.ERROR: return 'Urgente';
      case NotificationCategory.ORDER: return 'Pedido';
      default: return 'Info';
    }
  }

  markAllAsRead() {
    this.notificationService.markAllDeliveryRead();
  }
}
