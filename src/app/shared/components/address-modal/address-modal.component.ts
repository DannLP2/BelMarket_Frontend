import { Component, EventEmitter, Input, Output, inject, signal, effect, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AddressService } from '../../../core/services/address.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { AppButtonComponent } from '../app-button/app-button.component';
import { AppModalComponent } from '../app-modal/app-modal.component';
import { AppMobileModalComponent } from '../app-mobile-modal/app-mobile-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { HttpClient } from '@angular/common/http';
import { UtilsService } from '../../../core/services/utils.service';
import { Subject, of, debounceTime, distinctUntilChanged, switchMap, catchError, map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import * as L from 'leaflet';

@Component({
  selector: 'app-address-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent],
  template: `
    <!-- TRULY FULLSCREEN MAP LAYER -->
    <div *ngIf="show && activeView() === 'map'" 
         class="fixed inset-0 z-[100001] bg-slate-50 dark:bg-slate-950 flex flex-col animate-fade-in text-left overflow-hidden uppercase tracking-tight">
       
       <!-- Map Header -->
       <div class="flex items-center justify-between px-5 py-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur-2xl border-b border-gray-100 dark:border-gray-800 z-[100001] shadow-sm">
         <div class="flex items-center gap-4">
           <button (click)="cancelMap()" 
                   class="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 hover:bg-primary-500 hover:text-white transition-all active:scale-90">
             <span class="material-icons-outlined text-lg">arrow_back</span>
           </button>
           <div>
             <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">Definir con mapa</h3>
             <p class="text-[9px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-1">Busca o toca el punto exacto</p>
           </div>
         </div>
         
         <div class="flex items-center gap-3">
           <button (click)="locateMe()" 
                   class="w-9 h-9 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 flex items-center justify-center rounded-xl transition-all active:scale-95"
                   title="Mi Ubicación">
             <span class="material-icons-outlined text-lg">my_location</span>
           </button>
         </div>
       </div>
       
       <div class="relative flex-1 w-full bg-slate-100 dark:bg-gray-950">
         <!-- Map Search bar (Floating Left) -->
         <div class="absolute top-4 left-4 sm:left-6 w-[calc(100%-2rem)] sm:w-80 z-[40]">
           <div class="relative group">
              <input type="text" [(ngModel)]="mapSearchQuery" 
                     (input)="onMapSearchType($event)" (blur)="hideMapSuggestionsDelay()" (focus)="onMapSearchType($event)" 
                     placeholder="Calle, ciudad o lugar..." 
                     class="w-full pl-12 pr-14 py-3 rounded-2xl border-0 bg-white/95 dark:bg-gray-950/95 backdrop-blur-3xl shadow-2xl focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white">
              
              <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/50 group-focus-within:text-primary-500 transition-colors pointer-events-none z-10">search</span>

              <div *ngIf="searchingMapLocation()" class="absolute right-24 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-primary-500 border-t-transparent animate-spin"></div>
              
              <div class="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pr-1">
                <button *ngIf="mapSearchQuery" (click)="mapSearchQuery = ''; mapSuggestions.set([]);" 
                        class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-rose-500/5 transition-all">
                   <span class="material-icons-outlined text-[18px]">close</span>
                </button>
                <button *ngIf="mapSearchQuery" (click)="searchMapPlace(mapSearchQuery)" 
                        class="bg-primary-600 text-white w-9 h-9 rounded-xl flex items-center justify-center hover:bg-primary-500 transition-all shadow-lg active:scale-90">
                   <span class="material-icons-outlined text-lg">near_me</span>
                </button>
              </div>
           </div>

           <!-- Map Autocomplete -->
            <div *ngIf="showMapSuggestions() && mapSearchQuery.length >= 3" 
                 class="absolute z-50 w-full mt-2 bg-white/95 dark:bg-gray-900/95 backdrop-blur-3xl rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden max-h-60 overflow-y-auto">
               
               <div *ngIf="mapSuggestions().length === 0 && !searchingMapLocation()" class="px-5 py-8 text-center bg-gray-50/50 dark:bg-gray-800/20">
                 <span class="material-icons-outlined text-gray-300 text-2xl mb-2 text-center block">search_off</span>
                 <p class="text-[10px] font-black uppercase tracking-widest text-gray-400">No encontramos ese lugar</p>
               </div>

               <div *ngFor="let place of mapSuggestions()" 
                    (click)="selectMapAddress(place)"
                    class="px-5 py-3.5 hover:bg-primary-500/5 dark:hover:bg-primary-500/10 cursor-pointer border-b border-gray-50 dark:border-gray-800/50 last:border-0 transition-colors flex items-start gap-3">
                 <span class="material-icons-outlined text-sm text-gray-400 mt-1">place</span>
                 <div class="flex-1 min-w-0 text-left">
                    <p class="text-[12px] font-black leading-tight text-gray-900 dark:text-white truncate">{{ extractMainAddress(place) }}</p>
                    <p class="text-[10px] font-bold text-gray-400 leading-tight mt-0.5 truncate uppercase tracking-tighter">{{ extractSecondaryAddress(place) }}</p>
                 </div>
               </div>
            </div>
         </div>

         <!-- Core Map -->
         <div id="leaflet-map-container" class="absolute inset-0 z-0"></div>
          
         <!-- Loading Overlay -->
         <div *ngIf="fetchingMapAddress()" 
              class="absolute inset-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center animate-fade-in">
            <div class="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            <p class="text-[10px] font-black uppercase tracking-widest text-primary-600 mt-6">Detectando dirección...</p>
         </div>

         <!-- Floating Info Card -->
         <div *ngIf="mapPinAddress()" 
              class="fixed bottom-10 left-4 sm:left-6 w-[calc(100%-2rem)] sm:w-80 bg-slate-900 border border-white/10 rounded-[2.5rem] p-6 shadow-2xl z-[50] animate-fade-in-up">
            <div class="flex items-center gap-4 mb-5 text-left">
               <div class="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/20">
                  <span class="material-icons-outlined text-2xl">place</span>
               </div>
               <div class="flex-1 min-w-0">
                  <p class="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-400 mb-0.5">Ubicación Detectada</p>
                  <h4 class="text-[13px] font-black text-white leading-tight truncate uppercase">{{ mapPinAddress()?.main }}</h4>
                  <p class="text-[10px] font-bold text-gray-400 leading-tight truncate uppercase tracking-tighter">{{ mapPinAddress()?.sub }}</p>
               </div>
            </div>
            <button (click)="useMapAddress()" 
                    class="w-full bg-primary-600 hover:bg-primary-500 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-95 transition-all shadow-xl flex items-center justify-center gap-3">
              <span>Confirmar esta ubicación</span>
              <span class="material-icons-outlined text-[18px]">check_circle</span>
            </button>
         </div>

         <!-- Hint -->
         <div *ngIf="!mapPinAddress() && !searchingMapLocation()" 
              class="absolute bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-xl px-6 py-3 rounded-full border border-white/10 z-30 shadow-2xl animate-bounce-slow">
            <p class="text-[9px] font-black uppercase tracking-[0.3em] text-white flex items-center gap-2">
               Toca cualquier punto en el mapa 📍
            </p>
         </div>
       </div>
    </div>

    <!-- MAIN MODALS -->
    <app-modal 
      *ngIf="!isMobile() && activeView() !== 'map'"
      [isOpen]="show" 
      (close)="closeModal()" 
      size="xl"
      layout="horizontal"
      variant="form"
      title="Mis Direcciones"
      subtitle="Gestiona tus destinos de envío"
      [closable]="!savingAddress()"
      [useOverlayPortal]="true">
      
      <!-- Sidebar Slot for Desktop -->
      <div modal-sidebar class="flex flex-col h-full gap-8">
        <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
      </div>

      <div modal-body>
        <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>

      <div modal-footer class="flex items-center justify-between w-full">
        <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-modal>

    <app-mobile-modal
      *ngIf="isMobile() && activeView() !== 'map'"
      [isOpen]="show" 
      (close)="closeModal()" 
      variant="form"
      title="Direcciones"
      subtitle="Tus destinos de envío"
      [closable]="!savingAddress()"
      [useOverlayPortal]="true">
      
      <div modal-body>
        <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>

      <div modal-footer class="flex items-center justify-between w-full">
        <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-mobile-modal>

    <!-- REUSABLE TEMPLATES -->
    <ng-template #sidebarContent>
        <!-- Icon/Header -->
        <div class="flex flex-col items-start gap-1 animate-fade-in pl-1 text-left">
          <div class="w-[72px] h-[72px] rounded-[1.8rem] bg-gradient-to-br from-[#4facfe] to-[#00f2fe] flex items-center justify-center text-white shadow-[0_10px_30px_rgba(0,242,254,0.3)] mb-3">
            <span class="material-icons-outlined text-3xl">location_on</span>
          </div>
          <h3 class="text-2xl font-black brand-font tracking-tight text-gray-900 dark:text-white leading-tight">Libreta de<br>Direcciones</h3>
          <p class="text-[11px] font-bold text-gray-500 mt-1 leading-snug">Administra lugares de<br>entrega</p>
        </div>

        <!-- Navigation inside sidebar -->
        <div class="mt-8 space-y-2">
          <button (click)="goToList()" 
                  class="w-full text-left p-4 rounded-[1.2rem] text-[11px] xl:text-[12px] font-black uppercase tracking-widest transition-all flex items-center gap-3 overflow-hidden"
                  [ngClass]="activeView() === 'list' ? 'bg-[#15a4fa] text-white shadow-xl shadow-[#15a4fa]/30' : 'text-gray-500 hover:text-gray-400 dark:hover:text-gray-300'">
            <span class="material-icons-outlined text-[20px] shrink-0">format_list_bulleted</span>
            <span class="flex-1 leading-tight truncate">Listado</span>
          </button>
          
          <button (click)="newAddress.id ? activeView.set('add') : startNewAddress()" 
                  class="w-full text-left p-4 rounded-[1.2rem] text-[11px] xl:text-[12px] font-black uppercase tracking-widest transition-all flex items-center gap-3 overflow-hidden"
                  [ngClass]="activeView() === 'add' ? 'bg-[#15a4fa] text-white shadow-xl shadow-[#15a4fa]/30' : 'text-gray-500 hover:text-gray-400 dark:hover:text-gray-300'">
             <span class="material-icons-outlined text-[20px] shrink-0">{{ newAddress.id ? 'edit' : 'add_location' }}</span>
             <span class="flex-1 leading-tight truncate">
                <ng-container *ngIf="newAddress.id">Editar</ng-container>
                <ng-container *ngIf="!newAddress.id">Agregar</ng-container>
             </span>
          </button>
        </div>

        <!-- Info stats -->
        <div class="mt-auto space-y-3 pt-6 border-t border-gray-100 dark:border-white/5 text-left">
           <span class="uppercase tracking-[0.2em] text-[10px] font-black text-gray-900 dark:text-white block pl-1">Resumen</span>
           <div class="flex items-center gap-3 p-4 rounded-[1.2rem] bg-gray-50 dark:bg-[#0f1422] border border-gray-100 dark:border-white/5">
             <span class="material-icons-outlined text-[#15a4fa] text-2xl shrink-0">bookmark</span>
             <div class="flex-1 overflow-hidden">
               <span class="text-[11px] xl:text-[12px] font-black text-gray-900 dark:text-white uppercase tracking-widest leading-none truncate block">Total: {{ addresses().length }}</span>
             </div>
           </div>
        </div>
    </ng-template>

    <ng-template #mainContent>
        <div class="flex space-x-2 mb-6 lg:mb-8 bg-gray-100 dark:bg-gray-800/50 p-1.5 rounded-2xl relative z-10 shadow-sm border border-gray-200/20 lg:hidden">
          <button (click)="goToList()" 
                  [class.bg-white]="activeView() === 'list'" [class.dark:bg-gray-700]="activeView() === 'list'" [class.text-primary-600]="activeView() === 'list'" [class.shadow-sm]="activeView() === 'list'"
                  class="flex-1 py-2.5 text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-xl transition-all flex justify-center items-center text-gray-500">
            <span class="material-icons-outlined text-sm mr-2">list</span> Listado
          </button>
          <button (click)="newAddress.id ? activeView.set('add') : startNewAddress()" 
                  [class.bg-white]="activeView() === 'add'" [class.dark:bg-gray-700]="activeView() === 'add'" [class.text-primary-600]="activeView() === 'add'" [class.shadow-sm]="activeView() === 'add'"
                  class="flex-1 py-2.5 text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-xl transition-all flex justify-center items-center text-gray-500">
            <span class="material-icons-outlined text-sm mr-2">{{ newAddress.id ? 'edit' : 'add' }}</span> {{ newAddress.id ? 'Editar' : 'Añadir' }}
          </button>
        </div>

        <!-- LIST VIEW -->
        <div *ngIf="activeView() === 'list'" class="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar animate-fade-in">
          <div *ngIf="addresses().length === 0" class="text-center py-12 bg-gray-50 dark:bg-gray-800/30 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-gray-700">
            <span class="material-icons-outlined text-4xl text-gray-300 mb-3">location_off</span>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400">No hay direcciones guardadas</p>
          </div>

          <div *ngFor="let addr of addresses()" 
               class="group relative p-4 sm:p-5 rounded-[2rem] transition-all duration-500 mb-4 border"
               [ngClass]="addr.isDefault 
                 ? 'bg-primary-500/[0.04] border-primary-500/40 shadow-xl shadow-primary-500/5' 
                 : 'bg-white dark:bg-gray-800/40 border-gray-100 dark:border-gray-800 shadow-sm'">
            
            <div class="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 text-left">
              <div class="flex items-center gap-4 w-full flex-1">
                <div class="w-10 h-10 sm:w-14 sm:h-14 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm border border-subtle">
                   <img *ngIf="addr.imageUrl" [src]="resolveImageUrl(addr.imageUrl)" (click)="editExistingAddress(addr)" class="w-full h-full object-cover cursor-pointer hover:scale-110 transition-transform">
                   <div *ngIf="!addr.imageUrl" class="w-full h-full flex items-center justify-center transition-all"
                        [ngClass]="addr.isDefault ? 'bg-primary-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400 group-hover:text-primary-500'">
                     <span class="material-icons-outlined text-xl sm:text-2xl">{{ addr.title.toLowerCase() === 'casa' ? 'home' : 'place' }}</span>
                   </div>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-0.5">
                    <h4 class="text-[12px] sm:text-[14px] font-black uppercase tracking-tight" [class.text-primary-600]="addr.isDefault" [class.text-gray-900]="!addr.isDefault" [class.dark:text-white]="!addr.isDefault">
                      {{ addr.title }}
                    </h4>
                    <span *ngIf="addr.isDefault" class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[6px] sm:text-[8px] font-black uppercase tracking-widest">Principal</span>
                  </div>
                  <p class="text-[12px] font-black mb-1" [ngClass]="addr.isDefault ? 'text-primary-900' : 'text-gray-900 dark:text-white'">
                    {{ addr.street }}
                  </p>
                  <p class="text-[11px] font-bold text-gray-500 dark:text-gray-400 leading-tight line-clamp-2">
                    <span class="text-primary-600/70 dark:text-primary-400/70 mr-1">{{ addr.neighborhood }}</span>
                    {{ addr.city }}, {{ addr.department }}
                  </p>
                </div>
              </div>

              <div class="flex flex-row items-center gap-3 w-full sm:w-auto mt-2 sm:mt-0">
                <button (click)="editExistingAddress(addr)" class="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center hover:bg-primary-500 hover:text-white transition-all shadow-sm">
                  <span class="material-icons-outlined text-[16px]">edit</span>
                </button>
                <button (click)="setDefault(addr.id)" class="w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all shadow-sm"
                        [ngClass]="addr.isDefault ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-400 hover:border-emerald-500'">
                  <span class="material-icons-outlined text-[16px]">check</span>
                </button>
                <button (click)="deleteAddress(addr.id)" class="w-9 h-9 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-400 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all">
                  <span class="material-icons-outlined text-[16px]">delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- ADD/EDIT VIEW -->
        <div *ngIf="activeView() === 'add'" class="animate-fade-in text-left">
          
          <!-- Map Entry Card -->
          <div (click)="openMapTab()" 
               class="mb-8 p-1 rounded-[2.5rem] bg-gradient-to-r from-primary-500/20 via-emerald-500/10 to-transparent border border-primary-500/10 cursor-pointer group hover:scale-[1.01] active:scale-95 transition-all shadow-xl shadow-primary-500/5">
            <div class="flex items-center gap-5 bg-white/60 dark:bg-gray-900/40 backdrop-blur-xl p-4 rounded-[2.3rem]">
              <div class="w-12 h-12 rounded-2xl bg-primary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:rotate-12 transition-transform">
                <span class="material-icons-outlined text-2xl">map</span>
              </div>
              <div class="flex-1">
                <h4 class="text-[11px] font-black uppercase tracking-[0.1em] text-primary-600 dark:text-primary-400">{{ newAddress.id ? 'Repocicionar en mapa' : 'Definir ubicación con mapa' }}</h4>
                <p class="text-[10px] font-bold text-gray-400 dark:text-gray-500 leading-tight">Usa el puntero interactivo para autocompletar tus datos</p>
              </div>
              <span class="material-icons-outlined text-gray-300 dark:text-gray-600 mr-3 group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

           <div class="space-y-8">
             <div class="space-y-4">
               <div class="flex items-center gap-2 mb-1">
                 <span class="material-icons-outlined text-sm text-primary-500">public</span>
                 <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">1. Ubicación General</h4>
               </div>
               <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div class="space-y-1.5">
                   <label class="text-[9px] font-black uppercase tracking-widest text-gray-400 pl-1">País</label>
                   <select [(ngModel)]="newAddress.country" (change)="onCountryChange()" [disabled]="loadingCountries()"
                            class="w-full px-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white cursor-pointer appearance-none">
                     <option value="" disabled>Selecciona...</option>
                     <option *ngFor="let c of countries()" [value]="c">{{ c }}</option>
                   </select>
                 </div>
                 <div class="space-y-1.5">
                   <label class="text-[9px] font-black uppercase tracking-widest text-gray-400 pl-1">Departamento</label>
                   <select [(ngModel)]="newAddress.department" (change)="onStateChange()" [disabled]="!newAddress.country || loadingStates()"
                           class="w-full px-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white cursor-pointer appearance-none">
                     <option value="" disabled>Selecciona...</option>
                     <option *ngFor="let s of states()" [value]="s">{{ s }}</option>
                   </select>
                 </div>
                 <div class="space-y-1.5">
                   <label class="text-[9px] font-black uppercase tracking-widest text-gray-400 pl-1">Ciudad</label>
                   <select [(ngModel)]="newAddress.city" [disabled]="!newAddress.department || loadingCities()"
                           class="w-full px-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white cursor-pointer appearance-none">
                     <option value="" disabled>Selecciona...</option>
                     <option *ngFor="let c of cities()" [value]="c">{{ c }}</option>
                   </select>
                 </div>
                 <div class="space-y-1.5">
                   <label class="text-[9px] font-black uppercase tracking-widest text-gray-400 pl-1">Barrio</label>
                   <input type="text" [(ngModel)]="newAddress.neighborhood" placeholder="Nombre del barrio" 
                          class="w-full px-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white">
                 </div>
               </div>
             </div>

             <div class="space-y-4">
               <div class="flex items-center gap-2 mb-1">
                 <span class="material-icons-outlined text-sm text-emerald-500">local_shipping</span>
                 <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">2. Dirección de Entrega</h4>
               </div>
               <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <label class="text-[9px] font-black uppercase tracking-widest text-primary-500 pl-1">Calle / Carrera / Nro</label>
                    <input type="text" [(ngModel)]="newAddress.street" placeholder="Ej: Calle 10 # 43 - 56" 
                           class="w-full px-5 py-3.5 rounded-2xl border border-primary-100 dark:border-primary-500/20 bg-primary-50/30 dark:bg-primary-900/10 focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white">
                  </div>
                  <div class="space-y-1.5">
                    <label class="text-[9px] font-black uppercase tracking-widest text-gray-400 pl-1">Apto / Torre / Ofi</label>
                    <input type="text" [(ngModel)]="newAddress.apartmentOffice" placeholder="Ej: Torre 4 Apt 302" 
                           class="w-full px-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white">
                  </div>
               </div>
             </div>

             <div class="space-y-8">
                <!-- Group 3: Datos de contacto -->
                <div class="space-y-4">
                   <div class="flex items-center gap-2 mb-1">
                     <span class="material-icons-outlined text-sm text-primary-500">person</span>
                     <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">3. ¿Quién recibe?</h4>
                   </div>
                   <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <input type="text" [(ngModel)]="newAddress.receiverName" placeholder="Nombre completo" 
                            class="w-full px-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white">
                     <input type="tel" [(ngModel)]="newAddress.receiverPhone" placeholder="WhatsApp / Celular" 
                            class="w-full px-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm font-bold transition-all dark:text-white">
                   </div>
                </div>

                <!-- Group 4: Foto y Perfil -->
                <div class="space-y-4">
                   <div class="flex items-center gap-2 mb-1">
                     <span class="material-icons-outlined text-sm text-amber-500">photo_camera</span>
                     <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">4. Detalles y Foto</h4>
                   </div>
                   <div class="col-span-full space-y-2">
                     <label class="text-[9px] font-black uppercase tracking-widest text-gray-400 pl-1">Alias / Nombre (Ej: Casa Mamá, Oficina 2)</label>
                     <div class="relative">
                        <input type="text" [(ngModel)]="newAddress.title" placeholder="Añade un nombre a esta ubicación"
                               class="w-full pl-5 pr-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-xs font-black uppercase transition-all dark:text-white">
                     </div>
                     <div class="flex flex-wrap gap-2 pt-1">
                        <button *ngFor="let tag of ['Casa', 'Oficina', 'Trabajo', 'Papá', 'Mamá']" 
                                type="button"
                                (click)="newAddress.title = tag" 
                                class="px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-800 text-[9px] font-black uppercase tracking-widest hover:bg-primary-500 hover:text-white transition-all shadow-sm"
                                [class.bg-primary-500]="newAddress.title === tag" [class.text-white]="newAddress.title === tag">
                          {{ tag }}
                        </button>
                     </div>
                   </div>
                   
                   <div class="col-span-full space-y-1.5">
                     <label class="text-[9px] font-black uppercase tracking-widest text-gray-400 pl-1">Referencia Adicional (Opcional)</label>
                     <input type="text" [(ngModel)]="newAddress.reference" placeholder="Ej: Puerta roja, frente al parque" 
                            class="w-full px-5 py-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/50 focus:ring-2 focus:ring-primary-500 outline-none text-xs font-bold transition-all dark:text-white">
                   </div>
                   
                   <div class="relative group mt-1">
                     <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" class="hidden">
                     <div *ngIf="!newAddress.image && !newAddress.imageUrl" (click)="fileInput.click()"
                          class="w-full p-6 py-8 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary-500 transition-all text-gray-400 hover:text-primary-500 bg-gray-50/50 dark:bg-gray-900/30">
                       <span class="material-icons-outlined text-3xl">add_a_photo</span>
                       <span class="text-[9px] font-black uppercase tracking-widest text-center">Subir foto de entrada</span>
                     </div>
                     <div *ngIf="newAddress.image || newAddress.imageUrl" class="relative w-full aspect-video rounded-[2rem] overflow-hidden group/img">
                       <img [src]="newAddress.image || resolveImageUrl(newAddress.imageUrl)" 
                            class="w-full h-full object-cover shadow-xl ring-4 ring-white dark:ring-gray-900 group-hover/img:scale-105 transition-all duration-700">
                       <button (click)="removePhoto()" 
                               class="absolute top-3 right-3 w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all z-10">
                         <span class="material-icons-outlined text-[18px]">close</span>
                       </button>
                       <div (click)="fileInput.click()" class="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                          <span class="material-icons-outlined text-white text-2xl">sync</span>
                       </div>
                     </div>
                   </div>
                </div>
             </div>

             <div class="flex items-center gap-3 pt-4 border-t border-gray-50 dark:border-white/5">
               <input type="checkbox" id="isDefaultAdd" [(ngModel)]="newAddress.isDefault" class="w-6 h-6 rounded-lg border-gray-200 text-primary-600 focus:ring-primary-500 cursor-pointer">
               <label for="isDefaultAdd" class="text-[11px] font-black uppercase tracking-widest text-gray-500 cursor-pointer select-none">Marcar como dirección principal</label>
             </div>
           </div>
        </div>
    </ng-template>

    <ng-template #footerContent>
        <button type="button" (click)="activeView() === 'add' ? goToList() : closeModal()" 
                class="text-[11px] sm:text-xs font-black uppercase tracking-widest text-muted hover:text-rose-500 transition-colors">
          {{ activeView() === 'add' ? (newAddress.id ? 'Cancelar Edición' : 'Cancelar') : 'Cerrar' }}
        </button>
        <div class="flex-1 lg:flex-none flex justify-center lg:justify-end gap-3">
          <app-button
            *ngIf="activeView() === 'add'"
            (click)="saveAddress()"
            [disabled]="!newAddress.street || !newAddress.city || !newAddress.department || !newAddress.neighborhood || !newAddress.receiverName || !newAddress.receiverPhone"
            [loading]="savingAddress()"
            [label]="newAddress.id ? 'Actualizar Dirección' : 'Guardar Dirección'"
            [icon]="newAddress.id ? 'check_circle' : 'save'"
            variant="primary"
            size="md"
            [fullWidth]="isMobile()"
            class="lg:min-w-[180px] shadow-xl shadow-primary-500/10">
          </app-button>
        </div>
    </ng-template>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .animate-fade-in-up { animation: fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .animate-bounce-slow { animation: bounce 3s infinite; }
    @keyframes bounce { 0%, 100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -10px); } }

    /* Custom Premium Marker V2 (High Visibility) */
    .premium-marker { display: flex; align-items: center; justify-content: center; width: 44px !important; height: 44px !important; pointer-events: none; }
    .marker-pin { width: 34px; height: 34px; border-radius: 50% 50% 50% 0; background: #f43f5e; position: absolute; transform: translate(0, -22px) rotate(-45deg); box-shadow: 0 10px 25px rgba(244, 63, 94, 0.4); border: 2.5px solid white; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); z-index: 10; }
    .marker-pin::after { content: ''; width: 10px; height: 10px; border-radius: 50%; background: white; position: absolute; top: 10px; left: 10px; }
    .marker-pulse { position: absolute; width: 16px; height: 16px; background: rgba(244, 63, 94, 0.4); border-radius: 50%; animation: pulse-radar 1.5s infinite ease-out; bottom: 0; left: 50%; margin-left: -8px; margin-bottom: -4px; z-index: 5; }
    @keyframes pulse-radar { 0% { transform: scale(0.5); opacity: 1; } 100% { transform: scale(5); opacity: 0; } }
  `]
})
export class AddressModalComponent implements OnDestroy {
  @Input() show = false;
  @Input() initialView: 'list' | 'add' | 'map' = 'list';
  @Input() editData: any = null;
  @Output() showChange = new EventEmitter<boolean>();
  @Output() addressAdded = new EventEmitter<void>();

