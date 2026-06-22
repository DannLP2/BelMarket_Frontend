import { Component, EventEmitter, Output, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComparisonService } from '../../../core/services/comparison.service';
import { Product, ProductDetailList } from '../../../models/product.model';
import { RouterLink } from '@angular/router';
import { AppPortalService } from '../../../core/services/app-portal.service';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';
import { AppPriceComponent } from '../app-price/app-price.component';

interface ComparisonRow {
  attribute: string;
  values: string[];
  isDifferent: boolean;
}

@Component({
  selector: 'app-comparison-modal',
  standalone: true,
  imports: [CommonModule, RouterLink, AppCurrencyPipe, AppPriceComponent],
  template: `
    <div class="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/60 backdrop-blur-md" (click)="portalService.clearPortal()"></div>
      
      <!-- Modal Content -->
      <div class="relative w-full max-w-[95vw] lg:max-w-[1400px] max-h-[90vh] bg-white dark:bg-gray-900 rounded-[3rem] shadow-2xl border border-white/20 dark:border-white/5 overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 mx-auto">
        
        <!-- Header -->
        <div class="px-6 py-4 border-b border-subtle flex items-center justify-between bg-gray-50/50 dark:bg-white/5 backdrop-blur-md">
          <div class="flex flex-col">
            <h2 class="text-xl sm:text-2xl font-black brand-font text-main dark:text-white tracking-tight">Comparador de Productos</h2>
            <p class="text-[10px] font-bold text-muted uppercase tracking-widest mt-0.5">Análisis técnico detallado</p>
          </div>
                    <div class="flex items-center gap-3">
             <!-- Toggle Highlights -->
             <button (click)="highlightDifferences.set(!highlightDifferences())"
                     class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle transition-all"
                     [class.bg-primary-500]="highlightDifferences()"
                     [class.text-white]="highlightDifferences()"
                     [class.border-transparent]="highlightDifferences()">
                <span class="material-icons-outlined text-[1rem]">fluorescent</span>
                <span class="text-[9px] font-black uppercase tracking-widest">{{ highlightDifferences() ? 'Diferencias On' : 'Resaltar Diferencias' }}</span>
             </button>

             <button (click)="portalService.clearPortal()" class="w-10 h-10 rounded-xl bg-gray-100 dark:bg-white/5 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all">
                <span class="material-icons-outlined text-lg">close</span>
             </button>
          </div>
        </div>

        <!-- Matrix Body -->
        <div class="flex-1 overflow-auto scrollbar-hide">
          <table class="w-full border-collapse table-fixed">
            <!-- Product Header -->
            <thead class="sticky top-0 z-20 bg-gray-50 dark:bg-gray-900 shadow-md border-b border-subtle">
              <tr>
                <th class="p-4 text-left w-[240px] md:w-[280px] lg:w-[320px] border-r border-subtle align-bottom">
                   <div class="flex flex-col gap-0.5 relative z-10">
                      <span class="text-[9px] font-black text-muted uppercase tracking-[0.3em]">Características</span>
                      <span class="text-base font-black text-primary-500">Atributos</span>
                   </div>
                </th>
                <th *ngFor="let product of comparisonService.products()" 
                    class="p-4 text-center border-r last:border-0 border-subtle relative">
                  <div class="flex flex-col items-center gap-2 group">
                    <div class="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shadow-md border border-subtle bg-white">
                      <img [src]="product.imageUrl" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                    </div>
                    <button (click)="comparisonService.removeProduct(product.id)" 
                            class="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
                            title="Quitar producto">
                      <span class="material-icons-outlined text-[12px]">close</span>
                    </button>
                    <div class="text-center w-full px-2">
                      <h3 class="text-[11px] font-black text-main dark:text-white line-clamp-1" [title]="product.name">{{ product.name }}</h3>
                      <div class="flex items-center justify-center gap-2 mt-1" [class.mt-4]="product.activeOffer">
                         <app-price 
                            [value]="product.discountedPrice || product.price" 
                            [originalValue]="product.activeOffer ? product.price : undefined"
                            size="md" 
                            colorClass="text-primary-500 font-black" 
                            align="center">
                         </app-price>
                         <a [routerLink]="['/product', product.slug]" (click)="portalService.clearPortal()" class="text-[8px] font-black uppercase tracking-widest text-primary-600 hover:text-primary-400 bg-primary-50 px-1.5 py-0.5 rounded dark:bg-primary-900/30">Visitar</a>
                      </div>
                    </div>
                  </div>
                </th>
              </tr>
            </thead>

            <!-- Specs Rows -->
            <tbody>
              <tr *ngFor="let row of comparisonMatrix()" 
                  class="group border-b border-subtle last:border-0 transition-colors"
                  [ngClass]="{
                    'hover:bg-primary-500/5': !highlightDifferences() || !row.isDifferent,
                    'bg-amber-50 dark:bg-amber-500/10': highlightDifferences() && row.isDifferent
                  }">
                
                <td class="px-6 py-4 border-r border-subtle transition-colors"
                    [ngClass]="{
                      'bg-gray-50/50 dark:bg-white/5': !highlightDifferences() || !row.isDifferent,
                      'bg-amber-100/50 dark:bg-amber-500/20': highlightDifferences() && row.isDifferent
                    }">
                  <span class="text-[11px] font-black uppercase tracking-[0.2em] transition-colors"
                        [ngClass]="{
                          'text-muted': !highlightDifferences() || !row.isDifferent,
                          'text-amber-700 dark:text-amber-400': highlightDifferences() && row.isDifferent
                        }">{{ row.attribute }}</span>
                </td>
                
                <td *ngFor="let val of row.values" 
                    class="px-6 py-4 text-center border-r last:border-0 border-subtle text-[13px] font-bold transition-colors"
                    [ngClass]="{
                      'text-main dark:text-gray-300': !highlightDifferences() || !row.isDifferent,
                      'text-amber-900 dark:text-amber-200': highlightDifferences() && row.isDifferent
                    }">
                  <span *ngIf="val; else emptyVal">{{ val }}</span>
                  <ng-template #emptyVal><span class="opacity-20 text-lg font-light">—</span></ng-template>
                </td>
              </tr>
              
              <!-- Features Grid Row (Non-Spec Detail Lists) -->
              <tr class="group hover:bg-primary-500/5 transition-colors">
                 <td class="px-6 py-6 border-r border-subtle bg-gray-50/50 dark:bg-white/5">
                    <span class="text-[10px] font-black uppercase tracking-[0.3em] text-primary-500">Características Clave</span>
                 </td>
                 <td *ngFor="let product of comparisonService.products()" class="px-6 py-6 border-r last:border-0 border-subtle relative align-top">
                    <ul class="flex flex-col gap-3" *ngIf="getHighlights(product).length > 0; else noHighlights">
                       <li *ngFor="let feat of getHighlights(product)" class="flex items-start gap-2 text-[11px] font-bold text-main/80 dark:text-gray-300">
                          <span class="material-icons-outlined text-emerald-500 text-[14px]">check_circle</span>
                          <span class="line-clamp-2">{{ feat }}</span>
                       </li>
                    </ul>
                    <ng-template #noHighlights>
                       <div class="h-full flex items-center justify-center">
                          <span class="opacity-20 text-lg font-light">—</span>
                       </div>
                    </ng-template>
                 </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t border-subtle bg-gray-50/50 dark:bg-white/5 flex items-center justify-center shadow-[0_-10px_20px_rgba(0,0,0,0.05)] z-30">
           <button (click)="portalService.clearPortal()" 
                   class="px-8 py-3 rounded-2xl bg-main dark:bg-gray-800 text-white font-black text-xs uppercase tracking-[0.3em] shadow-lg active:scale-95 transition-all">
             Cerrar Comparador
           </button>
        </div>
      </div>
    </div>
  `
})
export class AppComparisonModalComponent {
  @Output() close = new EventEmitter<void>(); // Keep for compatibility if needed, but we use portalService now
  
