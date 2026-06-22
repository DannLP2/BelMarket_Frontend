import { Component, Input, Output, EventEmitter, inject, signal, computed, effect, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Offer } from '../../../../models/offer.model';
import { Product } from '../../../../models/product.model';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { UtilsService } from '../../../../core/services/utils.service';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { CurrencyService } from '../../../../core/services/currency.service';

@Component({
  selector: 'app-offer-admin-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, AppCurrencyPipe],
  template: `
    <!-- DESKTOP MODAL -->
    <app-modal 
      *ngIf="!isMobile()"
      [isOpen]="show" 
      (close)="onClose()" 
      size="xl" 
      layout="horizontal"
      variant="form"
      title="Configurar Oferta"
      subtitle="BelMarket Admin | Gestión de Promociones"
      [isEditing]="false"
      [hasChanges]="false"
      [closable]="!loading">
      
      <div modal-sidebar class="flex flex-col h-full bg-gray-50/50 dark:bg-black/20 backdrop-blur-sm p-4 lg:p-5 overflow-y-auto overflow-x-hidden custom-scrollbar">
         <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
      </div>
      <div modal-body class="h-full">
         <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>
      <div modal-footer class="flex items-center justify-between w-full">
         <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-modal>

    <!-- MOBILE MODAL -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="show"
      (close)="onClose()"
      variant="form"
      title="Configurar Oferta"
      subtitle="Gestión de Promociones"
      [isEditing]="false"
      [hasChanges]="false"
      [closable]="!loading">
      
      <div modal-body class="flex flex-col gap-8 w-full pt-2">
         <div class="w-full">
            <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
         </div>
         <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent my-2"></div>
         <div class="w-full">
            <ng-container *ngTemplateOutlet="mainContent"></ng-container>
         </div>
      </div>
      <div modal-footer class="flex items-center justify-between w-full">
         <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-mobile-modal>

    <!-- REUSABLE TEMPLATES -->
    <ng-template #sidebarContent>
        <div class="space-y-6">
          
          <!-- Product Preview Card -->
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="material-icons-outlined text-orange-500 text-sm">local_fire_department</span>
              <h4 class="text-[9px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Vista Previa</h4>
            </div>

            <div class="relative group aspect-square rounded-[1.5rem] overflow-hidden bg-white dark:bg-gray-800 border-2 border-slate-200 shadow-xl flex items-center justify-center p-4 transition-all">
              <!-- Sale Badge -->
              <div *ngIf="discountValueSignal() > 0" 
                   class="absolute top-3 left-3 z-10 px-2.5 py-1 bg-rose-600 text-white text-[7px] font-black uppercase tracking-widest rounded-full shadow-lg animate-bounce">
                OFERTA
              </div>

              <img *ngIf="selectedProduct()?.imageUrl"
                   [src]="getBackendImageUrl(selectedProduct()?.imageUrl)"
                   class="max-w-[75%] max-h-[75%] object-contain filter drop-shadow-2xl transition-all duration-700 group-hover:scale-105">
              
              <div *ngIf="!selectedProduct()" class="flex flex-col items-center gap-2 opacity-30">
                <span class="material-icons-outlined text-4xl text-gray-400">inventory_2</span>
                <p class="text-[8px] font-black uppercase tracking-widest text-gray-400 text-center">Selecciona producto</p>
              </div>

              <!-- Discount Badge -->
              <div *ngIf="discountValueSignal() > 0" 
                   class="absolute bottom-3 right-3 px-2.5 py-1.5 bg-emerald-500 text-white text-[9px] font-black rounded-xl shadow-xl flex flex-col items-center leading-none">
                <span class="text-[6px] opacity-80 mb-0.5 uppercase tracking-wider">Ahorras</span>
                <span>{{ discountTypeSignal() === 'PERCENTAGE' ? discountValueSignal() + '%' : (discountValueSignal() | appCurrency) }}</span>
              </div>
            </div>
            
            <h5 *ngIf="selectedProduct()" class="text-center font-black text-[11px] text-main dark:text-white truncate px-1">
              {{ selectedProduct()?.name }}
            </h5>
          </div>

          <!-- Divider -->
          <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent"></div>

          <!-- Price Impact Dashboard -->
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="material-icons-outlined text-emerald-500 text-sm">price_change</span>
              <h4 class="text-[9px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Impacto en Precio</h4>
            </div>

            <div class="space-y-2.5">

              <!-- Original Price Card -->
              <div class="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-white/10 bg-gray-100/50 dark:bg-white/5 p-3.5 flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-gray-400 dark:bg-gray-600 flex items-center justify-center shrink-0 shadow-sm">
                  <span class="material-icons-outlined text-white text-base">sell</span>
                </div>
                <div>
                  <p class="text-[8px] font-bold text-gray-500 uppercase tracking-wider leading-none mb-0.5">Precio Original</p>
                  <span class="text-lg font-black text-gray-400 line-through leading-none">
                    {{ priceSignal() | appCurrency }}
                  </span>
                </div>
              </div>

              <!-- Offer Price Card -->
              <div class="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-emerald-500/8 dark:bg-emerald-500/10 p-3.5 flex items-center gap-3 hover:border-emerald-500/40 transition-all">
                <div class="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/30">
                  <span class="material-icons-outlined text-white text-base">local_offer</span>
                </div>
                <div>
                  <p class="text-[8px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider leading-none mb-0.5">Precio Oferta</p>
                  <span class="text-2xl font-black text-emerald-700 dark:text-emerald-300 leading-none">
                    {{ finalPriceSignal() | appCurrency }}
                  </span>
                </div>
              </div>

              <!-- Savings + Rentability row -->
              <div class="grid grid-cols-2 gap-2">

                <!-- Savings Card -->
                <div class="relative overflow-hidden rounded-2xl border border-primary-500/20 bg-primary-500/5 dark:bg-primary-500/10 p-3 flex flex-col gap-1 hover:border-primary-500/40 transition-all">
                  <div class="w-7 h-7 rounded-lg bg-primary-500 flex items-center justify-center shrink-0 shadow-md shadow-primary-500/30 mb-0.5">
                    <span class="material-icons-outlined text-white text-sm">savings</span>
                  </div>
                  <p class="text-[7px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider leading-none">Ahorro</p>
                  <span class="text-base font-black text-gray-900 dark:text-white leading-none">{{ savingsSignal() | appCurrency }}</span>
                </div>

                <!-- Status Card -->
                <div class="relative overflow-hidden rounded-2xl border p-3 flex flex-col gap-1 transition-all"
                     [ngClass]="savingsSignal() > 0 
                       ? 'border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10 hover:border-emerald-500/40'
                       : 'border-gray-200 dark:border-white/10 bg-gray-100/50 dark:bg-white/5'">
                  <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mb-0.5"
                       [ngClass]="savingsSignal() > 0 ? 'bg-emerald-500 shadow-md shadow-emerald-500/30' : 'bg-gray-400'">
                    <span class="material-icons-outlined text-white text-sm">{{ savingsSignal() > 0 ? 'verified' : 'pending' }}</span>
                  </div>
                  <p class="text-[7px] font-bold uppercase tracking-wider leading-none"
                     [ngClass]="savingsSignal() > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500'">Análisis</p>
                  <span class="text-[9px] font-black uppercase leading-none"
                        [ngClass]="savingsSignal() > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-500'">
                    {{ savingsSignal() > 0 ? 'Rentable' : 'Sin descuento' }}
                  </span>
                </div>

              </div>
            </div>
          </div>

          <!-- Validity Card -->
          <div *ngIf="form.startDate || form.endDate" 
               class="relative overflow-hidden rounded-2xl border border-primary-500/20 bg-primary-500/5 dark:bg-primary-500/10 p-3.5 flex items-center gap-3 hover:border-primary-500/40 transition-all">
            <div class="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shrink-0 shadow-md shadow-primary-500/30">
              <span class="material-icons-outlined text-white text-base">calendar_today</span>
            </div>
            <div class="min-w-0">
              <p class="text-[8px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider leading-none mb-1">Período</p>
              <p class="text-[11px] font-black text-gray-900 dark:text-white uppercase tracking-tight truncate">
                {{ form.startDate ? (form.startDate | date:'dd MMM') : 'Ahora' }}
                <span class="mx-1 opacity-40">→</span>
                {{ form.endDate ? (form.endDate | date:'dd MMM') : '∞' }}
              </p>
            </div>
          </div>

        </div>
    </ng-template>

    <ng-template #mainContent>
        <form (ngSubmit)="onSave()" id="offerForm" #oForm="ngForm" class="space-y-8 lg:space-y-10 lg:p-2">
          
          <!-- Identity Section -->
          <section class="space-y-6">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center text-sm font-black text-shadow-sm shadow-orange-500/40">01</span>
              <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Identidad de la Promo</h3>
            </div>

            <div class="pl-11 space-y-6">
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Título Publicitario</label>
                <input type="text" placeholder="Ej: Oferta Relámpago" name="title" [(ngModel)]="form.title"
                       class="form-input-premium w-full text-base">
                <p class="text-[9px] text-muted font-bold uppercase tracking-widest ml-1">Opcional · Visible para el cliente final</p>
              </div>

              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">
                  Vincular Producto <span class="text-rose-500">*</span>
                </label>
                <div class="relative group">
                  <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none group-focus-within:text-orange-500 transition-colors">inventory_2</span>
                  <select name="productId" [(ngModel)]="form.productId" #prodModel="ngModel" (ngModelChange)="onProductChange($event)" required
                          class="form-input-premium w-full !pl-9 appearance-none"
                          [class.border-rose-500]="prodModel.invalid && prodModel.touched">
                    <option [ngValue]="null" disabled>Selecciona un producto...</option>
                    <option *ngFor="let p of products" [ngValue]="p.id">
                      {{ p.name }} — {{ p.price | appCurrency }}
                    </option>
                  </select>
                  <span class="material-icons-outlined absolute right-3 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none">expand_more</span>
                </div>
              </div>
            </div>
          </section>

          <!-- Discount Strategy -->
          <section class="space-y-6">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center text-sm font-black">02</span>
              <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Estrategia de Descuento</h3>
            </div>

            <div class="pl-11 space-y-8">
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                <!-- Discount Type Toggle -->
                <div class="space-y-3">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Metodología</label>
                  <div class="flex p-1 bg-gray-100 dark:bg-white/[0.03] border border-slate-200 rounded-2xl w-full">
                    <button type="button" (click)="form.discountType = 'PERCENTAGE'; updateDiscountSignal()"
                            class="flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                            [ngClass]="form.discountType === 'PERCENTAGE' ? 'bg-emerald-600 text-white shadow-lg' : 'text-muted hover:text-main dark:hover:text-white'">
                      <span class="material-icons-outlined text-sm">percent</span> Porcentaje
                    </button>
                    <button type="button" (click)="form.discountType = 'FIXED'; updateDiscountSignal()"
                            class="flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                            [ngClass]="form.discountType === 'FIXED' ? 'bg-emerald-600 text-white shadow-lg' : 'text-muted hover:text-main dark:hover:text-white'">
                      <span class="material-icons-outlined text-sm">attach_money</span> Valor Fijo
                    </button>
                  </div>
                </div>

                <!-- Discount Value -->
                <div class="space-y-1.5 flex flex-col justify-end">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">
                    Vale por <span class="text-rose-500">*</span>
                  </label>
                  <div class="relative group">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 font-black text-emerald-500 z-10">
                      {{ form.discountType === 'PERCENTAGE' ? '%' : currencyService.currentCurrencySymbol() }}
                    </span>
                    <input type="number" name="discountValue" [(ngModel)]="form.discountValue" #valModel="ngModel" (ngModelChange)="updateDiscountSignal()" required
                           class="form-input-premium w-full !pl-8 text-base"
                           [class.border-rose-500]="valModel.invalid && valModel.touched">
                  </div>
                </div>
              </div>

              <!-- Min Quantity -->
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                <div class="space-y-1.5">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">
                    Compra Mínima <span class="text-rose-500">*</span>
                  </label>
                  <div class="relative group">
                    <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none group-focus-within:text-primary-500 transition-colors">shopping_bag</span>
                    <input type="number" name="minQuantity" [(ngModel)]="form.minQuantity" #minModel="ngModel" min="1" required
                           class="form-input-premium w-full !pl-9"
                           [class.border-rose-500]="minModel.invalid && minModel.touched">
                  </div>
                  <p class="text-[8px] text-muted font-bold uppercase tracking-widest ml-1">Mínimo 1 unidad</p>
                </div>
              </div>
            </div>
          </section>

          <!-- Timeline Section -->
          <section class="space-y-6 pb-4">
             <div class="flex items-center gap-3">
               <span class="w-8 h-8 rounded-xl bg-primary-500 text-white flex items-center justify-center text-sm font-black">03</span>
               <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Periodo de Vigencia</h3>
             </div>

             <div class="pl-11 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                <div class="space-y-1.5">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Fecha Inicio</label>
                  <div class="relative group">
                    <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm group-focus-within:text-primary-500 transition-colors">event</span>
                    <input type="datetime-local" name="startDate" [(ngModel)]="form.startDate"
                           class="form-input-premium w-full !pl-9 !pr-4">
                  </div>
                </div>
                <div class="space-y-1.5">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Fecha Fin</label>
                  <div class="relative group">
                    <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm group-focus-within:text-primary-500 transition-colors">event_busy</span>
                    <input type="datetime-local" name="endDate" [(ngModel)]="form.endDate"
                           class="form-input-premium w-full !pl-9 !pr-4">
                  </div>
                </div>
             </div>
          </section>

        </form>
    </ng-template>

    <ng-template #footerContent>
         <button type="button" (click)="onClose()" 
                 class="text-[10px] font-black uppercase tracking-[0.2em] text-muted hover:text-rose-500 transition-all active:scale-95">
           Cancelar
         </button>
         <div class="flex items-center gap-4">
            <app-button
              type="submit"
              form="offerForm"
              [disabled]="oForm?.invalid || !form.productId || !form.discountValue"
              [loading]="loading"
              label="Configurar Oferta"
              icon="flash_on"
              variant="primary"
              size="md">
            </app-button>
         </div>
    </ng-template>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 5px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
    .text-shadow-sm { text-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  `]
})
export class OfferAdminModalComponent {
  @Input() show = false;
  @Input() products: Product[] = [];
  @Input() loading = false;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{
    productId: number;
    discountType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    title?: string;
    startDate?: string;
    endDate?: string;
    minQuantity: number;
  }>();

