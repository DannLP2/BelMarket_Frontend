import { Component, Input, Output, EventEmitter, inject, signal, computed, effect, ElementRef, ViewChild, ViewChildren, QueryList, OnChanges, SimpleChanges, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Product } from '../../../../models/product.model';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { UtilsService } from '../../../../core/services/utils.service';
import { ToastService } from '../../../../core/services/toast.service';
import { AppSettingsService } from '../../../../core/services/app-settings.service';
import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../../core/services/app-portal.service';
import { AppStickyActionBarComponent } from '../../../../shared/components/app-sticky-action-bar/app-sticky-action-bar.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { CurrencyService } from '../../../../core/services/currency.service';


@Component({
  selector: 'app-product-admin-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, PortalModule, AppStickyActionBarComponent, AppCurrencyPipe],
  template: `
    <!-- DESKTOP MODAL -->
    <app-modal 
      *ngIf="!isMobile()"
      [isOpen]="show" 
      (close)="onClose()" 
      size="xl" 
      layout="horizontal"
      variant="form"
      [title]="isEditing ? 'Editar Producto' : 'Crear Producto'"
      subtitle="BelMarket Admin | Gestión de Inventario"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!loading">
      
      <div modal-sidebar class="flex flex-col h-full bg-gray-50/50 dark:bg-black/20 backdrop-blur-sm p-5 overflow-y-auto overflow-x-hidden custom-scrollbar">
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
      [title]="isEditing ? 'Editar Producto' : 'Crear Producto'"
      subtitle="Gestión de Inventario"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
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
          
          <!-- Image Preview -->
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="material-icons-outlined text-rose-500 text-sm">photo_library</span>
              <h4 class="text-[9px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Vista Previa</h4>
            </div>

            <div class="relative group aspect-square rounded-[2rem] overflow-hidden bg-white dark:bg-gray-800 border-2 border-dashed border-slate-200 shadow-inner flex items-center justify-center p-4 transition-all hover:border-primary-500/40 cursor-pointer"
                 (click)="fileInput.click()">
              <img *ngIf="previewMainImageUrl() || product.imageUrl"
                   [src]="previewMainImageUrl() || getBackendImageUrl(product.imageUrl)"
                   class="max-w-full max-h-full object-contain filter drop-shadow-2xl transition-all duration-500 group-hover:scale-105">
              
              <div *ngIf="!previewMainImageUrl() && !product.imageUrl" class="flex flex-col items-center gap-3 opacity-30 group-hover:opacity-60 transition-opacity">
                <span class="material-icons-outlined text-5xl text-gray-400">add_a_photo</span>
                <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 text-center">Click para subir imagen</p>
              </div>

              <!-- Upload Overlay -->
              <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-2 backdrop-blur-[2px] transition-all">
                <div class="w-12 h-12 rounded-2xl bg-white/20 border border-white/40 flex items-center justify-center text-white">
                  <span class="material-icons-outlined text-2xl">cloud_upload</span>
                </div>
                <span class="text-[8px] font-black text-white/90 uppercase tracking-widest">Cambiar imagen</span>
              </div>
            </div>
            <input type="file" #fileInput (change)="onMainImageSelected($event)" accept=".jpg,.jpeg,.png,.webp" class="hidden">
            <p class="text-[8px] text-center text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest">JPG, PNG o WEBP · Máx {{ maxImageSizeMb() }}MB</p>
          </div>

          <!-- Divider -->
          <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent"></div>

          <!-- Profitability Analysis -->
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="material-icons-outlined text-emerald-500 text-sm">analytics</span>
              <h4 class="text-[9px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Rentabilidad</h4>
            </div>

            <div class="space-y-2.5">

              <!-- Margin Card -->
              <div class="relative overflow-hidden rounded-2xl border p-3.5 flex items-center gap-3 transition-all"
                   [ngClass]="profit() >= 0 
                     ? 'border-emerald-500/25 bg-emerald-500/8 dark:bg-emerald-500/10 hover:border-emerald-500/40' 
                     : 'border-rose-500/25 bg-rose-500/8 dark:bg-rose-500/10 hover:border-rose-500/40'">
                <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                     [ngClass]="profit() >= 0 ? 'bg-emerald-500 shadow-emerald-500/30' : 'bg-rose-500 shadow-rose-500/30'">
                  <span class="material-icons-outlined text-white text-base">
                    {{ profit() >= 0 ? 'trending_up' : 'trending_down' }}
                  </span>
                </div>
                <div>
                  <p class="text-[8px] font-bold uppercase tracking-wider leading-none mb-0.5"
                     [ngClass]="profit() >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">
                    Margen de Ganancia
                  </p>
                  <div class="flex items-baseline gap-1">
                    <span class="text-2xl font-black leading-none"
                          [ngClass]="profit() >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
                      {{ margin() | number:'1.0-1' }}%
                    </span>
                  </div>
                </div>
              </div>

              <!-- Profit / Unit Card -->
              <div class="relative overflow-hidden rounded-2xl border border-primary-500/20 bg-primary-500/5 dark:bg-primary-500/10 p-3.5 flex items-center gap-3 hover:border-primary-500/40 transition-all">
                <div class="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shrink-0 shadow-md shadow-primary-500/30">
                  <span class="material-icons-outlined text-white text-base">payments</span>
                </div>
                <div>
                  <p class="text-[8px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider leading-none mb-0.5">Ganancia / Ud.</p>
                  <span class="text-lg font-black leading-none"
                        [ngClass]="profit() >= 0 ? 'text-gray-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'">
                    {{ profit() | appCurrency }}
                  </span>
                </div>
              </div>

              <!-- ROI Card -->
              <div class="relative overflow-hidden rounded-2xl border border-primary-500/20 bg-primary-500/5 dark:bg-primary-500/10 p-3.5 flex items-center gap-3 hover:border-primary-500/40 transition-all">
                <div class="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shrink-0 shadow-md shadow-primary-500/30">
                  <span class="material-icons-outlined text-white text-base">percent</span>
                </div>
                <div>
                  <p class="text-[8px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider leading-none mb-0.5">Retorno (ROI)</p>
                  <span class="text-lg font-black text-gray-900 dark:text-white leading-none">
                    {{ (profit() / (product.purchasePrice || 1) * 100) | number:'1.0-0' }}%
                  </span>
                </div>
              </div>

            </div>
          </div>

          <!-- Divider -->
          <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent"></div>

          <!-- Stock Card -->
          <div class="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-amber-500/5 dark:bg-amber-500/10 p-3.5 flex items-center gap-3 hover:border-amber-500/40 transition-all">
            <div class="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center shrink-0 shadow-md shadow-amber-500/30">
              <span class="material-icons-outlined text-white text-base">inventory_2</span>
            </div>
            <div>
              <p class="text-[8px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider leading-none mb-0.5">Stock Actual</p>
              <div class="flex items-baseline gap-1.5">
                <span class="text-xl font-black text-gray-900 dark:text-white leading-none">{{ product.stock || 0 }}</span>
                <span class="text-[9px] font-bold text-gray-500 dark:text-gray-400">unidades</span>
              </div>
            </div>
          </div>

        </div>
    </ng-template>

    <ng-template #mainContent>
        <!-- INTERNAL DROP-AWAY BACKDROP (Covers entire modal content when a dropdown is open) -->
        <div *ngIf="showBrandDropdown() || showCategoryDropdown()" 
             class="fixed inset-0 z-40 bg-transparent cursor-default" 
             (click)="closeAllDropdowns()">
        </div>

        <form (ngSubmit)="onSave()" id="productForm" #pForm="ngForm" class="space-y-8 lg:space-y-10 lg:p-2 relative">
          
          <!-- Identity Section -->
          <section class="space-y-6">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-xl bg-primary-500 text-white flex items-center justify-center text-sm font-black">01</span>
              <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Identidad del Producto</h3>
            </div>

            <div class="grid grid-cols-1 gap-6 pl-11">
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">
                  Nombre Comercial <span class="text-rose-500">*</span>
                </label>
                <input type="text" placeholder="Ej: Smartphone Galaxy Z Fold 5" name="name" [(ngModel)]="product.name" (ngModelChange)="onFormValueChange()" #nameModel="ngModel" required
                       class="form-input-premium w-full text-base"
                       [class.border-rose-500]="nameModel.invalid && nameModel.touched">
              </div>

              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <!-- BRAND -->
                 <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">
                      Marca <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative group" [class.z-50]="showBrandDropdown()" (click)="$event.stopPropagation()">
                      <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none group-focus-within:text-primary-500 transition-colors">label</span>
                      <input type="text" placeholder="Seleccionar o escribir..." name="brand" [(ngModel)]="product.brand" (ngModelChange)="onFormValueChange()" #brandModel="ngModel"
                             (focus)="openBrandDropdown()" (click)="openBrandDropdown()" (input)="openBrandDropdown(); refreshProductSignal()" required
                             class="form-input-premium w-full !pl-9"
                             [class.border-rose-500]="brandModel.invalid && brandModel.touched">
                      
                      <!-- Brand Dropdown -->
                      <div *ngIf="showBrandDropdown() && filteredBrands().length > 0"
                           class="absolute z-50 top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-modal-in max-h-48 overflow-y-auto custom-scrollbar">
                        <button *ngFor="let b of filteredBrands()" type="button" (click)="selectBrand(b)"
                                class="w-full text-left px-5 py-3 text-xs font-bold text-main dark:text-white hover:bg-primary-50 dark:hover:bg-primary-900/20 flex items-center justify-between group transition-colors">
                          {{ b }}
                          <span class="material-icons-outlined text-sm text-primary-500" *ngIf="product.brand === b">check</span>
                        </button>
                      </div>
                    </div>
                 </div>

                 <!-- CATEGORIES -->
                 <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Categorías</label>
                    <div class="relative group" [class.z-50]="showCategoryDropdown()" (click)="$event.stopPropagation()">
                      <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none group-focus-within:text-primary-500 transition-colors">category</span>
                      <input type="text" placeholder="Buscar categoría..." name="catSearch" [ngModel]="categorySearchQuery()"
                             (ngModelChange)="categorySearchQuery.set($event); openCategoryDropdown(); refreshProductSignal()"
                             (focus)="openCategoryDropdown()" (click)="openCategoryDropdown()"
                             (keydown.enter)="handleCategoryEnter($event)"
                             class="form-input-premium w-full !pl-9">
                      
                      <!-- Category Dropdown -->
                      <div *ngIf="showCategoryDropdown() && filteredCategories().length > 0"
                           class="absolute z-50 top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-modal-in max-h-48 overflow-y-auto custom-scrollbar">
                        <button *ngFor="let cat of filteredCategories()" type="button" (click)="selectCategory(cat)"
                                class="w-full text-left px-5 py-3 text-xs font-bold text-main dark:text-white hover:bg-primary-50 dark:hover:bg-primary-900/20 flex items-center justify-between group transition-colors">
                          {{ cat }}
                          <span class="material-icons-outlined text-sm opacity-0 group-hover:opacity-100 text-primary-500 transition-opacity">add</span>
                        </button>
                      </div>

                      <!-- Create New Option -->
                      <div *ngIf="showCategoryDropdown() && categorySearchQuery() && !filteredCategories().includes(categorySearchQuery()) && !product.categories?.includes(categorySearchQuery())"
                           class="absolute z-50 top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
                        <button type="button" (click)="selectCategory(categorySearchQuery())"
                                class="w-full text-left px-5 py-4 text-[10px] font-black text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 flex items-center gap-2 uppercase tracking-widest">
                          <span class="material-icons-outlined text-sm">add_circle</span>
                          Crear "{{ categorySearchQuery() }}"
                        </button>
                      </div>
                    </div>
                    <!-- Selected Categories Chips -->
                    <div *ngIf="product.categories && product.categories.length > 0" class="flex flex-wrap gap-1.5 mt-2">
                       <span *ngFor="let cat of product.categories" class="px-2.5 py-1 rounded-lg bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 text-[9px] font-black uppercase tracking-wider text-primary-600 dark:text-primary-400 flex items-center gap-1.5">
                         {{ cat }}
                         <button type="button" (click)="removeCategory(cat)" class="hover:text-rose-500 transition-colors"><span class="material-icons-outlined text-[10px]">close</span></button>
                       </span>
                    </div>
                 </div>
              </div>

               <!-- STATUS & TYPE SECTION -->
               <div class="pl-11 grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                 <!-- ACTIVE TOGGLE -->
                 <div class="flex items-center h-full gap-3 p-4 rounded-2xl transition-all cursor-pointer group/active"
                      [ngClass]="product.isActive !== false ? 'bg-emerald-500/5 border border-emerald-500/10 hover:border-emerald-500/30' : 'bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700'"
                      (click)="product.isActive = product.isActive === false ? true : false; refreshProductSignal(); onFormValueChange()">
                   <div class="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 shadow-inner shrink-0"
                        [ngClass]="product.isActive !== false ? 'bg-emerald-500 shadow-emerald-500/40 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'">
                     <span class="material-icons-outlined text-xl">{{ product.isActive !== false ? 'visibility' : 'visibility_off' }}</span>
                   </div>
                   <div class="flex-1 min-w-0">
                     <p class="text-[10px] font-black uppercase tracking-widest leading-none mb-1 truncate"
                        [ngClass]="product.isActive !== false ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500'">
                       Catálogo
                     </p>
                     <p class="text-[9px] font-bold text-gray-400 dark:text-gray-500 leading-tight">
                       {{ product.isActive !== false ? 'Visible a clientes.' : 'Oculto al público.' }}
                     </p>
                   </div>
                   <div class="flex items-center shrink-0">
                     <div class="w-10 h-5 rounded-full p-1 transition-all duration-300 relative border"
                          [ngClass]="product.isActive !== false ? 'bg-emerald-500 border-emerald-400' : 'bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600'">
                       <div class="w-3 h-3 rounded-full bg-white shadow-md transition-all duration-300 transform"
                            [style.transform]="product.isActive !== false ? 'translateX(20px)' : 'translateX(0)'"></div>
                     </div>
                   </div>
                 </div>

                 <!-- MECATRONIC TOGGLE -->
                 <div class="flex items-center h-full gap-3 p-4 rounded-2xl transition-all cursor-pointer group/iot"
                      [ngClass]="product.isMecatronic ? 'bg-orange-500/5 border border-orange-500/10 hover:border-orange-500/30' : 'bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700'"
                      (click)="product.isMecatronic = !product.isMecatronic; refreshProductSignal(); onFormValueChange()">
                   <div class="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 shadow-inner shrink-0"
                        [ngClass]="product.isMecatronic ? 'bg-orange-500 shadow-orange-500/40 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'">
                     <span class="material-icons-outlined text-xl transition-transform" [class.animate-pulse]="product.isMecatronic">memory</span>
                   </div>
                   <div class="flex-1 min-w-0">
                     <p class="text-[10px] font-black uppercase tracking-widest leading-none mb-1 truncate"
                        [ngClass]="product.isMecatronic ? 'text-orange-600 dark:text-orange-400' : 'text-gray-500'">
                       Producto IoT
                     </p>
                     <p class="text-[9px] font-bold text-gray-400 dark:text-gray-500 leading-tight">
                       {{ product.isMecatronic ? 'Conectividad activa.' : 'Producto estándar.' }}
                     </p>
                   </div>
                   <div class="flex items-center shrink-0">
                     <div class="w-10 h-5 rounded-full p-1 transition-all duration-300 relative border"
                          [ngClass]="product.isMecatronic ? 'bg-orange-500 border-orange-400' : 'bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600'">
                       <div class="w-3 h-3 rounded-full bg-white shadow-md transition-all duration-300 transform"
                            [style.transform]="product.isMecatronic ? 'translateX(20px)' : 'translateX(0)'"></div>
                     </div>
                   </div>
                 </div>
               </div>
            </div>
          </section>

          <!-- Pricing Section -->
          <section class="space-y-6">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center text-sm font-black">02</span>
              <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Valores &amp; Inventario</h3>
            </div>

            <div class="pl-11 space-y-6">
              <div class="grid grid-cols-3 gap-6">
                <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">
                    Precio de Venta <span class="text-rose-500">*</span>
                  </label>
                  <div class="relative group">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 font-black text-primary-500 z-10">{{ currencyService.currentCurrencySymbol() }}</span>
                    <input type="text" [ngModel]="formattedPrice()" (ngModelChange)="onFormValueChange()" (input)="onPriceInput($event)" placeholder="60.000" name="price" #priceModel="ngModel" required
                           class="form-input-premium w-full !pl-8"
                           [class.border-rose-500]="priceModel.invalid && priceModel.touched">
                  </div>
                </div>
                <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Costo de Compra</label>
                  <div class="relative group">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 font-black text-emerald-500 z-10">{{ currencyService.currentCurrencySymbol() }}</span>
                    <input type="text" [ngModel]="formattedPurchasePrice()" (ngModelChange)="onFormValueChange()" (input)="onPurchasePriceInput($event)" placeholder="40.000" name="purchasePrice"
                           class="form-input-premium w-full !pl-8">
                  </div>
                </div>
                <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">
                    Stock Inicial <span class="text-rose-500">*</span>
                  </label>
                  <div class="relative group">
                    <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm group-focus-within:text-primary-500">inventory_2</span>
                    <input type="number" [(ngModel)]="product.stock" (ngModelChange)="onFormValueChange()" placeholder="10" name="stock" #stockModel="ngModel" required
                           class="form-input-premium w-full !pl-9"
                           [class.border-rose-500]="stockModel.invalid && stockModel.touched">
                  </div>
                </div>
              </div>

              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Descripción del Producto</label>
                <textarea [(ngModel)]="product.description" (ngModelChange)="onFormValueChange()" name="description" placeholder="Escribe los detalles más importantes..."
                          class="form-input-premium w-full h-24 resize-none pt-4 text-sm"></textarea>
              </div>
            </div>
          </section>

          <!-- Technical Details Section -->
          <section class="space-y-6">
             <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span class="w-8 h-8 rounded-xl bg-primary-500 text-white flex items-center justify-center text-sm font-black">03</span>
                  <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Especificaciones Técnicas</h3>
                </div>
                <button type="button" (click)="addDetailList()" 
                        class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 hover:bg-primary-500 hover:text-white hover:border-primary-500 transition-all text-[9px] font-black uppercase tracking-widest">
                   <span class="material-icons-outlined text-sm">add_circle</span> Nueva Lista
                </button>
             </div>

             <!-- Empty State -->
             <div *ngIf="!product.detailLists || product.detailLists.length === 0" 
                  class="pl-11">
                <div class="flex flex-col items-center justify-center gap-3 py-8 px-6 rounded-[2rem] border-2 border-dashed border-primary-500/20 bg-primary-500/3 text-center">
                  <div class="w-12 h-12 rounded-2xl bg-primary-500/10 flex items-center justify-center">
                    <span class="material-icons-outlined text-primary-400 text-2xl">fact_check</span>
                  </div>
                  <div>
                    <p class="text-[11px] font-black text-main dark:text-white mb-1">Sin especificaciones aún</p>
                    <p class="text-[9px] text-muted leading-relaxed">Agrega listas de características técnicas<br>como dimensiones, motor, materiales, etc.</p>
                  </div>
                  <button type="button" (click)="addDetailList()"
                          class="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-500 text-white text-[9px] font-black uppercase tracking-wider hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/20">
                    <span class="material-icons-outlined text-sm">add</span> Añadir primera lista
                  </button>
                </div>
             </div>

             <div class="pl-11 space-y-5">
                <div *ngFor="let list of product.detailLists; let lIdx = index" 
                     class="rounded-[2rem] border border-slate-200 overflow-hidden bg-gray-50/50 dark:bg-white/[0.03] animate-fade-in relative">
                  
                  <!-- Card Header -->
                  <div class="flex items-center justify-between gap-4 px-5 pt-5 pb-4 border-b border-slate-200">
                    <!-- Title Input -->
                    <div class="flex-1 relative group/title">
                      <span class="material-icons-outlined absolute left-0 top-1/2 -translate-y-1/2 text-muted text-base group-focus-within/title:text-primary-500 transition-colors">title</span>
                      <input type="text" [(ngModel)]="list.title" (ngModelChange)="onFormValueChange()" [name]="'listTitle' + lIdx" 
                             placeholder="Título (ej: Motor, Dimensiones…)"
                             class="w-full bg-transparent border-none focus:ring-0 pl-7 pr-2 py-0 text-sm font-black text-main dark:text-white placeholder:text-gray-400 placeholder:font-normal outline-none">
                      <div class="absolute bottom-[-1px] left-0 w-6 h-0.5 bg-primary-500/20 group-focus-within/title:w-full group-focus-within/title:bg-primary-500 transition-all duration-500"></div>
                    </div>

                    <!-- Display Type Switcher -->
                    <div class="flex items-center bg-white dark:bg-gray-800 rounded-xl p-1 border border-slate-200 shadow-sm shrink-0">
                      <button type="button" class="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                              (click)="list.displayType = 'GRID'; onFormValueChange()"
                              [ngClass]="list.displayType === 'GRID' ? 'bg-primary-600 text-white shadow-lg' : 'text-muted hover:text-main dark:hover:text-white'">
                        <span class="material-icons-outlined text-sm">grid_view</span> Cuadrícula
                      </button>
                        <button type="button" class="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                              (click)="list.displayType = 'LIST'; onFormValueChange()"
                              [ngClass]="list.displayType === 'LIST' ? 'bg-primary-600 text-white shadow-lg' : 'text-muted hover:text-main dark:hover:text-white'">
                        <span class="material-icons-outlined text-sm">format_list_bulleted</span> Lista
                      </button>
                        <button type="button" class="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                              (click)="list.displayType = 'SPEC'; onFormValueChange()"
                              [ngClass]="list.displayType === 'SPEC' ? 'bg-amber-500 text-white shadow-lg' : 'text-muted hover:text-main dark:hover:text-white'">
                        <span class="material-icons-outlined text-sm">fact_check</span> Ficha
                      </button>
                    </div>

                    <!-- Delete List -->
                    <button type="button" (click)="removeDetailList(lIdx)" class="w-8 h-8 rounded-xl flex items-center justify-center text-rose-500/30 hover:text-white hover:bg-rose-500 transition-all">
                      <span class="material-icons-outlined text-base">delete_sweep</span>
                    </button>
                  </div>

                  <!-- FICHA Mode Hint -->
                  <div *ngIf="list.displayType === 'SPEC'" 
                       class="mx-5 mt-4 flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-amber-500/8 border border-amber-500/20">
                    <span class="material-icons-outlined text-amber-500 text-base shrink-0 mt-0.5">lightbulb</span>
                    <div>
                      <p class="text-[9px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-0.5">Modo Ficha Técnica</p>
                      <p class="text-[9px] text-amber-700/70 dark:text-amber-300/60 leading-relaxed">
                        Escribe cada item como <span class="font-black">Propiedad: Valor</span>, por ejemplo:<br>
                        <span class="font-black">Motor: 1.6L VTEC · Potencia: 120 hp · Peso: 1.200 kg</span>
                      </p>
                    </div>
                  </div>

                  <!-- Items Area -->
                  <div class="p-5" [ngClass]="list.displayType === 'GRID' ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1' : 'space-y-2'">
                    <div *ngFor="let item of list.items; let iIdx = index; trackBy: trackByIndex" 
                         class="flex items-center gap-3 group/item px-3 py-2 rounded-xl hover:bg-white dark:hover:bg-white/5 transition-all">
                      <span class="w-1.5 h-1.5 rounded-full shrink-0 transition-colors"
                            [ngClass]="{
                              'bg-amber-400': list.displayType === 'SPEC',
                              'bg-primary-400/40 group-focus-within/item:bg-primary-500': list.displayType !== 'SPEC'
                            }"></span>
                      <input #listItemInput type="text" [(ngModel)]="list.items[iIdx]" (ngModelChange)="onFormValueChange()" [name]="'listItem' + lIdx + iIdx" 
                             [placeholder]="list.displayType === 'SPEC' ? 'Propiedad: Valor' : 'Nuevo item...'"
                             (keydown.enter)="addListItem(lIdx); $event.preventDefault()"
                             class="flex-1 bg-transparent border-none focus:ring-0 p-0 text-xs font-bold text-muted focus:text-main dark:focus:text-white outline-none">
                      <button type="button" (click)="removeListItem(lIdx, iIdx)" 
                              class="opacity-0 group-hover/item:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center text-rose-500/40 hover:text-white hover:bg-rose-500 transition-all">
                        <span class="material-icons-outlined text-sm">close</span>
                      </button>
                    </div>
                  </div>

                  <div class="px-5 pb-5">
                    <!-- Add Item Button -->
                    <button type="button" (click)="addListItem(lIdx)" 
                            class="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border border-dashed transition-all"
                            [ngClass]="list.displayType === 'SPEC' 
                              ? 'border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white hover:border-amber-500' 
                              : 'border-primary-500/20 text-primary-600 dark:text-primary-400 hover:bg-primary-500 hover:text-white hover:border-primary-500'">
                      <span class="material-icons-outlined text-sm">add</span> Añadir Item
                    </button>
                  </div>
                </div>
             </div>
          </section>

          <!-- Multimedia & Documentation Section -->
          <section class="space-y-6">
             <div class="flex items-center gap-3">
               <span class="w-8 h-8 rounded-xl bg-indigo-500 text-white flex items-center justify-center text-sm font-black">04</span>
               <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Multimedia & Documentación</h3>
             </div>

             <div class="pl-11 space-y-6">
                <!-- Video Link -->
                <div class="space-y-2">
                   <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Link de Video (YouTube)</label>
                   <div class="relative group">
                     <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-rose-500 text-sm pointer-events-none">play_circle</span>
                     <input type="text" placeholder="Ej: https://www.youtube.com/watch?v=..." name="videoUrl" [(ngModel)]="product.videoUrl" (ngModelChange)="onFormValueChange()"
                            class="form-input-premium w-full !pl-9" (input)="refreshProductSignal()">
                   </div>
                   <p class="text-[8px] text-muted font-bold uppercase tracking-widest px-1">Se transformará automáticamente a formato embebido.</p>
                  <!-- Technical Manuals Section -->
                <div class="p-6 rounded-[2.5rem] bg-gray-50 dark:bg-white/[0.03] border border-slate-200 space-y-6">
                   <div class="flex items-center justify-between">
                     <div class="flex items-center gap-2">
                       <span class="material-icons-outlined text-rose-500 text-sm">picture_as_pdf</span>
                       <h4 class="text-[9px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Manuales Técnicos (PDF)</h4>
                     </div>
                     <button type="button" (click)="manualInput.click()" 
                             class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 hover:bg-primary-500 hover:text-white transition-all text-[9px] font-black uppercase tracking-widest">
                        <span class="material-icons-outlined text-sm">add_circle</span> Añadir Manual
                     </button>
                     <input type="file" #manualInput (change)="onManualSelected($event)" accept=".pdf" multiple class="hidden">
                   </div>

                   <!-- Manuals List -->
                   <div class="space-y-3">
                      <!-- Existing Manuals (Saved) -->
                      <div *ngFor="let manual of product.manuals; let i = index" 
                           class="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-gray-800 border border-slate-200 group animate-fade-in">
                         <div class="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                            <span class="material-icons-outlined text-emerald-500 text-xl">check_circle</span>
                         </div>
                         <div class="flex-1 min-w-0">
                            <p class="text-[10px] font-black text-main dark:text-white truncate uppercase tracking-wider">{{ manual.title || 'Manual Técnico' }}</p>
                            <p class="text-[8px] text-emerald-600 font-bold uppercase tracking-widest">Almacenado en la nube</p>
                         </div>
                         <div class="flex items-center gap-2">
                            <a [href]="manual.url" target="_blank" 
                               class="w-8 h-8 rounded-lg flex items-center justify-center text-primary-500 hover:bg-primary-50 transition-colors">
                               <span class="material-icons-outlined text-lg">visibility</span>
                            </a>
                            <button type="button" (click)="removeExistingManual(i)" 
                                    class="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500/30 hover:text-white hover:bg-rose-500 transition-all">
                               <span class="material-icons-outlined text-lg">delete</span>
                            </button>
                         </div>
                      </div>

                      <!-- New Manuals (Pending) -->
                      <div *ngFor="let file of selectedManualFiles(); let i = index" 
                           class="flex items-center gap-3 p-3 rounded-2xl bg-amber-500/5 border border-amber-500/20 group animate-pulse">
                         <div class="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                            <span class="material-icons-outlined text-amber-500 text-xl">pending_actions</span>
                         </div>
                         <div class="flex-1 min-w-0">
                            <p class="text-[10px] font-black text-amber-600 truncate uppercase tracking-wider">{{ file.name }}</p>
                            <p class="text-[8px] text-amber-500 font-bold uppercase tracking-widest">Pendiente por subir</p>
                         </div>
                         <button type="button" (click)="removePendingManual(i)" 
                                 class="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500/50 hover:text-white hover:bg-rose-500 transition-all">
                            <span class="material-icons-outlined text-lg">close</span>
                         </button>
                      </div>

                      <!-- Empty State -->
                      <div *ngIf="(!product.manuals || product.manuals.length === 0) && selectedManualFiles().length === 0" 
                           class="flex flex-col items-center justify-center py-6 px-4 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-2">
                         <span class="material-icons-outlined text-gray-300 text-3xl">description</span>
                         <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest">Sin manuales adjuntos</p>
                      </div>
                   </div>

                   <p class="text-[8px] text-center text-muted font-bold uppercase tracking-widest">Solo archivos PDF · Máx {{ maxPdfSizeMb() }}MB por archivo</p>
                </div>

                </div>
             </div>
          </section>

          <!-- Support Media (Gallery) -->
          <section *ngIf="isEditing" class="space-y-6">
             <div class="flex items-center gap-3">
               <span class="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center text-sm font-black">05</span>
               <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Galería Adicional</h3>
             </div>

             <div class="pl-11">
                <div class="p-6 rounded-[2.5rem] bg-gray-50 dark:bg-white/[0.03] border border-slate-200 space-y-6">
                   <div class="grid grid-cols-6 gap-3">
                      <div *ngFor="let url of getGalleryUrls(); let i = index" class="aspect-square rounded-2xl overflow-hidden bg-white relative group">
                        <img [src]="url" class="w-full h-full object-cover">
                        <button type="button" (click)="removeExistingGalleryImage(i)" class="absolute inset-0 bg-rose-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                           <span class="material-icons-outlined">delete</span>
                        </button>
                      </div>
                      <div *ngFor="let preview of previewGalleryUrls(); let i = index" class="aspect-square rounded-2xl overflow-hidden bg-white/10 border-2 border-primary-500 relative">
                        <img [src]="preview" class="w-full h-full object-cover opacity-60">
                        <button type="button" (click)="removePendingGalleryImage(i)" class="absolute top-1 right-1 bg-black/60 text-white w-5 h-5 rounded-full flex items-center justify-center"><span class="material-icons-outlined text-[10px]">close</span></button>
                      </div>
                      <button type="button" (click)="galleryInput.click()" class="aspect-square rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary-500 hover:bg-primary-500/5 transition-all flex flex-col items-center justify-center gap-1.5 text-muted">
                         <span class="material-icons-outlined text-2xl">add_photo_alternate</span>
                         <span class="text-[8px] font-black uppercase tracking-widest">Añadir</span>
                      </button>
                   </div>
                   <input type="file" #galleryInput (change)="onGallerySelected($event)" accept=".jpg,.jpeg,.png,.webp" multiple class="hidden">
                   <p class="text-[9px] text-muted font-bold uppercase tracking-widest">JPG, PNG o WEBP · Máx {{ maxImageSizeMb() }}MB por imagen.</p>
                </div>
             </div>
          </section>

        </form>
    </ng-template>

    <ng-template #footerContent>
       <div class="flex items-center justify-between w-full">
          <!-- Create Mode (Standard Footer) -->
          <ng-container *ngIf="!isEditing">
             <button type="button" (click)="onClose()" class="text-[10px] font-black uppercase tracking-widest text-muted hover:text-rose-500 transition-colors font-bold">Cancelar</button>
             <div class="flex gap-4">
                <app-button
                  type="submit"
                  form="productForm"
                  [disabled]="pForm?.invalid || !selectedMainImage()"
                  [loading]="loading"
                  label="Publicar Producto"
                  icon="rocket_launch"
                  variant="primary"
                  size="md"
                  class="min-w-[200px] shadow-2xl shadow-primary-500/20">
                </app-button>
             </div>
          </ng-container>

          <!-- Edit Mode (Integrated Action Bar) -->
          <ng-container *ngIf="isEditing">
             <div *ngIf="!hasChanges()" class="flex justify-end items-center w-full animate-in fade-in duration-500">
                <app-button 
                   variant="ghost" 
                   size="md" 
                   label="Cerrar Edición" 
                   (click)="onClose()" 
                   class="font-black uppercase tracking-widest text-muted hover:text-rose-500">
                </app-button>
             </div>
             <app-sticky-action-bar
               *ngIf="hasChanges()"
               mode="inline"
               [show]="hasChanges()"
               [loading]="loading"
               (save)="onSave()"
               (discard)="reset()">
             </app-sticky-action-bar>
          </ng-container>
       </div>
    </ng-template>
    
  `,
  styles: [`
    .rotate-hover:hover span { transform: rotate(90deg); }
    .animate-modal-in { animation: modalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes modalIn { 
      from { opacity: 0; transform: scale(0.95) translateY(10px); } 
      to { opacity: 1; transform: scale(1) translateY(0); } 
    }
    .custom-scrollbar::-webkit-scrollbar { width: 5px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
  `]
})
export class ProductAdminModalComponent implements OnChanges {
  @Input() show = false;
  @Input() product: Partial<Product> = { categories: [], detailLists: [] };
  @Input() isEditing = false;
  @Input() loading = false;
  @Input() brands: string[] = [];
  @Input() categories: string[] = [];

