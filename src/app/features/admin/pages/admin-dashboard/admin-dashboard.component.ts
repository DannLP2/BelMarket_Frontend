import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { UserService } from '../../../../core/services/user.service';
import { OfferService } from '../../../../core/services/offer.service';
import { AuthService } from '../../../../core/services/auth.service';
import { AppSettingsService } from '../../../../core/services/app-settings.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { AppPriceComponent } from '../../../../shared/components/app-price/app-price.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AppButtonComponent, AppCurrencyPipe, AppPriceComponent],
  styles: [`
    :host { display: block; }
    @keyframes fadeUp {
      from { opacity:0; transform:translateY(16px); }
      to   { opacity:1; transform:translateY(0); }
    }
    .stat-card { animation: fadeUp .4s ease both; }
    .stat-card:nth-child(1) { animation-delay: .05s; }
    .stat-card:nth-child(2) { animation-delay: .10s; }
    .stat-card:nth-child(3) { animation-delay: .15s; }
    .stat-card:nth-child(4) { animation-delay: .20s; }
    .stat-card:nth-child(5) { animation-delay: .25s; }
    .stat-card:nth-child(6) { animation-delay: .30s; }
  `],
  template: `
    <div class="space-y-10 animate-fade-in pb-0">
      
      <!-- Welcome Header -->
      <div class="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary-50 via-white to-primary-50 dark:from-[#0B1121] dark:via-indigo-950/40 dark:to-[#0B1121] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-white dark:border-white/5 group">
        <!-- Abstract Decorations -->
        <div class="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-gradient-to-br from-primary-300/30 to-primary-300/30 dark:from-primary-500/10 dark:to-primary-500/10 rounded-full blur-3xl transition-transform duration-700 group-hover:scale-110"></div>
        <div class="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-gradient-to-tr from-primary-300/30 to-purple-300/30 dark:from-primary-500/10 dark:to-purple-500/10 rounded-full blur-3xl transition-transform duration-700 group-hover:scale-110"></div>
        
        <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div class="space-y-3">
            <h2 class="text-3xl md:text-4xl font-black text-slate-800 dark:text-white tracking-tight leading-tight">
              ¡Hola, <span class="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-600 dark:from-primary-400 dark:to-primary-300">{{ authService.currentUser()?.name?.split(' ')?.at(0) || 'Admin' }}</span>! <span class="material-icons-outlined align-text-bottom text-primary-500 drop-shadow-sm hover:scale-110 hover:rotate-12 transition-all origin-center cursor-default" style="font-size: inherit;">waving_hand</span>
            </h2>
            <p class="text-slate-500 dark:text-primary-100/70 text-sm font-bold uppercase tracking-[0.2em] max-w-md">
              {{ greeting() }}. Aquí tienes el pulso de <span class="text-slate-800 dark:text-white border-b-2 border-primary-400 dark:border-primary-400/50 uppercase">{{ appSettings.settings()?.storeName || 'BelMarket' }}</span> hoy.
            </p>
          </div>
          
          <div class="flex items-center gap-4 bg-white/70 dark:bg-white/5 backdrop-blur-xl border border-white dark:border-white/10 p-4 rounded-[1.75rem] shadow-[inset_0_2px_4px_rgba(255,255,255,0.7)] dark:shadow-[inset_0_2px_4px_rgba(255,255,255,0.05)] shadow-sm">
            <div class="text-right hidden sm:block">
              <p class="text-[10px] font-black text-slate-400 dark:text-primary-200/70 uppercase tracking-widest">Hora Local</p>
              <p class="text-xl font-black text-slate-800 dark:text-white leading-none mt-1 tabular-nums">{{ currentTime | date:'HH:mm:ss' }}</p>
            </div>
            <div class="w-px h-10 bg-slate-200 dark:bg-white/10 hidden sm:block mx-1"></div>
            <div class="text-left">
              <p class="text-[10px] font-black text-slate-400 dark:text-primary-200/70 uppercase tracking-widest">{{ currentTime | date:'EEEE' }}</p>
              <p class="text-xs font-bold text-slate-800 dark:text-white mt-1">{{ currentTime | date:'dd MMMM yyyy' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Action Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button [routerLink]="['/admin/products']" class="action-card group flex flex-col items-center justify-center gap-3 p-6 bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 hover:border-primary-500/50 hover:shadow-xl hover:shadow-primary-500/10 transition-all active:scale-95 duration-300">
           <div class="w-12 h-12 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-500 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-6">
              <span class="material-icons-outlined text-2xl">add_box</span>
           </div>
           <span class="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-primary-600 transition-colors">Nuevo Producto</span>
        </button>

        <button [routerLink]="['/admin/reports']" class="action-card group flex flex-col items-center justify-center gap-3 p-6 bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/10 transition-all active:scale-95 duration-300">
           <div class="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-500 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:-rotate-6">
              <span class="material-icons-outlined text-2xl">query_stats</span>
           </div>
           <span class="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-emerald-600 transition-colors">Ver Análisis</span>
        </button>

        <button [routerLink]="['/admin/support']" class="action-card group flex flex-col items-center justify-center gap-3 p-6 bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 hover:border-orange-500/50 hover:shadow-xl hover:shadow-orange-500/10 transition-all active:scale-95 duration-300">
           <div class="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-900/30 text-orange-500 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-6">
              <span class="material-icons-outlined text-2xl">support_agent</span>
           </div>
           <span class="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-orange-600 transition-colors">Centro Soporte</span>
        </button>

        <button [routerLink]="['/admin/settings']" class="action-card group flex flex-col items-center justify-center gap-3 p-6 bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 hover:border-pink-500/50 hover:shadow-xl hover:shadow-pink-500/10 transition-all active:scale-95 duration-300">
           <div class="w-12 h-12 rounded-2xl bg-pink-50 dark:bg-pink-900/30 text-pink-500 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:-rotate-6">
              <span class="material-icons-outlined text-2xl">settings</span>
           </div>
           <span class="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-pink-600 transition-colors">Configuración</span>
        </button>
      </div>

      <!-- System Health Row (New Section) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Security Audit Card -->
        <div class="bg-white dark:bg-gray-800/60 rounded-3xl p-6 border border-slate-200 dark:border-gray-700 shadow-sm cursor-pointer hover:border-primary-400/50 transition-colors flex flex-col items-center text-center gap-3" [routerLink]="['/admin/security']">
          <div class="flex items-center justify-between w-full mb-1">
            <h4 class="text-[9px] font-black uppercase tracking-widest text-gray-400">Seguridad & Auditoría</h4>
            <span class="flex h-2 w-2 rounded-full bg-emerald-500" [ngClass]="{'bg-rose-500 animate-pulse': securityAlertsCount() > 0}"></span>
          </div>
          <div class="w-14 h-14 rounded-2xl flex items-center justify-center bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400">
            <span class="material-icons-outlined text-2xl">terminal</span>
          </div>
          <div>
            <p class="text-xl font-black text-gray-900 dark:text-white leading-tight">{{ securityAlertsCount() === 0 ? 'Sistema Seguro' : securityAlertsCount() + ' Alertas' }}</p>
            <p class="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mt-1">Monitoreo de Logs</p>
          </div>
        </div>

        <!-- Media Storage Card -->
        <div class="bg-white dark:bg-gray-800/60 rounded-3xl p-6 border border-slate-200 dark:border-gray-700 shadow-sm group">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-[10px] font-black uppercase tracking-widest text-gray-400">Almacenamiento Cloud</h4>
            <span class="text-[9px] font-black text-primary-500">{{ getStoragePercent() }}%</span>
          </div>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <p class="text-xl font-black text-gray-900 dark:text-white">{{ formatBytes(totalStorageUsedBytes()) }}</p>
              <span class="material-icons-outlined text-gray-300 text-sm group-hover:text-primary-400 transition-colors cursor-help" title="Cuota estimada de plan gratuito">cloud</span>
            </div>
            <div class="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div class="h-full bg-primary-500 transition-all duration-1000" [style.width.%]="getStoragePercent()"></div>
            </div>
          </div>
        </div>

        <!-- Support Tickets Card -->
        <div class="bg-white dark:bg-gray-800/60 rounded-3xl p-6 border border-slate-200 dark:border-gray-700 shadow-sm group cursor-pointer hover:border-orange-400/50 transition-colors flex flex-col items-center text-center gap-3" [routerLink]="['/admin/support']">
          <div class="flex items-center justify-between w-full mb-1">
            <h4 class="text-[10px] font-black uppercase tracking-widest text-gray-400">Gestión de Soporte</h4>
            <span *ngIf="pendingSupportTicketsCount() > 0" class="px-2 py-0.5 bg-orange-100 text-orange-600 rounded text-[9px] font-black">PENDIENTES</span>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-orange-50 dark:bg-orange-900/20 text-orange-500 flex items-center justify-center transition-transform group-hover:scale-110">
            <span class="material-icons-outlined text-2xl">mark_email_unread</span>
          </div>
          <div>
            <p class="text-2xl font-black text-gray-900 dark:text-white leading-tight">{{ pendingSupportTicketsCount() }}</p>
            <p class="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mt-1">Tickets esperando revisión</p>
          </div>
        </div>
      </div>

      <!-- Metrics Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Stat Card: Ingresos -->
        <div class="stat-card relative overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-md rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all group flex flex-col items-center text-center gap-4">
          <div class="absolute inset-0 bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          
          <div class="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-900/20 text-primary-500 flex items-center justify-center relative z-10 shrink-0">
            <span class="material-icons-outlined text-3xl">account_balance_wallet</span>
            <div class="absolute -top-2 -right-2 px-2 py-1 rounded-lg bg-emerald-500 text-white text-[8px] font-black shadow-lg" *ngIf="revenueGrowth() >= 0">
              ↑{{ revenueGrowth() | number:'1.1-1' }}%
            </div>
            <div class="absolute -top-2 -right-2 px-2 py-1 rounded-lg bg-rose-500 text-white text-[8px] font-black shadow-lg" *ngIf="revenueGrowth() < 0">
              ↓{{ revenueGrowth() | number:'1.1-1' }}%
            </div>
          </div>

          <div class="relative z-10 w-full px-2">
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Ventas Brutas</p>
            <app-price [value]="totalRevenue() || 0" size="xl" align="center"></app-price>
          </div>
        </div>

        <!-- Stat Card: Margen -->
        <div class="stat-card relative overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-md rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all group flex flex-col items-center text-center gap-4">
          <div class="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          
          <div class="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 flex items-center justify-center relative z-10 shrink-0">
            <span class="material-icons-outlined text-3xl">trending_up</span>
          </div>

          <div class="relative z-10 w-full px-2">
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Margen Neto</p>
            <app-price [value]="totalProfit() || 0" size="xl" colorClass="text-emerald-600 dark:text-emerald-400 font-black" align="center"></app-price>
          </div>
        </div>

        <!-- Stat Card: Reservas -->
        <div class="stat-card relative overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-md rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all group flex flex-col items-center text-center gap-4">
          <div class="absolute inset-0 bg-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          
          <div class="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-900/20 text-amber-500 flex items-center justify-center relative z-10 shrink-0">
            <span class="material-icons-outlined text-3xl">shopping_cart</span>
            <div class="absolute -top-2 -right-2 px-2 py-1 rounded-lg bg-amber-500 text-white text-[8px] font-black shadow-lg" *ngIf="pendingOrders() > 0">
              {{ pendingOrders() }}
            </div>
          </div>

          <div class="relative z-10">
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Total Pedidos</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ recentReservations().length }}</h3>
          </div>
        </div>

        <!-- Configuration Summary Card -->
        <div class="stat-card relative overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-md rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm">
          <div class="space-y-4">
             <!-- Tax Item -->
             <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                   <span class="material-icons-outlined text-sm text-gray-400">request_quote</span>
                   <p class="text-[10px] font-black text-gray-500 uppercase tracking-tight">Impuestos (IVA)</p>
                </div>
                <span class="text-[10px] font-black px-2 py-0.5 rounded" [ngClass]="isTaxEnabled() ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'">
                  {{ isTaxEnabled() ? taxRate() + '%' : 'OFF' }}
                </span>
             </div>
             <!-- Shipping Item -->
             <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                   <span class="material-icons-outlined text-sm text-gray-400">local_shipping</span>
                   <p class="text-[10px] font-black text-gray-500 uppercase tracking-tight">Costo de Envío</p>
                </div>
                <app-price [value]="shippingDefaultCost() || 0" size="xs" colorClass="text-gray-900 dark:text-white font-black" align="end"></app-price>
             </div>
             <!-- Free Shipping Item -->
             <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                   <span class="material-icons-outlined text-sm text-gray-400">redeem</span>
                   <p class="text-[10px] font-black text-gray-500 uppercase tracking-tight">Envío Gratis desde</p>
                </div>
                <app-price [value]="freeShippingThreshold() || 0" size="xs" colorClass="text-primary-600 font-black" align="end"></app-price>
             </div>
             <!-- AI Engine Item -->
             <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                   <span class="material-icons-outlined text-sm text-gray-400">smart_toy</span>
                   <p class="text-[10px] font-black text-gray-500 uppercase tracking-tight">Motor de I.A.</p>
                </div>
                <span class="text-[10px] font-black px-2 py-0.5 rounded" [ngClass]="appSettings.settings()?.chatbotEnabled ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-400'">
                  {{ appSettings.settings()?.chatbotEnabled ? 'ACTIVO' : 'INACTIVO' }}
                </span>
             </div>
             <!-- Currency System Item -->
             <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                   <span class="material-icons-outlined text-sm text-gray-400">public</span>
                   <p class="text-[10px] font-black text-gray-500 uppercase tracking-tight">Conversión</p>
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="text-[9px] font-black text-gray-400 uppercase tracking-widest">{{ appSettings.settings()?.storeCurrency || 'COP' }}</span>
                  <span class="text-[10px] font-black px-2 py-0.5 rounded" [ngClass]="appSettings.settings()?.smartCurrencyEnabled ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'bg-gray-100 text-gray-400 dark:bg-gray-800'">
                    {{ appSettings.settings()?.smartCurrencyEnabled ? 'AUTO' : 'FIJA' }}
                  </span>
                </div>
             </div>
             <div class="pt-2 border-t border-gray-50 dark:border-gray-700">
                <p class="text-[8px] font-black text-gray-400 uppercase tracking-widest text-center">{{ distanceShippingEnabled() ? 'Enrutamiento por Distancia Activo' : 'Costo Fijo por Envío' }}</p>
             </div>
          </div>
        </div>
      </div>

      <!-- Activity & Alerts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Reservas Recientes -->
        <div class="lg:col-span-2 bg-white dark:bg-gray-800 rounded-[2.5rem] border border-slate-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
          <div class="px-8 py-6 border-b border-slate-200 dark:border-gray-700 flex items-center justify-between">
            <div>
              <h3 class="text-base font-black text-gray-900 dark:text-white uppercase tracking-tight">Actividad Reciente</h3>
              <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Últimas reservas recibidas</p>
            </div>
            <app-button [routerLink]="['/admin/reservations']" label="Ver Historial" variant="ghost" size="xs"></app-button>
          </div>
          
          <div class="flex-1 min-h-[400px]">
            <div *ngIf="recentReservations().length === 0" class="h-full flex flex-col items-center justify-center text-gray-400 p-12">
               <span class="material-icons-outlined text-5xl mb-4 opacity-20">history_toggle_off</span>
               <p class="text-sm font-black uppercase tracking-[0.2em]">Esperando nuevas reservas...</p>
            </div>
            
            <div class="divide-y divide-gray-50 dark:divide-gray-700/30">
              <div *ngFor="let res of recentReservations()" class="group flex items-center gap-6 px-8 py-5 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all">
                <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-500 overflow-hidden flex items-center justify-center font-black text-gray-500 dark:text-gray-300 shadow-sm transition-transform group-hover:scale-110">
                  <ng-container *ngIf="res.customerProfilePictureUrl; else noPic">
                    <img [src]="getAvatarUrl(res.customerProfilePictureUrl)" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                  </ng-container>
                  <ng-template #noPic>{{ res.customerName?.charAt(0) || '?' }}</ng-template>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-3">
                    <p class="text-sm font-black text-gray-900 dark:text-white truncate uppercase tracking-tight">{{ res.customerName }}</p>
                  </div>
                  <p class="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-widest">
                    {{ res.createdAt | date:'dd MMM, HH:mm' }} • {{ res.items.length }} Items
                  </p>
                </div>
                <div class="text-right">
                  <app-price [value]="res.total" size="sm" align="end"></app-price>
                  <span class="inline-block text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full mt-1.5 shadow-sm border"
                        [ngClass]="getStatusClass(res.status)">{{ translateStatus(res.status) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Alertas & Shortcuts -->
        <div class="space-y-6">
          <!-- Low Stock Alert Box -->
          <div class="bg-rose-50/50 dark:bg-rose-900/10 rounded-[2.5rem] p-8 border border-rose-100 dark:border-rose-900/30 group">
            <div class="flex items-center justify-between mb-6">
               <div class="w-12 h-12 rounded-3xl bg-white dark:bg-gray-900 shadow-xl shadow-rose-500/10 flex items-center justify-center text-rose-500 transition-transform group-hover:scale-110">
                  <span class="material-icons-outlined text-2xl">error_outline</span>
               </div>
               <div class="text-right">
                  <h4 class="text-sm font-black text-rose-600 dark:text-rose-400 uppercase tracking-tight">Stock Crítico</h4>
                  <p class="text-[10px] font-bold text-rose-400 uppercase">{{ lowStockCount() }} Alertas</p>
               </div>
            </div>
            
            <div class="space-y-3">
              <div *ngFor="let p of lowStockList().slice(0, 4)" class="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-gray-800/60 backdrop-blur-sm border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all">
                <div class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                <div class="flex-1 min-w-0">
                  <p class="text-[10px] font-black text-gray-900 dark:text-white truncate uppercase">{{ p.name }}</p>
                  <p class="text-[9px] font-bold text-rose-500 uppercase tracking-tighter">{{ p.stock }} UNID. DISPONIBLES</p>
                </div>
              </div>
              
              <app-button
                *ngIf="lowStockCount() > 0"
                [routerLink]="['/admin/reports']"
                [queryParams]="{tab: 'inventory'}"
                label="Gestionar Inventario"
                variant="danger"
                [fullWidth]="true"
                class="!rounded-2xl !mt-6 shadow-lg shadow-rose-500/20">
              </app-button>
            </div>
          </div>

          <!-- Quick Stats Bubble -->
          <div class="bg-primary-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-primary-600/30 relative overflow-hidden group">
            <div class="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
            <h4 class="text-[10px] font-black uppercase tracking-[0.3em] text-primary-200 mb-6">Usuarios Registrados</h4>
            <div class="flex items-end gap-2">
              <h3 class="text-5xl font-black leading-none">{{ totalUsers() }}</h3>
              <span class="text-xs font-bold text-primary-300 mb-1 uppercase tracking-widest">En total</span>
            </div>
            <div class="mt-8 flex items-center gap-2">
              <div class="flex -space-x-2">
                <div class="w-8 h-8 rounded-full bg-primary-400 border-2 border-primary-600 flex items-center justify-center text-[10px] font-black">A</div>
                <div class="w-8 h-8 rounded-full bg-primary-500 border-2 border-primary-600 flex items-center justify-center text-[10px] font-black">B</div>
                <div class="w-8 h-8 rounded-full bg-primary-300 border-2 border-primary-600 flex items-center justify-center text-[10px] font-black">C</div>
              </div>
              <p class="text-[10px] font-black uppercase tracking-widest text-primary-200">Creciendo +12%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  private productService = inject(ProductService);
  private reservationService = inject(ReservationService);
  private userService = inject(UserService);
  private offerService = inject(OfferService);
  public authService = inject(AuthService);
  public appSettings = inject(AppSettingsService);
  private notificationService = inject(NotificationService);
  currentTime = new Date();
  
  constructor() {
    effect(() => {
      const catUpdate = this.notificationService.lastCatalogUpdate();
      const resUpdate = this.notificationService.lastReservationUpdate();
      const supUpdate = this.notificationService.lastSupportUpdate();
      
      if (catUpdate || resUpdate || supUpdate) {
        console.log('⚡ AdminDashboard: Real-time sync triggered');
        this.loadAllData();
      }
    }, { allowSignalWrites: true });
  }
  
  totalProducts = signal(0);
  pendingReservations = signal(0);
  totalRevenue = signal(0);
  totalProfit = signal(0);
  totalInvestment = signal(0);
  lowStockProducts = signal(0);
  totalUsers = signal(0);
  activeOffers = signal(0);
  recentReservations = signal<any[]>([]);
  lowStockList = signal<any[]>([]);
  revenueGrowth = signal(0);
  
  // Existing Stats Signals
  monthlyRevenue = signal(0);
  pendingOrders = signal(0);
  lowStockCount = signal(0);
  
  // New Stats Signals
  pendingSupportTicketsCount = signal(0);
  securityAlertsCount = signal(0);
  totalStorageUsedBytes = signal(0);
  isTaxEnabled = signal(false);
  taxRate = signal(0);
  shippingDefaultCost = signal(0);
  freeShippingThreshold = signal(0);
  distanceShippingEnabled = signal(false);

  greeting = signal('');

  ngOnInit() {
    this.updateGreeting();
    setInterval(() => this.currentTime = new Date(), 1000);
    this.loadAllData();
  }

  loadAllData() {
    this.reservationService.getAdminStats().subscribe(stats => {
      this.totalRevenue.set(stats.totalRevenue);
      this.monthlyRevenue.set(stats.monthlyRevenue || 0);
      this.totalProfit.set(stats.totalProfit);
      this.totalInvestment.set(stats.totalInvestment);
      this.totalProducts.set(stats.totalProducts as any);
      this.pendingOrders.set(stats.pendingOrders as any);
      this.lowStockCount.set(stats.lowStockCount as any);
      this.revenueGrowth.set(stats.revenueGrowth);
      
      // Populate new fields
      this.pendingSupportTicketsCount.set(stats.pendingSupportTicketsCount || 0);
      this.securityAlertsCount.set(stats.securityAlertsCount || 0);
      this.totalStorageUsedBytes.set(stats.totalStorageUsedBytes || 0);
      this.isTaxEnabled.set(stats.isTaxEnabled || false);
      this.taxRate.set(stats.taxRate || 0);
      this.shippingDefaultCost.set(stats.shippingDefaultCost || 0);
      this.freeShippingThreshold.set(stats.freeShippingThreshold || 0);
      this.distanceShippingEnabled.set(stats.distanceShippingEnabled || false);
    });

    this.reservationService.getAllReservationsAdmin().subscribe(data => {
      this.recentReservations.set(data.slice(0, 8));
    });

    this.userService.getAllUsers().subscribe(users => this.totalUsers.set(users.length));
    
    // Optimized low stock fetch
    this.productService.getProductAudits().subscribe(audits => {
       const lowStock = audits.filter((a: any) => a.stock < 10).sort((a: any, b: any) => a.stock - b.stock);
       this.lowStockList.set(lowStock);
    });

    this.offerService.getActiveOffers().subscribe(offers => {
      this.activeOffers.set(offers ? offers.length : 0);
    });
  }

  private updateGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) this.greeting.set('Buenos días');
    else if (hour < 18) this.greeting.set('Buenas tardes');
    else this.greeting.set('Buenas noches');
  }

  getAvatarUrl(url: string | undefined): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return 'http://localhost:8080' + url;
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'PENDING':   return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400';
      case 'CONFIRMED': return 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-400';
      case 'PREPARING': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400';
      case 'SHIPPED':   return 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-400';
      case 'COMPLETED': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400';
      case 'CANCELLED': return 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400';
      default:          return 'bg-gray-100 text-gray-600';
    }
  }

  translateStatus(status: string): string {
    switch (status) {
      case 'PENDING':   return 'Pendiente';
      case 'CONFIRMED': return 'Confirmado';
      case 'PREPARING': return 'En Preparación';
      case 'SHIPPED':   return 'En Camino';
      case 'COMPLETED': return 'Completado';
      case 'CANCELLED': return 'Cancelado';
      default:          return status;
    }
  }

  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getStoragePercent(): number {
    const total = this.totalStorageUsedBytes();
    // Assuming 25GB free tier as discussed, but 1GB for safer visual feedback if usage is low
    const limit = 25 * 1024 * 1024 * 1024; 
    return Math.min(Math.round((total / limit) * 100), 100);
  }
}