  private utilsService = inject(UtilsService);
  public currencyService = inject(CurrencyService);
  breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  @ViewChild('oForm') oForm?: NgForm;

  form = {
    productId: null as number | null,
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
    discountValue: 0,
    title: '',
    startDate: '',
    endDate: '',
    minQuantity: 1
  };

  // Preview Signals
  selectedProduct = signal<Product | null>(null);
  priceSignal = signal(0);
  discountValueSignal = signal(0);
  discountTypeSignal = signal<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');

  finalPriceSignal = computed(() => {
    const price = this.priceSignal();
    const val = this.discountValueSignal();
    const type = this.discountTypeSignal();

    if (type === 'PERCENTAGE') {
      return price - (price * val / 100);
    } else {
      return Math.max(0, price - val);
    }
  });

  savingsSignal = computed(() => {
    return this.priceSignal() - this.finalPriceSignal();
  });

  private syncFormEffect = effect(() => {
    if (this.show) {
      this.resetForm();
    }
  }, { allowSignalWrites: true });

  getBackendImageUrl(url?: string) {
    return this.utilsService.resolveImageUrl(url);
  }

  onProductChange(id: number) {
    const product = this.products.find(p => p.id === id) || null;
    this.selectedProduct.set(product);
    this.priceSignal.set(product ? product.price : 0);
  }

  updateDiscountSignal() {
    this.discountValueSignal.set(this.form.discountValue || 0);
    this.discountTypeSignal.set(this.form.discountType);
  }

  onClose() {
    this.close.emit();
  }

  onSave() {
    if (!this.form.productId || !this.form.discountValue) return;
    this.save.emit({
      productId: this.form.productId,
      discountType: this.form.discountType,
      discountValue: this.form.discountValue,
      title: this.form.title || undefined,
      startDate: this.form.startDate || undefined,
      endDate: this.form.endDate || undefined,
      minQuantity: this.form.minQuantity || 1
    });
  }

  private resetForm() {
    this.form = {
      productId: null,
      discountType: 'PERCENTAGE',
      discountValue: 0,
      title: '',
      startDate: '',
      endDate: '',
      minQuantity: 1
    };
    this.selectedProduct.set(null);
    this.priceSignal.set(0);
    this.discountValueSignal.set(0);
    this.discountTypeSignal.set('PERCENTAGE');
  }
}