  // Internal reactive state
  productSignal = signal<Partial<Product>>({ categories: [], detailLists: [] });
  brandsSignal = signal<string[]>([]);
  categoriesSignal = signal<string[]>([]);

  @ViewChild('pForm') pForm?: NgForm;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ product: any, mainImage: File | null, gallery: File[], technicalManuals: File[] }>();
  @Output() deleteGalleryImage = new EventEmitter<number>();
  @Output() deleteManual = new EventEmitter<number>();

  private utilsService = inject(UtilsService);
  private toastService = inject(ToastService);
  private appSettingsService = inject(AppSettingsService);
  private portalService = inject(AppPortalService);
  public currencyService = inject(CurrencyService);
  breakpointObserver = inject(BreakpointObserver);

  @ViewChild('actionBarPortal') actionBarPortal!: CdkPortal;

  // Dynamic Size Limits from AppSettings
  maxImageSizeMb = computed(() => this.appSettingsService.settings()?.maxImageSizeMb || 2);
  maxPdfSizeMb = computed(() => this.appSettingsService.settings()?.maxPdfSizeMb || 5);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  @ViewChildren('listItemInput') listItemInputs!: QueryList<ElementRef>;

  selectedMainImage = signal<File | null>(null);
  selectedGalleryFiles = signal<File[]>([]);
  selectedManualFiles = signal<File[]>([]);
  
  initialProductSnapshot = signal<string>('');
  currentProductSnapshot = signal<string>('');
  
  previewMainImageUrl = signal<string | null>(null);

  openBrandDropdown() {
    this.showBrandDropdown.set(true);
    this.showCategoryDropdown.set(false);
  }

  openCategoryDropdown() {
    this.showCategoryDropdown.set(true);
    this.showBrandDropdown.set(false);
  }

  closeAllDropdowns() {
    this.showBrandDropdown.set(false);
    this.showCategoryDropdown.set(false);
  }
  previewGalleryUrls = signal<string[]>([]);
  
  showBrandDropdown = signal(false);
  showCategoryDropdown = signal(false);
  categorySearchQuery = signal('');

  priceSignal = signal(0);
  purchasePriceSignal = signal(0);

  // Profit Analytics
  profit = computed(() => {
    return this.priceSignal() - this.purchasePriceSignal();
  });

  margin = computed(() => {
    const p = this.priceSignal();
    if (p === 0) return 0;
    return (this.profit() / p) * 100;
  });

  formattedPrice = signal('');
  formattedPurchasePrice = signal('');

  hasChanges = computed(() => {
    const productChanged = this.initialProductSnapshot() !== this.currentProductSnapshot();
    return productChanged || 
           this.selectedMainImage() !== null || 
           this.selectedGalleryFiles().length > 0 || 
           this.selectedManualFiles().length > 0;
  });


  onFormValueChange() {
    this.currentProductSnapshot.set(JSON.stringify(this.product));
  }

  ngOnChanges(changes: SimpleChanges) {
    const justOpened = changes['show']?.currentValue && !changes['show']?.previousValue;
    
    if (this.show && (justOpened || changes['product'])) {
      // Re-trigger product signal for template reactivity
      this.productSignal.set({ ...this.product });
      // Only reset the ORIGINAL baseline if the modal just opened or it's the first assignment
      this.syncSignals(justOpened || !this.initialProductSnapshot());
    }

    if (changes['brands']) this.brandsSignal.set(this.brands);
    if (changes['categories']) this.categoriesSignal.set(this.categories);
  }

  private syncSignals(resetBaseline: boolean = true) {
    const p = this.product.price || 0;
    const c = this.product.purchasePrice || 0;
    this.priceSignal.set(p);
    this.purchasePriceSignal.set(c);
    this.formattedPrice.set(p ? p.toLocaleString('es-CO') : '');
    this.formattedPurchasePrice.set(c ? c.toLocaleString('es-CO') : '');

    // Ensure arrays exist for consistent JSON stringification
    if (!this.product.categories) this.product.categories = [];
    if (!this.product.detailLists) this.product.detailLists = [];
    if (!this.product.manuals) this.product.manuals = [];
    if (!this.product.galleryImageUrls) this.product.galleryImageUrls = [];
    
    const snapshot = JSON.stringify(this.product);
    if (resetBaseline) {
      this.initialProductSnapshot.set(snapshot);
    }
    this.currentProductSnapshot.set(snapshot);
  }

  refreshProductSignal() {
    this.productSignal.set({ ...this.product });
  }

  filteredBrands = computed(() => {
    const p = this.productSignal();
    const q = (p.brand || '').toLowerCase();
    return this.brandsSignal().filter(b => b.toLowerCase().includes(q));
  });

  filteredCategories = computed(() => {
    const p = this.productSignal();
    const q = (this.categorySearchQuery() || '').toLowerCase();
    const selected = p.categories || [];
    return this.categoriesSignal().filter(c => 
      c.toLowerCase().includes(q) && !selected.includes(c)
    );
  });

  getBackendImageUrl(url?: string) {
    return this.utilsService.resolveImageUrl(url);
  }

  onClose() {
    this.close.emit();
    this.reset();
  }

  reset() {
    // Restore from original snapshot
    if (this.initialProductSnapshot()) {
      const original = JSON.parse(this.initialProductSnapshot());
      // Re-initialize the product object with original values
      this.product = { ...original };
      
      // Ensure deep copies of arrays to avoid reference sharing issues
      if (original.categories) this.product.categories = [...original.categories];
      if (original.detailLists) {
        this.product.detailLists = original.detailLists.map((l: any) => ({
          ...l, 
          items: [...(l.items || [])]
        }));
      }
      if (original.manuals) this.product.manuals = [...original.manuals];
      if (original.galleryImageUrls) this.product.galleryImageUrls = [...original.galleryImageUrls];

      this.productSignal.set({ ...this.product });
      this.syncSignals(); // Re-syncs prices and snapshots
    }

    this.selectedManualFiles.set([]);
    this.selectedMainImage.set(null);
    this.selectedGalleryFiles.set([]);
    this.previewMainImageUrl.set(null);
    this.previewGalleryUrls.set([]);
    this.categorySearchQuery.set('');

    if (this.pForm) {
      this.pForm.form.markAsPristine();
    }
  }

  onSave() {
    // Sanitize detailLists before saving
    if (this.product.detailLists) {
      this.product.detailLists = this.product.detailLists
        .map(list => ({
          ...list,
          items: list.items.filter(item => item && item.trim() !== '')
        }))
        .filter(list => (list.title && list.title.trim() !== '') || list.items.length > 0);
    }

    this.save.emit({
      product: this.product,
      mainImage: this.selectedMainImage(),
      gallery: this.selectedGalleryFiles(),
      technicalManuals: this.selectedManualFiles()
    });
  }

  onPriceInput(event: any) {
    const val = event.target.value.replace(/\D/g, '');
    const num = parseInt(val, 10) || 0;
    this.product.price = num;
    this.priceSignal.set(num);
    this.formattedPrice.set(num ? num.toLocaleString('es-CO') : '');
    this.onFormValueChange();
  }

  onPurchasePriceInput(event: any) {
    const val = event.target.value.replace(/\D/g, '');
    const num = parseInt(val, 10) || 0;
    this.product.purchasePrice = num;
    this.purchasePriceSignal.set(num);
    this.formattedPurchasePrice.set(num ? num.toLocaleString('es-CO') : '');
    this.onFormValueChange();
  }

  onMainImageSelected(event: any) {
    const file = event.target.files[0];
    const limit = this.maxImageSizeMb();
    if (file) {
      // Type validation
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.error('Tipo de imagen no permitido. Solo se aceptan JPG, PNG y WEBP.');
        event.target.value = '';
        return;
      }

      if (file.size > limit * 1024 * 1024) {
        this.toastService.error(`La imagen principal excede el límite de ${limit}MB`);
        event.target.value = '';
        return;
      }
      this.selectedMainImage.set(file);
      const reader = new FileReader();
      reader.onload = (e: any) => this.previewMainImageUrl.set(e.target.result);
      reader.readAsDataURL(file);
    }
  }

  onManualSelected(event: any) {
    const files = Array.from(event.target.files) as File[];
    const limit = this.maxPdfSizeMb();
    files.forEach(file => {
      if (file.type === 'application/pdf') {
        if (file.size > limit * 1024 * 1024) {
          this.toastService.error(`El manual "${file.name}" excede el límite de ${limit}MB`);
          return;
        }
        this.selectedManualFiles.update(files => [...files, file]);
      } else {
        this.toastService.error(`El archivo "${file.name}" no es un PDF válido.`);
      }
    });
    event.target.value = '';
  }

  removePendingManual(index: number) {
    this.selectedManualFiles.update(files => {
      const newFiles = [...files];
      newFiles.splice(index, 1);
      return newFiles;
    });
  }

  removeExistingManual(index: number) {
    if (this.product.manuals) {
      this.product.manuals.splice(index, 1);
      this.productSignal.set({ ...this.product });
      this.onFormValueChange();
      this.deleteManual.emit(index);
    }
  }

  onGallerySelected(event: any) {
    const files = Array.from(event.target.files) as File[];
    const limit = this.maxImageSizeMb();
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    files.forEach(file => {
      // Type validation
      if (!allowedTypes.includes(file.type)) {
        this.toastService.error(`Archivo "${file.name}" no permitido. Solo imágenes JPG, PNG o WEBP.`);
        return;
      }

      if (file.size > limit * 1024 * 1024) {
        this.toastService.error(`La imagen "${file.name}" excede el límite de ${limit}MB`);
        return;
      }
      this.selectedGalleryFiles.update(files => [...files, file]);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewGalleryUrls.update(urls => [...urls, e.target.result]);
      };
      reader.readAsDataURL(file);
    });
    event.target.value = '';
  }

  removePendingGalleryImage(index: number) {
    this.selectedGalleryFiles.update(files => {
      const newFiles = [...files];
      newFiles.splice(index, 1);
      return newFiles;
    });
    this.previewGalleryUrls.update(urls => {
      const newUrls = [...urls];
      newUrls.splice(index, 1);
      return newUrls;
    });
  }

  removeExistingGalleryImage(index: number) {
    if (this.product.galleryImageUrls) {
      this.product.galleryImageUrls.splice(index, 1);
      this.productSignal.set({ ...this.product });
      this.onFormValueChange();
      this.deleteGalleryImage.emit(index);
    }
  }

  selectBrand(brand: string) {
    this.product.brand = brand;
    this.productSignal.set({ ...this.product }); // Trigger update for brand dropdown
    this.showBrandDropdown.set(false);
    this.onFormValueChange();
  }

  handleCategoryEnter(event: Event) {
    event.preventDefault();
    const q = this.categorySearchQuery().trim();
    if (q) {
      this.selectCategory(q);
    }
  }

  selectCategory(cat: string) {
    if (!this.product.categories) this.product.categories = [];
    // Standardize to Title Case or just trim
    const standardized = cat.trim();
    if (!this.product.categories.includes(standardized)) {
      this.product.categories.push(standardized);
      this.productSignal.set({ ...this.product });
    }
    this.categorySearchQuery.set('');
    this.showCategoryDropdown.set(false);
    this.onFormValueChange();
  }

  removeCategory(cat: string) {
    this.product.categories = this.product.categories?.filter(c => c !== cat);
    this.productSignal.set({ ...this.product }); // Trigger update for categories list
    this.onFormValueChange();
  }

  addDetailList() {
    if (!this.product.detailLists) this.product.detailLists = [];
    this.product.detailLists.push({ title: '', displayType: 'GRID', items: [''] });
    this.onFormValueChange();
  }

  removeDetailList(index: number) {
    this.product.detailLists?.splice(index, 1);
    this.productSignal.set({ ...this.product });
    this.onFormValueChange();
  }

  addListItem(lIdx: number) {
    this.product.detailLists![lIdx].items.push('');
    this.productSignal.set({ ...this.product });
    this.onFormValueChange();
    setTimeout(() => {
      const inputs = this.listItemInputs.toArray();
      if (inputs.length > 0) {
        inputs[inputs.length - 1].nativeElement.focus();
      }
    }, 0);
  }

  removeListItem(lIdx: number, iIdx: number) {
    this.product.detailLists![lIdx].items.splice(iIdx, 1);
    this.productSignal.set({ ...this.product });
    this.onFormValueChange();
  }

  trackByIndex(index: number) {
    return index;
  }

  getGalleryUrls(): string[] {
    if (!this.product.galleryImageUrls) return [];
    return this.product.galleryImageUrls.map((url: string) => this.getBackendImageUrl(url));
  }
}
