import { Component, OnInit, inject, signal, effect, computed, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AppSettingsService } from '../../../../core/services/app-settings.service';
import { UtilsService } from '../../../../core/services/utils.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Reservation, ReservationStatus } from '../../../../models/reservation.model';
import { RouterModule, Router } from '@angular/router';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { ToastComponent } from '../../../../shared/components/toast/toast.component';
import { AuthService } from '../../../../core/services/auth.service';
import { CurrencyService } from '../../../../core/services/currency.service';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';

@Component({
  selector: 'app-delivery-dashboard',
  standalone: true,
  imports: [CommonModule, DecimalPipe, RouterModule, AppButtonComponent, FormsModule, ToastComponent, AppCurrencyPipe],
  template: `
    <div class="flex flex-col lg:flex-row h-[calc(100vh-64px)] w-full overflow-hidden bg-white dark:bg-gray-900 relative">
      
      <!-- Sidebar Orders List -->
      <div 
        [style.width]="isSidebarVisible() ? '400px' : '0px'"
        class="h-full border-r border-slate-200 dark:border-white/5 flex flex-col z-20 transition-all duration-500 ease-in-out relative overflow-hidden flex-shrink-0 bg-gray-50/30 dark:bg-black/20"
      >
        <div class="w-[400px] h-full flex flex-col">
          <!-- Sidebar Header -->
          <div class="p-6 pb-4">
             <div class="flex items-center justify-between mb-6">
                 <div>
                    <h2 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-widest">{{ activeFilter() === 'HISTORY' ? 'Historial Entregas' : 'Entregas Activas' }}</h2>
                    <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Logística en Tiempo Real</p>
                 </div>
                 <div class="flex items-center gap-2">
                    <span class="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-[10px] font-black" *ngIf="activeFilter() === 'HISTORY'">{{ historyCount() }}</span>
                    <span class="px-2 py-1 rounded-lg bg-primary-500/10 text-primary-500 text-[10px] font-black" *ngIf="activeFilter() !== 'HISTORY'">{{ activeCount() }}</span>
                 </div>
             </div>

             <!-- Filters -->
             <div class="flex bg-gray-200/50 dark:bg-white/5 p-1 rounded-2xl mb-4">
                <button *ngFor="let opt of filterOptions"
                        (click)="activeFilter.set(opt.value)"
                        [class]="activeFilter() === opt.value ? 'bg-white dark:bg-white/10 text-primary-600 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'"
                        class="flex-1 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">
                   {{ opt.label }}
                </button>
             </div>

             <!-- Search -->
             <div class="relative mb-4">
                <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">search</span>
                <input type="text" 
                       [(ngModel)]="searchQuery" 
                       placeholder="Buscar cliente o barrio..." 
                       class="w-full h-10 pl-11 pr-4 bg-gray-200/50 dark:bg-white/5 border-none rounded-xl text-[10px] font-bold text-gray-900 dark:text-white placeholder:text-gray-500 transition-all outline-none">
             </div>
          </div>

          <!-- Orders List -->
          <div class="flex-1 overflow-y-auto space-y-3 p-6 pt-0 scrollbar-hide" *ngIf="filteredReservations().length > 0; else noReservations">
             <div *ngFor="let res of filteredReservations()" 
                  (click)="selectReservation(res)"
                  [class]="selectedReservation()?.id === res.id 
                    ? 'border-primary-500/50 bg-white/100 dark:bg-primary-500/5 shadow-2xl scale-[1.02] -translate-y-0.5' 
                    : 'bg-white/80 dark:bg-white/[0.03] border border-gray-100 dark:border-white/[0.05] hover:border-primary-500/30 dark:hover:border-primary-500/30 hover:shadow-xl'"
                  class="p-5 rounded-[2.5rem] transition-all duration-500 cursor-pointer group relative overflow-hidden border-2">
                
                <!-- Glow Effect for selected -->
                <div *ngIf="selectedReservation()?.id === res.id" class="absolute -right-4 -top-4 w-20 h-20 bg-primary-500/10 blur-2xl rounded-full"></div>

                <div class="flex justify-between items-center mb-3 relative z-10">
                   <span class="text-[9px] font-black text-primary-500 dark:text-primary-400 uppercase tracking-widest">{{ getOrderReference(res) }}</span>
                   <span [class]="getStatusClass(res.status)" class="text-[8px] font-black px-2.5 py-1 rounded-xl uppercase tracking-widest shadow-sm">
                      {{ translateStatus(res.status) }}
                   </span>
                </div>

                <div class="mb-3 relative z-10">
                   <h4 class="text-[15px] font-black text-gray-950 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">{{ res.customerName }}</h4>
                   <p class="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase truncate mt-1.5 flex items-center gap-1.5">
                      <span class="material-icons-outlined text-[14px]">location_on</span>
                      {{ res.neighborhood || 'Sin Hub' }}
                   </p>
                </div>
                
                <div class="pt-4 border-t border-slate-100 dark:border-white/[0.05] flex items-center justify-between relative z-10">
                   <p class="text-[14px] font-black text-gray-950 dark:text-white">{{ res.total | appCurrency }}</p>
                   <p class="text-[9px] font-black text-gray-400 dark:text-slate-500 tracking-wider">{{ res.createdAt | date:'HH:mm' }}</p>
                </div>
             </div>
          </div>

          <ng-template #noReservations>
             <div class="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-30">
                <span class="material-icons-outlined text-5xl mb-3">local_shipping</span>
                <p class="text-[10px] font-black uppercase tracking-widest">No hay pedidos</p>
             </div>
          </ng-template>
        </div>
      </div>

      <!-- Main Map Area -->
      <div class="flex-1 h-full relative bg-[#f8fafc] dark:bg-gray-900">
           <div id="deliveryMap" class="absolute inset-0 z-0 h-full w-full"></div>

            <!-- Floating Toggle Sidebar Button & Sync -->
            <div class="absolute left-6 top-6 z-10 flex flex-col gap-3">
                <button (click)="isSidebarVisible.set(!isSidebarVisible())" 
                        class="w-10 h-10 rounded-xl bg-white/90 dark:bg-gray-800/80 backdrop-blur-md flex items-center justify-center text-gray-500 hover:text-primary-500 shadow-xl transition-all border border-white/10 active:scale-95"
                        title="Alternar Lista">
                  <span class="material-icons-outlined transition-transform duration-500" [class.rotate-180]="!isSidebarVisible()">
                     {{ isSidebarVisible() ? 'first_page' : 'last_page' }}
                  </span>
                </button>
                
                <button (click)="loadReservations()" 
                        class="w-10 h-10 rounded-xl bg-white/90 dark:bg-gray-800/80 backdrop-blur-md flex items-center justify-center text-gray-500 hover:text-primary-500 shadow-xl transition-all border border-white/10 active:scale-95"
                        title="Sincronizar">
                  <span class="material-icons-outlined">sync</span>
                </button>
            </div>
           
            <!-- Map Overlay: Detail Card -->
            <div *ngIf="selectedReservation() as res" 
                 [class.h-auto]="!isDetailMinimized()"
                 [class.h-14]="isDetailMinimized()"
                 class="absolute bottom-6 left-6 right-6 lg:left-auto lg:right-6 lg:w-[460px] z-20 transition-all ease-in-out">
              
              <div class="bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-2xl relative overflow-hidden">
                 <button (click)="isDetailMinimized.set(!isDetailMinimized())" 
                          class="absolute top-4 right-4 w-8 h-8 rounded-xl bg-gray-100 dark:bg-white/10 hover:bg-gray-200 transition-all flex items-center justify-center text-gray-500 active:scale-95 z-30">
                    <span class="material-icons-outlined transition-transform duration-500" [class.rotate-180]="isDetailMinimized()">{{ isDetailMinimized() ? 'expand_less' : 'expand_more' }}</span>
                 </button>

                 <!-- Content -->
                 <div class="flex items-center justify-between" [class.mb-6]="!isDetailMinimized()">
                    <div class="min-w-0 pr-10">
                       <span class="text-[8px] font-black text-primary-500 uppercase tracking-widest">{{ getOrderReference(res) }}</span>
                       <h2 class="text-lg font-black text-gray-900 dark:text-white leading-tight truncate">{{ res.customerName }}</h2>
                    </div>
                    <div *ngIf="!isDetailMinimized()" class="text-right">
                       <div class="px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest bg-primary-500/10 text-primary-500 border border-primary-500/20">
                          {{ res.total | appCurrency }}
                       </div>
                    </div>
                 </div>

                 <div class="transition-all duration-500 overflow-hidden" 
                       [class.max-h-0]="isDetailMinimized()" 
                       [class.opacity-0]="isDetailMinimized()"
                       [class.max-h-[800px]]="!isDetailMinimized()">
                       
                       <div class="space-y-4 mb-6">
                         <!-- Details -->
                         <div class="flex items-start gap-3 p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                            <span class="material-icons-outlined text-primary-500 text-sm mt-0.5">place</span>
                            <div class="flex-1">
                               <p class="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">Destino</p>
                               <p class="text-[11px] font-bold text-gray-800 dark:text-gray-200">{{ res.shippingAddress || res.neighborhood }}</p>
                            </div>
                            <button (click)="centerMapOnReservation()" class="w-8 h-8 rounded-lg bg-white dark:bg-white/10 shadow-sm flex items-center justify-center text-primary-600 active:scale-90 transition-transform" title="Centrar en Cliente">
                               <span class="material-icons-outlined text-sm">my_location</span>
                            </button>
                         </div>

                         <!-- Products Toggle -->
                         <div class="border border-slate-100 dark:border-white/10 rounded-2xl overflow-hidden bg-white dark:bg-transparent">
                            <button (click)="isProductsExpanded.set(!isProductsExpanded())" 
                                    class="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                               <div class="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                  <span class="material-icons-outlined text-sm">shopping_bag</span>
                                  <span class="text-[10px] font-black uppercase tracking-widest">{{ res.items.length }} Productos</span>
                                </div>
                                <span class="material-icons-outlined text-sm transition-transform" [class.rotate-180]="isProductsExpanded()">expand_more</span>
                            </button>
                            <div *ngIf="isProductsExpanded()" class="px-4 pb-4 animate-in fade-in slide-in-from-top-2 duration-300">
                               <div class="max-h-40 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                                  <div *ngFor="let item of res.items" class="flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 text-[10px]">
                                     <div class="flex items-center gap-2 truncate">
                                        <span class="font-black text-primary-600">{{ item.quantity }}x</span>
                                        <span class="font-bold text-gray-700 dark:text-gray-300 truncate">{{ item.productName }}</span>
                                     </div>
                                     <span class="font-black text-gray-900 dark:text-white shrink-0">{{ (item.price * item.quantity) | appCurrency }}</span>
                                  </div>
                               </div>
                            </div>
                         </div>

                         <div *ngIf="res.deliveryNotes" class="p-4 rounded-2xl bg-primary-500/5 border border-primary-500/10 flex gap-3">
                            <span class="material-icons-outlined text-primary-500 text-sm">edit_note</span>
                            <p class="text-[10px] font-bold text-gray-700 dark:text-gray-300 leading-tight">{{ res.deliveryNotes }}</p>
                         </div>
                       </div>

                       <!-- Tools Area: Maps & WhatsApp -->
                       <div class="grid grid-cols-3 gap-3 mb-6">
                         <app-button label="WA" icon="chat" variant="success" [fullWidth]="true" (click)="contactWhatsApp(res)" size="sm"></app-button>
                         <app-button label="Maps" icon="map" variant="primary-outline" [fullWidth]="true" (click)="navigateGoogleMaps(res)" size="sm"></app-button>
                         <app-button label="Waze" icon="explore" variant="primary-outline" [fullWidth]="true" (click)="navigateWaze(res)" size="sm"></app-button>
                       </div>

                       <!-- Primary Workflow Action -->
                       <div class="flex gap-3">
                         <ng-container *ngIf="isAdmin() || isDeliverer()">
                            <!-- Action: Claim -->
                            <app-button *ngIf="res.status === 'READY_FOR_DELIVERY' && !res.delivererId" 
                                        label="Tomar Pedido" [icon]="'hail'" [variant]="'primary'" [fullWidth]="true" (click)="claimOrder(res)" size="lg" class="flex-1"></app-button>
                            
                            <!-- Action: Start Route -->
                            <app-button *ngIf="res.status === 'READY_FOR_DELIVERY' && res.delivererId === authService.currentUser()?.id" 
                                        label="Iniciar Ruta" [icon]="'local_shipping'" [variant]="'primary'" [fullWidth]="true" (click)="startRoute(res)" size="lg" class="flex-1"></app-button>
                            
                            <!-- Action: Complete -->
                            <app-button *ngIf="res.status === 'SHIPPED'" 
                                        label="Confirmar Entrega" [icon]="'done_all'" [variant]="'success'" [fullWidth]="true" (click)="confirmComplete(res)" size="lg" class="flex-1"></app-button>
                         </ng-container>
                       </div>
                  </div>
              </div>
            </div>

            <!-- Empty State -->
            <div *ngIf="!selectedReservation()" class="absolute inset-0 flex flex-col items-center justify-center p-12 text-center pointer-events-none z-0">
              <span class="material-icons-outlined text-7xl text-primary-500 opacity-10 mb-4 scale-150">map</span>
              <h2 class="text-2xl font-black text-gray-400 dark:text-gray-800 uppercase tracking-widest">Mapa de Entregas</h2>
              <p class="text-[10px] font-bold text-gray-500 max-w-xs mt-2 uppercase tracking-[0.2em]">Selecciona un pedido para ver la ruta</p>
            </div>
      </div>
    </div>

    <!-- Completion Modal (POD) -->
    <div *ngIf="isCompletionModalOpen()" class="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
      <div class="bg-white dark:bg-gray-800 w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-gray-700 p-8 animate-in zoom-in-95 duration-300">
        
        <!-- Header -->
        <div class="text-center mb-8">
            <div class="w-16 h-16 rounded-3xl bg-primary-500/10 text-primary-500 flex items-center justify-center mx-auto mb-4">
                <span class="material-icons-outlined text-3xl">{{ completionStep() === 1 ? 'pin' : 'add_a_photo' }}</span>
            </div>
            <h3 class="text-xl font-black text-gray-900 dark:text-white uppercase tracking-widest">{{ completionStep() === 1 ? 'Código de Seguridad' : 'Evidencia de Entrega' }}</h3>
            <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                {{ completionStep() === 1 ? 'Ingresa el código de 4 dígitos del cliente' : 'Sube una foto de la entrega (Opcional)' }}
            </p>
        </div>

        <!-- Step 1: OTP -->
        <div *ngIf="completionStep() === 1" class="space-y-8">
            <input type="text" [(ngModel)]="otpCode" maxlength="4" placeholder="0000"
                   class="w-full h-16 bg-gray-100 dark:bg-white/5 border-2 border-transparent focus:border-primary-500 rounded-2xl text-center text-4xl font-black tracking-[0.5em] outline-none">
            
            <div class="flex gap-3">
                <app-button (click)="nextStep()" [disabled]="otpCode().length !== 4" label="Siguiente" [fullWidth]="true" [variant]="'primary-outline'" size="lg"></app-button>
                <app-button (click)="closeCompletionModal()" label="Cancelar" [fullWidth]="true" [variant]="'ghost'"></app-button>
            </div>
        </div>

        <!-- Step 2: Photo -->
        <div *ngIf="completionStep() === 2" class="space-y-6">
            <!-- Photo Upload Area -->
            <div class="relative group">
                <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" class="hidden">
                <div (click)="fileInput.click()" 
                     class="w-full aspect-[4/3] rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-primary-500/50 hover:bg-primary-500/5 transition-all overflow-hidden relative">
                    
                    <div *ngIf="!previewUrl()" class="text-center p-6">
                        <span class="material-icons-outlined text-4xl text-gray-300 dark:text-gray-700 mb-2">cloud_upload</span>
                        <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Toca para tomar foto o subir archivo</p>
                    </div>

                    <img *ngIf="previewUrl()" [src]="previewUrl()" class="w-full h-full object-cover">
                    
                    <!-- Remove overlay -->
                    <div *ngIf="previewUrl()" class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span class="material-icons-outlined text-white">refresh</span>
                    </div>
                </div>
            </div>
            
            <div class="flex flex-col gap-3">
                <app-button (click)="submitCompletion()" label="Finalizar Entrega" [fullWidth]="true" [variant]="'success'" size="lg"></app-button>
                <button (click)="completionStep.set(1)" class="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-primary-500 transition-colors">Volver al código</button>
            </div>
        </div>
      </div>
    </div>

    <app-toast></app-toast>

    <style>
      .marker-pin {
        width: 14px; height: 14px; background: rgba(var(--color-primary-500), 1); border: 2px solid white;
        border-radius: 50% 50% 50% 0; transform: rotate(-45deg);
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      }
      .custom-scrollbar::-webkit-scrollbar { width: 4px; }
      .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
    </style>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class DeliveryDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private reservationService = inject(ReservationService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  public utilsService = inject(UtilsService);
  public authService = inject(AuthService);
  public currencyService = inject(CurrencyService);
  private appSettingsService = inject(AppSettingsService);
  public notificationService = inject(NotificationService);

  isAdmin = computed(() => this.authService.isAdmin());
  isDeliverer = computed(() => this.authService.isDeliverer());

  reservations = signal<Reservation[]>([]);
  selectedReservation = signal<Reservation | null>(null);
  activeFilter = signal<'ALL' | 'READY' | 'SHIPPED' | 'HISTORY'>('ALL');
  isDetailMinimized = signal(false);
  isSidebarVisible = signal(true);
  searchQuery = '';

  isCompletionModalOpen = signal(false);
  isProductsExpanded = signal(false);
  otpCode = signal('');
  
  // POD Evidence
  completionStep = signal(1);
  selectedFile = signal<File | null>(null);
  previewUrl = signal<string | null>(null);

  private map?: L.Map;
  private markers: Map<number, L.Marker> = new Map();

  filterOptions: { value: 'ALL' | 'READY' | 'SHIPPED' | 'HISTORY', label: string }[] = [
    { value: 'ALL', label: 'Pendientes' },
    { value: 'SHIPPED', label: 'En Ruta' },
    { value: 'HISTORY', label: 'Historial' }
  ];

  deliverableReservations = computed(() => {
    return this.reservations().filter(r => ['READY_FOR_DELIVERY', 'SHIPPED', 'COMPLETED'].includes(r.status));
  });

  activeCount = computed(() => this.deliverableReservations().filter(r => r.status !== 'COMPLETED').length);
  historyCount = computed(() => this.deliverableReservations().filter(r => r.status === 'COMPLETED').length);

  filteredReservations = computed(() => {
    const filter = this.activeFilter() as any;
    const query = this.searchQuery.toLowerCase();
    const currentUserId = this.authService.currentUser()?.id;
    let all = this.deliverableReservations();

    if (query) {
      all = all.filter(r => (r.customerName?.toLowerCase() || '').includes(query) || (r.neighborhood?.toLowerCase() || '').includes(query));
    }

    if (filter === 'HISTORY') {
      return all.filter(r => r.status === 'COMPLETED' && r.delivererId === currentUserId);
    }

    // For active views, exclude completed
    const active = all.filter(r => r.status !== 'COMPLETED');
    if (filter === 'ALL') return active;
    if (filter === 'READY') return active.filter(r => r.status === 'READY_FOR_DELIVERY');
    return active.filter(r => r.status === 'SHIPPED');
  });

  ngOnInit() {
    this.loadReservations();
    
    // Auto-refresh when new delivery notifications or reservation updates arrive
    effect(() => {
        const count = this.notificationService.deliveryUnreadCount();
        const resUpdate = this.notificationService.lastReservationUpdate();
        
        if (count > 0 || resUpdate) {
            console.log('⚡ DeliveryDashboard: Real-time sync (Map)', resUpdate?.reason || 'New notification');
            this.loadReservations();
        }
    }, { allowSignalWrites: true });

    effect(() => {
        if (this.selectedReservation()) {
            this.centerMapOnReservation();
        }
    });
  }

  ngAfterViewInit() {
    this.initMap();
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  loadReservations() {
    if (this.isAdmin()) {
      this.reservationService.getAllReservationsAdmin().subscribe(res => {
        this.reservations.set(res);
        this.updateMarkers();
      });
    } else {
      import('rxjs').then(({ forkJoin }) => {
        forkJoin({
          available: this.reservationService.getAvailableDeliveryOrders(),
          assigned: this.reservationService.getAssignedDeliveryOrders()
        }).subscribe(({ available, assigned }) => {
          const all = [...available, ...assigned];
          // Remove duplicates if any
          const unique = all.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
          this.reservations.set(unique);
          this.updateMarkers();
        });
      });
    }
  }

  initMap() {
    const settings = this.appSettingsService.settings();
    const startLat = settings?.storeLatitude || 4.6097;
    const startLng = settings?.storeLongitude || -74.0817;

    this.map = L.map('deliveryMap', {
      zoomControl: false,
      attributionControl: false
    }).setView([startLat, startLng], 13);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(this.map);

    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
  }

  updateMarkers() {
    if (!this.map) return;
    this.markers.forEach(m => m.remove());
    this.markers.clear();

    this.filteredReservations().forEach(res => {
      if (res.latitude && res.longitude && res.id) {
        const marker = L.marker([res.latitude, res.longitude], {
          icon: L.divIcon({
            className: 'custom-div-icon',
            html: `<div class="marker-pin" style="${this.selectedReservation()?.id === res.id ? 'scale: 1.5; border-color: rgba(var(--color-primary-500), 1);' : ''}"></div>`,
            iconSize: [30, 42],
            iconAnchor: [15, 42]
          })
        }).addTo(this.map!);

        marker.on('click', () => this.selectReservation(res));
        this.markers.set(res.id, marker);
      }
    });
  }

  selectReservation(res: Reservation) {
    this.selectedReservation.set(res);
    this.isDetailMinimized.set(false);
    this.updateMarkers();
  }

  centerMapOnReservation() {
    const res = this.selectedReservation();
    if (res && res.latitude && res.longitude && this.map) {
      this.map.flyTo([res.latitude, res.longitude], 15);
    }
  }

  getOrderReference(res: Reservation) {
    return res.reference || `#${res.id?.toString().padStart(6, '0')}`;
  }

  translateStatus(status: ReservationStatus) {
    switch (status) {
      case 'READY_FOR_DELIVERY': return 'Listo';
      case 'SHIPPED': return 'En Ruta';
      case 'COMPLETED': return 'Entregado';
      default: return status;
    }
  }

  getStatusClass(status: ReservationStatus) {
    switch (status) {
      case 'READY_FOR_DELIVERY': return 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400';
      case 'SHIPPED': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'COMPLETED': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  claimOrder(res: Reservation) {
    if (!res.id) return;
    this.reservationService.claimOrder(res.id).subscribe({
      next: (updatedRes) => {
        this.toastService.success('Pedido tomado con éxito');
        // Patch local state for instant reactivity
        const updated = { ...res, delivererId: this.authService.currentUser()?.id, delivererName: this.authService.currentUser()?.name };
        this.selectedReservation.set(updated);
        this.loadReservations();
      }
    });
  }

  startRoute(res: Reservation) {
    if (!res.id) return;
    this.reservationService.updateDeliveryStatus(res.id, 'SHIPPED').subscribe({
      next: (updatedRes) => {
        this.toastService.success('Ruta iniciada. ¡Buen viaje!');
        // Update local status for instant UI change
        const updated = { ...res, status: 'SHIPPED' as ReservationStatus };
        this.selectedReservation.set(updated);
        this.loadReservations();
      }
    });
  }

  navigateGoogleMaps(res: Reservation) {
    if (!res.latitude || !res.longitude) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${res.latitude},${res.longitude}`;
    window.open(url, '_blank');
  }

  navigateWaze(res: Reservation) {
    if (!res.latitude || !res.longitude) return;
    const url = `https://waze.com/ul?ll=${res.latitude},${res.longitude}&navigate=yes`;
    window.open(url, '_blank');
  }

  confirmComplete(res: Reservation) {
    this.isCompletionModalOpen.set(true);
  }

  closeCompletionModal() {
    this.isCompletionModalOpen.set(false);
    this.otpCode.set('');
    this.completionStep.set(1);
    this.selectedFile.set(null);
    this.previewUrl.set(null);
  }

  nextStep() {
    if (this.otpCode().length === 4) {
      this.completionStep.set(2);
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFile.set(file);
      const reader = new FileReader();
      reader.onload = () => this.previewUrl.set(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  submitCompletion() {
    const res = this.selectedReservation();
    if (!res || !res.id) return;

    this.reservationService.completeDeliveryOrder(res.id, this.otpCode(), this.selectedFile() || undefined).subscribe({
      next: () => {
        this.toastService.success('¡Excelente trabajo! Entrega completada.');
        this.closeCompletionModal();
        this.selectedReservation.set(null);
        this.loadReservations();
      },
      error: (err: any) => this.toastService.error(err.error?.message || 'Error al completar entrega')
    });
  }

  contactWhatsApp(res: Reservation) {
    const phone = res.customerPhone || '';
    const text = `Hola ${res.customerName}, soy tu repartidor de BelMarket. Estoy en camino con tu pedido ${this.getOrderReference(res)}.`;
    window.open(`https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(text)}`, '_blank');
  }
}
