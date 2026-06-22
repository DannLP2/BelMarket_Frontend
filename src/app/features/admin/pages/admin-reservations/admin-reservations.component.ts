import { Component, OnInit, inject, signal, effect, ViewChild } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReservationService } from '../../../../core/services/reservation.service';
import { UtilsService } from '../../../../core/services/utils.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ProductService } from '../../../../core/services/product.service';
import { GamificationService } from '../../../../core/services/gamification.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Reservation, ReservationStatus, AdminStats } from '../../../../models/reservation.model';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { OmniboxNavigationService } from '../../../../core/services/omnibox-navigation.service';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, delay, forkJoin } from 'rxjs';
import { TableBulkAction } from '../../../../shared/models/table.model';
import { NotificationService } from '../../../../core/services/notification.service';
import { AuthService } from '../../../../core/services/auth.service';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn } from '../../../../shared/models/table.model';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';

@Component({
  selector: 'app-admin-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe, RouterModule, AppButtonComponent, AppTableComponent, AppCurrencyPipe],
  styles: [`
    :host { display: block; }
    .table-row { transition: background .15s; }
    .action-btns { display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
  `],
  template: `
    <div class="space-y-5 animate-fade-in pb-0">

      <!-- Insights Dashboard -->
      <div *ngIf="showInsights() && stats()" class="animate-in fade-in slide-in-from-top-4 duration-500">
        <div class="bg-gray-900 dark:bg-black rounded-[2.5rem] p-6 text-white border border-white/10 shadow-2xl relative overflow-hidden">
          
          <!-- Background Glows -->
          <div class="absolute -top-24 -right-24 w-64 h-64 bg-primary-600/20 blur-[100px] pointer-events-none"></div>
          <div class="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/10 blur-[100px] pointer-events-none"></div>

          <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <!-- Overall Stats -->
            <div class="lg:col-span-4 space-y-6">
               <div>
                  <h3 class="text-xs font-black uppercase tracking-[0.3em] text-primary-400 mb-1">Rendimiento Mensual</h3>
                  <div class="flex items-baseline gap-2">
                    <p class="text-4xl font-black tracking-tighter">{{ stats()?.monthlyRevenue | appCurrency }}</p>
                    <span class="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">+{{ stats()?.monthlyOrders }} Pedidos</span>
                  </div>
               </div>

               <div class="grid grid-cols-2 gap-4">
                  <div class="p-4 rounded-3xl bg-white/5 border border-white/10">
                     <p class="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Total Histórico</p>
                     <p class="text-xl font-black text-primary-300">{{ stats()?.totalRevenue | appCurrency }}</p>
                  </div>
                  <div class="p-4 rounded-3xl bg-white/5 border border-white/10">
                     <p class="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Total Pedidos</p>
                     <p class="text-xl font-black text-emerald-300">{{ stats()?.totalOrders }}</p>
                  </div>
               </div>

               <!-- Chart Mini -->
               <div class="pt-2">
                  <p class="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-4">Ingresos Últimos 7 Días</p>
                  <div class="flex items-end justify-between gap-1.5 h-24">
                    <div *ngFor="let day of stats()?.last7DaysRevenue" class="group relative flex-1 flex flex-col items-center">
                      <div class="w-full bg-primary-500/20 group-hover:bg-primary-500/40 transition-all rounded-t-lg relative"
                           [style.height.%]="(day.revenue / (getMaxDailyRevenue() || 1)) * 100">
                         <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-[8px] font-black px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                           {{ day.revenue | appCurrency }}
                         </div>
                      </div>
                      <span class="text-[8px] font-black text-gray-500 mt-2 uppercase">{{ day.day }}</span>
                    </div>
                  </div>
               </div>
            </div>

            <!-- Top Products -->
            <div class="lg:col-span-8">
               <div class="flex items-center justify-between mb-4">
                  <h3 class="text-xs font-black uppercase tracking-[0.3em] text-primary-400">Productos Estrella</h3>
                  <span class="text-[9px] font-bold text-gray-400">Top 3 por Cantidad</span>
               </div>
               
               <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div *ngFor="let prod of stats()?.topProducts; let i = index" 
                       class="relative group bg-white/5 hover:bg-white/10 border border-white/10 rounded-3xl p-4 transition-all">
                    
                    <!-- Rank Badge -->
                    <div class="absolute -top-2 -left-2 w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center font-black text-[10px] shadow-lg shadow-primary-600/40 z-10 border border-white/20">
                      #{{ i + 1 }}
                    </div>

                    <div class="w-full aspect-square rounded-2xl overflow-hidden mb-3 bg-white/5 border border-white/5 flex items-center justify-center p-2">
                       <img [src]="getBackendImageUrl(prod.imageUrl)" class="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-500">
                    </div>
                    <div>
                      <h4 class="text-xs font-black truncate text-gray-100 mb-1">{{ prod.name }}</h4>
                      <p class="text-[10px] font-bold text-primary-400">{{ prod.quantity }} Unidades vendidas</p>
                    </div>
                  </div>
               </div>

               <!-- Motivational text -->
               <div class="mt-6 p-4 rounded-2xl bg-primary-600/10 border border-primary-500/20 flex items-center gap-4">
                 <div class="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center flex-shrink-0">
                    <span class="material-icons-outlined text-white">auto_awesome</span>
                 </div>
                 <p class="text-[11px] leading-relaxed text-primary-100/80">
                   <strong class="text-white block mb-0.5">Tip del Asistente:</strong>
                   Tu producto estrella es <strong>{{ stats()?.topProducts?.[0]?.name }}</strong>. 
                   Considera crear una oferta relámpago o destacarlo en el catálogo principal para maximizar la conversión este mes.
                 </p>
               </div>
            </div>

          </div>
        </div>
      </div>

      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Reservas</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Estado actual de los pedidos</p>
        </div>
        <div class="flex items-center gap-2 w-full sm:w-[350px]">
          <app-button
                  *ngIf="authService.isDeliverer()"
                  [routerLink]="['/delivery/dashboard']"
                  label="Modo Entrega"
                  icon="local_shipping"
                  variant="primary"
                  [fullWidth]="true"
                  class="flex-1 w-full"
                  size="sm">
          </app-button>

          <app-button
                  (click)="toggleInsights()"
                  [label]="'Insights'"
                  [icon]="showInsights() ? 'analytics' : 'insights'"
                  [variant]="showInsights() ? 'indigo' : 'white'"
                  [fullWidth]="true"
                  class="flex-1 w-full"
                  size="sm">
          </app-button>
        </div>
      </div>


      <!-- Stat Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">

        <!-- PENDING -->
        <div class="bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 p-5 shadow-sm hover:border-amber-500/50 transition-all cursor-pointer group flex flex-col justify-between min-h-[140px]"
             (click)="setFilter('PENDING')">
          <div>
            <div class="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-sm mb-4 group-hover:scale-110 transition-transform">
              <span class="material-icons-outlined">hourglass_empty</span>
            </div>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-amber-600 dark:text-amber-500 leading-tight">Pendientes</p>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ countByStatus('PENDING') }}</p>
            <p class="text-[10px] font-bold text-gray-400 mt-2.5 flex items-center gap-1.5">
              <span class="w-1 h-1 rounded-full bg-amber-400"></span>
              {{ totalByStatus('PENDING') | appCurrency }}
            </p>
          </div>
        </div>

        <!-- CONFIRMED -->
        <div class="bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 p-5 shadow-sm hover:border-primary-500/50 transition-all cursor-pointer group flex flex-col justify-between min-h-[140px]"
             (click)="setFilter('CONFIRMED')">
          <div>
            <div class="w-10 h-10 rounded-2xl bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center text-primary-500 shadow-sm mb-4 group-hover:scale-110 transition-transform">
              <span class="material-icons-outlined">check_circle</span>
            </div>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400 leading-tight">Confirmadas</p>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ countByStatus('CONFIRMED') }}</p>
            <p class="text-[10px] font-bold text-gray-400 mt-2.5 flex items-center gap-1.5">
              <span class="w-1 h-1 rounded-full bg-primary-400"></span>
              {{ totalByStatus('CONFIRMED') | appCurrency }}
            </p>
          </div>
        </div>

        <!-- PREPARING -->
        <div class="bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 p-5 shadow-sm hover:border-purple-500/50 transition-all cursor-pointer group flex flex-col justify-between min-h-[140px]"
             (click)="setFilter('PREPARING')">
          <div>
            <div class="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-500 shadow-sm mb-4 group-hover:scale-110 transition-transform">
              <span class="material-icons-outlined">inventory_2</span>
            </div>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-purple-600 dark:text-purple-400 leading-tight">En Preparación</p>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ countByStatus('PREPARING') }}</p>
            <p class="text-[10px] font-bold text-gray-400 mt-2.5 flex items-center gap-1.5">
              <span class="w-1 h-1 rounded-full bg-purple-400"></span>
              {{ totalByStatus('PREPARING') | appCurrency }}
            </p>
          </div>
        </div>

        <!-- READY_FOR_DELIVERY -->
        <div class="bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 p-5 shadow-sm hover:border-indigo-500/50 transition-all cursor-pointer group flex flex-col justify-between min-h-[140px]"
             (click)="setFilter('READY_FOR_DELIVERY')">
          <div>
            <div class="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500 shadow-sm mb-4 group-hover:scale-110 transition-transform">
              <span class="material-icons-outlined">fact_check</span>
            </div>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400 leading-tight">Listo Despacho</p>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ countByStatus('READY_FOR_DELIVERY') }}</p>
            <p class="text-[10px] font-bold text-gray-400 mt-2.5 flex items-center gap-1.5">
              <span class="w-1 h-1 rounded-full bg-indigo-400"></span>
              {{ totalByStatus('READY_FOR_DELIVERY') | appCurrency }}
            </p>
          </div>
        </div>

        <!-- SHIPPED -->
        <div class="bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 p-5 shadow-sm hover:border-blue-500/50 transition-all cursor-pointer group flex flex-col justify-between min-h-[140px]"
             (click)="setFilter('SHIPPED')">
          <div>
            <div class="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-500 shadow-sm mb-4 group-hover:scale-110 transition-transform">
              <span class="material-icons-outlined">local_shipping</span>
            </div>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400 leading-tight">En Camino</p>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ countByStatus('SHIPPED') }}</p>
            <p class="text-[10px] font-bold text-gray-400 mt-2.5 flex items-center gap-1.5">
              <span class="w-1 h-1 rounded-full bg-blue-400"></span>
              {{ totalByStatus('SHIPPED') | appCurrency }}
            </p>
          </div>
        </div>

        <!-- READY FOR PICKUP -->
        <div class="bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 p-5 shadow-sm hover:border-amber-600/50 transition-all cursor-pointer group flex flex-col justify-between min-h-[140px]"
             (click)="setFilter('READY_FOR_PICKUP')">
          <div>
            <div class="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-600/10 flex items-center justify-center text-amber-600 shadow-sm mb-4 group-hover:scale-110 transition-transform">
              <span class="material-icons-outlined">storefront</span>
            </div>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-amber-700 dark:text-amber-500 leading-tight">Listo Recoger</p>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ countByStatus('READY_FOR_PICKUP') }}</p>
            <p class="text-[10px] font-bold text-gray-400 mt-2.5 flex items-center gap-1.5">
              <span class="w-1 h-1 rounded-full bg-amber-500"></span>
              {{ totalByStatus('READY_FOR_PICKUP') | appCurrency }}
            </p>
          </div>
        </div>

        <!-- COMPLETED -->
        <div class="bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 p-5 shadow-sm hover:border-emerald-500/50 transition-all cursor-pointer group flex flex-col justify-between min-h-[140px]"
             (click)="setFilter('COMPLETED')">
          <div>
            <div class="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-500 shadow-sm mb-4 group-hover:scale-110 transition-transform">
               <span class="material-icons-outlined">done_all</span>
            </div>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 leading-tight">Completadas</p>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ countByStatus('COMPLETED') }}</p>
            <p class="text-[10px] font-bold text-gray-400 mt-2.5 flex items-center gap-1.5">
              <span class="w-1 h-1 rounded-full bg-emerald-400"></span>
              {{ totalByStatus('COMPLETED') | appCurrency }}
            </p>
          </div>
        </div>

        <!-- CANCELLED -->
        <div class="bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 p-5 shadow-sm hover:border-rose-500/50 transition-all cursor-pointer group flex flex-col justify-between min-h-[140px]"
             (click)="setFilter('CANCELLED')">
          <div>
            <div class="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center text-rose-500 shadow-sm mb-4 group-hover:scale-110 transition-transform">
              <span class="material-icons-outlined">cancel</span>
            </div>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-rose-600 dark:text-rose-400 leading-tight">Canceladas</p>
          </div>
          <div class="mt-4 flex items-end justify-between">
            <div>
              <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ countByStatus('CANCELLED') }}</p>
              <p class="text-[9px] font-black text-rose-500/60 dark:text-rose-400/60 mt-2 uppercase tracking-tighter">{{ cancelledCount() }} sin eliminar</p>
            </div>
            <button [disabled]="cancelledCount() === 0" 
                    (click)="$event.stopPropagation(); cancelledCount() > 0 ? openDeleteCancelledModal() : null" 
                    title="Limpiar canceladas"
                    [class]="'w-8 h-8 rounded-xl flex flex-shrink-0 items-center justify-center transition-all shadow-sm ' + (cancelledCount() === 0 ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed' : 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white')">
                <span class="material-icons-outlined text-sm">delete_sweep</span>
            </button>
          </div>
        </div>

      </div>

      <!-- Modern & Symmetric Filter Panel -->
      <div class="bg-white dark:bg-gray-800 rounded-[2rem] border border-slate-200 dark:border-gray-700 shadow-sm p-2 space-y-2 mb-6 transition-all duration-500">
        
        <!-- Row 1: Status Pills -->
        <div class="flex flex-wrap items-center gap-1.5 p-1 bg-gray-50/50 dark:bg-gray-900/20 rounded-2xl border border-slate-200/30 dark:border-gray-700/30">
          <button *ngFor="let opt of filterOptions"
                  (click)="setFilter(opt.value)"
                  class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap"
                  [class]="statusFilter === opt.value
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30 ring-2 ring-primary-500/20'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'">
            {{ opt.label }}
          </button>
        </div>

        <!-- Row 2: Toolset (Grid for Perfect Symmetry) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center p-1">
          
          <!-- Search Engine -->
          <div class="lg:col-span-3 relative group">
             <span class="material-icons-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm group-focus-within:text-primary-500 transition-colors">search</span>
             <input type="text" [ngModel]="searchQuery()" (ngModelChange)="onTableSearch($event)"
                    placeholder="Filtrar por cliente, orden o producto..."
                    class="w-full pl-10 pr-4 py-2.5 text-[10px] font-black uppercase tracking-wider bg-gray-50/50 dark:bg-gray-900/50 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-gray-700 dark:text-gray-100 placeholder:text-gray-400 transition-all shadow-sm">
          </div>

          <!-- Delivery Method Toggle (Perfectly Sized) -->
          <div class="lg:col-span-4 flex bg-gray-100/50 dark:bg-gray-900/50 p-1 rounded-xl gap-1 border border-slate-200/50 dark:border-gray-700/50">
             <button (click)="setDeliveryFilter('ALL')" 
                     [class]="deliveryFilter() === 'ALL' ? 'bg-white dark:bg-gray-800 text-primary-600 shadow-md' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'"
                     class="flex-1 px-2 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5">
                <span class="material-icons-outlined text-xs">all_inclusive</span> Todos
             </button>
             <button (click)="setDeliveryFilter('DELIVERY')" 
                     [class]="deliveryFilter() === 'DELIVERY' ? 'bg-white dark:bg-gray-800 text-primary-600 shadow-md' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'"
                     class="flex-1 px-2 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5">
                <span class="material-icons-outlined text-xs">local_shipping</span> Envío
             </button>
             <button (click)="setDeliveryFilter('PICKUP')" 
                     [class]="deliveryFilter() === 'PICKUP' ? 'bg-white dark:bg-gray-800 text-emerald-600 shadow-md' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'"
                     class="flex-1 px-2 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5">
                <span class="material-icons-outlined text-xs">storefront</span> Recogida
             </button>
          </div>

          <!-- Symmetric Date Range (Enhanced Space) -->
          <div class="lg:col-span-4 flex items-center gap-2 bg-gray-100/50 dark:bg-gray-900/50 px-3 py-1.5 rounded-xl border border-slate-200/50 dark:border-gray-700/50">
             <div class="flex flex-1 items-center gap-1">
                <span class="material-icons-outlined text-[10px] text-gray-400">calendar_today</span>
                <input type="date" [ngModel]="dateFrom()" (ngModelChange)="dateFrom.set($event); applyFilter()"
                       class="w-full bg-transparent border-none py-1 text-[9px] font-black uppercase text-gray-600 dark:text-gray-300 focus:ring-0 appearance-none min-w-0">
             </div>
             <span class="text-gray-200 dark:text-gray-700 font-bold">|</span>
             <div class="flex flex-1 items-center gap-1">
                <input type="date" [ngModel]="dateTo()" (ngModelChange)="dateTo.set($event); applyFilter()"
                       class="w-full bg-transparent border-none py-1 text-[9px] font-black uppercase text-gray-600 dark:text-gray-300 focus:ring-0 appearance-none min-w-0">
             </div>
          </div>

          <!-- Reset Engine -->
          <div class="lg:col-span-1 flex justify-end">
             <button *ngIf="dateFrom() || dateTo() || statusFilter !== 'ALL' || searchQuery() || deliveryFilter() !== 'ALL'"
                     (click)="resetFilters()"
                     class="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm group"
                     title="Limpiar filtros activos">
                <span class="material-icons-outlined group-hover:rotate-90 transition-transform">filter_alt_off</span>
             </button>
          </div>

        </div>

        <!-- Active Contextual Pill (For User-specific view) -->
        <div *ngIf="userEmailFilter()" 
             class="mx-1 px-4 py-2 bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 rounded-2xl text-[9px] font-black uppercase tracking-[0.1em] flex items-center justify-between animate-in slide-in-from-left duration-500 shadow-sm">
           <div class="flex items-center gap-3">
              <span class="material-icons-outlined text-xs animate-pulse">person_search</span>
              <span>Filtrando historial de cliente: <span class="text-primary-800 dark:text-primary-200 text-[10px]">{{ userEmailFilter() }}</span></span>
           </div>
           <button (click)="toggleUserFilter(userEmailFilter() || undefined)" class="bg-primary-500/20 hover:bg-primary-500 hover:text-white p-1 rounded-lg transition-all">
              <span class="material-icons-outlined text-xs">close</span>
           </button>
        </div>

      </div>

      <app-table
          [columns]="reservationColumns"
          [data]="filteredReservations()"
          [loading]="loading()"
          title="HISTORIAL DE RESERVAS"
          icon="history"
          [pageSize]="pageSize()"
          [page]="currentPage()"
          [selectable]="true"
          [bulkActions]="bulkActions"
          [expandable]="true"
          [expandedId]="expandedId()"
          [expandedTemplate]="expandedRes"
          (selectionChange)="selectedItems.set($event)"
          (pageChange)="onPageChange($event)"
          (expandedIdChange)="expandedId.set($any($event))">
        </app-table>

        <!-- Template for Expanded Content -->
        <ng-template #expandedRes let-res>
          <div class="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
             <!-- Status Timeline (Premium Experience) -->
             <div class="px-6 pt-12 pb-16 rounded-[2.5rem] bg-white dark:bg-gray-900/30 border border-slate-200 dark:border-gray-800 shadow-sm">
               <p class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-12 text-center">Progreso de la Orden</p>
               
               <div class="flex items-center justify-between max-w-4xl mx-auto relative px-6">
                 <!-- Progress Line Background -->
                 <div class="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                   <!-- Active Progress Line -->
                   <div class="h-full bg-primary-500 rounded-full transition-all duration-1000 origin-left shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                        [style.width.%]="getStatusProgress(res)"></div>
                 </div>

                 <!-- Timeline Steps -->
                 <div *ngFor="let step of getTimelineSteps(res); let i = index" 
                      class="relative z-10 flex flex-col items-center group/step">
                    
                    <!-- Icon Circle -->
                    <div [class]="'w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 border-4 ' + 
                                  (isStepActive(step.status, res.status) 
                                    ? 'bg-primary-600 border-primary-100 dark:border-primary-900 text-white shadow-lg shadow-primary-500/30 scale-110' 
                                    : isStepPast(step.status, res)
                                      ? 'bg-primary-500 border-white dark:border-gray-800 text-white'
                                      : 'bg-white dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-gray-400')">
                      <span class="material-icons-outlined text-xl">{{ step.icon }}</span>
                    </div>

                    <!-- Label -->
                    <div class="absolute -bottom-8 whitespace-nowrap text-center">
                      <p [class]="'text-[9px] font-black uppercase tracking-[0.1em] transition-colors ' + 
                                  (isStepActive(step.status, res.status) ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400')">
                        {{ step.label }}
                      </p>
                    </div>

                    <!-- Detail (Mobile tooltips or small text) -->
                    <div *ngIf="res.status === step.status" 
                         class="absolute -top-12 bg-gray-900 dark:bg-primary-600 text-white text-[8px] font-black px-2 py-1 rounded-lg animate-bounce pointer-events-none">
                       ESTADO ACTUAL
                    </div>
                 </div>
               </div>
               
               <!-- Special Cancelled State Indicator -->
               <div *ngIf="res.status === 'CANCELLED'" class="mt-12 flex flex-col items-center">
                  <div class="px-6 py-2 rounded-2xl bg-rose-500 text-white flex items-center gap-2 shadow-lg shadow-rose-500/20">
                    <span class="material-icons-outlined text-base">warning_amber</span>
                    <span class="text-xs font-black uppercase tracking-widest">Orden Cancelada</span>
                  </div>
               </div>
             </div>

             <!-- Delivery Tracking Details (Audit) -->
             <div *ngIf="res.delivererName || res.shippedAt || res.completedAt" class="px-6 py-6 rounded-[2.5rem] bg-emerald-50/30 dark:bg-emerald-500/5 border border-emerald-100/50 dark:border-emerald-500/10 mb-4 animate-in fade-in zoom-in-95 duration-500">
               <div class="flex items-center gap-2 mb-4">
                 <div class="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                   <span class="material-icons-outlined text-sm">verified_user</span>
                 </div>
                 <p class="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">Trazabilidad de Entrega y Auditoría</p>
               </div>
               
               <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
                 <!-- Deliverer (Only for Delivery) -->
                 <div *ngIf="res.deliveryMethod !== 'PICKUP'" class="flex items-center gap-4 group">
                   <div class="w-10 h-10 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center text-emerald-500 shadow-sm border border-emerald-100/50 dark:border-gray-700 transition-transform group-hover:scale-110">
                     <span class="material-icons-outlined">local_shipping</span>
                   </div>
                   <div>
                     <p class="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Repartidor Asignado</p>
                     <p class="text-sm font-black text-gray-800 dark:text-white">{{ res.delivererName || 'Desconocido' }}</p>
                   </div>
                 </div>

                 <!-- Shipped At (Only for Delivery) -->
                 <div *ngIf="res.deliveryMethod !== 'PICKUP' && res.shippedAt" class="flex items-center gap-4 group">
                   <div class="w-10 h-10 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center text-primary-500 shadow-sm border border-primary-100/50 dark:border-gray-700 transition-transform group-hover:scale-110">
                     <span class="material-icons-outlined">departure_board</span>
                   </div>
                   <div>
                     <p class="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Salida de Almacén</p>
                     <p class="text-sm font-black text-gray-800 dark:text-white tracking-tight">{{ res.shippedAt | date:'dd MMM, HH:mm' }}</p>
                   </div>
                 </div>

                 <!-- Completed At -->
                 <div *ngIf="res.completedAt" class="flex items-center gap-4 group">
                   <div [class]="'w-10 h-10 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm border transition-transform group-hover:scale-110 ' + 
                                 (res.deliveryMethod === 'PICKUP' ? 'text-amber-500 border-amber-100/50' : 'text-emerald-600 border-emerald-100/50')">
                     <span class="material-icons-outlined">{{ res.deliveryMethod === 'PICKUP' ? 'storefront' : 'task_alt' }}</span>
                   </div>
                   <div>
                     <p class="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-0.5">
                       {{ res.deliveryMethod === 'PICKUP' ? 'Recogida en Local' : 'Entrega Final' }}
                     </p>
                     <p [class]="'text-sm font-black tracking-tight ' + (res.deliveryMethod === 'PICKUP' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400')">
                       {{ res.completedAt | date:'dd MMM, HH:mm' }}
                     </p>
                   </div>
                 </div>
               </div>

               <!-- Delivery Photo Proof (New) -->
               <div *ngIf="res.deliveryImageUrl" class="mt-8 pt-6 border-t border-emerald-500/10">
                 <div class="flex items-center justify-between mb-4">
                    <p class="text-[8px] font-black uppercase tracking-widest text-emerald-600/60">Evidencia Fotográfica Capturada</p>
                    <a [href]="res.deliveryImageUrl" target="_blank" class="text-[8px] font-black uppercase text-primary-500 hover:underline">Ver en pantalla completa</a>
                 </div>
                 <div class="relative w-full max-w-lg aspect-video rounded-3xl overflow-hidden border border-emerald-100/30 dark:border-white/5 shadow-2xl group shadow-emerald-500/5">
                   <img [src]="res.deliveryImageUrl" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                   <div class="absolute inset-0 bg-gradient-to-t from-emerald-950/20 to-transparent pointer-events-none"></div>
                 </div>
               </div>
             </div>

             <!-- Summary & Contact info -->
             <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Contact info -->
                <div class="space-y-3">
                  <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 pl-1">Detalles de Contacto</p>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <!-- Cliente & Teléfono Row -->
                    <div class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 shadow-sm">
                      <div class="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-500">
                        <span class="material-icons-outlined" style="font-size:16px">person</span>
                      </div>
                      <div class="min-w-0">
                        <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Cliente</p>
                        <p class="text-xs font-bold text-gray-900 dark:text-white truncate">{{ res.customerName }}</p>
                      </div>
                    </div>

                    <div class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 shadow-sm relative overflow-hidden group">
                      <div class="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-500 transition-transform group-hover:scale-110">
                        <span class="material-icons-outlined" style="font-size:16px">phone</span>
                      </div>
                      <div class="min-w-0">
                        <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Teléfono</p>
                        <p class="text-xs font-bold text-gray-900 dark:text-white">{{ res.customerPhone || 'N/A' }}</p>
                      </div>
                      <a *ngIf="res.customerPhone" [href]="utilsService.getWhatsAppUrl(res.customerPhone)" target="_blank"
                         (click)="$event.stopPropagation()"
                         title="Contactar por WhatsApp"
                         class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-all opacity-0 group-hover:opacity-100 shadow-sm shadow-emerald-500/20">
                        <span class="material-icons-outlined" style="font-size:14px">chat</span>
                      </a>
                    </div>

                    <!-- Email Row (Full width) -->
                    <div class="md:col-span-2 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 shadow-sm relative overflow-hidden group">
                      <div class="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-500 transition-transform group-hover:scale-110">
                        <span class="material-icons-outlined" style="font-size:16px">email</span>
                      </div>
                      <div class="min-w-0">
                        <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Correo Electrónico</p>
                        <p class="text-xs font-bold text-gray-900 dark:text-white truncate" [title]="res.customerEmail">
                          {{ res.customerEmail || 'No registrado' }}
                        </p>
                      </div>
                      <a *ngIf="res.customerEmail" [href]="'mailto:' + res.customerEmail"
                         (click)="$event.stopPropagation()"
                         title="Enviar correo electrónico"
                         class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-all opacity-0 group-hover:opacity-100 shadow-sm shadow-primary-500/20">
                        <span class="material-icons-outlined" style="font-size:14px">send</span>
                      </a>
                    </div>
                  </div>
                </div>

                <!-- Financial Summary -->
                <div class="space-y-3">
                   <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 pl-1">Resumen Financiero</p>
                   <div class="grid grid-cols-2 gap-3">
                     <div class="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl p-4 shadow-sm flex flex-col justify-center relative overflow-hidden">
                       <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Costo Total</p>
                       <p class="text-xl font-black text-gray-900 dark:text-white tracking-tight">{{ getReservationTotalCost(res) | appCurrency }}</p>
                       <span class="absolute right-[-10px] bottom-[-10px] material-icons-outlined text-gray-100 dark:text-gray-700/50 pointer-events-none" style="font-size: 60px;">inventory_2</span>
                     </div>
                     <div class="bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/20 rounded-2xl p-4 shadow-sm flex flex-col justify-center relative overflow-hidden">
                       <p class="text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-0.5">Ganancia Neta</p>
                       <p class="text-xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">+{{ getReservationProfit(res) | appCurrency }}</p>
                       <span class="absolute right-[-10px] bottom-[-10px] material-icons-outlined text-emerald-100 dark:text-emerald-900/20 pointer-events-none" style="font-size: 60px;">trending_up</span>
                     </div>
                   </div>
                   <div class="bg-gray-900 dark:bg-black rounded-2xl p-4 shadow-lg shadow-gray-900/10 flex items-center justify-between">
                       <div class="flex items-center gap-2">
                         <span class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white">
                           <span class="material-icons-outlined" style="font-size:16px">receipt_long</span>
                         </span>
                         <span class="text-[10px] font-black uppercase tracking-widest text-gray-300">Total Venta</span>
                       </div>
                       <span class="text-xl font-black text-white tracking-tight">{{ res.total | appCurrency }}</span>
                   </div>

                   <app-button
                     (click)="downloadPdf(res)"
                     [loading]="pdfLoadingId() === res.id"
                     label="Descargar / Imprimir Ticket"
                     icon="print"
                     variant="white"
                     size="sm"
                     [fullWidth]="true">
                   </app-button>
                </div>
             </div>

             <!-- Items -->
             <div class="pt-2">
               <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 pl-1">Productos Incluidos ({{ res.items.length }})</p>
               <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                 <div *ngFor="let item of res.items"
                      class="relative flex items-center gap-3 px-3 py-3 rounded-2xl bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 shadow-sm overflow-hidden group hover:border-primary-200 dark:hover:border-primary-800/50 transition-all">
                   
                   <!-- Offer Badge -->
                   <div *ngIf="isItemOnOffer(item)" class="absolute top-0 right-0 bg-rose-500 text-white text-[8px] font-black px-2.5 py-1 rounded-bl-xl uppercase tracking-widest z-10 shadow-sm flex items-center gap-1">
                     <span class="material-icons-outlined" style="font-size: 10px;">local_offer</span> Oferta {{ getOfferDetails(item) }}
                   </div>

                   <div class="w-14 h-14 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900/50 flex-shrink-0 relative border border-slate-200 dark:border-gray-700 flex items-center justify-center p-1 shadow-sm">
                     <img [src]="getBackendImageUrl(item.imageUrl)"
                          class="max-w-full max-h-full object-contain transition-transform group-hover:scale-110 duration-300">
                   </div>

                   <div class="flex-grow min-w-0 pr-6">
                     <p class="font-black text-xs text-gray-900 dark:text-white truncate mb-0.5" [title]="item.productName">{{ item.productName }}</p>
                     
                     <div class="flex items-center gap-1.5 mb-1.5">
                       <span class="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[9px] font-black px-1.5 py-0.5 rounded-md">{{ item.quantity }}&times;</span>
                       <div class="flex flex-col">
                         <span *ngIf="isItemOnOffer(item) && item.originalPrice" class="text-[8px] font-black text-rose-500 line-through mb-[1px] leading-none">{{ item.originalPrice | appCurrency }}</span>
                         <span class="text-[10px] font-bold text-gray-500 dark:text-gray-400 leading-none">{{ item.price | appCurrency }} c/u</span>
                       </div>
                     </div>

                     <div class="flex items-center gap-2 pt-1.5 border-t border-gray-50 dark:border-gray-700/50">
                       <div class="flex-1">
                         <p class="text-[7.5px] font-extrabold text-primary-500 uppercase tracking-wider">Subtotal</p>
                         <p class="text-[9px] font-black text-gray-900 dark:text-white">{{ (item.price * item.quantity) | appCurrency }}</p>
                       </div>
                       <div class="w-px h-4 bg-gray-200 dark:bg-gray-700"></div>
                       <div class="flex-1 text-center">
                         <p class="text-[7.5px] font-extrabold text-gray-400 uppercase tracking-wider">Costo</p>
                         <p class="text-[9px] font-bold text-gray-600 dark:text-gray-400">{{ ((item.purchasePrice || 0) * item.quantity) | appCurrency }}</p>
                       </div>
                       <div class="w-px h-4 bg-gray-200 dark:bg-gray-700"></div>
                       <div class="flex-1 text-right">
                         <p class="text-[7.5px] font-extrabold text-emerald-500 uppercase tracking-wider">Gana</p>
                         <p class="text-[9px] font-black text-emerald-600 dark:text-emerald-400">+{{ getItemProfit(item) | appCurrency }}</p>
                       </div>
                     </div>
                   </div>
                   
                   <a [routerLink]="['/product/history', item.id]" (click)="$event.stopPropagation()"
                      class="absolute top-1/2 -translate-y-1/2 right-3 w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-400 hover:bg-primary-600 hover:text-white transition-all opacity-0 group-hover:opacity-100 shadow-sm">
                     <span class="material-icons-outlined" style="font-size:16px">arrow_outward</span>
                   </a>
                 </div>
               </div>
             </div>
          </div>
        </ng-template>
    </div>
  `
})
export class AdminReservationsComponent implements OnInit {
  @ViewChild('table') table!: AppTableComponent;
  private reservationService = inject(ReservationService);
  private toastService = inject(ToastService);
  private productService = inject(ProductService);
  private gamificationService = inject(GamificationService);
  public utilsService = inject(UtilsService);
  private confirmService = inject(ConfirmService);
  private route = inject(ActivatedRoute);
  private omniboxNav = inject(OmniboxNavigationService);
  public authService = inject(AuthService);
  public notificationService = inject(NotificationService);

