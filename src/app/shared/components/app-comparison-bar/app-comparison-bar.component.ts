import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComparisonService } from '../../../core/services/comparison.service';
import { Router } from '@angular/router';
import { AppPortalService } from '../../../core/services/app-portal.service';
import { ComponentPortal } from '@angular/cdk/portal';
import { AppComparisonModalComponent } from '../app-comparison-modal/app-comparison-modal.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-comparison-bar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div *ngIf="!comparisonService.isEmpty()" 
         class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-2xl animate-in slide-in-from-bottom-10 duration-500 ease-out">
      
      <!-- Glassmorphic Bar -->
      <div class="bg-white/80 dark:bg-gray-900/85 backdrop-blur-2xl border border-white/40 dark:border-white/10 rounded-[2.5rem] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] flex items-center justify-between gap-4">
        
        <!-- Selection Info & Thumbnails -->
        <div class="flex items-center gap-4 flex-1">
          <div class="hidden sm:flex -space-x-3">
            <div *ngFor="let product of comparisonService.products()" 
                 class="relative group">
              <img [src]="product.imageUrl" 
                   [alt]="product.name"
                   class="w-12 h-12 rounded-full border-2 border-white dark:border-gray-800 object-cover shadow-lg transition-transform hover:scale-110 hover:z-10">
              <button (click)="comparisonService.removeProduct(product.id)"
                      class="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white rounded-full flex items-center justify-center scale-0 group-hover:scale-100 transition-transform shadow-lg">
                <span class="material-icons-outlined text-[10px]">close</span>
              </button>
            </div>
          </div>
          
          <div class="flex flex-col">
            <span class="text-[11px] font-black uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Comparador</span>
            <span class="text-xs font-bold text-main dark:text-white">{{ comparisonService.count() }} {{ comparisonService.count() === 1 ? 'producto seleccionado' : 'productos seleccionados' }}</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2">
          <button (click)="comparisonService.clear()"
                  class="w-11 h-11 flex items-center justify-center rounded-2xl text-rose-500 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all"
                  title="Limpiar lista">
            <span class="material-icons-outlined text-xl">delete_sweep</span>
          </button>

          <a routerLink="/products"
             class="hidden md:flex items-center justify-center gap-2 px-4 h-11 rounded-2xl text-primary-600 dark:text-primary-400 bg-transparent hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all font-black text-[10px] uppercase tracking-widest">
            <span class="material-icons-outlined text-lg">add_circle_outline</span>
            <span>Añadir más</span>
          </a>
          
          <button (click)="openComparison()"
                  [disabled]="comparisonService.count() < 1"
                  class="bg-brand-gradient flex items-center justify-center gap-2 px-6 h-11 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary-500/30 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale">
            <span class="material-icons-outlined text-lg">compare_arrows</span>
            <span>{{ comparisonService.count() < 2 ? 'Ver Detalles' : 'Comparar' }}</span>
          </button>
        </div>

      </div>
    </div>
  `
})
export class AppComparisonBarComponent {
  comparisonService = inject(ComparisonService);
  private portalService = inject(AppPortalService);

  openComparison() {
    this.portalService.setPortal(new ComponentPortal(AppComparisonModalComponent));
  }
}
