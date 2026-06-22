import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ReservationService } from '../../../../core/services/reservation.service';
import { ProductService } from '../../../../core/services/product.service';
import { GamificationService } from '../../../../core/services/gamification.service';
import { Reservation, ReservationItem } from '../../../../models/reservation.model';
import { UtilsService } from '../../../../core/services/utils.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { ToastService } from '../../../../core/services/toast.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { forkJoin, map } from 'rxjs';
import { effect } from '@angular/core';
import { AppSettingsService } from '../../../../core/services/app-settings.service';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppEmptyStateComponent } from '../../../../shared/components/app-empty-state/app-empty-state.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { AppPriceComponent } from '../../../../shared/components/app-price/app-price.component';

@Component({
  selector: 'app-user-reservations',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, AppButtonComponent, AppEmptyStateComponent, AppCurrencyPipe, AppPriceComponent],
  template: `
    <div class="max-w-[1440px] mx-auto px-4 lg:px-8 py-4 sm:py-8 animate-in fade-in duration-500 overflow-x-hidden">
      
      <!-- Header Row (Title & Search) -->
      <div class="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start mb-6 lg:mb-4 px-0 relative z-[70]">
         
         <!-- Left: Title Area -->
         <div class="w-full lg:w-80 shrink-0 px-4 relative lg:top-[84px] z-10">
            <div class="inline-flex items-center gap-3 px-3 py-1.5 rounded-2xl bg-primary-500/5 border border-primary-500/10 mb-5">
              <div class="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></div>
              <span class="text-[10px] font-black uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">Centro de Órdenes</span>
            </div>
            <h1 class="text-3xl md:text-4xl font-black text-gray-950 dark:text-white brand-font tracking-tight uppercase leading-[0.95]">
               <div class="flex items-center gap-3">
                  Mis <br> <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-sky-500">Órdenes</span>
                  <div class="relative group/help inline-block z-50">
                     <button class="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all shadow-sm">
                        <span class="material-icons-outlined text-base">help_outline</span>
                     </button>
                     <div class="absolute left-0 top-full mt-2 w-64 p-5 bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-800 opacity-0 invisible group-hover/help:opacity-100 group-hover/help:visible transition-all duration-300 z-[100] transform group-hover/help:translate-y-0 translate-y-2 whitespace-normal">
                        <div class="space-y-4 font-sans normal-case tracking-normal">
                           <div class="flex items-start gap-3">
                              <span class="material-icons-outlined text-lg text-primary-500">insights</span> 
                              <p class="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">Rastrea el estado de tus compras en tiempo real.</p>
                           </div>
                           <div class="flex items-start gap-3">
                              <span class="material-icons-outlined text-lg text-sky-500">touch_app</span> 
                              <p class="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">Haz clic para ver detalles y facturación.</p>
                           </div>
                        </div>
                        <div class="absolute -top-1.5 left-10 w-3 h-3 bg-white dark:bg-gray-900 border-t border-l border-gray-100 dark:border-gray-800 rotate-45"></div>
                     </div>
                  </div>
               </div>
            </h1>
         </div>

         <!-- Right: Search Bar -->
         <div class="flex-1 w-full min-w-0 mt-4 lg:mt-0 flex flex-col justify-end h-full pt-4 lg:pt-14">
            <div class="bg-white/90 dark:bg-gray-900/90 rounded-3xl sm:rounded-full p-1 sm:p-1.5 border border-transparent focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/20 shadow-xl flex items-center gap-2 sm:gap-3 transition-all duration-300">
               <div class="flex-1 relative group">
                  <span class="absolute left-6 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 group-focus-within:text-primary-500 transition-colors">search</span>
                  <input type="text" [ngModel]="searchQuery()" (ngModelChange)="searchQuery.set($event); applyFilter()"
                         placeholder="Buscar por referencia o producto..."
                         class="w-full h-12 pl-16 pr-6 bg-transparent border-none text-sm font-bold focus:ring-0 outline-none placeholder:text-gray-400 dark:text-white">
                  
                  <div class="absolute right-6 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200/50 dark:border-gray-700/50">
                     <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                     <span class="text-[9px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">{{ filteredReservations().length }} Órdenes</span>
                  </div>
               </div>
            </div>
         </div>
         
      </div>

      <!-- Layout Container (Body) -->
      <div class="flex flex-col lg:flex-row gap-10 items-start">

        <!-- SIDEBAR: Filters (Sticky on Desktop) -->
        <aside class="w-full lg:w-80 shrink-0 space-y-10 lg:sticky lg:top-10 z-[60] lg:mt-[88px]">

           <div class="bg-white/80 dark:bg-gray-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white dark:border-gray-800 shadow-2xl p-6 space-y-7">
              
              <div class="space-y-3">
                 <h4 class="text-[10px] font-black uppercase tracking-[0.25em] text-gray-400 px-1">Método de Entrega</h4>
                 <div class="grid grid-cols-3 gap-2">
                    <button *ngFor="let opt of deliveryFilterOptions" (click)="deliveryFilter = opt.value; applyFilter()"
                            class="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl transition-all border-2 text-[9px] xl:text-[10px] font-bold uppercase tracking-wider"
                            [class]="deliveryFilter === opt.value ? opt.activeClass : 'bg-transparent text-gray-400 border-gray-50 dark:border-gray-800/40 hover:border-primary-500/30'">
                       <span class="material-icons-outlined text-lg sm:text-xl">{{ opt.icon }}</span>
                       <span class="truncate w-full text-center">{{ opt.label === 'Todos' ? 'Todos' : (opt.label === 'Recogida' ? 'Local' : 'Envio') }}</span>
                    </button>
                 </div>
              </div>

              <div class="space-y-3">
                 <h4 class="text-[10px] font-black uppercase tracking-[0.25em] text-gray-400 px-1">Filtrar por Estado</h4>
                 <div class="grid grid-cols-2 gap-2">
                    <button *ngFor="let opt of filterOptions" (click)="statusFilter = opt.value; applyFilter()"
                            class="h-11 rounded-2xl px-3 text-[9px] xl:text-[10px] font-black uppercase tracking-wider transition-all border-2 flex items-center gap-2"
                            [class]="statusFilter === opt.value ? opt.activeClass : 'bg-transparent text-gray-400 border-gray-50 dark:border-gray-800/40 hover:border-primary-500/30'">
                       <div class="w-2 h-2 rounded-full shrink-0" [class]="statusFilter === opt.value ? 'bg-white' : getStatusDotColor(opt.value)"></div>
                       <span class="truncate">{{ opt.label }}</span>
                    </button>
                 </div>
              </div>

              <div class="space-y-3">
                 <h4 class="text-[10px] font-black uppercase tracking-[0.25em] text-gray-400 px-1">Rango de Tiempo</h4>
                 <div class="grid grid-cols-2 gap-2">
                    <div class="relative">
                       <input type="date" [(ngModel)]="dateFrom" (ngModelChange)="applyFilter()" 
                              class="w-full h-11 pl-10 pr-2 bg-gray-50/50 dark:bg-gray-800/40 border-none rounded-2xl text-[9px] xl:text-[10px] font-bold uppercase dark:text-white transition-all focus:ring-2 focus:ring-primary-500 outline-none">
                       <span class="absolute left-3.5 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 text-sm">calendar_today</span>
                    </div>
                    <div class="relative">
                       <input type="date" [(ngModel)]="dateTo" (ngModelChange)="applyFilter()" 
                              class="w-full h-11 pl-10 pr-2 bg-gray-50/50 dark:bg-gray-800/40 border-none rounded-2xl text-[9px] xl:text-[10px] font-bold uppercase dark:text-white transition-all focus:ring-2 focus:ring-primary-500 outline-none">
                       <span class="absolute left-3.5 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 text-sm">event</span>
                    </div>
                 </div>
              </div>

              <button (click)="resetFilters()" 
                      class="w-full h-12 rounded-2xl bg-rose-500/5 text-rose-500 text-[10px] xl:text-xs font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-rose-500 hover:text-white transition-all">
                <span class="material-icons-outlined text-base">refresh</span>
                Reiniciar Filtros
              </button>
           </div>
        </aside>

        <!-- MAIN CONTENT AREA -->
        <div class="flex-1 w-full min-w-0">
           
           <!-- MOBILE ONLY: Compact Stats -->
           <div class="lg:hidden flex items-center justify-between px-2 pb-2 mt-4">
              <h1 class="text-xl font-black text-gray-950 dark:text-white brand-font uppercase tracking-tighter">Mis Órdenes</h1>
              <span class="text-[9px] font-black text-primary-500 uppercase tracking-widest">{{ filteredReservations().length }} Órdenes</span>
           </div>

           <!-- Empty States (Global) -->
           <div *ngIf="!loading() && reservations().length === 0" class="pt-4 lg:pt-0 pb-10 lg:mt-[88px]">
              <app-empty-state icon="inventory_2" 
                               title="Sin pedidos registrados" 
                               description="Parece que aún no tienes reservas. ¡Explora nuestros productos y haz tu primera compra!" 
                               [showAction]="true" 
                               actionLabel="Ver Catálogo" 
                               actionLink="/catalog"></app-empty-state>
           </div>

           <!-- Empty Search Results -->
           <div *ngIf="!loading() && reservations().length > 0 && filteredReservations().length === 0" class="pt-4 lg:pt-0 pb-10 lg:mt-[88px]">
              <app-empty-state icon="search_off" 
                               title="Vaya, no encontramos nada" 
                               description="No hay coincidencias para tu búsqueda o filtros actuales. Intenta ajustar los términos o limpiar la selección." 
                               [showAction]="true" 
                               actionLabel="Limpiar Filtros" 
                               (actionClick)="resetFilters()"></app-empty-state>
           </div>

           <!-- ORDERS LIST -->
           <div *ngIf="!loading() && filteredReservations().length > 0" class="space-y-6 pb-20">
               <!-- Controls -->
               <div *ngIf="expandedReservations().size > 1" class="flex justify-end mb-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <button (click)="closeAll()" 
                          class="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-all text-[10px] font-black uppercase tracking-widest shadow-sm">
                     <span class="material-icons-outlined text-sm">unfold_less</span>
                     Cerrar Todas
                  </button>
               </div>
               
               <ng-container *ngFor="let res of filteredReservations(); let i = index">
                
                <!-- Date Group Separator -->
                <div *ngIf="shouldShowSeparator(i)" 
                     class="flex items-center gap-4 py-4 px-2">
                  <span class="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 whitespace-nowrap bg-gray-100 dark:bg-gray-800 px-5 py-2 rounded-full">
                    {{ getMonthGroup(res.createdAt) }}
                  </span>
                  <div class="h-px flex-1 bg-gray-100 dark:bg-gray-800/50"></div>
                </div>

                <!-- Order Card -->
                <div [id]="'res-' + res.id" 
                     class="reservation-card group bg-white/95 dark:bg-gray-900/80 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden transition-all duration-500 relative"
                     [ngClass]="getStatusCardClasses(res.status, isExpanded(res.id))">
                  
                  <div class="absolute left-0 top-0 bottom-0 w-1.5 transition-all duration-500" [class]="getStatusDotColor(res.status)"></div>
                  
                  <div (click)="toggleReservation(res.id)" class="px-6 sm:px-8 py-6 sm:py-7 cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                    <div class="flex items-center justify-between gap-6">
                      
                      <!-- Status Icon & Label -->
                       <div class="flex items-center gap-4 sm:gap-6 flex-none sm:flex-1 min-w-0">
                          <div class="w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center rounded-2xl bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-800 shadow-lg transition-transform duration-500 relative" [class]="getIconAccentColor(res.status)">
                             <span class="material-icons-outlined text-3xl">{{ getStatusIcon(res.status) }}</span>
                             <!-- Delivery Method mini -->
                             <div class="absolute -right-1.5 -top-1.5 w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shadow-lg border-2 border-white dark:border-gray-800 transition-all z-10"
                                  [ngClass]="res.deliveryMethod === 'PICKUP' ? 'bg-amber-500 text-white' : 'bg-primary-500 text-white'">
                                <span class="material-icons-outlined text-[14px] sm:text-base">{{ res.deliveryMethod === 'PICKUP' ? 'storefront' : 'local_shipping' }}</span>
                             </div>
                          </div>
                         
                          <div class="flex-1 min-w-0">
                             <div class="flex items-center gap-2 mb-2">
                                <div class="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 group/ref">
                                   <span class="text-[9px] sm:text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-wider whitespace-nowrap">REF: {{ getOrderReference(res) }}</span>
                                   <button (click)="copyToClipboard(getOrderReference(res), $event)" 
                                           class="material-icons-outlined text-[7px] sm:text-[8px] text-gray-400 hover:text-primary-500 transition-colors cursor-pointer"
                                           title="Copiar referencia">content_copy</button>
                                </div>
                             </div>
                             <h3 class="text-base sm:text-xl font-black text-gray-950 dark:text-white uppercase tracking-tight leading-none mb-2"> {{ translateStatus(res.status) }}</h3>
                             <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                <span class="material-icons-outlined text-sm">event</span>
                                <p class="text-[10px] sm:text-[11px] font-black uppercase tracking-wider">{{ res.createdAt | date:'d MMMM, y' }}</p>
                             </div>
                          </div>
                       </div>

                       <!-- Price Snapshot -->
                       <div class="flex items-center justify-end gap-3 sm:gap-6 flex-none w-auto shrink-0 text-right">
                          <div class="text-right">
                              <p class="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Total</p>
                              <app-price [value]="res.total" size="lg" align="end"></app-price>
                          </div>
                          <div class="hidden sm:flex w-10 h-10 items-center justify-center rounded-xl bg-gray-50/50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700/50 group-hover:bg-primary-500 group-hover:border-primary-500 group-hover:text-white transition-all duration-500 shrink-0 shadow-sm" [class.rotate-180]="isExpanded(res.id)">
                             <span class="material-icons-outlined text-xl">expand_more</span>
                          </div>
                      </div>
                    </div>
                  </div>

                  <div *ngIf="isExpanded(res.id)" class="p-6 md:p-8 bg-gray-50/40 dark:bg-gray-950/20 border-t border-gray-100 dark:border-gray-800/50 space-y-8">
                    
                    <!-- Internal Timeline (Full Width) -->
                    <div class="py-10 px-6 sm:px-12 bg-white dark:bg-gray-900/40 rounded-[2.5rem] border border-gray-100 dark:border-gray-800/60 shadow-inner relative overflow-hidden group/timeline">
                       <div class="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-transparent opacity-0 group-hover/timeline:opacity-100 transition-opacity duration-700"></div>
                       
                       <div class="relative">
                          <!-- The progress line -->
                          <div class="absolute top-[8px] h-1.5 bg-gray-100 dark:bg-gray-800/50 rounded-full"
                               [style.left.%]="100 / (getTimelineSteps(res).length * 2)"
                               [style.right.%]="100 / (getTimelineSteps(res).length * 2)">
                             <div class="h-full bg-primary-500 transition-all duration-1000 shadow-[0_0_15px_rgba(var(--primary-color),0.5)] rounded-full" 
                                  [style.width.%]="getStatusProgress(res.status, res)"></div>
                          </div>
                          
                          <!-- Stepper Container -->
                          <div class="flex items-start justify-between w-full relative z-10">
                             <div *ngFor="let step of getTimelineSteps(res)" class="flex-1 flex flex-col items-center group/step">
                                <div class="w-5 h-5 rounded-full ring-4 ring-white dark:ring-gray-950 shadow-md transition-all duration-700 relative mb-5 z-10" 
                                     [class]="getStepIndicatorClass(step.status, res)">
                                    <div *ngIf="res.status === step.status" class="w-full h-full rounded-full animate-ping bg-white/30"></div>
                                </div>
                                <span class="hidden sm:block text-[10px] font-black uppercase tracking-[0.15em] text-center leading-tight transition-all duration-500 px-1"
                                      [class]="res.status === step.status ? 'text-primary-500 dark:text-primary-400' : (isStepPast(step.status, res) ? 'text-gray-600 dark:text-gray-300' : 'text-gray-400 dark:text-gray-600 opacity-50')">
                                  {{ step.label }}
                                </span>
                             </div>
                          </div>
 
                          <!-- Mobile Current Status Label -->
                          <div class="sm:hidden flex flex-col items-center mt-6">
                             <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 shadow-sm animate-in fade-in zoom-in duration-500">
                                <span class="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></span>
                                <span class="text-[9px] font-black uppercase tracking-[0.2em] text-primary-500">
                                   {{ translateStatus(res.status) }}
                                </span>
                             </div>
                          </div>
                       </div>
                    </div>

                    <div *ngIf="(res.status === 'SHIPPED' || res.status === 'READY_FOR_PICKUP') && res.deliveryCode" 
                          class="p-6 bg-gradient-to-br from-indigo-700 to-purple-800 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
                        <div class="flex items-center gap-4 text-white">
                           <span class="material-icons-outlined text-3xl opacity-80">qr_code_2</span>
                           <div>
                              <h4 class="font-black uppercase tracking-[0.3em] text-[9px] opacity-80 mb-1">Código de Entrega</h4>
                              <p class="text-[8px] font-bold text-white/70 uppercase">Escanea o dictalo para recibir</p>
                           </div>
                        </div>
                        <div class="bg-white/10 backdrop-blur-md px-8 py-3 rounded-2xl border border-white/20"><span class="text-3xl font-black text-white tracking-[0.4em]">{{ res.deliveryCode }}</span></div>
                    </div>
 
                    <div class="space-y-4">
                       <h4 class="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400 px-2">Artículos del Pedido</h4>
                       <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div *ngFor="let item of (editingReservationId() === res.id ? tempItems() : res.items)" 
                               [routerLink]="editingReservationId() !== res.id && item.id ? ['/product/history', item.id] : null"
                               [class.cursor-pointer]="editingReservationId() !== res.id && item.id"
                               [class.md:col-span-2]="editingReservationId() === res.id"
                               class="flex items-center gap-3 sm:gap-4 p-3 bg-white dark:bg-gray-900/60 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-primary-500/30 hover:shadow-md transition-all duration-300 group/item overflow-hidden">
                            <div class="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-800 shrink-0 border border-gray-50 dark:border-gray-700/50">
                               <img [src]="item.imageUrl ? getBackendImageUrl(item.imageUrl) : ''" appImgFallback class="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500">
                            </div>

                            <div class="flex-1 min-w-0 pr-2">
                               <h5 class="text-[10px] sm:text-xs font-black uppercase tracking-tight text-gray-950 dark:text-white truncate mb-0.5">{{ item.productName }}</h5>
                               <div class="flex items-center gap-1">
                                  <app-price [value]="item.price" size="xs" align="start"></app-price>
                                  <span *ngIf="editingReservationId() !== res.id" class="text-primary-500 font-black text-[9px] uppercase">x{{ item.quantity }}</span>
                               </div>
                            </div>
                            <div *ngIf="editingReservationId() === res.id" class="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 shrink-0 scale-90 sm:scale-100 origin-right">
                               <button (click)="updateQuantity(item, -1)" class="w-7 h-7 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-500/10 transition-colors"><span class="material-icons-outlined text-xs">remove</span></button>
                               <span class="text-[10px] font-black min-w-[15px] text-center dark:text-white leading-none">{{ item.quantity }}</span>
                               <button (click)="updateQuantity(item, 1)" class="w-7 h-7 rounded-lg flex items-center justify-center text-emerald-500 hover:bg-emerald-500/10 transition-colors"><span class="material-icons-outlined text-xs">add</span></button>
                            </div>
                            <div class="text-right flex items-center gap-2 sm:gap-3 shrink-0">
                               <app-price [value]="item.price * item.quantity" size="sm" align="end"></app-price>
                               <button *ngIf="editingReservationId() === res.id" (click)="removeItem(item)" class="w-8 h-8 rounded-xl flex items-center justify-center text-rose-500 bg-rose-500/5 hover:bg-rose-500 hover:text-white transition-all"><span class="material-icons-outlined text-base">delete_outline</span></button>
                            </div>
                          </div>
                       </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                       <div class="p-6 bg-white dark:bg-gray-800/40 rounded-3xl border border-gray-100 dark:border-gray-700 space-y-5">
                          <!-- Status Header inside Card -->
                          <div class="flex items-center gap-4 pb-3 border-b border-gray-50 dark:border-gray-800">
                             <div class="w-10 h-10 rounded-xl flex items-center justify-center shadow-inner" [class]="res.deliveryMethod === 'PICKUP' ? 'bg-amber-500/10 text-amber-500' : 'bg-primary-500/10 text-primary-500'">
                                <span class="material-icons-outlined text-xl">{{ res.deliveryMethod === 'PICKUP' ? 'storefront' : 'local_shipping' }}</span>
                             </div>
                             <div>
                                <p class="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Método de Entrega</p>
                                <p class="text-[10px] font-black dark:text-white text-gray-950 uppercase">{{ res.deliveryMethod === 'PICKUP' ? 'Recogida en Local' : 'Envio a Domicilio' }}</p>
                             </div>
                          </div>

                          <!-- Organized Info -->
                          <div *ngIf="res.deliveryMethod === 'DELIVERY'" class="space-y-4">
                             <div class="flex items-start gap-4">
                                <span class="material-icons-outlined text-lg text-primary-500/40 mt-0.5">person_pin</span>
                                <div class="flex-1 min-w-0">
                                   <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Quién Recibe</p>
                                   <p class="text-[12px] sm:text-sm font-black text-gray-950 dark:text-white uppercase truncate">{{ res.receiverName || 'Cliente' }}</p>
                                   <p class="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400 font-bold tracking-tight">{{ res.receiverPhone }}</p>
                                </div>
                             </div>

                             <div class="flex items-start gap-4">
                                <span class="material-icons-outlined text-lg text-primary-500/40 mt-0.5">location_on</span>
                                <div class="flex-1 min-w-0">
                                    <div *ngIf="formatAddress(res.shippingAddress) as addr">
                                       <div class="flex items-center justify-between gap-3 mb-2">
                                          <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest">Dirección Exacta</p>
                                          <div *ngIf="addr.label" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary-500/10 border border-primary-500/20 shadow-sm">
                                             <span class="material-icons-outlined text-[10px] text-primary-500">label</span>
                                             <span class="text-[9px] font-black text-primary-600 dark:text-primary-400 uppercase tracking-widest truncate max-w-[100px]">{{ addr.label }}</span>
                                          </div>
                                       </div>
                                       <div class="space-y-1.5">
                                          <p class="text-[12px] sm:text-sm font-black text-gray-950 dark:text-white leading-snug">{{ addr.details }}</p>
                                          <p *ngIf="res.neighborhood && !res.shippingAddress?.includes(res.neighborhood)" class="text-[10px] sm:text-[11px] text-primary-500 font-black uppercase mt-1.5 tracking-tight">Barrio: {{ res.neighborhood }}</p>
                                       </div>
                                    </div>
                                </div>
                             </div>
                          </div>

                          <!-- Pickup Info Alternative -->
                          <div *ngIf="res.deliveryMethod === 'PICKUP'" class="mt-2 p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl relative overflow-hidden shadow-inner">
                              <div class="absolute top-0 right-0 w-24 h-24 bg-amber-500/20 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl pointer-events-none"></div>
                              <div class="flex items-start gap-3.5 relative z-10">
                                 <div class="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0 shadow-sm border border-amber-500/10">
                                     <span class="material-icons-outlined text-[16px] text-amber-500">assignment_turned_in</span>
                                 </div>
                                 <div class="flex-1 min-w-0 pt-0.5">
                                    <p class="text-[8px] font-black text-amber-500/80 uppercase tracking-widest mb-1.5">Instrucciones de Retiro</p>
                                    <p class="text-[10px] font-bold text-amber-900 dark:text-amber-100 leading-snug">Presenta tu ID y el código de entrega en caja. Te estaremos esperando.</p>
                                 </div>
                              </div>
                           </div>
                        </div>

                        <div class="p-6 md:p-8 bg-gray-950 dark:bg-gray-800/40 rounded-[2.2rem] border border-white/5 flex flex-col gap-6 shadow-2xl relative overflow-hidden">
                           <div class="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent pointer-events-none"></div>
                           
                           <!-- technical breakdown (TEXTOS ARRIBA) -->
                           <div class="w-full flex flex-col sm:flex-row flex-wrap gap-4 lg:gap-5 relative z-10 px-0 sm:px-2">
                              
                              <div class="flex-1 min-w-[200px] flex items-center justify-between gap-4 px-4 py-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.05] shadow-sm">
                                 <div class="flex items-center gap-2.5">
                                    <div class="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 shrink-0">
                                       <span class="material-icons-outlined text-[15px]">receipt_long</span>
                                    </div>
                                    <span class="text-[9px] font-black text-gray-400 uppercase tracking-[0.15em] whitespace-nowrap">Subtotal</span>
                                 </div>
                                 <app-price [value]="res.total - (res.shippingCost || 0) - (res.taxAmount || 0)" size="sm" colorClass="text-white font-black" align="end"></app-price>
                              </div>

                              <div *ngIf="(res.taxAmount || 0) > 0" class="flex-1 min-w-[200px] flex items-center justify-between gap-4 px-4 py-3.5 rounded-2xl bg-emerald-500/[0.03] border border-emerald-500/[0.1] shadow-sm">
                                 <div class="flex items-center gap-2.5">
                                    <div class="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                                       <span class="material-icons-outlined text-[15px]">account_balance</span>
                                    </div>
                                    <span class="text-[9px] font-black text-emerald-400/80 uppercase tracking-[0.15em] whitespace-nowrap">Iva Aplicado</span>
                                 </div>
                                 <app-price [value]="res.taxAmount || 0" size="sm" colorClass="text-emerald-400 font-black" align="end"></app-price>
                              </div>

                              <div class="flex-1 min-w-[200px] flex items-center justify-between gap-4 px-4 py-3.5 rounded-2xl bg-blue-500/[0.03] border border-blue-500/[0.1] shadow-sm">
                                 <div class="flex items-center gap-2.5">
                                    <div class="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
                                       <span class="material-icons-outlined text-[15px]">local_shipping</span>
                                    </div>
                                    <span class="text-[9px] font-black text-blue-400/80 uppercase tracking-[0.15em] whitespace-nowrap">Costo Envío</span>
                                 </div>
                                 <app-price *ngIf="(res.shippingCost || 0) > 0" [value]="res.shippingCost || 0" size="sm" colorClass="text-white font-black" align="end"></app-price>
                                 <span class="text-[13px] font-black uppercase text-emerald-400 tracking-widest" *ngIf="(res.shippingCost || 0) <= 0">Gratis</span>
                              </div>

                           </div>

                           <!-- Hero Box (TOTAL REDISEÑADO: Texto arriba, Monto alineado a la derecha) -->
                           <div class="w-full px-7 py-6 bg-white/5 rounded-[1.8rem] border border-white/10 flex flex-col relative z-10 shadow-inner mt-2 min-h-[100px]">
                              <p class="text-[8px] sm:text-[9px] font-black text-white/30 uppercase tracking-[0.4em] mb-0 leading-none">Total</p>
                              <div class="flex-1 flex items-center justify-end -mt-2">
                                 <app-price [value]="res.total" size="xl" colorClass="text-white font-black" align="end"></app-price>
                              </div>
                           </div>
                        </div>
                    </div>

                     <div class="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-8 pt-8 border-t border-gray-100 dark:border-gray-800/40">
                        <!-- Primary Actions (Stacked on Mobile, Row on Desktop) -->
                        <div class="grid grid-cols-1 sm:flex sm:items-center gap-3 sm:gap-4 flex-1">
                           <app-button *ngIf="res.status === 'PENDING' && res.deliveryMethod !== 'PICKUP' && editingReservationId() !== res.id" 
                                       (click)="payWithMercadoPago(res.id!)" 
                                       label="Proceder al Pago" 
                                       icon="payments" 
                                       variant="primary" 
                                       size="lg"
                                       [loading]="loading()"
                                       [fullWidth]="true"
                                       class="sm:!w-auto"></app-button>
                           
                           <app-button (click)="downloadPdf(res.id!)" 
                                       label="Factura" 
                                       icon="download" 
                                       variant="outline" 
                                       size="lg"
                                       [fullWidth]="true"
                                       class="sm:!w-auto"></app-button>
                        </div>
 
                        <!-- Secondary Actions (Grouped Tool Icons) -->
                        <div class="flex items-center justify-center sm:justify-end gap-3 px-2">
                           <app-button *ngIf="res.status === 'PENDING' && editingReservationId() !== res.id" 
                                       (click)="confirmFullCancellation(res.id!)" 
                                       icon="cancel" 
                                       variant="danger-outline" 
                                       size="md"
                                       shape="circle"
                                       class="!border-rose-500/20"></app-button>
                           
                           <app-button *ngIf="res.status === 'PENDING' && editingReservationId() !== res.id" 
                                       (click)="startEditing(res)" 
                                       icon="edit" 
                                       variant="secondary" 
                                       size="md"
                                       shape="circle"></app-button>
                        </div>
                     </div>

                    <div *ngIf="editingReservationId() === res.id" class="p-6 bg-primary-500 rounded-3xl flex items-center justify-between gap-6 shadow-2xl">
                       <div class="flex items-center gap-4 text-white">
                          <span class="material-icons-outlined text-3xl">edit_document</span>
                          <p class="text-[10px] font-black uppercase tracking-widest opacity-80">Modificando Pedido</p>
                       </div>
                       <div class="flex items-center gap-3">
                          <button (click)="cancelEditing()" [disabled]="loading()" class="h-12 px-8 text-white font-black text-[10px] uppercase disabled:opacity-50">Descartar</button>
                          <button (click)="saveChanges()" [disabled]="loading()" class="h-12 px-10 bg-white text-primary-600 font-black text-[10px] uppercase rounded-2xl disabled:opacity-50">Guardar</button>
                       </div>
                    </div>
                  </div>
                </div>
              </ng-container>


           </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    :host { display: block; background: transparent; min-height: 100vh; }
    .brand-font { font-family: 'Outfit', sans-serif; }
    
    .reservation-card {
      transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
    }

    button { outline: none !important; }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-in { animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    .sticky { 
      position: sticky;
      top: 1rem;
      z-index: 40;
    }

    .reservation-card:hover { transform: translateY(-4px); }
  `]
})
export class UserReservationsComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private productService = inject(ProductService);
  private utilsService = inject(UtilsService);
  private route = inject(ActivatedRoute);
  private gamificationService = inject(GamificationService);
  private confirmService = inject(ConfirmService);
  private toastService = inject(ToastService);
  private appSettingsService = inject(AppSettingsService);

  reservations = signal<Reservation[]>([]);
  filteredReservations = signal<Reservation[]>([]);
  loading = signal(true);

  // Filter state
  statusFilter = 'ALL';
  dateFrom = '';
  dateTo = '';
  searchQuery = signal('');
  showFiltersModal = signal(false);

  filterOptions = [
    { value: 'ALL', label: 'Todos', activeClass: 'bg-gray-950 dark:bg-white border-gray-950 dark:border-white text-white dark:text-gray-950 shadow-md shadow-gray-900/20 dark:shadow-white/10' },
    { value: 'PENDING', label: 'Pendientes', activeClass: 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/20' },
    { value: 'CONFIRMED', label: 'Confirmados', activeClass: 'bg-sky-500 border-sky-500 text-white shadow-md shadow-sky-500/20' },
    { value: 'PREPARING', label: 'Preparación', activeClass: 'bg-indigo-500 border-indigo-500 text-white shadow-md shadow-indigo-500/20' },
    { value: 'SHIPPED', label: 'Camino', activeClass: 'bg-purple-500 border-purple-500 text-white shadow-md shadow-purple-500/20' },
    { value: 'COMPLETED', label: 'Entregados', activeClass: 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20' },
    { value: 'CANCELLED', label: 'Cancelados', activeClass: 'bg-rose-500 border-rose-500 text-white shadow-md shadow-rose-500/20' },
  ];

  deliveryFilter = 'ALL';
  deliveryFilterOptions = [
    { value: 'ALL', label: 'Todos', icon: 'all_inclusive', activeClass: 'bg-gray-950 dark:bg-white border-gray-950 dark:border-white text-white dark:text-gray-950 shadow-md shadow-gray-900/20 dark:shadow-white/10' },
    { value: 'PICKUP', label: 'Recogida', icon: 'storefront', activeClass: 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/20' },
    { value: 'DELIVERY', label: 'Envío', icon: 'local_shipping', activeClass: 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/20' },
  ];

  // Editing State
  editingReservationId = signal<number | null>(null);
  tempItems = signal<any[]>([]);

  // Expansion State
  expandedReservations = signal<Set<number>>(new Set());

  notificationService = inject(NotificationService);

  constructor() {
    effect(() => {
      // 🛡️ Sincronización Proactiva: Escucha notificaciones del cliente (Órdenes, Éxito, Info).
      // Si llega una nueva notificación relevante, refrescamos la lista de reservas.
      const notifs = this.notificationService.clientNotifications();
      const hasOrderRelated = notifs.some(n => 
        (n.category === 'ORDER' || n.category === 'SUCCESS' || n.category === 'INFO') && 
        n.isRead === false
      );

      if (hasOrderRelated && !this.editingReservationId()) {
        console.log('📦 Reservation Sync Triggered by notification');
        this.fetchReservations(true); // Refresco silencioso
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit() {
    this.fetchReservations();
    this.route.queryParams.subscribe(params => {
      if (params['status'] === 'approved') {
        setTimeout(() => this.gamificationService.celebrate(), 600);
      }
    });
  }

  toggleReservation(id: number | undefined) {
    if (id === undefined) return;
    const current = new Set(this.expandedReservations());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
    }
    this.expandedReservations.set(current);
  }

  closeAll() {
    this.expandedReservations.set(new Set());
    this.editingReservationId.set(null);
  }

  getTimelineSteps(res: Reservation) {
    const isPickup = res.deliveryMethod === 'PICKUP';
    if (isPickup) {
      return [
        { status: 'PENDING', label: 'Nueva', icon: 'watch_later' },
        { status: 'CONFIRMED', label: 'Confirmada', icon: 'verified' },
        { status: 'READY_FOR_PICKUP', label: 'LISTO', icon: 'storefront' },
        { status: 'COMPLETED', label: 'Entregada', icon: 'task_alt' }
      ];
    }
    return [
      { status: 'PENDING', label: 'Nueva', icon: 'watch_later' },
      { status: 'CONFIRMED', label: 'Confirmada', icon: 'verified' },
      { status: 'PREPARING', label: 'Preparación', icon: 'inventory_2' },
      { status: 'READY_FOR_DELIVERY', label: 'Listo', icon: 'fact_check' },
      { status: 'SHIPPED', label: 'Enviado', icon: 'local_shipping' },
      { status: 'COMPLETED', label: 'Entregada', icon: 'task_alt' }
    ];
  }

  isExpanded(id: number | undefined): boolean {
    return id !== undefined && (this.expandedReservations().has(id) || this.editingReservationId() === id);
  }

  getOrderReference(res: Reservation | undefined): string {
    if (!res) return '---';
    if (res.reference) return res.reference;
    if (!res.id) return '---';
    
    // Dynamic prefix based on store name
    const settings = this.appSettingsService.settings();
    const prefix = settings?.storeName 
      ? settings.storeName.substring(0, 3).toUpperCase() 
      : 'BEL';
      
    return `${prefix}-${res.id.toString().padStart(6, '0')}`;
  }

  getTotalItems(items: ReservationItem[] | undefined): number {
    if (!items) return 0;
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }

  copyToClipboard(text: string, event: MouseEvent) {
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    
    navigator.clipboard.writeText(text).then(() => {
      this.toastService.success('Copiado');
      if (target) {
        const originalIcon = target.innerHTML;
        target.innerHTML = 'done';
        setTimeout(() => target.innerHTML = originalIcon, 2000);
      }
    });
  }

  formatAddress(address: string | undefined): { label?: string, details: string } {
    if (!address) return { details: 'No especificada' };
    
    // 1. Remove the redundant "- Recibe: ..." and "- Telf: ..." parts
    let base = address.split(' - Recibe:')[0].split(' - Telf:')[0].trim();
    
    // 2. Separate Label from Details (assuming "LABEL - Details")
    if (base.includes(' - ')) {
      const parts = base.split(' - ');
      const label = parts[0].trim();
      const details = parts.slice(1).join(' - ').trim();
      // If label is too long, it's probably not a label, just part of the address
      if (label.length < 20) {
        return { label, details };
      }
    }
    
    return { details: base };
  }

  cleanAddress(address: string | undefined): string {
    return this.formatAddress(address).details;
  }

  fetchReservations(silent: boolean = false) {
    if (!silent) this.loading.set(true);
    this.reservationService.getMyReservations().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.applyFilter();

        // Handle direct deep-linking from notifications via Reference
        const targetRef = this.route.snapshot.queryParams['ref'];
        if (targetRef) {
          const matched = data.find(r =>
            (r.reference && r.reference.toUpperCase() === targetRef.toUpperCase()) ||
            (r.id && r.id.toString() === targetRef) ||
            (this.getOrderReference(r).toUpperCase() === targetRef.toUpperCase())
          );

          if (matched && matched.id) {
            // 1. Expand it
            this.expandedReservations.set(new Set([matched.id]));

            // 2. Scroll to it professionally after DOM is ready
            setTimeout(() => {
              const element = document.getElementById('res-' + matched.id);
              if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 400);
          }
        }

        if (!silent) this.loading.set(false);
      },
      error: () => {
         if (!silent) this.loading.set(false);
      }
    });
  }

  applyFilter() {
    let result = this.reservations();

    if (this.statusFilter !== 'ALL') {
      result = result.filter(r => r.status === this.statusFilter);
    }

    if (this.deliveryFilter !== 'ALL') {
      result = result.filter(r => r.deliveryMethod === this.deliveryFilter);
    }

    if (this.dateFrom) {
      const from = new Date(this.dateFrom);
      from.setHours(0, 0, 0, 0);
      result = result.filter(r => r.createdAt ? new Date(r.createdAt) >= from : true);
    }
    if (this.dateTo) {
      const to = new Date(this.dateTo);
      to.setHours(23, 59, 59, 999);
      result = result.filter(r => r.createdAt ? new Date(r.createdAt) <= to : true);
    }

    const query = this.searchQuery().toLowerCase().trim();
    if (query) {
      result = result.filter(r => {
        const reference = this.getOrderReference(r).toLowerCase();
        const combined = `${r.id?.toString() || ''} ${reference}`.toLowerCase();
        // Robust ID extraction (e.g., #123, Reserva 123, Pedido 10, or just 123)
        const idMatch = combined.match(/(?:#|reserva|pedido)\s*(\d+)/i) || combined.match(/\b(\d{1,6})\b/);
        const extractedId = idMatch ? idMatch[1] : null;

        const idMatches = (extractedId && extractedId.includes(query)) || combined.includes(query);
        const productMatches = r.items.some(item =>
          item.productName?.toLowerCase().includes(query)
        );
        return idMatches || productMatches;
      });
    }

    this.filteredReservations.set(result);
  }

  resetFilters() {
    this.statusFilter = 'ALL';
    this.deliveryFilter = 'ALL';
    this.dateFrom = '';
    this.dateTo = '';
    this.searchQuery.set('');
    this.applyFilter();
  }

  shouldShowSeparator(index: number): boolean {
    if (index === 0) return true;
    const current = this.filteredReservations()[index];
    const previous = this.filteredReservations()[index - 1];
    if (!current.createdAt || !previous.createdAt) return false;

    const currDate = new Date(current.createdAt);
    const prevDate = new Date(previous.createdAt);

    return currDate.getMonth() !== prevDate.getMonth() || currDate.getFullYear() !== prevDate.getFullYear();
  }

  getMonthGroup(dateStr: string | undefined): string {
    if (!dateStr) return 'Fecha Desconocida';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
  }

  startEditing(reservation: Reservation) {
    this.editingReservationId.set(reservation.id || null);
    this.loading.set(true);

    const items = JSON.parse(JSON.stringify(reservation.items));
    const productRequests = items.map((item: any) =>
      this.productService.getProductById(item.productId).pipe(
        map(product => ({ item, product }))
      )
    );

    if (productRequests.length === 0) {
      this.tempItems.set([]);
      this.loading.set(false);
      return;
    }

    forkJoin(productRequests).subscribe({
      next: (results: any) => {
        (results as any[]).forEach(({ item, product }) => {
          const activeOffer = product.activeOffer;
          const currentPrice = (activeOffer && activeOffer.minQuantity !== undefined && item.quantity >= activeOffer.minQuantity)
            ? product.discountedPrice
            : product.price;

          if (item.price !== currentPrice) {
            item.price = currentPrice;
            item.originalPrice = product.price;
            item.priceModified = !!(activeOffer && activeOffer.minQuantity !== undefined && item.quantity >= activeOffer.minQuantity);
            item.priceChanged = true;
          }
        });
        this.tempItems.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.tempItems.set(items);
        this.loading.set(false);
      }
    });
  }

  cancelEditing() {
    this.editingReservationId.set(null);
    this.tempItems.set([]);
  }

  updateQuantity(item: any, delta: number) {
    const newQty = item.quantity + delta;
    if (newQty > 0) {
      item.quantity = newQty;
      this.productService.getProductById(item.productId).subscribe(product => {
        const activeOffer = product.activeOffer;
        const currentPrice = (activeOffer && activeOffer.minQuantity !== undefined && item.quantity >= activeOffer.minQuantity)
          ? product.discountedPrice : product.price;

        if (item.price !== currentPrice) {
          item.price = currentPrice;
          item.priceModified = !!(activeOffer && activeOffer.minQuantity !== undefined && item.quantity >= activeOffer.minQuantity);
          item.priceChanged = true;
        }
        this.tempItems.set([...this.tempItems()]);
      });
    }
  }

  removeItem(item: any) {
    this.tempItems.set(this.tempItems().filter(i => i !== item));
  }

  saveChanges() {
    const id = this.editingReservationId();
    if (!id) return;

    const updatedData: Partial<Reservation> = {
      items: this.tempItems()
    };

    this.loading.set(true);
    this.reservationService.updateReservation(id, updatedData).subscribe({
      next: () => {
        this.loading.set(false);
        this.toastService.success('Pedido actualizado');
        this.cancelEditing();
        this.fetchReservations();
      },
      error: (err) => {
        this.loading.set(false);
        this.toastService.error(err.error?.message || 'Error al actualizar');
      }
    });
  }

  async confirmFullCancellation(id: number | undefined) {
    if (!id) return;

    const confirmed = await this.confirmService.confirm({
      title: 'Cancelar Pedido',
      message: '¿Seguro que deseas cancelar este pedido?',
      confirmText: 'Sí, cancelar',
      cancelText: 'No',
      isDanger: true
    });

    if (confirmed) {
      this.reservationService.cancelReservation(id).subscribe({
        next: () => {
          this.toastService.success('Pedido cancelado');
          this.cancelEditing();
          this.fetchReservations();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Error al cancelar');
        }
      });
    }
  }

  downloadPdf(id: number) {
    const res = this.reservations().find(r => r.id === id);
    this.reservationService.downloadReservationPdf(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const settings = this.appSettingsService.settings();
        const storeName = settings?.storeName ? settings.storeName.replace(/\s+/g, '_') : 'BelMarket';
        const reference = this.getOrderReference(res);
        const date = new Date().toISOString().split('T')[0];
        a.download = `${storeName}_${reference}_${date}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => this.toastService.error('Error al descargar PDF')
    });
  }

  payWithMercadoPago(id: number) {
    this.loading.set(true);
    this.reservationService.createPaymentPreference(id).subscribe({
      next: (initUrl) => {
        // Eliminamos comillas dobles si el backend lo serializa como JSON string
        const cleanUrl = initUrl.replace(/^"|"$/g, '');
        window.location.href = cleanUrl;
      },
      error: (err) => {
        this.loading.set(false);
        this.toastService.error(err.error?.message || 'Error con MercadoPago');
      }
    });
  }


  getStatusCardClasses(status: string, expanded: boolean): string {
    if (!expanded) return '';

    switch (status) {
      case 'PENDING': return 'ring-2 ring-amber-500/20 shadow-amber-500/5';
      case 'CONFIRMED': return 'ring-2 ring-sky-500/20 shadow-sky-500/5';
      case 'PREPARING': return 'ring-2 ring-indigo-500/20 shadow-indigo-500/5';
      case 'READY_FOR_DELIVERY': return 'ring-2 ring-indigo-500/20 shadow-indigo-500/5';
      case 'SHIPPED': return 'ring-2 ring-purple-500/20 shadow-purple-500/5';
      case 'READY_FOR_PICKUP': return 'ring-2 ring-amber-500/20 shadow-amber-500/5';
      case 'COMPLETED': return 'ring-2 ring-emerald-500/20 shadow-emerald-500/5';
      case 'CANCELLED': return 'ring-2 ring-rose-500/20 shadow-rose-500/5';
      default: return 'ring-2 ring-gray-400/20 shadow-gray-400/5';
    }
  }

  getIconAccentColor(status: string) {
    switch (status) {
      case 'PENDING': return 'border-amber-100 text-amber-500 bg-amber-50/50';
      case 'CONFIRMED': return 'border-sky-100 text-sky-500 bg-sky-50/50';
      case 'PREPARING': return 'border-indigo-100 text-indigo-500 bg-indigo-50/50';
      case 'READY_FOR_DELIVERY': return 'border-indigo-100 text-indigo-500 bg-indigo-50/50';
      case 'SHIPPED': return 'border-purple-100 text-purple-500 bg-purple-50/50';
      case 'READY_FOR_PICKUP': return 'border-amber-100 text-amber-500 bg-amber-50/50';
      case 'COMPLETED': return 'border-emerald-100 text-emerald-500 bg-emerald-50/50';
      case 'CANCELLED': return 'border-rose-100 text-rose-500 bg-rose-50/50';
      default: return 'border-gray-100 text-gray-400 bg-gray-50/50';
    }
  }

  getCurrentStepIndex(status: string, res: Reservation): number {
    const steps = this.getTimelineSteps(res);
    const index = steps.findIndex(s => s.status === status);
    return index !== -1 ? index : (status === 'CANCELLED' ? -1 : 0);
  }

  getStatusProgress(status: string, res: Reservation): number {
    if (status === 'CANCELLED') return 0;
    const steps = this.getTimelineSteps(res);
    const index = steps.findIndex(s => s.status === status);
    if (index <= 0) return 0;
    if (index === steps.length - 1) return 100;
    return (index / (steps.length - 1)) * 100;
  }

  isStepPast(stepStatus: string, res: Reservation): boolean {
    const steps = this.getTimelineSteps(res);
    const currentIndex = steps.findIndex(s => s.status === res.status);
    const stepIndex = steps.findIndex(s => s.status === stepStatus);
    return currentIndex > stepIndex;
  }

  getStepIndicatorClass(stepStatus: string, res: Reservation) {
    if (res.status === stepStatus) return 'bg-primary-500 ring-4 ring-primary-500/20 border-white dark:border-gray-950 border-2';
    if (this.isStepPast(stepStatus, res)) return 'bg-primary-400 dark:bg-primary-600 border-none';
    return 'bg-gray-200 dark:bg-gray-800 border-none';
  }

  getStepTextSimpleClass(stepStatus: string, res: Reservation) {
    if (res.status === stepStatus) return 'text-primary-600 dark:text-primary-400 font-bold';
    if (this.isStepPast(stepStatus, res)) return 'text-gray-500 dark:text-gray-400';
    return 'text-gray-300 dark:text-gray-700';
  }

  translateStatus(status: string): string {
    switch (status) {
      case 'PENDING': return 'Pendiente';
      case 'CONFIRMED': return 'Confirmado';
      case 'PREPARING': return 'Preparación';
      case 'READY_FOR_DELIVERY': return 'Preparación';
      case 'SHIPPED': return 'Camino';
      case 'READY_FOR_PICKUP': return 'Listo para Recoger';
      case 'COMPLETED': return 'Entregado';
      case 'CANCELLED': return 'Cancelado';
      default: return status;
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'PENDING': return 'watch_later';
      case 'CONFIRMED': return 'verified';
      case 'PREPARING': return 'inventory_2';
      case 'READY_FOR_DELIVERY': return 'fact_check';
      case 'SHIPPED': return 'local_shipping';
      case 'READY_FOR_PICKUP': return 'storefront';
      case 'COMPLETED': return 'task_alt';
      case 'CANCELLED': return 'block';
      default: return 'help_outline';
    }
  }

  getStatusDotColor(status: string): string {
    switch (status) {
      case 'PENDING': return 'bg-amber-500';
      case 'CONFIRMED': return 'bg-sky-500';
      case 'PREPARING': return 'bg-indigo-500';
      case 'READY_FOR_DELIVERY': return 'bg-indigo-500';
      case 'SHIPPED': return 'bg-purple-500';
      case 'READY_FOR_PICKUP': return 'bg-amber-500';
      case 'COMPLETED': return 'bg-emerald-500';
      case 'CANCELLED': return 'bg-rose-500';
      default: return 'bg-gray-400';
    }
  }

  getBackendImageUrl(imageUrl: string): string {
    return this.utilsService.resolveImageUrl(imageUrl);
  }
}

