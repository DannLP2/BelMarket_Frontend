import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminSecurityService } from '../../../../core/services/admin-security.service';
import { UtilsService } from '../../../../core/services/utils.service';
import { DelivererAudit, UserAudit, ProductAudit } from '../../../../core/models/security-log.model';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';

@Component({
  selector: 'app-admin-operational-audit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppButtonComponent, AppCurrencyPipe],
  template: `
    <div class="space-y-10 animate-fade-in pb-0">
      
      <!-- Premium Header Section -->
      <div class="relative overflow-hidden bg-white dark:bg-gray-800 rounded-[3rem] p-10 border border-slate-200 dark:border-gray-700 shadow-sm group">
        <div class="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700">
          <span class="material-icons-outlined text-[120px] text-primary-500">analytics</span>
        </div>
        
        <div class="relative z-10">
          <div class="flex flex-col md:flex-row items-center justify-between gap-8">
            <div class="text-center md:text-left">
              <h2 class="text-4xl font-black tracking-tight text-gray-900 dark:text-white">Auditoría Operativa</h2>
              <p class="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] mt-3">Gestión de Rendimiento Ejecutivo y Rentabilidad</p>
            </div>
            <div class="flex items-center gap-4">
              <app-button
                (click)="refreshData()"
                label="Actualizar Tablero"
                icon="sync"
                variant="primary"
                size="sm"
                [loading]="loading()">
              </app-button>
            </div>
          </div>

          <!-- Quick Hero Stats Grid -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
            <div class="bg-gray-50 dark:bg-gray-900/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50">
              <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Impacto Logístico</p>
              <div class="flex items-center gap-2">
                <span class="text-xl font-black text-primary-600">{{ avgSuccessRate() | number:'1.0-0' }}%</span>
                <span class="text-[10px] font-bold text-green-500 opacity-60">Eficiencia</span>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50">
              <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Volumen Total</p>
              <div class="flex items-center gap-2">
                <span class="text-xl font-black text-gray-900 dark:text-white">{{ totalOperations() | number }}</span>
                <span class="text-[10px] font-bold text-gray-400 opacity-60">Acciones</span>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50">
              <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Patrimonio (Catálogo)</p>
              <div class="flex items-center gap-2">
                <span class="text-xl font-black text-gray-900 dark:text-white">{{ totalInventoryValue() | appCurrency }}</span>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50 border-emerald-500/20">
              <p class="text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-1">Margen Objetivo</p>
              <div class="flex items-center gap-2">
                <span class="text-xl font-black text-emerald-600">{{ avgMargin() | number:'1.1-1' }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Enhanced Tab Switcher -->
      <div class="flex flex-wrap items-center justify-between gap-6 px-2">
        <div class="flex items-center gap-1 p-1.5 bg-gray-100/50 dark:bg-gray-800/40 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-white/5 w-fit">
          <button 
            (click)="switchTab('deliverers')"
            [class]="currentTab() === 'deliverers' ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-white/5'"
            class="flex items-center gap-2.5 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 focus:outline-none">
            <span class="material-icons-outlined text-base">local_shipping</span>
            <span>Repartidores</span>
          </button>
          
          <button 
            (click)="switchTab('customers')"
            [class]="currentTab() === 'customers' ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-white/5'"
            class="flex items-center gap-2.5 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 focus:outline-none">
            <span class="material-icons-outlined text-base">loyalty</span>
            <span>Clientes</span>
          </button>
          
          <button 
            (click)="switchTab('products')"
            [class]="currentTab() === 'products' ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-white/5'"
            class="flex items-center gap-2.5 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 focus:outline-none">
            <span class="material-icons-outlined text-base">shopping_bag</span>
            <span>Catálogo</span>
          </button>
        </div>

        <p class="text-[11px] font-bold text-gray-400 dark:text-gray-500 italic">
          Mostrando {{ getRecordsCount() }} registros históricos
        </p>
      </div>

      <!-- Main Content Area -->
      <div class="min-h-[400px]">
        
        <!-- Deliverers Tab Content -->
        <ng-container *ngIf="currentTab() === 'deliverers'">
          <div *ngIf="!loading() && delivererAudit().length === 0" [ngTemplateOutlet]="emptyState" [ngTemplateOutletContext]="{ icon: 'local_shipping', title: 'Sin historial logístico', subtitle: 'Aún no hay repartidores registrados con historial de actividad.' }"></div>
          
          <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            <div *ngFor="let d of delivererAudit()" 
                 class="bg-white dark:bg-gray-800 rounded-[3rem] border border-slate-200 dark:border-gray-700 p-8 shadow-sm hover:shadow-2xl transition-all group overflow-hidden relative">
              
              <div class="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>

              <div class="flex items-start gap-5 mb-8 relative z-10">
                <div class="relative">
                  <div class="w-20 h-20 rounded-[2.5rem] bg-gradient-to-br from-primary-500 to-indigo-600 shadow-xl group-hover:rotate-6 transition-transform p-1">
                    <div class="w-full h-full rounded-[2.2rem] bg-white dark:bg-gray-900 flex items-center justify-center overflow-hidden font-black text-3xl">
                       <ng-container *ngIf="d.profilePictureUrl; else noAvatarDeliv">
                         <img [src]="utils.resolveImageUrl(d.profilePictureUrl)" class="w-full h-full object-cover">
                       </ng-container>
                       <ng-template #noAvatarDeliv>
                         <div class="w-full h-full bg-gradient-to-br from-indigo-500/10 to-primary-500/10 flex items-center justify-center">
                           <span class="text-primary-600 dark:text-primary-400">{{ (d.name || 'D').charAt(0).toUpperCase() }}</span>
                         </div>
                       </ng-template>
                    </div>
                  </div>
                  <div class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-4 border-white dark:border-gray-800 shadow-sm" *ngIf="d.successRate > 90"></div>
                </div>
                <div class="flex-1 min-w-0">
                  <h4 class="text-xl font-black text-gray-900 dark:text-white truncate">{{ d.name }}</h4>
                  <p class="text-xs text-gray-400 font-bold truncate">{{ d.email }}</p>
                  <div class="flex items-center gap-2 mt-3">
                    <span class="px-3 py-1 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 text-[10px] font-black uppercase tracking-widest border border-gray-200 dark:border-gray-600">
                      ID #{{ d.id }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Performance Visualizer -->
              <div class="space-y-6 mb-8">
                <div>
                  <div class="flex justify-between items-end mb-2">
                    <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tasa de Concreción</span>
                    <span class="text-sm font-black text-primary-600">{{ d.successRate }}%</span>
                  </div>
                  <div class="h-3 bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                    <div class="h-full bg-gradient-to-r from-primary-600 to-indigo-500 rounded-full transition-all duration-1000" [style.width.%]="d.successRate"></div>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div class="bg-gray-50 dark:bg-gray-900/50 rounded-3xl p-5 border border-gray-100 dark:border-gray-700/50">
                    <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Entregas</p>
                    <span class="text-2xl font-black text-gray-900 dark:text-white">{{ d.totalCompleted }}</span>
                  </div>
                  <div class="bg-gray-50 dark:bg-gray-900/50 rounded-3xl p-5 border border-gray-100 dark:border-gray-700/50">
                    <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Cancelaciones</p>
                    <span class="text-2xl font-black text-rose-500">{{ d.totalCancelled }}</span>
                  </div>
                </div>
              </div>

              <div class="relative group/evidence rounded-[2.5rem] overflow-hidden bg-gray-100 dark:bg-gray-900 h-44 border border-slate-200 dark:border-gray-700 shadow-inner">
                 <div *ngIf="!d.lastDeliveryPhoto" class="w-full h-full flex flex-col items-center justify-center opacity-30 grayscale p-6 text-center">
                   <span class="material-icons-outlined text-4xl mb-2">no_photography</span>
                   <p class="text-[9px] font-black uppercase tracking-widest">Sin evidencia fotográfica reciente</p>
                 </div>
                 <img *ngIf="d.lastDeliveryPhoto" [src]="utils.resolveImageUrl(d.lastDeliveryPhoto)" 
                      class="w-full h-full object-cover transition-transform duration-700 group-hover/evidence:scale-110">
                 <div class="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                   <p class="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                     <span class="material-icons-outlined text-sm">photo_camera</span>
                     Última Entrega
                   </p>
                 </div>
              </div>
            </div>
          </div>
        </ng-container>

        <!-- Customers Tab Content -->
        <ng-container *ngIf="currentTab() === 'customers'">
          <div *ngIf="!loading() && userAudit().length === 0" [ngTemplateOutlet]="emptyState" [ngTemplateOutletContext]="{ icon: 'groups', title: 'Sin clientes auditables', subtitle: 'Aún no hay clientes con pedidos finalizados para analizar su comportamiento.' }"></div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div *ngFor="let u of userAudit()" 
                 class="bg-white dark:bg-gray-800 rounded-[3rem] border border-slate-200 dark:border-gray-700 p-8 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden">
              
              <div class="flex items-start justify-between mb-8 relative z-10">
                <div class="flex items-center gap-4">
                  <div class="relative w-16 h-16 rounded-[1.8rem] ring-4 ring-primary-500/10 shadow-lg overflow-hidden flex items-center justify-center bg-gradient-to-br from-indigo-500/10 to-primary-500/10 text-2xl font-black">
                     <ng-container *ngIf="u.profilePictureUrl; else noAvatarCust">
                       <img [src]="utils.resolveImageUrl(u.profilePictureUrl)" class="w-full h-full object-cover">
                     </ng-container>
                     <ng-template #noAvatarCust>
                        <span class="text-primary-600 dark:text-primary-400">{{ (u.name || 'C').charAt(0).toUpperCase() }}</span>
                     </ng-template>
                  </div>
                  <div class="min-w-0">
                    <h4 class="font-black text-lg text-gray-900 dark:text-white truncate max-w-[140px]">{{ u.name }}</h4>
                    <p class="text-[9px] text-gray-400 font-bold uppercase tracking-wider truncate">{{ u.email }}</p>
                  </div>
                </div>
                <!-- Customer Score Badge -->
                <div [class]="(u.completedOrders + u.cancelledOrders === 0) ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 border-indigo-200' : (u.successRate < 70 ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 border-rose-200' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 border-emerald-200')" 
                     class="w-12 h-12 rounded-2xl flex flex-col items-center justify-center border opacity-90 shadow-sm">
                  <span class="text-xs font-black leading-none">{{ (u.completedOrders + u.cancelledOrders === 0) ? '---' : u.successRate + '%' }}</span>
                  <span class="text-[7px] font-black uppercase mt-0.5 tracking-tighter">{{ (u.completedOrders + u.cancelledOrders === 0) ? 'Nuevo' : 'Score' }}</span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4 mb-8">
                <div class="bg-primary-50 dark:bg-primary-900/10 p-5 rounded-[2rem] border border-primary-100/50 dark:border-primary-700/20 text-center relative overflow-hidden group/stat">
                  <div class="absolute bottom-0 right-0 p-2 opacity-5 scale-150 group-hover/stat:rotate-12 transition-transform">
                    <span class="material-icons-outlined text-3xl">payments</span>
                  </div>
                  <p class="text-[8px] font-black text-primary-500 uppercase tracking-widest mb-1 relative z-10">LTV Acumulado</p>
                  <p class="text-2xl font-black text-primary-700 dark:text-primary-400 relative z-10">{{ u.totalSpent | appCurrency }}</p>
                </div>
                <div class="bg-gray-50 dark:bg-gray-900/50 p-5 rounded-[2rem] border border-gray-100 dark:border-gray-700/50 text-center">
                  <p class="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Frecuencia</p>
                  <p class="text-2xl font-black text-gray-900 dark:text-white">{{ u.totalOrders }} <span class="text-[10px] text-gray-400">ped.</span></p>
                </div>
              </div>

              <div class="space-y-3 mb-8 bg-gray-50/50 dark:bg-gray-900/30 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-700">
                <div class="flex items-center justify-between text-[11px]">
                  <span class="text-gray-400 font-bold">Órdenes Completadas</span>
                  <span class="font-black text-emerald-600">{{ u.completedOrders }}</span>
                </div>
                <div class="h-px bg-gray-100 dark:bg-gray-700"></div>
                <div class="flex items-center justify-between text-[11px]">
                  <span class="text-gray-400 font-bold">Órdenes Canceladas</span>
                  <span class="font-black text-rose-500">{{ u.cancelledOrders }}</span>
                </div>
                <div class="h-px bg-gray-100 dark:bg-gray-700"></div>
                <div class="flex items-center justify-between text-[11px]">
                  <span class="text-gray-400 font-bold italic">Última operación</span>
                  <span class="font-black text-gray-700 dark:text-gray-400">{{ u.lastOrderDate ? (u.lastOrderDate | date:'dd/MM/yy') : 'Sin historial' }}</span>
                </div>
              </div>

              <div class="flex gap-3">
                <app-button (click)="openUserAnalysis(u)" label="Analizar Perfil" variant="ghost" size="sm" icon="insights" class="flex-1"></app-button>
                <div *ngIf="u.cancelledOrders > 0 && u.successRate < 50" class="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-500 text-white shadow-lg shadow-rose-500/30 cursor-pointer hover:scale-110 active:scale-95 transition-all" title="Acción Predictiva: Riesgo Alto (Cancelaciones Detectadas)">
                  <span class="material-icons-outlined text-lg">priority_high</span>
                </div>
              </div>
            </div>
          </div>
        </ng-container>

        <!-- Products Tab Content -->
        <ng-container *ngIf="currentTab() === 'products'">
          <div *ngIf="!loading() && productAudit().length === 0" [ngTemplateOutlet]="emptyState" [ngTemplateOutletContext]="{ icon: 'inventory_2', title: 'Catálogo sin métricas', subtitle: 'Para ver márgenes e ingresos, debe haber historial de ventas y stock registrado.' }"></div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div *ngFor="let p of productAudit()" 
                 class="bg-white dark:bg-gray-800 rounded-[3rem] border border-slate-200 dark:border-gray-700 p-8 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden flex flex-col md:flex-row gap-10">
              
              <div class="w-full md:w-56 space-y-6">
                <div class="relative group/img rounded-[2.5rem] overflow-hidden aspect-square bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 shadow-inner">
                  <img [src]="utils.resolveImageUrl(p.mainImageUrl) || 'assets/images/default-product.png'" 
                       class="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-1000">
                  <div class="absolute top-4 right-4 h-10 w-10 rounded-2xl flex items-center justify-center bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-xl border border-white/20">
                    <span [class]="getMarginColorClass(p.marginPercentage)" class="text-sm font-black">{{ p.marginPercentage | number:'1.0-0' }}%</span>
                  </div>
                </div>
                <div class="text-center md:text-left px-2">
                  <p class="text-[10px] text-primary-500 font-black uppercase tracking-[0.2em] mb-1 italic opacity-60">{{ p.brandName }}</p>
                  <h4 class="text-xl font-black text-gray-900 dark:text-white line-clamp-2 leading-tight" [title]="p.name">{{ p.name }}</h4>
                </div>
              </div>

              <div class="flex-1 flex flex-col justify-between space-y-8">
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div class="bg-gray-50 dark:bg-gray-900/50 p-4 xl:p-5 rounded-[2rem] border border-gray-100 dark:border-gray-700/50 flex flex-col justify-center">
                    <p class="text-[8px] font-black text-gray-400 uppercase tracking-wider mb-1 italic truncate">Vendidos</p>
                    <p class="text-xl md:text-2xl font-black text-gray-900 dark:text-white truncate" [title]="p.totalUnitsSold">{{ p.totalUnitsSold }} <span class="text-[10px] text-gray-400 font-bold opacity-40">un.</span></p>
                  </div>
                  <div class="bg-gray-50 dark:bg-gray-900/50 p-4 xl:p-5 rounded-[2rem] border border-gray-100 dark:border-gray-700/50 relative overflow-hidden flex flex-col justify-center">
                    <div *ngIf="p.stock < 10" class="absolute inset-0 bg-rose-500/5 animate-pulse"></div>
                    <p class="text-[8px] font-black text-gray-400 uppercase tracking-wider mb-1 italic truncate relative z-10">Disponible</p>
                    <p [class]="p.stock < 10 ? 'text-rose-500' : 'text-gray-900 dark:text-white'" class="text-xl md:text-2xl font-black truncate relative z-10" [title]="p.stock">{{ p.stock }}</p>
                  </div>
                  <div class="bg-emerald-50/50 dark:bg-emerald-900/10 p-4 xl:p-5 rounded-[2rem] border border-emerald-100/50 dark:border-emerald-700/20 col-span-2 sm:col-span-1 flex flex-col justify-center">
                    <p class="text-[8px] font-black text-emerald-500 uppercase tracking-wider mb-1 italic truncate">Rentabilidad</p>
                    <p class="text-xl md:text-2xl font-black text-emerald-600 dark:text-emerald-400 truncate" [title]="p.totalProfit">+{{ p.totalProfit | appCurrency }}</p>
                  </div>
                </div>

                <div class="bg-gray-50/50 dark:bg-gray-900/20 p-5 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <p class="text-[9px] font-black text-gray-400 uppercase tracking-wider truncate">Revenue Bruto</p>
                    <p class="text-base font-black text-gray-900 dark:text-white truncate" [title]="p.totalRevenue">{{ p.totalRevenue | appCurrency }}</p>
                  </div>
                  <div class="h-px bg-gray-200 dark:bg-gray-700 opacity-50"></div>
                  <div class="flex items-center justify-between gap-2">
                    <p class="text-[9px] font-black text-gray-400 uppercase tracking-wider truncate">Inversión Stock</p>
                    <p class="text-[10px] font-bold text-gray-500 italic truncate" [title]="p.purchasePrice">Compra: {{ p.purchasePrice | appCurrency }}</p>
                  </div>
                </div>

                <div class="flex gap-3 mt-auto">
                  <app-button (click)="openStockAudit(p)" label="Audit Stock" variant="primary-outline" size="sm" icon="inventory" class="flex-1"></app-button>
                  <app-button *ngIf="p.stock < 5" (click)="openStockAudit(p)" label="Restock" variant="primary" size="sm" icon="add" class="flex-1"></app-button>
                </div>
              </div>
            </div>
          </div>
        </ng-container>
      </div>

      <!-- PREMIUM EMPTY STATE TEMPLATE -->
      <ng-template #emptyState let-icon="icon" let-title="title" let-subtitle="subtitle">
        <div class="flex flex-col items-center justify-center py-32 px-10 bg-white/50 dark:bg-gray-800/30 rounded-[4rem] border-2 border-dashed border-slate-200 dark:border-gray-700 animate-fade-in text-center group/empty">
          <div class="w-32 h-32 rounded-[2.5rem] bg-gray-50 dark:bg-gray-900 flex items-center justify-center mb-8 shadow-xl group-hover/empty:scale-110 group-hover/empty:rotate-6 transition-all duration-700 ring-4 ring-white dark:ring-gray-800">
             <span class="material-icons-outlined text-6xl text-gray-300 dark:text-gray-600 group-hover/empty:text-primary-500 transition-colors">{{ icon }}</span>
          </div>
          <h3 class="text-2xl font-black text-gray-900 dark:text-white">{{ title }}</h3>
          <p class="text-sm font-bold text-gray-400 dark:text-gray-500 mt-3 max-w-sm leading-relaxed italic">{{ subtitle }}</p>
          <div class="mt-10">
            <app-button (click)="refreshData()" label="Intentar Sincronizar" icon="cached" variant="primary-outline" size="sm" [loading]="loading()"></app-button>
          </div>
        </div>
      </ng-template>

      <!-- Skeleton Loading State -->
      <div *ngIf="loading()" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div *ngFor="let i of [1,2,3,4,5,6]" class="h-[450px] bg-gray-100 dark:bg-gray-800/50 rounded-[3rem] animate-pulse border border-slate-200 dark:border-gray-700"></div>
      </div>

      <!-- User Analytics Modal -->
      <div *ngIf="selectedUserForAnalysis()" class="fixed inset-0 z-[200] flex items-center justify-center px-4 animate-fade-in">
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" (click)="closeUserAnalysis()"></div>
        
        <div class="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-[3rem] shadow-2xl relative z-10 overflow-hidden animate-slide-up border border-slate-200 dark:border-gray-800 flex flex-col max-h-[90vh]">
          
          <!-- Modal Header -->
          <div class="px-8 py-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
            <div class="flex items-center gap-3">
              <span class="material-icons-outlined text-primary-500 text-2xl">insights</span>
              <div>
                <h3 class="font-black text-xl text-gray-900 dark:text-white leading-tight">Análisis de Perfil</h3>
                <p class="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Auditoría Individual</p>
              </div>
            </div>
            <button (click)="closeUserAnalysis()" class="w-10 h-10 flex items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-rose-100 hover:text-rose-600 transition-colors">
              <span class="material-icons-outlined">close</span>
            </button>
          </div>

          <!-- Modal Content -->
          <div class="p-8 overflow-y-auto custom-scrollbar flex-1 relative">
            
            <!-- User Header Block -->
            <div class="flex items-center gap-6 mb-8 bg-gradient-to-br from-indigo-50/50 to-primary-50/50 dark:from-indigo-900/10 dark:to-primary-900/10 p-6 rounded-[2.5rem] border border-primary-100/50 dark:border-primary-800/30">
              <div class="relative w-20 h-20 rounded-[2.2rem] ring-4 ring-white dark:ring-gray-900 shadow-xl overflow-hidden flex items-center justify-center bg-gradient-to-br from-indigo-500 to-primary-600 text-3xl font-black text-white flex-shrink-0">
                 <ng-container *ngIf="selectedUserForAnalysis()!.profilePictureUrl; else noAvatarModal">
                   <img [src]="utils.resolveImageUrl(selectedUserForAnalysis()!.profilePictureUrl)" class="w-full h-full object-cover">
                 </ng-container>
                 <ng-template #noAvatarModal>
                    <span>{{ (selectedUserForAnalysis()!.name || 'C').charAt(0).toUpperCase() }}</span>
                 </ng-template>
              </div>
              <div class="flex-1 min-w-0">
                <h2 class="text-2xl font-black text-gray-900 dark:text-white truncate">{{ selectedUserForAnalysis()!.name }}</h2>
                <p class="text-sm font-bold text-gray-500 truncate mb-2">{{ selectedUserForAnalysis()!.email }}</p>
                <div class="flex items-center gap-2">
                  <span class="px-3 py-1 rounded-xl bg-white dark:bg-gray-800 text-gray-500 text-[10px] font-black uppercase tracking-widest border border-gray-200 dark:border-gray-700 shadow-sm">
                    Client ID #{{ selectedUserForAnalysis()!.id }}
                  </span>
                  <span *ngIf="selectedUserForAnalysis()!.successRate < 70 && selectedUserForAnalysis()!.cancelledOrders > 0" class="px-3 py-1 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 text-[10px] font-black uppercase tracking-widest shadow-sm flex items-center gap-1">
                    <span class="material-icons-outlined text-[12px]">warning</span> Riesgo
                  </span>
                </div>
              </div>
            </div>

            <!-- Stats Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div class="bg-gray-50 dark:bg-gray-800/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Gastado</p>
                <p class="text-xl font-black text-primary-600">{{ selectedUserForAnalysis()!.totalSpent | appCurrency }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Score Éxito</p>
                <p [class]="selectedUserForAnalysis()!.successRate >= 70 ? 'text-emerald-600' : (selectedUserForAnalysis()!.completedOrders + selectedUserForAnalysis()!.cancelledOrders === 0 ? 'text-indigo-600' : 'text-rose-600')" class="text-xl font-black">
                  {{ (selectedUserForAnalysis()!.completedOrders + selectedUserForAnalysis()!.cancelledOrders === 0) ? 'Nuevo' : selectedUserForAnalysis()!.successRate + '%' }}
                </p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Completadas</p>
                <p class="text-xl font-black text-gray-900 dark:text-white">{{ selectedUserForAnalysis()!.completedOrders }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800/40 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50 relative overflow-hidden">
                <div *ngIf="selectedUserForAnalysis()!.cancelledOrders > 0" class="absolute inset-0 bg-rose-500/5 animate-pulse"></div>
                <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 relative z-10">Canceladas</p>
                <p class="text-xl font-black relative z-10" [class.text-rose-500]="selectedUserForAnalysis()!.cancelledOrders > 0" [class.text-gray-900]="selectedUserForAnalysis()!.cancelledOrders === 0" [class.dark:text-white]="selectedUserForAnalysis()!.cancelledOrders === 0">
                  {{ selectedUserForAnalysis()!.cancelledOrders }}
                </p>
              </div>
            </div>

            <!-- Timeline -->
            <div class="bg-gray-50/50 dark:bg-gray-800/20 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-700/50">
              <h4 class="text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest mb-6">Línea de Tiempo del Cliente</h4>
              
              <div class="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 dark:before:via-gray-700 before:to-transparent">
                
                <!-- Registration -->
                <div class="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div class="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-gray-900 bg-indigo-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                    <span class="material-icons-outlined text-sm">person_add</span>
                  </div>
                  <div class="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 ml-4 md:ml-0">
                    <div class="flex items-center justify-between mb-1">
                      <span class="text-[10px] font-black uppercase text-indigo-500">Registro</span>
                      <time class="text-[9px] font-bold text-gray-400">{{ selectedUserForAnalysis()!.createdAt | date:'medium' }}</time>
                    </div>
                    <p class="text-xs text-gray-500">Creación de cuenta en BelMarket.</p>
                  </div>
                </div>

                <!-- Last Order -->
                <div class="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div class="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-gray-900 bg-primary-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                    <span class="material-icons-outlined text-sm">shopping_bag</span>
                  </div>
                  <div class="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 ml-4 md:ml-0">
                    <div class="flex items-center justify-between mb-1">
                      <span class="text-[10px] font-black uppercase text-primary-500">Último Pedido</span>
                      <time class="text-[9px] font-bold text-gray-400">{{ selectedUserForAnalysis()!.lastOrderDate ? (selectedUserForAnalysis()!.lastOrderDate | date:'mediumDate') : 'N/A' }}</time>
                    </div>
                    <p class="text-xs text-gray-500">{{ selectedUserForAnalysis()!.lastOrderDate ? 'Asentamiento de última reserva o compra.' : 'No ha realizado compras aún.' }}</p>
                  </div>
                </div>

                <!-- Last Active -->
                <div class="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div class="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-gray-900 bg-emerald-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                    <span class="material-icons-outlined text-sm">login</span>
                  </div>
                  <div class="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 ml-4 md:ml-0">
                    <div class="flex items-center justify-between mb-1">
                      <span class="text-[10px] font-black uppercase text-emerald-500">Última Actividad</span>
                      <time class="text-[9px] font-bold text-gray-400">{{ selectedUserForAnalysis()!.lastActiveAt | date:'mediumDate' }}</time>
                    </div>
                    <p class="text-xs text-gray-500">Última sesión de acceso registrada.</p>
                  </div>
                </div>

              </div>
            </div>

          </div>

          <!-- Modal Footer Actions -->
          <div class="px-8 py-5 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/80 flex flex-col sm:flex-row gap-3">
             <app-button [routerLink]="['/admin/users']" (click)="closeUserAnalysis()" label="Ir a Gestión de Usuarios" variant="ghost" class="w-full sm:flex-1"></app-button>
             <app-button *ngIf="selectedUserForAnalysis()!.cancelledOrders > 0" label="Enviar Advertencia" variant="danger-outline" icon="warning" class="w-full sm:flex-1"></app-button>
          </div>
        </div>
      </div>

      <!-- Enhanced Quick Stock Audit Modal -->
      <div *ngIf="selectedProductForAudit()" class="fixed inset-0 z-[200] flex items-center justify-center px-4 animate-fade-in">
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" (click)="closeStockAudit()"></div>
        
        <div class="bg-white dark:bg-gray-900 w-full max-w-[400px] rounded-[3rem] shadow-2xl relative z-10 overflow-hidden animate-slide-up border border-slate-200 dark:border-gray-800 flex flex-col">
          
          <div class="px-6 py-6 flex flex-col items-center relative">
            <button (click)="closeStockAudit()" class="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-rose-100 hover:text-rose-600 transition-colors">
              <span class="material-icons-outlined">close</span>
            </button>

            <!-- Product Header -->
            <div class="w-24 h-24 rounded-3xl overflow-hidden bg-gray-50 dark:bg-gray-800 mb-5 relative border border-gray-100 dark:border-gray-700 shadow-md">
               <img [src]="utils.resolveImageUrl(selectedProductForAudit()!.mainImageUrl) || 'assets/images/default-product.png'" class="w-full h-full object-cover">
               <div *ngIf="selectedProductForAudit()!.stock < 5" class="absolute inset-0 ring-4 ring-inset ring-rose-500 rounded-3xl animate-pulse"></div>
            </div>
            
            <p class="text-[9px] font-black uppercase text-primary-500 tracking-widest">{{ selectedProductForAudit()!.brandName }}</p>
            <h3 class="text-xl font-black text-center text-gray-900 dark:text-white mt-1 leading-tight line-clamp-2">{{ selectedProductForAudit()!.name }}</h3>
            <p class="text-xs text-gray-400 font-bold mt-2">SKU / ID: {{ selectedProductForAudit()!.id }}</p>

            <div class="w-full mt-8 p-6 bg-gray-50 dark:bg-gray-800/50 rounded-[2.5rem] border border-gray-100 dark:border-gray-700/50 flex flex-col items-center">
              <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Ajuste de Precisión</p>
              
              <div class="flex items-center justify-between w-full max-w-[200px] mb-4">
                <button (click)="adjustQuantity(-1)" class="w-12 h-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-sm active:scale-95 text-xl font-black">
                  -
                </button>
                <div class="flex-1 flex flex-col items-center justify-center">
                  <span class="text-4xl font-black" [class.text-rose-500]="(selectedProductForAudit()!.stock + stockAdjustment()) < 10" [class.text-emerald-500]="stockAdjustment() > 0" [class.text-rose-500]="stockAdjustment() < 0" [class.text-gray-900]="stockAdjustment() === 0" [class.dark:text-white]="stockAdjustment() === 0">
                    {{ selectedProductForAudit()!.stock + stockAdjustment() }}
                  </span>
                  <span *ngIf="stockAdjustment() !== 0" class="text-[10px] mt-1 font-black px-2 py-0.5 rounded-lg" [class.bg-emerald-100]="stockAdjustment() > 0" [class.text-emerald-700]="stockAdjustment() > 0" [class.bg-rose-100]="stockAdjustment() < 0" [class.text-rose-700]="stockAdjustment() < 0">
                    {{ stockAdjustment() > 0 ? '+' : '' }}{{ stockAdjustment() }} Ajuste
                  </span>
                </div>
                <button (click)="adjustQuantity(1)" class="w-12 h-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-sm active:scale-95 text-xl font-black">
                  +
                </button>
              </div>
            </div>
            
          </div>

          <div class="p-5 border-t border-gray-100 dark:border-gray-800 bg-gray-50 flex gap-3">
             <app-button (click)="saveStockAudit()" label="Confirmar Ajuste" variant="primary" icon="check_circle" class="flex-1 w-full" [disabled]="stockAdjustment() === 0"></app-button>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    :host { display: block; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class AdminOperationalAuditComponent implements OnInit {
  private securityService = inject(AdminSecurityService);
  public utils = inject(UtilsService);

  delivererAudit = signal<DelivererAudit[]>([]);
  userAudit = signal<UserAudit[]>([]);
  productAudit = signal<ProductAudit[]>([]);
  currentTab = signal<'deliverers' | 'customers' | 'products'>('deliverers');
  loading = signal(false);
  selectedUserForAnalysis = signal<UserAudit | null>(null);
  selectedProductForAudit = signal<ProductAudit | null>(null);
  stockAdjustment = signal<number>(0);

  // Computed Hero Stats
  avgSuccessRate = computed(() => {
    const list = this.delivererAudit();
    if (list.length === 0) return 0;
    return list.reduce((acc, curr) => acc + curr.successRate, 0) / list.length;
  });

  totalOperations = computed(() => {
    if (this.currentTab() === 'deliverers') return this.delivererAudit().reduce((acc, curr) => acc + curr.totalCompleted, 0);
    if (this.currentTab() === 'customers') return this.userAudit().reduce((acc, curr) => acc + curr.totalOrders, 0);
    return this.productAudit().reduce((acc, curr) => acc + curr.totalUnitsSold, 0);
  });

  totalInventoryValue = computed(() => {
    return this.productAudit().reduce((acc, curr) => acc + (curr.stock * curr.purchasePrice), 0);
  });

  avgMargin = computed(() => {
    const list = this.productAudit();
    if (list.length === 0) return 0;
    return list.reduce((acc, curr) => acc + curr.marginPercentage, 0) / list.length;
  });

  ngOnInit() {
    this.refreshData();
  }

  getRecordsCount(): number {
    if (this.currentTab() === 'deliverers') return this.delivererAudit().length;
    if (this.currentTab() === 'customers') return this.userAudit().length;
    return this.productAudit().length;
  }

  switchTab(tab: 'deliverers' | 'customers' | 'products') {
    this.currentTab.set(tab);
    this.refreshData();
  }

  openUserAnalysis(user: UserAudit) {
    this.selectedUserForAnalysis.set(user);
  }

  closeUserAnalysis() {
    this.selectedUserForAnalysis.set(null);
  }

  // Stock Audit Modal Logic
  openStockAudit(product: ProductAudit) {
    this.selectedProductForAudit.set(product);
    this.stockAdjustment.set(0);
  }

  closeStockAudit() {
    this.selectedProductForAudit.set(null);
    this.stockAdjustment.set(0);
  }

  adjustQuantity(amount: number) {
    const currentAdjust = this.stockAdjustment();
    const product = this.selectedProductForAudit();
    if (!product) return;
    
    // Prevent total stock from going below 0
    if (product.stock + currentAdjust + amount < 0) return;
    
    this.stockAdjustment.set(currentAdjust + amount);
  }

  saveStockAudit() {
    const product = this.selectedProductForAudit();
    const adjustment = this.stockAdjustment();
    if (!product || adjustment === 0) return;

    // A mock local update to present immediate UI feedback
    // Real implementation would call a ProductService/InventoryService here
    product.stock += adjustment;
    this.closeStockAudit();
    
    // Re-trigger computed properties/UI update hack
    this.productAudit.set([...this.productAudit()]);
  }

  getMarginColorClass(margin: number): string {
    if (margin > 30) return 'text-emerald-500';
    if (margin > 15) return 'text-amber-500';
    return 'text-rose-500';
  }

  refreshData() {
    this.loading.set(true);
    if (this.currentTab() === 'deliverers') {
      this.securityService.getDelivererAudit().subscribe({
        next: (data) => { this.delivererAudit.set(data); this.loading.set(false); },
        error: () => this.loading.set(false)
      });
    } else if (this.currentTab() === 'customers') {
      this.securityService.getUserAudit().subscribe({
        next: (data) => { this.userAudit.set(data); this.loading.set(false); },
        error: () => this.loading.set(false)
      });
    } else {
      this.securityService.getProductAudit().subscribe({
        next: (data) => { this.productAudit.set(data); this.loading.set(false); },
        error: () => this.loading.set(false)
      });
    }
  }
}
