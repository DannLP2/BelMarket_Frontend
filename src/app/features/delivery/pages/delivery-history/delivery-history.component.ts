import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ReservationService } from '../../../../core/services/reservation.service';
import { CurrencyService } from '../../../../core/services/currency.service';
import { Reservation } from '../../../../models/reservation.model';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn } from '../../../../shared/models/table.model';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { RouterModule } from '@angular/router';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';

@Component({
  selector: 'app-delivery-history',
  standalone: true,
  imports: [CommonModule, DecimalPipe, AppTableComponent, RouterModule, AppCurrencyPipe],
  template: `
    <div class="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
      
      <!-- Stats Header -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white dark:bg-gray-800 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex items-center gap-5">
          <div class="w-14 h-14 rounded-2xl bg-primary-500/10 flex items-center justify-center text-primary-500 shadow-sm transition-transform hover:scale-110">
            <span class="material-icons-outlined text-2xl">task_alt</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-primary-600 dark:text-primary-500 mb-0.5">Entregas Totales</p>
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ completedCount() }}</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex items-center gap-5">
          <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shadow-sm transition-transform hover:scale-110">
            <span class="material-icons-outlined text-2xl">payments</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-500 mb-0.5">Recaudado (Total)</p>
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ totalRevenue() | appCurrency }}</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex items-center gap-5">
          <div class="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 shadow-sm transition-transform hover:scale-110">
            <span class="material-icons-outlined text-2xl">leaderboard</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-500 mb-0.5">Entregas de Hoy</p>
            <p class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ todayCount() }}</p>
          </div>
        </div>
      </div>

      <!-- Main Data Table -->
      <app-table
          [columns]="historyColumns"
          [data]="historyReservations()"
          [loading]="loading()"
          title="HISTORIAL DE ENTREGAS"
          icon="history"
          [expandable]="true"
          [expandedTemplate]="expandedItem">
      </app-table>

      <ng-template #expandedItem let-res>
         <div class="p-6 bg-gray-50/50 dark:bg-gray-900/10 rounded-3xl border border-slate-100 dark:border-gray-800 grid grid-cols-1 md:grid-cols-2 gap-8">
            <!-- Order Details -->
            <div>
               <h4 class="text-xs font-black uppercase tracking-widest text-gray-400 mb-4 pl-1">Información del Pedido</h4>
               <div class="space-y-3">
                  <div class="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700">
                     <span class="material-icons-outlined text-primary-500">place</span>
                     <div>
                        <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Dirección</p>
                        <p class="text-xs font-bold text-gray-900 dark:text-white">{{ res.shippingAddress || 'Recogida en Tienda' }}</p>
                     </div>
                  </div>
                  <div class="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-700">
                     <span class="material-icons-outlined text-emerald-500">schedule</span>
                     <div>
                        <p class="text-[9px] font-black uppercase tracking-widest text-gray-400">Fecha Completada</p>
                        <p class="text-xs font-bold text-gray-900 dark:text-white">{{ res.completedAt | date:'medium' }}</p>
                     </div>
                  </div>
               </div>
            </div>

            <!-- Items summary -->
            <div>
               <h4 class="text-xs font-black uppercase tracking-widest text-gray-400 mb-4 pl-1">Productos</h4>
               <div class="max-h-60 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                  <div *ngFor="let item of res.items" class="flex items-center justify-between p-3 bg-white/40 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-gray-800">
                     <div class="flex items-center gap-3">
                        <span class="bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-[10px] font-black px-1.5 py-0.5 rounded-md">{{ item.quantity }}x</span>
                        <p class="text-xs font-bold text-gray-800 dark:text-gray-200 truncate max-w-[150px]">{{ item.productName }}</p>
                     </div>
                     <p class="text-xs font-black text-gray-900 dark:text-white">{{ (item.price * item.quantity) | appCurrency }}</p>
                  </div>
               </div>
            </div>
         </div>
      </ng-template>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .custom-scrollbar::-webkit-scrollbar { width: 3px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
  `]
})
export class DeliveryHistoryComponent implements OnInit {
  private reservationService = inject(ReservationService);
  public currencyService = inject(CurrencyService);
  
  loading = signal(false);
  reservations = signal<Reservation[]>([]);
  
  historyReservations = computed(() => 
    this.reservations().filter(res => ['COMPLETED', 'CANCELLED'].includes(res.status))
  );

  completedCount = computed(() => 
    this.historyReservations().filter(res => res.status === 'COMPLETED').length
  );

  totalRevenue = computed(() => 
    this.historyReservations()
      .filter(res => res.status === 'COMPLETED')
      .reduce((sum, res) => sum + (res.total || 0), 0)
  );

  todayCount = computed(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    return this.historyReservations().filter(res => {
      if (!res.completedAt) return false;
      const compDate = new Date(res.completedAt);
      compDate.setHours(0,0,0,0);
      return compDate.getTime() === today.getTime();
    }).length;
  });

  historyColumns: TableColumn[] = [
    { 
      key: 'id', 
      label: 'PEDIDO', 
      type: 'text', 
      transform: (r: Reservation) => r.reference || `#${r.id?.toString().padStart(6, '0')}`,
      cssClass: () => 'text-[10px] font-black text-primary-600 dark:text-primary-500 tracking-tighter'
    },
    { 
      key: 'completedAt', 
      label: 'FECHA ENTREGA', 
      type: 'date' 
    },
    { 
      key: 'customerName', 
      label: 'CLIENTE', 
      type: 'text',
      cssClass: () => 'text-xs font-black text-gray-900 dark:text-white'
    },
    { 
      key: 'neighborhood', 
      label: 'ZONA / BARRIO', 
      type: 'text' 
    },
    { 
      key: 'total', 
      label: 'RECAUDO', 
      type: 'currency',
      align: 'right'
    },
    { 
      key: 'status', 
      label: 'ESTADO', 
      type: 'status',
      align: 'center',
      config: {
        getStatusClass: (status: string) => {
          if (status === 'COMPLETED') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
          return 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400';
        },
        translateStatus: (status: string) => status === 'COMPLETED' ? 'Completado' : 'Cancelado'
      }
    }
  ];

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.loading.set(true);
    this.reservationService.getAssignedDeliveryOrders().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