  reservations = signal<Reservation[]>([]);
  filteredReservations = signal<Reservation[]>([]);
  loading = signal(false);
  // Filters
  searchQuery = signal('');
  dateFrom = signal('');
  dateTo = signal('');
  statusFilter = 'ALL';
  deliveryFilter = signal<'ALL' | 'DELIVERY' | 'PICKUP'>('ALL');
  userEmailFilter = signal<string | null>(null);
  expandedId = signal<number | null>(null);
  pdfLoadingId = signal<number | null>(null);
  selectedItems = signal<Reservation[]>([]);
  pageSize = signal(10);
  currentPage = signal(0);

  bulkActions: TableBulkAction[] = [
    {
      label: 'Confirmar',
      icon: 'check_circle',
      variant: 'primary',
      onClick: (items) => this.bulkUpdateStatus(items, ReservationStatus.CONFIRMED),
      visible: (items) => items.some(r => r.status === ReservationStatus.PENDING)
    },
    {
      label: 'Preparar',
      icon: 'inventory_2',
      variant: 'emerald',
      onClick: (items) => this.bulkUpdateStatus(items, ReservationStatus.PREPARING),
      visible: (items) => items.some(r => r.status === 'CONFIRMED' && r.deliveryMethod === 'DELIVERY')
    },
    {
      label: 'Despachar',
      icon: 'local_shipping',
      variant: 'primary',
      onClick: (items) => this.bulkUpdateStatus(items, ReservationStatus.SHIPPED),
      visible: (items) => items.some(r => r.status === 'READY_FOR_DELIVERY' && r.deliveryMethod === 'DELIVERY')
    },
    {
      label: 'Cancelar',
      icon: 'cancel',
      variant: 'danger',
      onClick: (items) => this.bulkUpdateStatus(items, ReservationStatus.CANCELLED),
      visible: (items) => items.some(r => r.status !== ReservationStatus.COMPLETED && r.status !== ReservationStatus.CANCELLED)
    }
  ];
  getTimelineSteps(res: Reservation) {
    const isPickup = res.deliveryMethod === 'PICKUP';
    if (isPickup) {
      return [
        { status: 'PENDING',          label: 'Recibida',    icon: 'hourglass_empty' },
        { status: 'CONFIRMED',        label: 'Aceptada',    icon: 'check_circle' },
        { status: 'READY_FOR_PICKUP', label: '¡Listo!',     icon: 'storefront' },
        { status: 'COMPLETED',        label: 'Entregado',   icon: 'done_all' },
      ];
    }

    return [
      { status: 'PENDING',            label: 'Pendiente',   icon: 'hourglass_empty' },
      { status: 'CONFIRMED',          label: 'Confirmado',  icon: 'check_circle' },
      { status: 'PREPARING',          label: 'Preparación', icon: 'inventory_2' },
      { status: 'READY_FOR_DELIVERY', label: 'Listo',       icon: 'fact_check' },
      { status: 'SHIPPED',            label: 'En Camino',   icon: 'local_shipping' },
      { status: 'COMPLETED',          label: 'Entregado',   icon: 'done_all' },
    ];
  }