  private addressService = inject(AddressService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private breakpointObserver = inject(BreakpointObserver);
  private http = inject(HttpClient);
  private utilsService = inject(UtilsService);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  activeView = signal<'list' | 'add' | 'map'>('list');

  // Cascading Drops
  countries = signal<string[]>([]);
  states = signal<string[]>([]);
  cities = signal<string[]>([]);

  loadingCountries = signal(false);
  loadingStates = signal(false);
  loadingCities = signal(false);

  // Form State
  savingAddress = signal(false);
  addresses = this.addressService.addresses;

  newAddress = {
    id: null as number | null,
    title: 'Casa',
    country: 'Colombia',
    department: '',
    city: '',
    neighborhood: '',
    street: '',
    apartmentOffice: '',
    reference: '',
    receiverName: '',
    receiverPhone: '',
    isDefault: false,
    latitude: null as number | null,
    longitude: null as number | null,
    image: null as string | null,
    imageUrl: null as string | null
  };

  // Map state
  private map: L.Map | null = null;
  private marker: L.Marker | null = null;
  mapPinAddress = signal<{main: string, sub: string} | null>(null);
  mapSearchQuery = '';
  fetchingMapAddress = signal(false);
  searchingMapLocation = signal(false);
  showMapSuggestions = signal(false);
  mapSuggestions = signal<any[]>([]);
  mapSearchSubject = new Subject<string>();

  private viewEffect = effect(() => {
    if (this.show) {
      if (this.editData) {
        this.populateForm(this.editData);
        this.activeView.set('add');
      } else {
        this.resetForm();
        this.activeView.set(this.initialView as any);
      }
      
      if (this.activeView() === 'map') {
        setTimeout(() => this.initMap(), 100);
      }
    } else {
      this.resetForm();
      this.newAddress.id = null;
      if (this.map) {
        this.map.remove();
        this.map = null;
      }
    }
  }, { allowSignalWrites: true });

  ngOnInit() {
    this.loadCountries();
    
    this.mapSearchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      switchMap(query => {
        if (!query || query.length < 3) return of([]);
        this.searchingMapLocation.set(true);
        return this.http.get<any[]>(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`);
      }),
      catchError(() => of([]))
    ).subscribe(results => {
      this.mapSuggestions.set(results);
      this.showMapSuggestions.set(this.mapSearchQuery.length >= 3);
      this.searchingMapLocation.set(false);
    });

  }

  ngOnDestroy() {
    // Scroll management removed to avoid issues
  }

  // --- Map Logic ---
  initMap() {
    if (this.map) { this.map.remove(); this.map = null; }
    this.map = L.map('leaflet-map-container', { center: [4.5709, -74.2973], zoom: 6, zoomControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map);
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.updateMarker(e.latlng.lat, e.latlng.lng);
      this.reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    if (this.newAddress.latitude && this.newAddress.longitude) {
      // Prioridad 1: Tenemos coordenadas directas (Edición o punto previo)
      this.updateMarker(this.newAddress.latitude, this.newAddress.longitude);
      this.reverseGeocode(this.newAddress.latitude, this.newAddress.longitude);
    } else if (this.newAddress.street && this.newAddress.city) {
      // Prioridad 2: Buscar por texto (Fuzzy search)
      const parts = [];
      if (this.newAddress.street) parts.push(this.newAddress.street);
      if (this.newAddress.neighborhood) parts.push(this.newAddress.neighborhood);
      if (this.newAddress.city) parts.push(this.newAddress.city);
      if (this.newAddress.department) parts.push(this.newAddress.department);
      if (this.newAddress.country) parts.push(this.newAddress.country);
      
      const query = parts.join(', ');
      this.searchingMapLocation.set(true);
      
      this.http.get<any[]>(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`)
        .subscribe({
          next: (res) => {
            if (res && res.length > 0) {
              const lat = parseFloat(res[0].lat);
              const lon = parseFloat(res[0].lon);
              this.updateMarker(lat, lon);
              this.reverseGeocode(lat, lon); // Forzar que aparezca la "tarjeta" y se sync el form
            }
            this.searchingMapLocation.set(false);
          },
          error: () => this.searchingMapLocation.set(false)
        });
    }
  }

  updateMarker(lat: number, lng: number, zoom?: number) {
    const targetZoom = zoom || Math.max(this.map!.getZoom(), 18);
    
    if (this.marker) { 
      this.marker.setLatLng([lat, lng]); 
      this.marker.setZIndexOffset(1000);
    } else {
      const customIcon = L.divIcon({
        className: 'premium-marker',
        html: '<div class="marker-pulse"></div><div class="marker-pin"></div>',
        iconSize: [44, 44],
        iconAnchor: [22, 44]
      });
      this.marker = L.marker([lat, lng], { icon: customIcon, zIndexOffset: 1000 }).addTo(this.map!);
    }

    this.map!.flyTo([lat, lng], targetZoom, {
      duration: 1.2,
      easeLinearity: 0.2
    });
  }

  reverseGeocode(lat: number, lng: number) {
    this.fetchingMapAddress.set(true);
    // Agregamos zoom=18 para exigir precisión a nivel de edificio/calle a OpenStreetMap
    this.http.get<any>(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`)
      .subscribe({
        next: (data) => {
          if (data && data.address) {
            const main = data.display_name.split(',')[0];
            const sub = data.display_name.split(',').slice(1, 4).join(',').trim();
            this.mapPinAddress.set({ main, sub });
            
            const addr = data.address;
            if (addr.country) this.newAddress.country = addr.country;
            this.newAddress.city = addr.city || addr.town || addr.village || '';
            this.newAddress.street = addr.road ? `${addr.road} ${addr.house_number || ''}`.trim() : main;
            this.newAddress.neighborhood = sub || addr.suburb || addr.neighbourhood || '';
            this.newAddress.department = addr.state || '';
            this.newAddress.latitude = lat;
            this.newAddress.longitude = lng;
            
            if (this.newAddress.country) this.onCountryChange(false);
            // Note: onStateChange is now automatically chained inside onCountryChange!
          }
          this.fetchingMapAddress.set(false);
        },
        error: () => this.fetchingMapAddress.set(false)
      });
  }

  openMapTab() { this.activeView.set('map'); setTimeout(() => this.initMap(), 100); }
  cancelMap() { this.activeView.set('add'); if (this.map) { this.map.remove(); this.map = null; } }
  useMapAddress() { this.activeView.set('add'); }

  locateMe() {
    if (!navigator.geolocation) {
      this.toastService.error('Tu navegador no soporta geolocalización');
      return;
    }
    this.fetchingMapAddress.set(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.updateMarker(pos.coords.latitude, pos.coords.longitude);
        this.reverseGeocode(pos.coords.latitude, pos.coords.longitude);
      },
      err => {
        this.fetchingMapAddress.set(false);
        this.toastService.error('No pudimos obtener tu ubicación. Revisa los permisos de GPS.');
      },
      { timeout: 10000 }
    );
  }

  onMapSearchType(event: any) { this.mapSearchSubject.next(event.target.value); }
  selectMapAddress(place: any) {
    this.updateMarker(parseFloat(place.lat), parseFloat(place.lon));
    this.reverseGeocode(parseFloat(place.lat), parseFloat(place.lon));
    this.mapSearchQuery = place.display_name;
    this.showMapSuggestions.set(false);
  }
  searchMapPlace(q: string) {
    this.http.get<any[]>(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`)
      .subscribe(res => { if (res.length) this.selectMapAddress(res[0]); });
  }
  hideMapSuggestionsDelay() { setTimeout(() => this.showMapSuggestions.set(false), 200); }
  extractMainAddress(p: any) { return p.display_name.split(',')[0]; }
  extractSecondaryAddress(p: any) { return p.display_name.split(',').slice(1).join(','); }

  // --- Core Manual Logic ---
  loadCountries() {
    this.loadingCountries.set(true);
    this.http.get<any>('https://countriesnow.space/api/v0.1/countries/positions')
      .subscribe({ next: (res) => {
          this.countries.set(res.data.map((c: any) => c.name).sort());
          this.loadingCountries.set(false);
      }, error: () => this.loadingCountries.set(false) });
  }

  onCountryChange(isUserInput: boolean = true) {
    this.loadingStates.set(true);
    if (isUserInput) {
      this.states.set([]); this.cities.set([]);
      this.newAddress.department = '';
      this.newAddress.city = '';
    }
    
    // Backup values to restore and chain
    const preservedDepartment = this.newAddress.department;
    const preservedCity = this.newAddress.city;

    this.http.post<any>('https://countriesnow.space/api/v0.1/countries/states', { country: this.newAddress.country })
      .subscribe({ next: (res) => {
          if (res && res.data && res.data.states) {
            const fetchedStates: string[] = res.data.states.map((s: any) => s.name).sort();
            this.states.set(fetchedStates);

            if (!isUserInput && preservedDepartment !== null && preservedDepartment !== undefined) {
               let finalDepartment = preservedDepartment;
               
               if (preservedDepartment) {
                 const normalize = (str: string) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/( department| province| d\.c\.)/gi, '').replace(/[^a-z0-9]/gi, '').trim();
                 const cleanPreserved = normalize(preservedDepartment);
                 
                 const perfectMatch = fetchedStates.find(s => s === preservedDepartment);
                 const partialMatch = !perfectMatch ? fetchedStates.find(s => normalize(s) === cleanPreserved) : null;
                 const fuzzyMatch = !perfectMatch && !partialMatch ? fetchedStates.find(s => {
                    const cleanS = normalize(s);
                    return cleanS.includes(cleanPreserved) || cleanPreserved.includes(cleanS);
                 }) : null;
                 
                 finalDepartment = perfectMatch || partialMatch || fuzzyMatch || preservedDepartment;
               }
               
               setTimeout(() => {
                 this.newAddress.department = finalDepartment;
                 if (finalDepartment) {
                   this.onStateChange(false, preservedCity);
                 }
               }, 0);
            }
          } else {
            this.states.set([]);
          }
          this.loadingStates.set(false);
      }, error: () => {
          this.states.set([]);
          this.loadingStates.set(false);
      } });
  }

  onStateChange(isUserInput: boolean = true, fallbackCity?: string) {
    this.loadingCities.set(true);
    if (isUserInput) {
      this.cities.set([]);
      this.newAddress.city = '';
    }

    const targetCity = fallbackCity !== undefined ? fallbackCity : this.newAddress.city;

    this.http.post<any>('https://countriesnow.space/api/v0.1/countries/state/cities', { 
      country: this.newAddress.country, state: this.newAddress.department 
    }).subscribe({ next: (res) => {
        if (res && res.data) {
          const fetchedCities: string[] = res.data.sort();
          this.cities.set(fetchedCities);

          if (!isUserInput && targetCity !== null && targetCity !== undefined) {
             let finalCity = targetCity;
             
             if (targetCity) {
                 const normalize = (str: string) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/( municipality)/gi, '').replace(/[^a-z0-9]/gi, '').trim();
                 const cleanTarget = normalize(targetCity);
                 
                 const perfectMatch = fetchedCities.find(c => c === targetCity);
                 const partialMatch = !perfectMatch ? fetchedCities.find(c => normalize(c) === cleanTarget) : null;
                 const fuzzyMatch = !perfectMatch && !partialMatch ? fetchedCities.find(c => {
                     const cleanC = normalize(c);
                     return cleanC.includes(cleanTarget) || cleanTarget.includes(cleanC);
                 }) : null;

                 finalCity = perfectMatch || partialMatch || fuzzyMatch || targetCity;
             }
             
             setTimeout(() => this.newAddress.city = finalCity, 0);
          }
        } else {
          this.cities.set([]);
        }
        this.loadingCities.set(false);
    }, error: () => {
        this.cities.set([]);
        this.loadingCities.set(false);
    } });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { this.toastService.error('Máximo 5MB'); return; }
      const reader = new FileReader();
      reader.onload = () => { this.newAddress.image = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  removePhoto() { this.newAddress.image = null; this.newAddress.imageUrl = null; }
  resolveImageUrl(url: string | null) { return this.utilsService.resolveImageUrl(url); }

  populateForm(data: any) {
    let cleanTitle = (data.title || 'Casa').replace(/[\u{1F3E0}\u{1F3E2}\u{1F4BC}\u{1F4CD}🏠🏢💼📍\s]+$/gu, '').trim();

    this.newAddress = {
      id: data.id, title: cleanTitle, country: data.country || 'Colombia',
      department: data.department || '', city: data.city || '', neighborhood: data.neighborhood || '',
      street: data.street || '', apartmentOffice: data.apartmentOffice || '',
      reference: data.reference || '', receiverName: data.receiverName || '',
      receiverPhone: data.receiverPhone || '', isDefault: data.isDefault || false,
      latitude: data.latitude || null, longitude: data.longitude || null,
      image: null, imageUrl: data.imageUrl || null
    };
    if (this.newAddress.country) this.onCountryChange(false);
    // Note: onStateChange is now automatically chained inside onCountryChange!
  }

  editExistingAddress(address: any) { this.populateForm(address); this.activeView.set('add'); }

  saveAddress() {
    this.savingAddress.set(true);
    const request: any = { ...this.newAddress };
    delete request.imageUrl; // Clear metadata not needed in request
    delete request.id;

    if (this.newAddress.id) {
      this.addressService.updateAddress(this.newAddress.id, request).subscribe({
        next: () => { this.toastService.success('Actualizada'); this.addressAdded.emit(); this.closeModal(); },
        error: () => { this.toastService.error('Error'); this.savingAddress.set(false); }
      });
    } else {
      this.addressService.addAddress(request).subscribe({
        next: () => { this.toastService.success('Guardada'); this.addressAdded.emit(); this.closeModal(); },
        error: () => { this.toastService.error('Error'); this.savingAddress.set(false); }
      });
    }
  }

  async deleteAddress(id: number) {
    if (await this.confirmService.confirm({ title: '¿Eliminar?', message: 'Se borrará permanentemente.', confirmText: 'Borrar', isDanger: true })) {
      this.addressService.deleteAddress(id).subscribe({
        next: () => { this.toastService.info('Eliminada'); this.addressAdded.emit(); },
        error: () => this.toastService.error('Error')
      });
    }
  }

  setDefault(id: number) {
    this.addressService.setDefault(id).subscribe({
      next: () => { this.toastService.success('Principal establecida'); this.addressAdded.emit(); },
      error: () => this.toastService.error('Error')
    });
  }

  closeModal() { this.showChange.emit(false); this.resetForm(); }

  goToList() {
    this.activeView.set('list');
    setTimeout(() => this.resetForm(), 150);
  }

  startNewAddress() {
    this.resetForm();
    this.activeView.set('add');
  }

  resetForm() {
    this.newAddress = {
      id: null, title: 'Casa', country: 'Colombia', department: '', city: '',
      neighborhood: '', street: '', apartmentOffice: '', reference: '',
      receiverName: '', receiverPhone: '', isDefault: false, image: null, imageUrl: null,
      latitude: null, longitude: null
    };
    if (this.newAddress.country) this.onCountryChange(true);
    this.savingAddress.set(false);
  }
}
