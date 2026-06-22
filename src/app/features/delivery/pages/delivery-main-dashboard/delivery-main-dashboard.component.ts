import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { CurrencyService } from '../../../../core/services/currency.service';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-delivery-main-dashboard',
  standalone: true,
  imports: [CommonModule, DecimalPipe, RouterModule, AppButtonComponent, AppCurrencyPipe],
  template: `
    <div class="space-y-8 animate-fade-in pb-0">
      
      <!-- ═══ WELCOME HEADER ═══ -->
      <div class="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary-50 via-white to-primary-50 dark:from-[#0B1121] dark:via-indigo-950/40 dark:to-[#0B1121] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-white dark:border-white/5 group">
        <!-- Abstract Decorations -->
        <div class="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-gradient-to-br from-primary-300/30 to-primary-300/30 dark:from-primary-500/10 dark:to-primary-500/10 rounded-full blur-3xl transition-transform duration-700 group-hover:scale-110"></div>
        <div class="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-gradient-to-tr from-primary-300/30 to-purple-300/30 dark:from-primary-500/10 dark:to-purple-500/10 rounded-full blur-3xl transition-transform duration-700 group-hover:scale-110"></div>
        
        <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div class="space-y-3">
            <h2 class="text-3xl md:text-4xl font-black text-slate-800 dark:text-white tracking-tight leading-tight">
              ¡Hola, <span class="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-600 dark:from-primary-400 dark:to-primary-300">{{ userName().split(' ').at(0) || 'Repartidor' }}</span>! <span class="material-icons-outlined align-text-bottom text-primary-500 drop-shadow-sm hover:scale-110 hover:rotate-12 transition-all origin-center cursor-default" style="font-size: inherit;">waving_hand</span>
            </h2>
            <p class="text-slate-500 dark:text-primary-100/70 text-sm font-bold uppercase tracking-[0.2em] max-w-md">
              {{ greeting() }}. Tu central de despacho está lista para operar hoy.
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

      <!-- ═══ STATS GRID ═══ -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        <!-- Earnings Today -->
        <div class="group relative overflow-hidden bg-white dark:bg-gray-800/60 p-8 rounded-[2.5rem] border border-slate-200 dark:border-gray-700 shadow-xl transition-all hover:scale-[1.02] flex flex-col items-center text-center gap-4">
           <div class="absolute inset-0 bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
           <div class="w-16 h-16 rounded-2xl bg-primary-500/10 text-primary-500 flex items-center justify-center relative z-10 shrink-0">
              <span class="material-icons-outlined text-3xl">payments</span>
              <div class="absolute -top-2 -right-2 px-2 py-1 rounded-lg bg-emerald-500 text-white text-[8px] font-black shadow-lg">
                +15%
              </div>
           </div>
           <div class="relative z-10">
             <p class="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Ganancias de Hoy</p>
             <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats().earnings | appCurrency }}</h3>
           </div>
        </div>

        <!-- Deliveries Today -->
        <div class="group bg-white dark:bg-gray-800/60 p-8 rounded-[2.5rem] border border-slate-200 dark:border-gray-700 shadow-xl relative overflow-hidden flex flex-col items-center text-center gap-4 transition-all hover:scale-[1.02]">
           <div class="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
              <span class="material-icons-outlined text-3xl">local_shipping</span>
           </div>
           <div>
             <p class="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Entregas Hoy</p>
             <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats().completed }}</h3>
           </div>
        </div>

        <!-- Pending in Map -->
        <div class="group bg-white dark:bg-gray-800/60 p-8 rounded-[2.5rem] border border-slate-200 dark:border-gray-700 shadow-xl relative overflow-hidden cursor-pointer flex flex-col items-center text-center gap-4 transition-all hover:scale-[1.02]" routerLink="/delivery/orders">
           <div class="w-16 h-16 rounded-2xl bg-primary-500/10 text-primary-500 flex items-center justify-center shrink-0 relative">
              <span class="material-icons-outlined text-3xl transition-transform group-hover:scale-110">map</span>
              <div class="absolute -top-2 -right-2 px-2 py-1 rounded-lg bg-primary-500 text-white text-[8px] font-black shadow-lg animate-bounce" *ngIf="stats().available > 0">
                {{ stats().available }}
              </div>
           </div>
           <div>
             <p class="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Cola de Despacho</p>
             <h3 class="text-3xl font-black text-gray-900 dark:text-white">Ver Mapa</h3>
           </div>
        </div>

      </div>

      <!-- ═══ ACTION AREA ═══ -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
         
         <!-- Main Action Card -->
         <div class="lg:col-span-2 dark:bg-gray-900 bg-white dark:border-gray-800 rounded-[3rem] p-10 relative overflow-hidden border border-slate-200 shadow-2xl flex flex-col justify-center min-h-[350px]">
            <div class="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 dark:opacity-10 pointer-events-none"></div>
            <div class="absolute -right-20 -top-20 w-80 h-80 bg-primary-500/10 dark:bg-primary-500/20 blur-[100px] rounded-full"></div>
            
            <div class="relative z-10 max-w-md">
               <span class="inline-block px-4 py-1.5 rounded-full bg-primary-500/10 dark:bg-primary-500/20 text-primary-600 dark:text-primary-500 text-[10px] font-black uppercase tracking-[0.3em] mb-6 border border-primary-500/20">Operativo en Línea</span>
               <h2 class="text-4xl font-black text-gray-900 dark:text-white leading-tight mb-4">¿Listo para salir a la ruta?</h2>
               <p class="text-gray-500 dark:text-gray-400 font-medium mb-10 leading-relaxed">Accede al mapa en tiempo real para visualizar los pedidos cercanos y optimizar tus entregas.</p>
               
               <app-button 
                 label="Abrir Mapa de Entregas" 
                 icon="directions" 
                 [variant]="'primary'" 
                 size="lg" 
                 (click)="goToMap()"
                 class="w-full md:w-auto overflow-hidden">
               </app-button>
            </div>
            
            <div class="absolute right-10 bottom-0 hidden lg:block select-none opacity-5 dark:opacity-20 transform translate-y-1/4 pointer-events-none">
               <span class="material-icons-outlined text-[300px] text-primary-500">explore</span>
            </div>
         </div>

         <!-- Quick Links / Status -->
         <div class="space-y-6">
            <div class="bg-white dark:bg-gray-800/60 border border-slate-200 dark:border-gray-700 p-8 rounded-[2.5rem] shadow-xl">
               <h4 class="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Estado del Turno</h4>
               
               <div class="space-y-4">
                  <div class="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                     <div class="flex items-center gap-3">
                        <span class="material-icons-outlined text-emerald-500">check_circle</span>
                        <span class="text-[11px] font-black uppercase text-gray-600 dark:text-gray-300">Conectado</span>
                     </div>
                     <div class="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                  </div>
                  
                  <div class="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 opacity-50">
                     <div class="flex items-center gap-3">
                        <span class="material-icons-outlined text-gray-400">notifications_active</span>
                        <span class="text-[11px] font-black uppercase text-gray-600 dark:text-gray-300">Alertas Sonoras</span>
                     </div>
                     <span class="text-[9px] font-black text-primary-500">ON</span>
                  </div>
               </div>

               <div class="mt-8">
                  <app-button label="Mis Ajustes" [icon]="'settings'" [variant]="'ghost'" [fullWidth]="true" routerLink="/delivery/settings"></app-button>
               </div>
            </div>

            <div class="bg-primary-500/5 border border-primary-500/10 p-8 rounded-[2.5rem] relative overflow-hidden group cursor-pointer" routerLink="/delivery/history">
               <div class="relative z-10">
                  <h4 class="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-2">Historial</h4>
                  <p class="text-sm font-black text-gray-900 dark:text-white group-hover:translate-x-1 transition-transform">Revisa tus entregas pasadas →</p>
               </div>
               <span class="material-icons-outlined absolute -right-4 -bottom-4 text-6xl text-primary-500/10 group-hover:scale-125 transition-transform">history</span>
            </div>
         </div>

      </div>

    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-fade-in { animation: fadeIn 0.8s ease-out; }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class DeliveryMainDashboardComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private authService = inject(AuthService);
  private router = inject(Router);
  public currencyService = inject(CurrencyService);
  private notificationService = inject(NotificationService);

  userName = computed(() => this.authService.currentUser()?.name || 'Repartidor');
  currentTime = new Date();
  greeting = signal('');

  constructor() {
    effect(() => {
      const update = this.notificationService.lastReservationUpdate();
      if (update) {
        console.log('⚡ DeliveryMainDashboard: Real-time sync (Stats)', update.reason);
        this.loadStats();
      }
    });
  }

  stats = signal({
    earnings: 0,
    completed: 0,
    available: 0
  });

  ngOnInit() {
    this.updateGreeting();
    setInterval(() => this.currentTime = new Date(), 1000);
    this.loadStats();
  }

  private updateGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) this.greeting.set('Buenos días');
    else if (hour < 18) this.greeting.set('Buenas tardes');
    else this.greeting.set('Buenas noches');
  }

  loadStats() {
    // Fetch summary stats
    this.reservationService.getAvailableDeliveryOrders().subscribe(available => {
        this.stats.update(s => ({ ...s, available: available.length }));
    });

    this.reservationService.getAssignedDeliveryOrders().subscribe(assigned => {
        const completedToday = assigned.filter(r => {
            const date = new Date(r.completedAt || r.createdAt || '');
            return date.toDateString() === this.currentTime.toDateString() && r.status === 'COMPLETED';
        });

        const earningsToday = completedToday.reduce((acc, res) => acc + (Number(res.total) || 0), 0);

        this.stats.update(s => ({
            ...s,
            completed: completedToday.length,
            earnings: earningsToday
        }));
    });
  }

  goToMap() {
    this.router.navigate(['/delivery/orders']);
  }
}