  reservationColumns: TableColumn[] = [
    { 
      key: 'id', 
      label: 'REF', 
      type: 'text', 
      transform: (r: Reservation) => this.getOrderReference(r),
      cssClass: () => 'text-[10px] font-black text-primary-500 dark:text-primary-400 uppercase tracking-tighter'
    },
    { 
      key: 'createdAt', 
      label: 'Registro', 
      type: 'date',
      subValue: (r: Reservation) => r.completedAt ? 'Entregado: ' + new Date(r.completedAt).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''
    },
    { 
      key: 'customerName', 
      label: 'Cliente', 
      type: 'link',
      cssClass: () => 'font-bold text-gray-900 dark:text-white text-sm',
      transform: (r: Reservation) => r.customerName,
      subValue: (r: Reservation) => r.customerPhone || '',
      onClick: (r: Reservation) => this.toggleUserFilter(r.customerEmail)
    },
    { 
      key: 'items', 
      label: 'Resumen', 
      type: 'text', 
      transform: (r: Reservation) => `${r.items.length} productos`,
      subValue: (r: Reservation) => r.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')
    },
    { 
      key: 'deliveryMethod', 
      label: 'Método', 
      type: 'text', 
      align: 'center',
      transform: (r: Reservation) => r.deliveryMethod === 'PICKUP' ? 'RECOGIDA' : 'ENVÍO',
      cssClass: (r: Reservation) => r.deliveryMethod === 'PICKUP' 
        ? 'text-[10px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-lg' 
        : 'text-[10px] font-black text-primary-600 bg-primary-50 dark:bg-primary-900/20 px-2 py-0.5 rounded-lg'
    },
    { key: 'total', label: 'Total', type: 'currency', align: 'right' },
    { 
      key: 'status', 
      label: 'Estado', 
      type: 'status', 
      align: 'center', 
      config: {
        getStatusClass: (status: string) => this.getStatusClass(status as ReservationStatus),
        translateStatus: (status: string) => this.translateStatus(status as ReservationStatus)
      }
    },
    { 
      key: 'actions', 
      label: 'Acciones', 
      type: 'actions', 
      align: 'center', 
      config: {
        actions: [
          { 
            type: 'confirm', 
            onClick: (r: Reservation) => this.confirmStatusUpdate(r, 'CONFIRMED'),
            visible: (r: Reservation) => r.status === 'PENDING'
          },
          { 
            type: 'prepare', 
            onClick: (r: Reservation) => this.confirmStatusUpdate(r, 'PREPARING'),
            label: 'Preparar',
            icon: 'inventory_2',
            visible: (r: Reservation) => r.status === 'CONFIRMED' && r.deliveryMethod === 'DELIVERY'
          },
          { 
            type: 'prepare', 
            onClick: (r: Reservation) => this.confirmStatusUpdate(r, 'READY_FOR_DELIVERY'),
            label: 'Listo p/ Despacho',
            icon: 'fact_check',
            visible: (r: Reservation) => r.status === 'PREPARING' && r.deliveryMethod === 'DELIVERY'
          },
          { 
            type: 'ship', 
            onClick: (r: Reservation) => this.confirmStatusUpdate(r, r.deliveryMethod === 'PICKUP' ? 'READY_FOR_PICKUP' : 'SHIPPED'),
            visible: (r: Reservation) => (r.status === 'READY_FOR_DELIVERY') || (r.status === 'CONFIRMED' && r.deliveryMethod === 'PICKUP')
          },
          { 
            type: 'complete', 
            onClick: (r: Reservation) => this.confirmStatusUpdate(r, 'COMPLETED'),
            visible: (r: Reservation) => r.status === 'SHIPPED' || r.status === 'READY_FOR_PICKUP'
          },
          { 
            type: 'complete', 
            onClick: (r: Reservation) => this.confirmDirectComplete(r),
            visible: (r: Reservation) => r.status !== 'COMPLETED' && r.status !== 'CANCELLED'
          },
          { 
            type: 'cancel', 
            onClick: (r: Reservation) => this.openCancelModal(r),
            visible: (r: Reservation) => ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_DELIVERY', 'SHIPPED', 'READY_FOR_PICKUP'].includes(r.status)
          }
        ]
      }
    }
  ];

