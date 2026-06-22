import { Component, OnInit, inject, signal, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { MecatronicService, MecatronicDashboard } from '../../services/mecatronic.service';
import { animate, style, transition, trigger, query, stagger } from '@angular/animations';
import { DeviceSetupWizardComponent } from '../../components/device-setup-wizard/device-setup-wizard.component';
import { ExternalDeviceModalComponent } from '../../components/external-device-modal/external-device-modal.component';
import { NotificationService } from '../../../../core/services/notification.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-my-devices',
  standalone: true,
  imports: [CommonModule, RouterLink, DeviceSetupWizardComponent, ExternalDeviceModalComponent],
  template: `
    <div class="min-h-[70vh] pt-10 pb-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-sans relative overflow-x-hidden">

      <!-- Decorative ambient glows -->
      <div class="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary-500/8 dark:bg-primary-500/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      <div class="absolute top-40 right-1/4 w-[400px] h-[400px] bg-indigo-500/8 dark:bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>

      <!-- ─── Page Header ─────────────────────────────────────── -->
      <div class="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-8 border-b border-subtle relative">
        <div class="flex items-start gap-4">
          <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-primary-500/25 text-white shrink-0 relative overflow-hidden group">
             <div class="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
             <span class="material-icons-outlined text-3xl transform transition-transform group-hover:scale-110 duration-300">developer_board</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-[0.35em] mb-1.5 text-primary-600 dark:text-primary-400">BelMarket IoT</p>
            <h1 class="text-3xl md:text-4xl font-black tracking-tight leading-tight text-slate-900 dark:text-white">
              Mis Dispositivos
            </h1>
            <p class="text-sm font-medium mt-1.5 text-slate-500 dark:text-slate-400 max-w-[38ch]">
              Ecosistema de hardware inteligente en tiempo real.
            </p>
          </div>
        </div>

        <!-- Stats Chips + Action -->
        <div class="flex items-center gap-2.5 flex-wrap self-start sm:self-center shrink-0">
          <div class="flex items-center gap-2 px-4 h-11 rounded-2xl bg-white/60 dark:bg-white/5 border border-subtle backdrop-blur-sm shadow-sm">
            <span class="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]"></span>
            <span class="text-sm font-black text-main dark:text-white">{{ totalCount() }}</span>
            <span class="text-[10px] font-bold text-muted uppercase tracking-wider">Total</span>
          </div>
          <div class="flex items-center gap-2 px-4 h-11 rounded-2xl bg-white/60 dark:bg-white/5 border border-subtle backdrop-blur-sm shadow-sm" *ngIf="pendingCount() > 0">
            <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <span class="text-sm font-black text-amber-600 dark:text-amber-400">{{ pendingCount() }}</span>
            <span class="text-[10px] font-bold text-muted uppercase tracking-wider">Pendientes</span>
          </div>
          <button (click)="openExternalLinkModal()"
                  class="group relative flex items-center justify-center gap-2 px-5 h-11 rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/35 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
             <div class="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
             <i class="ph-duotone ph-plugs-connected text-xl relative z-10"></i>
             <span class="text-xs font-bold relative z-10 hidden sm:inline">Vincular Hardware</span>
          </button>
        </div>
      </div>

      <!-- ─── Smart Filters Toolbar (horizontal scroll on mobile) ── -->
      <div class="mb-10 sticky top-[80px] z-40 animate-fade-in">
        <div class="glass-card px-3 py-2 rounded-[1.5rem] border-subtle shadow-xl shadow-slate-900/8">
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">

            <!-- Search -->
            <div class="relative group shrink-0">
               <span class="absolute left-3 top-1/2 -translate-y-1/2 material-icons-outlined text-base text-gray-400 group-focus-within:text-primary-500 transition-colors pointer-events-none">search</span>
               <input type="text"
                      #searchInput
                      [value]="searchTerm()"
                      (input)="onSearchChange(searchInput.value)"
                      placeholder="Buscar..."
                      class="w-40 sm:w-56 focus:w-52 sm:focus:w-72 pl-9 pr-7 h-9 rounded-xl bg-gray-100/80 dark:bg-black/30 border border-transparent focus:border-primary-500/40 outline-none focus:ring-2 focus:ring-primary-500/10 transition-all duration-300 text-sm font-semibold text-main dark:text-white dark:placeholder:text-slate-600">
               <button *ngIf="searchTerm().length > 0"
                       type="button"
                       (click)="onSearchChange(''); searchInput.value = ''"
                       class="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 transition-colors">
                 <span class="material-icons-outlined text-sm">close</span>
               </button>
            </div>

            <!-- Divider -->
            <div class="w-px h-5 bg-subtle shrink-0"></div>

            <!-- Type Filters -->
            <button type="button"
                    (click)="selectedType.set(''); selectedStatus.set(''); load()"
                    [ngClass]="selectedType() === '' && selectedStatus() === '' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/30' : 'text-muted hover:text-main dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'"
                    class="shrink-0 h-9 px-3.5 flex items-center justify-center rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap">
               Todos
            </button>
            <button type="button"
                    (click)="setTypeFilter('INTERNAL')"
                    [ngClass]="selectedType() === 'INTERNAL' ? 'bg-primary-500 text-white shadow-md shadow-primary-500/30' : 'text-muted hover:text-main dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'"
                    class="shrink-0 h-9 px-3.5 flex items-center justify-center gap-1 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap">
               <i class="ph-bold ph-shield-check text-sm leading-none"></i>Oficiales
            </button>
            <button type="button"
                    (click)="setTypeFilter('EXTERNAL')"
                    [ngClass]="selectedType() === 'EXTERNAL' ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30' : 'text-muted hover:text-main dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'"
                    class="shrink-0 h-9 px-3.5 flex items-center justify-center gap-1 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap">
               <i class="ph-bold ph-plugs-connected text-sm leading-none"></i>Externos
            </button>

            <!-- Divider -->
            <div class="w-px h-5 bg-subtle shrink-0"></div>

            <!-- Status Filters -->
            <button type="button"
                    (click)="setStatusFilter('BOUND')"
                    [ngClass]="selectedStatus() === 'BOUND' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30' : 'text-muted hover:text-main dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'"
                    class="shrink-0 h-9 px-3.5 flex items-center justify-center rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap">
               Activos
            </button>
            <button type="button"
                    (click)="setStatusFilter('PENDING')"
                    [ngClass]="selectedStatus() === 'PENDING' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30' : 'text-muted hover:text-main dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'"
                    class="shrink-0 h-9 px-3.5 flex items-center justify-center rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap">
               Pendientes
            </button>

            <!-- Reset (auto-show) -->
            <button type="button"
                    *ngIf="selectedType() || selectedStatus() || searchTerm()"
                    (click)="resetFilters()"
                    class="ml-auto shrink-0 h-9 px-3 flex items-center justify-center gap-1 rounded-xl text-[10px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-500/10 transition-all">
               <span class="material-icons-outlined text-sm leading-none">filter_alt_off</span>
               <span class="hidden sm:inline">Limpiar</span>
            </button>
          </div>
        </div>
      </div>

      <!-- ─── Skeleton Loader ──────────────────────────────────── -->
      <div *ngIf="isLoading()" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
        <div *ngFor="let _ of [1,2,3]" class="rounded-[2.25rem] overflow-hidden animate-pulse bg-white/50 dark:bg-[#0B1121]/50 border border-subtle backdrop-blur-sm flex flex-col">
          <div class="p-7 space-y-5">
            <div class="flex gap-4">
              <div class="w-[4.5rem] h-[4.5rem] rounded-2xl bg-gray-200 dark:bg-gray-800 shrink-0"></div>
              <div class="flex-1 space-y-2.5 pt-1">
                <div class="h-2 w-14 rounded-full bg-gray-200 dark:bg-gray-800"></div>
                <div class="h-4 w-3/4 rounded-lg bg-gray-200 dark:bg-gray-800"></div>
                <div class="h-2.5 w-20 rounded-full bg-gray-200 dark:bg-gray-800"></div>
              </div>
            </div>
            <div class="h-10 rounded-xl bg-gray-100 dark:bg-gray-800/50"></div>
            <div class="grid grid-cols-2 gap-3">
              <div class="h-14 rounded-xl bg-gray-50 dark:bg-gray-800/30"></div>
              <div class="h-14 rounded-xl bg-gray-50 dark:bg-gray-800/30"></div>
            </div>
          </div>
          <div class="h-12 bg-gray-50/50 dark:bg-gray-900/50 border-t border-subtle mt-auto"></div>
        </div>
      </div>

      <!-- ─── Error State ──────────────────────────────────────── -->
      <div *ngIf="hasError() && !isLoading()"
           class="flex flex-col items-center justify-center py-20 text-center relative z-10">
        <div class="w-20 h-20 rounded-[1.5rem] flex items-center justify-center mb-6 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-500">
          <span class="material-icons-outlined text-4xl">wifi_off</span>
        </div>
        <h3 class="text-xl md:text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-2">Error de conexión</h3>
        <p class="text-sm font-medium mb-8 text-slate-500 dark:text-slate-400 max-w-sm">
          No se pudo cargar la lista de dispositivos. Revisa tu conexión e intenta nuevamente.
        </p>
        <button (click)="reload()"
                class="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-white text-sm font-bold bg-primary-500 hover:bg-primary-600 active:scale-95 transition-all shadow-lg hover:shadow-xl shadow-primary-500/20">
          <span class="material-icons-outlined text-[20px]">refresh</span>
          Reintentar
        </button>
      </div>

      <!-- ─── Devices Grid ──────────────────────────────────────── -->
      <div *ngIf="!isLoading() && !hasError()" class="relative z-10">

        <!-- Has Devices -->
        <div *ngIf="devices().length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <a *ngFor="let device of devices(); let i = index; trackBy: trackById"
             [routerLink]="isPendingSetup(device) ? null : ['/mecatronic', device.productId, 'overview']"
             (click)="handleDeviceClick($event, device)"
             [style.animation-delay]="(i * 75) + 'ms'"
             [ngClass]="isPendingSetup(device)
               ? 'border-amber-400/30 dark:border-amber-500/20 hover:border-amber-400/60 dark:hover:border-amber-500/40 hover:shadow-amber-500/10'
               : 'border-white/70 dark:border-white/[0.07] hover:border-primary-500/40 dark:hover:border-primary-500/30 hover:shadow-primary-500/15'"
             class="device-card group flex flex-col overflow-hidden transition-all duration-500 bg-white/65 dark:bg-[#080f1e]/75 backdrop-blur-2xl border rounded-[2.25rem] shadow-lg hover:shadow-2xl relative no-underline outline-none hover:-translate-y-1.5">

             <!-- Pending: amber top accent bar -->
             <div *ngIf="isPendingSetup(device)" class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 rounded-t-[2.25rem] z-10"></div>

             <!-- Active: hover gradient glow -->
             <div *ngIf="!isPendingSetup(device)" class="absolute inset-0 bg-gradient-to-br from-primary-500/0 via-transparent to-indigo-500/0 group-hover:from-primary-500/6 group-hover:to-indigo-500/6 transition-all duration-700 z-0 pointer-events-none rounded-[2.25rem]"></div>

             <!-- Active: top shimmer line on hover -->
             <div *ngIf="!isPendingSetup(device)" class="absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-primary-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"></div>

             <div class="p-7 pb-5 flex flex-col flex-1 relative z-10">

               <!-- ── Device header ── -->
               <div class="flex items-start gap-4 mb-5">
                 <!-- Product Image -->
                 <div class="w-[4.5rem] h-[4.5rem] rounded-2xl overflow-hidden shrink-0 shadow-md border-2 transition-all duration-700 group-hover:scale-105 group-hover:rotate-1 group-hover:shadow-lg"
                      [ngClass]="isPendingSetup(device) ? 'border-amber-300/60 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-900/10' : 'border-white/90 dark:border-white/10 bg-white dark:bg-gray-900'">
                   <img [src]="device.productImageUrl" [alt]="device.productName"
                        class="w-full h-full object-cover"
                        (error)="onImageError($event)">
                 </div>

                 <div class="flex-1 min-w-0 pt-0.5">
                   <!-- Type Badge -->
                   <div class="mb-2">
                     <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest"
                           [ngClass]="isPendingSetup(device)
                             ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25'
                             : device.isExternallyLinked
                               ? 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                               : 'bg-primary-500/12 text-primary-600 dark:text-primary-400 border border-primary-500/20'">
                        <i class="ph-bold text-xs" [ngClass]="isPendingSetup(device) ? 'ph-warning' : device.isExternallyLinked ? 'ph-plugs-connected' : 'ph-shield-check'"></i>
                        {{ isPendingSetup(device) ? 'Sin Configurar' : device.isExternallyLinked ? 'Hardware Externo' : 'Oficial IoT' }}
                     </span>
                   </div>

                   <h3 class="font-black text-[1.05rem] leading-tight text-slate-900 dark:text-white truncate brand-font mb-2" [title]="device.productName">
                     {{ device.productName }}
                   </h3>

                   <!-- Live Status -->
                   <div class="flex items-center gap-1.5" *ngIf="!isPendingSetup(device)">
                     <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.9)]"></span>
                     <span class="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">En línea</span>
                   </div>
                   <div class="flex items-center gap-1.5" *ngIf="isPendingSetup(device)">
                     <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_4px_rgba(245,158,11,0.7)]"></span>
                     <span class="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-500">Pendiente de conf.</span>
                   </div>
                 </div>

                 <!-- Action Arrow -->
                 <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-500 border"
                      [ngClass]="isPendingSetup(device)
                        ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-500 group-hover:bg-amber-500 group-hover:text-white group-hover:scale-110 group-hover:shadow-md group-hover:shadow-amber-500/30'
                        : 'bg-gray-100/80 dark:bg-white/5 border-white dark:border-white/10 text-gray-400 group-hover:bg-primary-500 group-hover:text-white group-hover:scale-110 group-hover:shadow-md group-hover:shadow-primary-500/30'">
                   <i class="ph-bold text-sm" [ngClass]="isPendingSetup(device) ? 'ph-key' : 'ph-arrow-up-right'"></i>
                 </div>
               </div>

               <!-- ── Serial ── -->
               <div class="mb-5">
                  <div class="flex items-center justify-between mb-1.5 px-1">
                     <span class="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">ID Serial</span>
                     <i class="ph-duotone ph-fingerprint text-sm text-slate-300 dark:text-slate-600"></i>
                  </div>
                  <div class="px-4 py-3 rounded-xl bg-gray-50/70 dark:bg-black/20 border border-subtle transition-all duration-300 group-hover:border-primary-500/20 group-hover:bg-primary-500/[0.02]">
                     <span class="text-xs font-mono font-bold tracking-[0.12em] leading-none"
                           [ngClass]="isPendingSetup(device) ? 'text-slate-500 dark:text-slate-500 italic' : 'text-slate-800 dark:text-slate-200'">
                        {{ isPendingSetup(device) ? '—  Esperando vinculación  —' : device.deviceSerial }}
                     </span>
                  </div>
               </div>

               <!-- ── Stats (active) / Setup Prompt (pending) ── -->
               <ng-container *ngIf="!isPendingSetup(device); else pendingSetupBlock">
                 <div class="grid grid-cols-2 gap-3 mt-auto">
                   <div class="flex items-center gap-2.5 p-3.5 rounded-xl bg-white/60 dark:bg-white/[0.03] border border-subtle transition-all duration-300 group-hover:border-indigo-500/20 group-hover:bg-indigo-50/50 dark:group-hover:bg-indigo-500/5">
                     <div class="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                       <i class="ph-duotone ph-waves text-xl"></i>
                     </div>
                     <div class="flex flex-col">
                       <span class="text-lg font-black text-main dark:text-white leading-none">{{ getSensorCount(device) }}</span>
                       <span class="text-[9px] font-black uppercase tracking-widest text-muted mt-0.5">Sensores</span>
                     </div>
                   </div>
                   <div class="flex items-center gap-2.5 p-3.5 rounded-xl bg-white/60 dark:bg-white/[0.03] border border-subtle transition-all duration-300 group-hover:border-orange-500/20 group-hover:bg-orange-50/50 dark:group-hover:bg-orange-500/5">
                     <div class="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                       <i class="ph-duotone ph-plugs-connected text-xl"></i>
                     </div>
                     <div class="flex flex-col">
                       <span class="text-lg font-black text-main dark:text-white leading-none">{{ getActuatorCount(device) }}</span>
                       <span class="text-[9px] font-black uppercase tracking-widest text-muted mt-0.5">Actuadores</span>
                     </div>
                   </div>
                 </div>
               </ng-container>

               <!-- Pending Setup Prompt -->
               <ng-template #pendingSetupBlock>
                 <div class="mt-auto p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-500/25 flex items-center gap-3">
                   <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                     <i class="ph-duotone ph-warning-circle text-2xl"></i>
                   </div>
                   <div class="flex flex-col">
                     <span class="text-xs font-black text-amber-800 dark:text-amber-300 leading-tight">Configuración requerida</span>
                     <span class="text-[10px] font-medium text-amber-700/80 dark:text-amber-400/90 mt-0.5">Toca para vincular tu dispositivo</span>
                   </div>
                 </div>
               </ng-template>
             </div>

             <!-- ── Bottom CTA ── -->
             <div class="px-7 py-4 flex items-center justify-between transition-all duration-300 border-t border-subtle relative z-10 rounded-b-[2.25rem]"
                  [ngClass]="isPendingSetup(device)
                    ? 'bg-amber-50/60 dark:bg-amber-500/5 group-hover:bg-amber-500'
                    : 'bg-gray-50/60 dark:bg-white/[0.02] group-hover:bg-primary-500'">
               <span class="text-[10px] font-black uppercase tracking-[0.2em] transition-colors duration-300"
                     [ngClass]="isPendingSetup(device)
                       ? 'text-amber-600 dark:text-amber-500 group-hover:text-white'
                       : 'text-muted group-hover:text-white/90'">
                 {{ isPendingSetup(device) ? 'Inicializar configuración' : 'Centro de control' }}
               </span>
               <i class="ph-bold ph-arrow-right text-sm transition-all duration-300 group-hover:translate-x-1 group-hover:text-white"
                  [ngClass]="isPendingSetup(device) ? 'text-amber-400 dark:text-amber-600' : 'text-muted'"></i>
             </div>
          </a>
        </div>

        <!-- ─── No Results Template ─── -->
        <div *ngIf="devices().length === 0 && (searchTerm() || selectedType() || selectedStatus())" 
             class="flex flex-col items-center justify-center py-24 text-center">
           <div class="w-20 h-20 rounded-[2rem] bg-gray-100 dark:bg-white/5 flex items-center justify-center mx-auto mb-6 border border-subtle">
              <span class="material-icons-outlined text-4xl text-gray-300 dark:text-gray-700">search_off</span>
           </div>
           <h3 class="text-2xl font-black text-slate-900 dark:text-white mb-3">Sin coincidencias</h3>
           <p class="text-sm font-medium text-slate-500 dark:text-slate-400 mb-8 max-w-xs mx-auto">
              Ningún dispositivo coincide con los criterios. Prueba ajustando los filtros.
           </p>
           <button (click)="resetFilters()" class="mx-auto px-8 py-3 rounded-2xl border-2 border-primary-500 text-primary-500 font-bold hover:bg-primary-500 hover:text-white transition-all active:scale-95">
              Limpiar filtros
           </button>
        </div>

        <!-- ─── Empty State (No devices) ─── -->
        <div *ngIf="devices().length === 0 && !searchTerm() && !selectedType() && !selectedStatus()"
             class="flex flex-col items-center justify-center py-20 lg:py-24 text-center max-w-2xl mx-auto">

          <div class="relative mb-10 group">
             <div class="absolute inset-0 bg-primary-500/20 blur-3xl rounded-full scale-150 pointer-events-none group-hover:scale-[1.8] group-hover:bg-primary-500/30 transition-all duration-700"></div>
             <div class="w-28 h-28 relative z-10 rounded-[2.5rem] flex items-center justify-center shadow-xl bg-white/60 dark:bg-[#0B1121]/60 backdrop-blur-xl border border-white/50 dark:border-white/10 transition-transform duration-500 group-hover:scale-105">
               <span class="material-icons-outlined text-[48px] text-slate-400 dark:text-slate-600 group-hover:text-primary-500 transition-colors duration-500">developer_board_off</span>
             </div>
             <div class="absolute -bottom-2 -right-2 w-12 h-12 z-20 rounded-full text-white flex items-center justify-center shadow-lg shadow-primary-500/40 bg-gradient-to-br from-primary-600 to-indigo-600 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-90">
               <span class="material-icons-outlined text-[24px]">add</span>
             </div>
          </div>

          <h2 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white mb-4 brand-font">Tu Ecosistema IoT está vacío</h2>
          <p class="text-[15px] font-medium leading-relaxed mb-10 text-slate-500 dark:text-slate-400 max-w-lg">
            Empieza a automatizar tus espacios. Adquiere un producto inteligente o vincula un hardware previamente comprado.
          </p>

          <div class="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
            <a routerLink="/"
               class="flex items-center gap-4 p-5 rounded-[1.5rem] no-underline transition-all duration-500 group bg-white/40 dark:bg-white/[0.03] backdrop-blur-md border border-white/50 dark:border-white/5 hover:border-primary-500/30 hover:bg-white dark:hover:bg-white/10 hover:shadow-xl shadow-sm">
              <div class="w-12 h-12 rounded-[1rem] flex items-center justify-center flex-shrink-0 transition-transform duration-500 group-hover:scale-110 bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 text-primary-600 dark:text-primary-400">
                <span class="material-icons-outlined text-[22px]">storefront</span>
              </div>
              <div class="text-left flex-1">
                <p class="text-sm font-black text-slate-900 dark:text-white leading-tight mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">Explorar Catálogo</p>
                <p class="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Productos Oficiales</p>
              </div>
              <i class="ph-bold ph-arrow-right text-slate-300 dark:text-slate-600 group-hover:text-primary-500 transition-all duration-300 group-hover:translate-x-1"></i>
            </a>
            <button (click)="openExternalLinkModal()"
               class="flex items-center gap-4 p-5 rounded-[1.5rem] text-left transition-all duration-500 group bg-white/40 dark:bg-white/[0.03] backdrop-blur-md border border-white/50 dark:border-white/5 hover:border-indigo-500/30 hover:bg-white dark:hover:bg-white/10 hover:shadow-xl shadow-sm">
              <div class="w-12 h-12 rounded-[1rem] flex items-center justify-center flex-shrink-0 transition-transform duration-500 group-hover:scale-110 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                <i class="ph-duotone ph-plugs-connected text-[24px]"></i>
              </div>
              <div class="text-left flex-1">
                <p class="text-sm font-black text-slate-900 dark:text-white leading-tight mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Vincular Externo</p>
                <p class="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Ya tengo uno</p>
              </div>
              <i class="ph-bold ph-arrow-right text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-all duration-300 group-hover:translate-x-1"></i>
            </button>
          </div>
        </div>

      </div>

      <!-- Device Setup Modal -->
      <app-device-setup-wizard
        [isVisible]="isSetupModalOpen()"
        [device]="selectedSetupDevice()"
        (close)="isSetupModalOpen.set(false)"
        (bindSuccess)="onBindSuccess($event)">
      </app-device-setup-wizard>

      <!-- External Device Modal -->
      <app-external-device-modal
        [isVisible]="isExternalModalOpen()"
        (close)="isExternalModalOpen.set(false)"
        (bindSuccess)="onExternalBindSuccess()">
      </app-external-device-modal>

    </div>
  `,
  styles: [`
    :host { display: block; }

    /* Stagger cards on load */
    .device-card {
      opacity: 0;
      animation: cardEntrance 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes cardEntrance {
      from { opacity: 0; transform: translateY(-10px) scale(0.97); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* Horizontal scroll utility */
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `],
  animations: []
})
export class MyMecatronicDevicesComponent implements OnInit {
  private mecatronicService = inject(MecatronicService);
  private router = inject(Router);
  private notificationService = inject(NotificationService);

