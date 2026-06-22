import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../../core/services/notification.service';
import { AppEmptyStateComponent } from '../../../../shared/components/app-empty-state/app-empty-state.component';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NotificationCategory } from '../../../../core/models/notification.model';

@Component({
  selector: 'app-mecatronic-inbox',
  standalone: true,
  imports: [CommonModule, AppEmptyStateComponent, FormsModule],
  template: `
    <div class="max-w-[1440px] mx-auto px-4 lg:px-8 py-4 sm:py-8 animate-in fade-in duration-500 overflow-x-hidden">
      
      <!-- Header Row (Title & Search) -->
      <div class="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start mb-6 lg:mb-4 px-0 relative z-[70]">
         
         <!-- Left: Title Area -->
         <div class="w-full lg:w-80 shrink-0 px-4 relative lg:top-[84px] z-10">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 mb-4">
              <div class="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></div>
              <span class="text-[9px] font-black uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">IoT Activity</span>
            </div>
            <h1 class="text-3xl md:text-4xl font-black text-slate-900 dark:text-white brand-font tracking-tight uppercase leading-[0.95]">
               Bandeja de<br><span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-500">Eventos</span>
            </h1>
            <p class="text-sm text-muted font-medium mt-2">Monitorea la actividad en tiempo real de tu dispositivo.</p>
         </div>

         <!-- Right: Search Bar -->
         <div class="flex-1 w-full min-w-0 mt-4 lg:mt-0 flex flex-col justify-end h-full pt-4 lg:pt-14">
            <div class="bg-white/90 dark:bg-gray-900/90 rounded-3xl sm:rounded-full p-1 sm:p-1.5 border border-transparent focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/20 shadow-xl flex items-center gap-2 sm:gap-3 transition-all duration-300">
               <div class="flex-1 relative group">
                  <span class="absolute left-6 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 group-focus-within:text-primary-500 transition-colors">search</span>
                  <input type="text" 
                         [(ngModel)]="searchQuery"
                         placeholder="Buscar en el historial de eventos..."
                         class="w-full h-12 pl-16 pr-6 bg-transparent border-none text-sm font-bold focus:ring-0 outline-none placeholder:text-gray-400 dark:text-white">
               </div>
            </div>
         </div>
      </div>

      <!-- Layout Container (Body) -->
      <div class="flex flex-col lg:flex-row gap-10 items-start">
        
        <!-- SIDEBAR: Filters (Sticky on Desktop) -->
        <aside class="w-full lg:w-80 shrink-0 space-y-10 lg:sticky lg:top-10 z-[60] lg:mt-[88px]">

           <!-- Filter Cards -->
           <div class="bg-white/80 dark:bg-gray-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white dark:border-gray-800 shadow-2xl p-6 space-y-7">
              
              <!-- Filter Selector -->
              <div class="space-y-3">
                 <h4 class="text-[9px] font-black uppercase tracking-[0.3em] text-muted px-1">Ver Filtrado</h4>
                 <div class="grid grid-cols-2 gap-2">
                    <button (click)="filterBy('all')" 
                            class="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl transition-all border-2 text-[9px] font-black uppercase tracking-widest group"
                            [class]="currentFilter() === 'all' ? 'bg-primary-600 border-primary-600 text-white shadow-lg shadow-primary-500/20' : 'bg-transparent text-muted border-subtle hover:border-primary-500/30'">
                       <span class="material-icons-outlined text-xl transition-transform">apps</span>
                       <span>Todo</span>
                    </button>
                    <button (click)="filterBy('unread')" 
                            class="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl transition-all border-2 text-[9px] font-black uppercase tracking-widest relative group"
                            [class]="currentFilter() === 'unread' ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-500/20' : 'bg-transparent text-muted border-subtle hover:border-rose-500/30'">
                       <span class="material-icons-outlined text-xl transition-transform">notifications</span>
                       <span>Nuevos</span>
                       <span *ngIf="notificationService.mecatronicUnreadCount() > 0" 
                             class="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-white text-rose-500 text-[9px] flex items-center justify-center font-black shadow-lg">
                          {{ notificationService.mecatronicUnreadCount() }}
                       </span>
                    </button>
                 </div>
              </div>

              <!-- General Actions -->
              <div class="pt-4 border-t border-subtle">
                 <button (click)="markAllAsRead()" 
                         *ngIf="notificationService.mecatronicUnreadCount() > 0"
                         class="w-full h-11 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl">
                   <span class="material-icons-outlined text-base">done_all</span>
                   Marcar leídas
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
                    title="Sin coincidencias"
                    description="No hay eventos que coincidan con tu búsqueda."
                    [showAction]="true"
                    actionLabel="Limpiar Búsqueda"
                    (actionClick)="searchQuery.set('')"
                 ></app-empty-state>

                 <app-empty-state *ngIf="!searchQuery()"
                    icon="cloud_done"
                    title="Todo al día"
                    description="No tienes notificaciones pendientes en este momento."
                    [showAction]="true"
                    actionLabel="Refrescar Panel"
                    (actionClick)="ngOnInit()"
                 ></app-empty-state>
              </div>

              <!-- Grouped Items -->
              <div *ngFor="let group of groupedNotifications()" class="space-y-4">
                 <div class="flex items-center gap-4 py-4 px-2">
                    <span class="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 whitespace-nowrap bg-gray-100 dark:bg-gray-800 px-5 py-2 rounded-full">
                      {{ group.title }}
                    </span>
                    <div class="h-px flex-1 bg-gray-100 dark:bg-gray-800/50"></div>
                 </div>

                 <div class="grid grid-cols-1 gap-3">
                    <div *ngFor="let notif of group.items" 
                         (click)="handleNotificationClick(notif)"
                         class="group relative bg-white/60 dark:bg-gray-900/60 backdrop-blur-md rounded-3xl border border-subtle transition-all duration-300 cursor-pointer overflow-hidden p-4 md:p-6"
                         [ngClass]="notif.isRead ? 'opacity-80' : 'shadow-xl shadow-primary-500/5 border-primary-500/20'">
                      
                       <div class="flex items-center gap-4 md:gap-6">
                          <!-- Icon Container -->
                          <div class="relative flex-shrink-0">
                             <div class="w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center transition-all duration-500 border"
                                  [ngClass]="notif.isRead ? 'bg-slate-100 dark:bg-gray-800 border-subtle text-muted' : getCategoryStyles(notif.category).iconBox">
                                <span class="material-icons-outlined text-xl md:text-2xl">{{ notif.icon || 'sensors' }}</span>
                             </div>
                             <span *ngIf="!notif.isRead" 
                                   class="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"
                                   [ngClass]="getCategoryStyles(notif.category).dot"></span>
                          </div>

                          <!-- Text Content -->
                          <div class="flex-1 min-w-0">
                             <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                                <div class="flex items-center gap-2 overflow-hidden">
                                   <h4 class="text-sm md:text-base font-black text-slate-900 dark:text-white uppercase tracking-tight truncate leading-none transition-colors"
                                       [ngClass]="notif.isRead ? '' : getCategoryStyles(notif.category).text">
                                      {{ notif.title }}
                                   </h4>
                                   <span *ngIf="!notif.isRead" 
                                         class="flex-shrink-0 text-[7px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-widest bg-primary-500 text-white">NUEVO</span>
                                </div>
                                <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                   <span class="material-icons-outlined text-sm">event</span>
                                   <p class="text-[10px] sm:text-[11px] font-black uppercase tracking-wider">{{ notif.createdAt | date:'d MMMM, y' }}</p>
                                </div>
                             </div>
                             
                             <p class="text-[10px] md:text-xs text-muted leading-relaxed font-bold uppercase tracking-tight line-clamp-2">
                                {{ notif.description }}
                             </p>
                          </div>
                          
                          <div class="hidden sm:flex flex-shrink-0">
                             <span class="material-icons-outlined text-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all">chevron_right</span>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

              <!-- Pagination -->
              <div *ngIf="totalPages() > 1" class="flex items-center justify-center gap-3 pt-6">
                <button (click)="goToPage(currentPage() - 1)" 
                        [disabled]="currentPage() === 1"
                        class="w-10 h-10 rounded-xl flex items-center justify-center bg-white dark:bg-gray-900 border border-subtle text-muted disabled:opacity-20 hover:text-primary-500 transition-all shadow-sm">
                  <span class="material-icons-outlined">chevron_left</span>
                </button>
                <span class="text-[10px] font-black uppercase tracking-widest text-muted">{{ currentPage() }} / {{ totalPages() }}</span>
                <button (click)="goToPage(currentPage() + 1)" 
                        [disabled]="currentPage() === totalPages()"
                        class="w-10 h-10 rounded-xl flex items-center justify-center bg-white dark:bg-gray-900 border border-subtle text-muted disabled:opacity-20 hover:text-primary-500 transition-all shadow-sm">
                  <span class="material-icons-outlined">chevron_right</span>
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; background: transparent; }
    .animate-in { animation: fadeIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class MecatronicInboxComponent implements OnInit {
  notificationService = inject(NotificationService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  searchQuery = signal('');
  currentFilter = signal<'all' | 'unread'>('all');
  currentPage = signal(1);
  pageSize = signal(10);
  projectId = signal<number | null>(null);

  filteredNotifications = computed(() => {
    let list = this.notificationService.mecatronicNotifications();

    // Sort by date descending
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

  paginatedNotifications = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    const end = start + this.pageSize();
    return this.filteredNotifications().slice(start, end);
  });

  totalPages = computed(() => Math.ceil(this.filteredNotifications().length / this.pageSize()));

  groupedNotifications = computed(() => {
    const list = this.paginatedNotifications();
    const groups: { title: string, items: any[] }[] = [];

    list.forEach(n => {
      const date = new Date(n.createdAt);
      const title = this.getDateGroupTitle(date);
      let group = groups.find(g => g.title === title);
      if (!group) {
        group = { title, items: [] };
        groups.push(group);
      }
      group.items.push(n);
    });

    return groups;
  });

  ngOnInit() {
    this.route.parent?.params.subscribe(params => {
      this.projectId.set(+params['id']);
    });
    this.notificationService.loadNotifications();
  }

  getDateGroupTitle(date: Date): string {
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return 'Esta Semama';
    return 'Más antiguos';
  }

  filterBy(type: 'all' | 'unread') {
    this.currentFilter.set(type);
    this.currentPage.set(1);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  handleNotificationClick(item: any) {
    if (!item.isRead) {
      this.notificationService.markAsRead(item.id);
    }
  }

  getCategoryStyles(category: string | NotificationCategory) {
    switch (category) {
      case NotificationCategory.SUCCESS:
        return {
          iconBox: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500',
          dot: 'bg-emerald-500',
          text: 'text-emerald-600 dark:text-emerald-400'
        };
      case NotificationCategory.WARNING:
        return {
          iconBox: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
          dot: 'bg-amber-500',
          text: 'text-amber-600 dark:text-amber-400'
        };
      case NotificationCategory.ERROR:
      case NotificationCategory.SECURITY:
        return {
          iconBox: 'bg-rose-500/10 border-rose-500/20 text-rose-500',
          dot: 'bg-rose-500',
          text: 'text-rose-600 dark:text-rose-400'
        };
      default: // INFO, ORDER, PROMO
        return {
          iconBox: 'bg-primary-500/10 border-primary-500/20 text-primary-500',
          dot: 'bg-primary-500',
          text: 'text-primary-600 dark:text-primary-400'
        };
    }
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead();
  }
}