  comparisonService = inject(ComparisonService);
  portalService = inject(AppPortalService);
  highlightDifferences = signal(false);

  /**
   * Generates the comparison matrix:
   * 1. Extract all unique attribute keys from products' SPEC lists.
   * 2. For each attribute, get the value for each product.
   */
  comparisonMatrix = computed(() => {
    const products = this.comparisonService.products();
    if (products.length === 0) return [];

    const matrix: Map<string, string[]> = new Map();
    const allAttributes: Set<string> = new Set();

    // 1. Gather all unique attribute names
    products.forEach(p => {
      p.detailLists?.filter(l => l.displayType === 'SPEC').forEach(list => {
        list.items.forEach(item => {
          if (item.includes(':')) {
            allAttributes.add(item.split(':')[0].trim());
          }
        });
      });
    });

    // 2. Build rows
    const rows: ComparisonRow[] = [];
    Array.from(allAttributes).sort().forEach(attr => {
      const values = products.map(p => {
        let foundVal = '';
        p.detailLists?.filter(l => l.displayType === 'SPEC').forEach(list => {
          const item = list.items.find(i => i.trim().startsWith(attr + ':'));
          if (item) foundVal = item.split(':')[1].trim();
        });
        return foundVal;
      });

      // Check if values are different
      // A row has a difference if not all values are exactly identical.
      // This includes cases where one product has a value and another has none ('').
      const uniqueValues = new Set(values);
      const isDifferent = uniqueValues.size > 1;

      rows.push({ attribute: attr, values, isDifferent });
    });

    return rows;
  });

  getHighlights(product: Product): string[] {
    const list = product.detailLists?.find(l => l.displayType === 'GRID' || l.displayType === 'LIST');
    return list ? list.items.slice(0, 5) : [];
  }
}