  cancelledCount = signal(0);

  stats = signal<AdminStats | null>(null);
  showInsights = signal<boolean>(false);

  private scrollLockEffect = effect(() => {
    if (this.confirmService.isOpen()) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
  });

  filterOptions = [
    { value: 'ALL',       label: 'Todos' },
    { value: 'PENDING',   label: 'Pendientes' },
    { value: 'CONFIRMED', label: 'Confirmados' },
    { value: 'PREPARING', label: 'En Preparación' },
    { value: 'READY_FOR_DELIVERY', label: 'Listos Despacho' },
    { value: 'SHIPPED',   label: 'En Camino' },
    { value: 'READY_FOR_PICKUP', label: 'Listo para Recoger' },
    { value: 'COMPLETED', label: 'Completados' },
    { value: 'CANCELLED', label: 'Cancelados' },
  ];

  constructor() {
    // Handle same-route re-selections (user already on this page)
    toObservable(this.omniboxNav.selection).pipe(
      filter(sel => sel?.entityType === 'reservation'),
      takeUntilDestroyed()
    ).subscribe(sel => {
      this.searchQuery.set(sel!.id.toString());
      this.expandedId.set(sel!.id);
      this.applyFilter();
    });

    // Auto-refresh when admin notifications arrive
    effect(() => {
      const count = this.notificationService.adminUnreadCount();
      this.loadReservations();
    }, { allowSignalWrites: true });

    // Real-Time ⚡: Silent sync from SSE signals
    effect(() => {
      const update = this.notificationService.lastReservationUpdate();
      if (update) {
        console.log('⚡ AdminReservations: Silent sync (Reservations)', update.reason);
        this.loadReservations();
        this.loadStats();
      }
    }, { allowSignalWrites: true });

    effect(() => {
      const update = this.notificationService.lastCatalogUpdate();
      if (update) {
        console.log('⚡ AdminReservations: Silent sync (Catalog Context)', update.reason);
        this.loadReservations();
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit() {
    this.loadReservations();
    this.loadStats();

    // Handle selection from navigation (user came from another page via Omnibox)
    const sel = this.omniboxNav.selection();
    if (sel?.entityType === 'reservation') {
      this.omniboxNav.clearSelection();
      this.searchQuery.set(sel.id.toString());
      this.expandedId.set(sel.id);
      
      // applyFilter after data loads
      setTimeout(() => this.applyFilter(), 300);
    }
  }

  loadStats() {
    this.reservationService.getAdminStats().subscribe(data => {
      this.stats.set(data);
    });
  }

  toggleInsights() {
    this.showInsights.set(!this.showInsights());
  }


  getMaxDailyRevenue(): number {
    const s = this.stats();
    if (!s || !s.last7DaysRevenue) return 0;
    return Math.max(...s.last7DaysRevenue.map(d => d.revenue));
  }

  loadReservations() {
    this.loading.set(true);
    this.reservationService.getAllReservationsAdmin().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.cancelledCount.set(data.filter(r => r.status === 'CANCELLED').length);
        this.applyFilter();
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  setFilter(value: string) {
    this.statusFilter = value;
    this.applyFilter();
  }

  onTableSearch(term: string) {
    this.searchQuery.set(term);
    this.applyFilter();
  }

  applyFilter() {
    let result = this.reservations();
    
    // Status Filter
    if (this.statusFilter !== 'ALL') {
      result = result.filter(r => r.status === this.statusFilter);
    }

    // Delivery Method Filter (NEW)
    const delFilter = this.deliveryFilter();
    if (delFilter !== 'ALL') {
      result = result.filter(r => r.deliveryMethod === delFilter);
    }

    // Specific User Email Filter (NEW)
    const emailFilter = this.userEmailFilter();
    if (emailFilter) {
      result = result.filter(r => (r.customerEmail || '').toLowerCase() === emailFilter.toLowerCase());
    }

    // Integrated Search Filter (REF or Customer)
    const query = this.searchQuery().toLowerCase().trim();
    if (query) {
      result = result.filter(r => {
        const reference = this.getOrderReference(r).toLowerCase();
        const client = (r.customerName || '').toLowerCase();
        const email = (r.customerEmail || '').toLowerCase();
        const phone = (r.customerPhone || '').toLowerCase();
        return reference.includes(query) || 
               client.includes(query) || 
               email.includes(query) || 
               phone.includes(query) ||
               r.id?.toString().includes(query);
      });
    }

    // Date Filters
    const fromVal = this.dateFrom();
    if (fromVal) {
      const from = new Date(fromVal);
      from.setHours(0, 0, 0, 0);
      result = result.filter(r => r.createdAt ? new Date(r.createdAt) >= from : true);
    }

    const toVal = this.dateTo();
    if (toVal) {
      const to = new Date(toVal);
      to.setHours(23, 59, 59, 999);
      result = result.filter(r => r.createdAt ? new Date(r.createdAt) <= to : true);
    }

    this.filteredReservations.set(result);
  }

  resetFilters() {
    this.statusFilter = 'ALL';
    this.searchQuery.set('');
    this.dateFrom.set('');
    this.dateTo.set('');
    this.deliveryFilter.set('ALL');
    this.userEmailFilter.set(null);
    this.applyFilter();
  }

  setDeliveryFilter(val: 'ALL' | 'DELIVERY' | 'PICKUP') {
    this.deliveryFilter.set(val);
    this.applyFilter();
  }

  toggleUserFilter(email: string | undefined) {
    if (!email) return;
    if (this.userEmailFilter() === email) {
      this.userEmailFilter.set(null);
    } else {
      this.userEmailFilter.set(email);
    }
    this.applyFilter();
  }

  getOrderReference(res: Reservation | undefined): string {
    if (!res) return '---';
    if (res.reference) return res.reference;
    if (!res.id) return '---';
    return `BEL-${res.id.toString().padStart(6, '0')}`;
  }

  getBackendImageUrl(url: string | undefined): string {
    return this.utilsService.resolveImageUrl(url);
  }

  async confirmStatusUpdate(res: Reservation | undefined, status: string) {
    if (!res || !res.id) return;
    const reference = this.getOrderReference(res);

    const confirmed = await this.confirmService.confirm({
      title: 'Cambiar Estado',
      message: `¿Deseas cambiar el estado de la reserva ${reference} a: ${this.translateStatus(status)}?`,
      confirmText: 'Sí, Cambiar',
      cancelText: 'No, Mantener',
      isDanger: status === 'CANCELLED'
    });

    if (confirmed) {
      this.performStatusUpdate(res.id, status, reference);
    }
  }

  private performStatusUpdate(id: number, status: string, reference: string) {
    this.reservationService.updateReservationStatus(id, status as ReservationStatus).subscribe({
      next: () => {
        this.loadReservations();
        if (status === 'COMPLETED') {
          this.gamificationService.celebrate();
        }
        this.toastService.success(`Reserva ${reference} actualizada a: ${this.translateStatus(status)}`);
      },
      error: (err) => {
        const msg = err.error?.message || 'Error al actualizar el estado';
        this.toastService.error(msg);
      }
    });
  }

  countByStatus(status: string): number {
    return this.reservations().filter(r => r.status === status).length;
  }

  totalByStatus(status: string): number {
    return this.reservations()
      .filter(r => r.status === status)
      .reduce((acc, r) => acc + (r.total || 0), 0);
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'PENDING':   return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400';
      case 'CONFIRMED': return 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-400';
      case 'PREPARING': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400';
      case 'READY_FOR_DELIVERY': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400';
      case 'SHIPPED':   return 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-400';
      case 'READY_FOR_PICKUP': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400';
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
      case 'READY_FOR_DELIVERY': return 'Listo p/ Despacho';
      case 'SHIPPED':   return 'En Camino';
      case 'READY_FOR_PICKUP': return 'Listo para Recoger';
      case 'COMPLETED': return 'Completado';
      case 'CANCELLED': return 'Cancelado';
      default:          return status;
    }
  }

  async openCancelModal(res: Reservation | undefined) {
    if (!res || !res.id) return;
    const reference = this.getOrderReference(res);
    
    const confirmed = await this.confirmService.confirm({
      title: '¿Cancelar Reserva?',
      message: `Esta acción marcará la reserva ${reference} como cancelada.`,
      confirmText: 'Sí, Cancelar',
      isDanger: true
    });

    if (confirmed) {
      this.performStatusUpdate(res.id, 'CANCELLED', reference);
    }
  }

  async confirmDirectComplete(res: Reservation | undefined) {
    if (!res || !res.id) return;
    const reference = this.getOrderReference(res);
    
    const confirmed = await this.confirmService.confirm({
      title: 'Completar Venta Rápida',
      message: `¿Deseas marcar la reserva ${reference} como COMPLETADA directamente? Úsalo si el cliente ya pagó y recibió los productos.`,
      confirmText: 'Sí, Completar Venta',
      isDanger: false
    });

    if (confirmed) {
      this.performStatusUpdate(res.id, 'COMPLETED', reference);
    }
  }

  async openDeleteCancelledModal() {
    const confirmed = await this.confirmService.confirm({
      title: '¿Limpiar Canceladas?',
      message: `Se eliminarán ${this.cancelledCount()} reservas canceladas permanentemente.`,
      confirmText: 'Eliminar Todo',
      isDanger: true
    });

    if (confirmed) {
      this.reservationService.deleteAllCancelledReservations().subscribe({
        next: () => {
          this.loadReservations();
          this.toastService.success('Todas las reservas canceladas fueron eliminadas');
        },
        error: (err) => {
          const msg = err.error?.message || 'Error al eliminar reservas';
          this.toastService.error(msg);
        }
      });
    }
  }

  getOfferDetails(item: any): string {
    // 1. Try explicit offer details from snapshots
    if (item.offerTitle) {
      return `(${item.offerTitle})`;
    }
    
    // 2. Fallback to calculating the percentage/fixed diff from original price
    if (item.originalPrice && item.price && item.originalPrice > item.price) {
      const diff = item.originalPrice - item.price;
      const perc = Math.round((diff / item.originalPrice) * 100);
      
      // If it's a clean percentage (e.g. 5, 10, 15...), show it
      if (perc > 0 && perc % 5 === 0) {
        return `(-${perc}%)`;
      }
      
      // Otherwise show the absolute value
      const diffFormatted = diff.toLocaleString('es-CO');
      return `(-$${diffFormatted})`;
    }

    // 3. Fallback to old offerInfo if present
    if (item.offerInfo) {
      if (item.offerInfo.discountType === 'PERCENTAGE') {
        return `(-${item.offerInfo.discountValue}%)`;
      } else {
        return `(-$${item.offerInfo.discountValue})`;
      }
    }

    return '';
  }


  getItemProfit(item: any): number {
    return (item.price - (item.purchasePrice || 0)) * item.quantity;
  }

  getReservationProfit(res: Reservation): number {
    return (res.items || []).reduce((acc, item) => acc + this.getItemProfit(item), 0);
  }

  getReservationTotalCost(res: Reservation): number {
    return (res.items || []).reduce((acc, item) => acc + (item.purchasePrice || 0) * item.quantity, 0);
  }

  isItemOnOffer(item: any): boolean {
    // Check if it has a discount (price < originalPrice)
    const hasDiscount = item.originalPrice && item.price && item.price < item.originalPrice;
    
    // Check if it has offer snapshots (even if price is not strictly lower, though it should be)
    const hasOfferSnapshot = !!item.offerTitle || !!item.discountValue;
    
    // It's an offer if it has a discount OR offer snapshots OR old offerInfo
    return (hasDiscount && item.priceModified === true) || hasOfferSnapshot || !!item.offerInfo;
  }

  // Timeline Helpers
  getStatusProgress(res: Reservation): number {
    const isPickup = res.deliveryMethod === 'PICKUP';
    if (isPickup) {
      const steps = ['PENDING', 'CONFIRMED', 'READY_FOR_PICKUP', 'COMPLETED'];
      const idx = steps.indexOf(res.status);
      if (idx === -1) return 0;
      return idx * 33.33; // 4 steps: 0, 33, 66, 100
    }

    const steps = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_DELIVERY', 'SHIPPED', 'COMPLETED'];
    const idx = steps.indexOf(res.status);
    if (idx === -1) return 0;
    return idx * 20; // 6 steps: 0, 20, 40, 60, 80, 100
  }

  isStepActive(step: string, current: string): boolean {
    return step === current;
  }

  isStepPast(step: string, res: Reservation): boolean {
    const isPickup = res.deliveryMethod === 'PICKUP';
    const steps = isPickup 
      ? ['PENDING', 'CONFIRMED', 'READY_FOR_PICKUP', 'COMPLETED']
      : ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_DELIVERY', 'SHIPPED', 'COMPLETED'];
    return steps.indexOf(step) < steps.indexOf(res.status);
  }

  downloadPdf(res: Reservation) {
    if (!res.id) return;
    this.pdfLoadingId.set(res.id);
    this.reservationService.downloadReservationPdf(res.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Ticket_${this.getOrderReference(res)}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.pdfLoadingId.set(null);
        this.toastService.success('Ticket generado correctamente');
      },
      error: () => {
        this.pdfLoadingId.set(null);
        this.toastService.error('Error al generar el PDF');
      }
    });
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.loadReservations();
  }

  async bulkUpdateStatus(items: Reservation[], status: ReservationStatus) {
    let targetItems = items;
    
    // Filter applicable items per status
    if (status === ReservationStatus.CONFIRMED) {
      targetItems = items.filter(r => r.status === ReservationStatus.PENDING);
    } else if (status === ReservationStatus.PREPARING) {
      targetItems = items.filter(r => r.status === ReservationStatus.CONFIRMED && r.deliveryMethod === 'DELIVERY');
    } else if (status === ReservationStatus.SHIPPED) {
      targetItems = items.filter(r => r.status === ReservationStatus.READY_FOR_DELIVERY && r.deliveryMethod === 'DELIVERY');
    } else if (status === ReservationStatus.CANCELLED) {
      targetItems = items.filter(r => r.status !== ReservationStatus.COMPLETED && r.status !== ReservationStatus.CANCELLED);
    }

    if (targetItems.length === 0) return;

    const confirmed = await this.confirmService.confirm({
      title: '¿Procesar Lote?',
      message: `¿Estás seguro de que deseas cambiar el estado a "${this.translateStatus(status)}" para las ${targetItems.length} reservas seleccionadas?`,
      confirmText: 'Procesar',
      isDanger: status === ReservationStatus.CANCELLED
    });

    if (confirmed) {
      this.loading.set(true);
      const obs = targetItems.map(r => this.reservationService.updateReservationStatus(r.id!, status));
      forkJoin(obs).subscribe({
        next: () => {
          this.toastService.success(`${targetItems.length} reservas actualizadas correctamente`);
          this.loadReservations();
          this.table.clearSelection();
        },
        error: () => {
          this.toastService.error('Error al actualizar algunas reservas');
          this.loadReservations();
          this.loading.set(false);
        }
      });
    }
  }
}