  constructor() {
    effect(() => {
      const update = this.notificationService.lastDeviceListUpdate();
      if (update) {
        console.log('⚡ MyDevices: Real-time sync (List Update)', update.userId);
        this.load();
      }
    });

    // Debounced search logic
    this.searchSubject
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => this.load());
  }

  devices = signal<MecatronicDashboard[]>([]);
  isLoading = signal(true);
  hasError = signal(false);

  // Filter State
  searchTerm = signal('');
  selectedType = signal<string>(''); // 'INTERNAL', 'EXTERNAL', ''
  selectedStatus = signal<string>(''); // 'BOUND', 'PENDING', ''
  private searchSubject = new Subject<void>();

  // Setup Wizard State
  isSetupModalOpen = signal(false);
  selectedSetupDevice = signal<MecatronicDashboard | null>(null);

  // External Bind Modal State
  isExternalModalOpen = signal(false);

  // Computed counts for UI
  totalCount = computed(() => this.devices().length);
  pendingCount = computed(() => this.devices().filter(d => this.isPendingSetup(d)).length);
  internalCount = computed(() => this.devices().filter(d => !d.isExternallyLinked).length);
  externalCount = computed(() => this.devices().filter(d => d.isExternallyLinked).length);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.mecatronicService.getMyDevices(
      this.searchTerm(),
      this.selectedType(),
      this.selectedStatus()
    ).subscribe({
      next: (data) => {
        this.devices.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      }
    });
  }

  onSearchChange(val: string) {
    this.searchTerm.set(val);
    this.searchSubject.next();
  }

  setTypeFilter(type: string) {
    this.selectedType.set(this.selectedType() === type ? '' : type);
    this.selectedStatus.set('');
    this.load();
  }

  setStatusFilter(status: string) {
    this.selectedStatus.set(this.selectedStatus() === status ? '' : status);
    this.selectedType.set('');
    this.load();
  }

  resetFilters() {
    this.searchTerm.set('');
    this.selectedType.set('');
    this.selectedStatus.set('');
    this.load();
  }

  reload(): void {
    this.load();
  }

  trackById(_: number, device: MecatronicDashboard): number {
    return device.productId;
  }

  getSensorCount(device: MecatronicDashboard): number {
    return device.variables.filter(v => v.type === 'SENSOR').length;
  }

  getActuatorCount(device: MecatronicDashboard): number {
    return device.variables.filter(v => v.type === 'ACTUATOR').length;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    const parent = img.parentElement;
    if (parent) {
      parent.innerHTML = '<span class="material-icons-outlined text-2xl" style="color: var(--border-subtle)">developer_board</span>';
      parent.style.display = 'flex';
      parent.style.alignItems = 'center';
      parent.style.justifyContent = 'center';
    }
  }

  isPendingSetup(device: MecatronicDashboard): boolean {
    const s = device.deviceSerial;
    return !s || s === '---' || s === 'PENDING' || s === 'null' || s.startsWith('SN-PENDING-');
  }

  handleDeviceClick(event: Event, device: MecatronicDashboard) {
    if (this.isPendingSetup(device)) {
      event.preventDefault();
      event.stopPropagation();
      this.selectedSetupDevice.set(device);
      this.isSetupModalOpen.set(true);
    }
  }

  openExternalLinkModal() {
    this.isExternalModalOpen.set(true);
  }

  onBindSuccess(eventArgs: { serial: string, pin: string }) {
    const device = this.selectedSetupDevice();
    if (device) {
      const updatedDevices = this.devices().map(d => {
        if (d.productId === device.productId) {
          return { ...d, deviceSerial: eventArgs.serial };
        }
        return d;
      });
      this.devices.set(updatedDevices);
    }
    this.isSetupModalOpen.set(false);
  }

  onExternalBindSuccess() {
    this.load();
  }
}
