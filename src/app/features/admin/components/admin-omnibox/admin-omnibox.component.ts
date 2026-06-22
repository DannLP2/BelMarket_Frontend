import { Component, ElementRef, HostListener, OnInit, ViewChild, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminSearchService, SearchResult } from '../../../../core/services/admin-search.service';
import { OmniboxNavigationService } from '../../../../core/services/omnibox-navigation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { signal } from '@angular/core';

@Component({
  selector: 'app-admin-omnibox',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div *ngIf="omniboxNav.isOpen() && authService.isAdmin() && router.url.startsWith('/admin')" 
         class="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh] px-4"
         (click)="omniboxNav.close()">
      
      <!-- Backdrop (pointer-events-none so it doesn't intercept clicks) -->
      <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-md pointer-events-none animate-fade-in"></div>

      <!-- Search Container (z-10 ensures it's above the backdrop) -->
      <div class="relative z-10 w-full max-w-2xl bg-white/95 dark:bg-[#0B1121]/95 backdrop-blur-xl rounded-[2rem] shadow-2xl overflow-hidden border border-white/40 dark:border-white/10 animate-slide-up ring-1 ring-slate-900/5 dark:ring-white/10"
           (click)="$event.stopPropagation()">
        
        <!-- Search Input Header -->
        <div class="flex items-center gap-4 px-6 py-5 border-b border-slate-200/50 dark:border-white/5 bg-white/50 dark:bg-white/5 backdrop-blur-md">
          <span class="material-icons-outlined text-slate-400 dark:text-primary-400 text-2xl">search</span>
          <input #searchInput
                 [(ngModel)]="query"
                 (ngModelChange)="onQueryChange($event)"
                 placeholder="Busca productos, usuarios o reservas..."
                 class="w-full bg-transparent border-none outline-none text-lg font-bold text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                 autocomplete="off">
          
          <div class="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-white/10 shadow-sm border-b-2 border-slate-200 dark:border-white/20 flex-shrink-0">
            <span class="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-300">ESC</span>
          </div>
        </div>

        <!-- Results Area -->
        <div class="max-h-[60vh] overflow-y-auto p-4 custom-scrollbar">
          
          <!-- Loading State -->
          <div *ngIf="loading()" class="py-12 flex flex-col items-center justify-center gap-4 text-slate-400">
            <div class="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            <p class="text-xs font-black uppercase tracking-widest">Buscando en la base de datos...</p>
          </div>

          <!-- Empty State -->
          <div *ngIf="!loading() && query.length >= 2 && results().length === 0" 
               class="py-12 flex flex-col items-center justify-center gap-4 text-slate-400">
            <span class="material-icons-outlined text-4xl mb-2 text-slate-300 dark:text-slate-600">search_off</span>
            <p class="text-sm font-bold text-slate-500 dark:text-slate-400 text-center px-8">No encontramos nada para "<span class="text-slate-800 dark:text-white">{{ query }}</span>"</p>
          </div>

          <!-- Helper State -->
          <div *ngIf="!loading() && (!query || query.length < 2)" 
               class="py-8 text-center">
            <p class="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400/60 mb-6">Sugerencias Rápidas</p>
            <div class="grid grid-cols-3 gap-3">
              <button type="button" (mousedown)="$event.preventDefault(); quickSearch('iPhone')" class="flex flex-col items-center justify-center gap-3 p-4 rounded-2xl bg-white dark:bg-white/5 shadow-sm border border-slate-200 dark:border-white/5 hover:border-primary-500/30 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div class="w-10 h-10 rounded-full flex items-center justify-center bg-primary-50 dark:bg-primary-500/10 text-primary-500">
                  <span class="material-icons-outlined text-[20px]">inventory_2</span>
                </div>
                <span class="text-xs font-bold text-slate-600 dark:text-slate-300">Productos</span>
              </button>
              <button type="button" (mousedown)="$event.preventDefault(); quickSearch('admin')" class="flex flex-col items-center justify-center gap-3 p-4 rounded-2xl bg-white dark:bg-white/5 shadow-sm border border-slate-200 dark:border-white/5 hover:border-emerald-500/30 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div class="w-10 h-10 rounded-full flex items-center justify-center bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500">
                  <span class="material-icons-outlined text-[20px]">person</span>
                </div>
                <span class="text-xs font-bold text-slate-600 dark:text-slate-300">Usuarios</span>
              </button>
              <button type="button" (mousedown)="$event.preventDefault(); quickSearch('10')" class="flex flex-col items-center justify-center gap-3 p-4 rounded-2xl bg-white dark:bg-white/5 shadow-sm border border-slate-200 dark:border-white/5 hover:border-amber-500/30 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div class="w-10 h-10 rounded-full flex items-center justify-center bg-amber-50 dark:bg-amber-500/10 text-amber-500">
                  <span class="material-icons-outlined text-[20px]">event_note</span>
                </div>
                <span class="text-xs font-bold text-slate-600 dark:text-slate-300">Reservas</span>
              </button>
            </div>
          </div>

          <!-- Results List -->
          <div *ngIf="!loading() && results().length > 0" class="space-y-6">
            <ng-container *ngFor="let group of groupedResults()">
              <div class="space-y-2">
                <h4 class="px-4 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400/60">{{ group.typeLabel }}</h4>
                <div class="space-y-1">
                  <button type="button"
                          tabindex="-1"
                          *ngFor="let item of group.items; let i = index"
                          (mousedown)="$event.preventDefault(); selectItem(item)"
                          [ngClass]="selectedIndex >= 0 && selectedIndex === group.startIndex + i ? 'bg-primary-50/80 dark:bg-primary-500/20 shadow-[0_4px_12px_-2px_rgba(59,130,246,0.12)] scale-[0.99] ring-1 ring-primary-500/30' : 'hover:bg-slate-50 dark:hover:bg-white/5 border-transparent'"
                          class="group w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 text-left border">
                    
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                         [ngClass]="{
                           'bg-primary-50 text-primary-500 dark:bg-primary-500/10': item.type === 'product',
                           'bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10': item.type === 'user',
                           'bg-amber-50 text-amber-500 dark:bg-amber-500/10': item.type === 'reservation'
                         }">
                      <span class="material-icons-outlined">{{ item.icon }}</span>
                    </div>

                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-black text-slate-800 dark:text-white truncate uppercase tracking-tight">{{ item.title }}</p>
                      <p class="text-[11px] font-bold text-slate-400 truncate">{{ item.subtitle }}</p>
                    </div>

                    <span class="text-[10px] font-black uppercase tracking-widest text-primary-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">Abrir →</span>
                  </button>
                </div>
              </div>
            </ng-container>
          </div>
        </div>

        <!-- Footer Help (Hidden on Mobile) -->
        <div class="hidden md:flex px-6 py-4 border-t border-slate-200 dark:border-white/5 bg-slate-50/80 dark:bg-[#0B1121] items-center justify-between select-none">
          <div class="flex items-center gap-6">
            <div class="flex items-center gap-2">
              <div class="flex gap-1">
                <kbd class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-white dark:bg-white/10 border-b-2 border-slate-200 dark:border-white/20 text-slate-500 dark:text-slate-300 shadow-sm">↑</kbd>
                <kbd class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-white dark:bg-white/10 border-b-2 border-slate-200 dark:border-white/20 text-slate-500 dark:text-slate-300 shadow-sm">↓</kbd>
              </div>
              <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Navegar</span>
            </div>
            <div class="flex items-center gap-2">
              <kbd class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-white dark:bg-white/10 border-b-2 border-slate-200 dark:border-white/20 text-slate-500 dark:text-slate-300 shadow-sm">↵</kbd>
              <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Seleccionar</span>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <kbd class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-white dark:bg-white/10 border-b-2 border-slate-200 dark:border-white/20 text-slate-500 dark:text-slate-300 shadow-sm">ESC</kbd>
            <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Cerrar</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .animate-slide-up { animation: slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes slideUp { from { opacity: 0; transform: translateY(16px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }

    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(59,130,246,0.15); border-radius: 10px; }
  `]
})
export class AdminOmniboxComponent implements OnInit {
  private searchService = inject(AdminSearchService);
  public router = inject(Router);
  omniboxNav = inject(OmniboxNavigationService);

  query = '';
  loading = signal(false);
  results = signal<SearchResult[]>([]);
  selectedIndex = -1; // -1 = no selection; user must press arrow to highlight

  private searchSubject = new Subject<string>();
  private wasOpen = false;

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  constructor() {
    // Auto-focus input whenever Omnibox opens — regardless of how it was triggered
    effect(() => {
      if (this.omniboxNav.isOpen()) {
        this.resetSearch();
        setTimeout(() => {
          this.searchInput?.nativeElement?.focus();
        }, 30);
      }
    }, { allowSignalWrites: true }); // resetSearch() writes to results signal
  }

  ngOnInit() {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(q => {
        if (!q || q.length < 2) {
          this.loading.set(false);
          return [[] as SearchResult[]];
        }
        this.loading.set(true);
        return this.searchService.search(q);
      })
    ).subscribe(res => {
      this.results.set(res);
      this.loading.set(false);
      this.selectedIndex = -1; // Reset selection when results change
    });
  }

  public authService = inject(AuthService);

  @HostListener('window:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent) {
    // Security & Context Check: Only allow if user is Admin and explicitly within the Admin environment
    const isAdminEnvironment = this.router.url.startsWith('/admin');
    const hasAdminRole = this.authService.isAdmin();

    if (!hasAdminRole || !isAdminEnvironment) {
      return;
    }

    // Toggle Omnibox
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
      event.preventDefault();
      this.omniboxNav.toggle();
      return;
    }

    // Only handle the following shortcuts when Omnibox is open
    if (!this.omniboxNav.isOpen()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.omniboxNav.close();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.onArrowDown(event);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.onArrowUp(event);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.onEnter(event);
    }
  }

  resetSearch() {
    this.query = '';
    this.results.set([]);
    this.selectedIndex = -1;
  }

  onQueryChange(q: string) {
    this.searchSubject.next(q);
  }

  quickSearch(q: string) {
    this.query = q;
    this.onQueryChange(q);
    this.searchInput?.nativeElement?.focus();
  }

  onArrowDown(event: Event) {
    event.preventDefault();
    const len = this.results().length;
    if (len > 0) {
      // If no selection yet, start at first item
      this.selectedIndex = this.selectedIndex < 0 ? 0 : (this.selectedIndex + 1) % len;
    }
  }

  onArrowUp(event: Event) {
    event.preventDefault();
    const len = this.results().length;
    if (len > 0) {
      // If no selection yet, start at last item
      this.selectedIndex = this.selectedIndex < 0 ? len - 1 : (this.selectedIndex - 1 + len) % len;
    }
  }

  onEnter(event: Event) {
    event.preventDefault();
    // Only confirm if user navigated with arrows (selectedIndex >= 0)
    if (this.results().length > 0 && this.selectedIndex >= 0) {
      this.selectItem(this.results()[this.selectedIndex]);
    }
  }

  selectItem(item: SearchResult) {
    this.omniboxNav.select(item.type, Number(item.id));
    this.router.navigate([item.link]);
  }

  groupedResults() {
    const res = this.results();
    const groups: { type: string, typeLabel: string, items: SearchResult[], startIndex: number }[] = [];
    let currentIndex = 0;

    const types = [
      { type: 'product', label: 'Productos' },
      { type: 'user', label: 'Usuarios' },
      { type: 'reservation', label: 'Reservas' }
    ];

    types.forEach(t => {
      const items = res.filter(r => r.type === t.type);
      if (items.length > 0) {
        groups.push({ type: t.type, typeLabel: t.label, items, startIndex: currentIndex });
        currentIndex += items.length;
      }
    });

    return groups;
  }
}
