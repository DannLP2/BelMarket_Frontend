import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FavoriteService } from '../../../../core/services/favorite.service';
import { AppProductCardComponent } from '../../../../shared/components/app-product-card/app-product-card.component';
import { ConfirmService } from '../../../../core/services/confirm.service';

@Component({
  selector: 'app-user-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink, AppProductCardComponent],
  template: `
    <div class="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

      <!-- ─── Premium Header (same as catalog) ─── -->
      <header class="mb-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <h1 class="text-3xl md:text-4xl lg:text-5xl font-black text-gray-950 dark:text-white brand-font tracking-tight flex flex-wrap items-center gap-3 md:gap-4">
              <div>Mis
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-500">Favoritos</span>
              </div>
              <!-- Help tooltip (same pattern as catalog) -->
              <div class="relative group/help inline-block z-50">
                <button class="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all shadow-sm">
                  <span class="material-icons-outlined text-base md:text-xl relative top-[1px]">help_outline</span>
                </button>
                <!-- Tooltip -->
                <div class="absolute left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-0 top-full mt-3 w-64 p-5 bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-800 opacity-0 invisible group-hover/help:opacity-100 group-hover/help:visible transition-all duration-300 z-[100] transform group-hover/help:translate-y-0 translate-y-2 whitespace-normal origin-top">
                  <div class="space-y-4 font-sans normal-case tracking-normal text-left">
                    <div class="flex items-start gap-3">
                      <span class="material-icons-outlined text-lg text-rose-500 mt-0.5">favorite</span>
                      <p class="text-[11px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                        Aquí están los productos que marcaste con ❤️ desde el catálogo.
                      </p>
                    </div>
                    <div class="flex items-start gap-3">
                      <span class="material-icons-outlined text-lg text-amber-500 mt-0.5">compare_arrows</span>
                      <p class="text-[11px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                        Añade varios y usa el comparador para elegir el mejor.
                      </p>
                    </div>
                    <div class="flex items-start gap-3">
                      <span class="material-icons-outlined text-lg text-primary-500 mt-0.5">shopping_bag</span>
                      <p class="text-[11px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                        Cuando estés listo, añádelos al carrito directamente desde aquí.
                      </p>
                    </div>
                  </div>
                  <!-- Arrow pointer -->
                  <div class="absolute -top-1.5 left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-10 w-3 h-3 bg-white dark:bg-gray-900 border-t border-l border-gray-100 dark:border-gray-800 rotate-45"></div>
                </div>
              </div>
            </h1>
            <p class="mt-2 text-gray-500 dark:text-gray-400 text-sm md:text-base font-medium">
              {{ favoriteService.favorites().length > 0
                ? favoriteService.favorites().length + ' ' + (favoriteService.favorites().length === 1 ? 'producto guardado en tu lista' : 'productos guardados en tu lista')
                : 'Guarda tus productos preferidos para encontrarlos fácilmente.' }}
            </p>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-3 shrink-0">
            <button *ngIf="favoriteService.favorites().length > 0"
                    (click)="clearFavorites()"
                    class="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-rose-500 hover:bg-rose-500/5 dark:hover:bg-rose-500/10 border border-subtle hover:border-rose-500/30 transition-all active:scale-95">
              <span class="material-icons-outlined text-base">delete_sweep</span>
              <span>Limpiar lista</span>
            </button>

            <a routerLink="/catalog"
               class="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary-500/30 transition-all active:scale-95">
              <span class="material-icons-outlined text-base">explore</span>
              <span>Explorar Catálogo</span>
            </a>
          </div>
        </div>
      </header>

      <!-- ─── Toolbar Bar (same as catalog) ─── -->
      <div class="flex justify-between items-center mb-6 text-sm font-bold text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800 pb-4">
        <div class="flex items-center gap-3">
          <span>Lista de Deseos</span>
          <!-- Count pill -->
          <span *ngIf="favoriteService.favorites().length > 0"
                class="flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 text-rose-500 rounded-full text-[9px] font-black uppercase tracking-widest border border-rose-500/20">
            <span class="material-icons-outlined text-[14px]">favorite</span>
            <span>{{ favoriteService.favorites().length }}</span>
          </span>
        </div>
        <span *ngIf="favoriteService.favorites().length > 0" class="text-[11px] font-bold text-muted">
          {{ favoriteService.favorites().length }} {{ favoriteService.favorites().length === 1 ? 'producto' : 'productos' }}
        </span>
      </div>

      <!-- ─── Grid ─── -->
      <div *ngIf="favoriteService.favorites().length > 0; else emptyState"
           class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 animate-fade-in">
        <app-product-card
          *ngFor="let product of favoriteService.favorites()"
          [product]="product"
          variant="full">
        </app-product-card>
      </div>

      <!-- ─── Empty State ─── -->
      <ng-template #emptyState>
        <div class="flex flex-col items-center justify-center py-32 text-center animate-fade-in">

          <!-- Icon with glow -->
          <div class="relative mb-8">
            <div class="w-28 h-28 rounded-[2rem] bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center shadow-2xl shadow-rose-500/10">
              <span class="material-icons-outlined text-5xl text-rose-400 dark:text-rose-500">favorite_border</span>
            </div>
            <!-- Floating hearts decoration -->
            <div class="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center border border-rose-500/10">
              <span class="material-icons-outlined text-rose-400 text-sm">favorite</span>
            </div>
            <div class="absolute -bottom-2 -left-3 w-6 h-6 rounded-full bg-pink-500/15 flex items-center justify-center border border-pink-500/10">
              <span class="material-icons-outlined text-pink-400 text-xs">favorite</span>
            </div>
          </div>

          <h2 class="text-2xl md:text-3xl font-black text-main dark:text-white brand-font tracking-tight mb-3">
            Tu lista de deseos está <span class="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-500">vacía</span>
          </h2>
          <p class="text-sm font-medium text-muted max-w-sm leading-relaxed mb-10">
            Guarda los productos que te gustan haciendo clic en el ❤️ de cualquier tarjeta. Los encontrarás aquí cuando quieras.
          </p>

          <!-- Quick guide pills -->
          <div class="flex flex-wrap justify-center gap-3 mb-10">
            <div class="flex items-start gap-3 p-4 rounded-2xl bg-white/80 dark:bg-gray-800/50 border border-subtle shadow-sm max-w-[220px] text-left">
              <span class="material-icons-outlined text-lg text-rose-500 mt-0.5 shrink-0">touch_app</span>
              <p class="text-[11px] text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                Toca el ícono ❤️ en cualquier producto para guardarlo aquí.
              </p>
            </div>
            <div class="flex items-start gap-3 p-4 rounded-2xl bg-white/80 dark:bg-gray-800/50 border border-subtle shadow-sm max-w-[220px] text-left">
              <span class="material-icons-outlined text-lg text-amber-500 mt-0.5 shrink-0">compare_arrows</span>
              <p class="text-[11px] text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                Compara tus favoritos antes de tomar la decisión final.
              </p>
            </div>
          </div>

          <a routerLink="/catalog"
             class="inline-flex items-center gap-2 px-8 py-4 rounded-[2rem] bg-primary-600 hover:bg-primary-700 text-white font-black text-[11px] uppercase tracking-widest shadow-xl shadow-primary-500/30 transition-all active:scale-95">
            <span class="material-icons-outlined">explore</span>
            Explorar el Catálogo
          </a>
        </div>
      </ng-template>

    </div>
  `,
  styles: [`
    :host { display: block; }
    .brand-font { font-family: 'Outfit', sans-serif; }
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(12px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in { animation: fade-in 0.4s ease-out; }
  `]
})
export class UserFavoritesComponent {
  public favoriteService = inject(FavoriteService);
  private confirmService = inject(ConfirmService);

  async clearFavorites() {
    const confirmed = await this.confirmService.confirm({
      title: 'Limpiar Favoritos',
      message: '¿Estás seguro de que deseas eliminar todos los productos de tu lista de favoritos? Esta acción no se puede deshacer.',
      confirmText: 'Sí, limpiar',
      cancelText: 'Cancelar',
      isDanger: true
    });

    if (confirmed) {
      this.favoriteService.clearFavorites();
    }
  }
}
