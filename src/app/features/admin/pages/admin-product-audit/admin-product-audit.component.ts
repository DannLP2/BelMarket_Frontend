import { Component, OnInit, inject, signal, computed, ViewChild, ElementRef, afterRender, EffectRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { UtilsService } from '../../../../core/services/utils.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { ProductAudit } from '../../../../models/product-audit.model';
import { Reservation, ReservationStatus } from '../../../../models/reservation.model';
import { Chart, registerables } from 'chart.js/auto';

Chart.register(...registerables);

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn } from '../../../../shared/models/table.model';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { CurrencyService } from '../../../../core/services/currency.service';

@Component({
  selector: 'app-admin-product-audit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppButtonComponent, AppTableComponent, AppCurrencyPipe],
  template: `
    <div class="space-y-6">

      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Auditoría de Productos</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Métricas, Inventario y Desempeño General</p>
        </div>
        <div class="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <app-button
                    (click)="loadAudits()"
                    label=""
                    icon="refresh"
                    variant="primary"
                    size="sm"
                    [loading]="loading()"
                    title="Actualizar datos">
            </app-button>
        </div>
      </div>

      <!-- General Stats row -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-slate-200 dark:border-gray-700 flex items-center gap-4">
            <div class="w-12 h-12 flex items-center justify-center bg-primary-50 dark:bg-primary-900/20 text-primary-500 rounded-full flex-shrink-0">
                <span class="material-icons-outlined">inventory_2</span>
            </div>
            <div>
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Productos</p>
                <p class="text-xl font-black text-gray-900 dark:text-white">{{ audits().length }}</p>
            </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-slate-200 dark:border-gray-700 flex items-center gap-4">
            <div class="w-12 h-12 flex items-center justify-center bg-primary-50 dark:bg-primary-900/20 text-primary-500 rounded-full flex-shrink-0">
                <span class="material-icons-outlined">shopping_cart_checkout</span>
            </div>
            <div>
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400">Unidades Vendidas</p>
                <p class="text-xl font-black text-gray-900 dark:text-white">{{ totalUnitsSold() }}</p>
            </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-slate-200 dark:border-gray-700 flex items-center gap-4">
            <div class="w-12 h-12 flex items-center justify-center bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-full flex-shrink-0">
                <span class="material-icons-outlined">attach_money</span>
            </div>
            <div>
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400">Ingresos Totales</p>
                <p class="text-xl font-black text-emerald-600 dark:text-emerald-400">{{ totalRevenue() | appCurrency }}</p>
            </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-slate-200 dark:border-gray-700 flex items-center gap-4">
            <div class="w-12 h-12 flex items-center justify-center bg-violet-50 dark:bg-violet-900/20 text-violet-500 rounded-full flex-shrink-0">
                <span class="material-icons-outlined">savings</span>
            </div>
            <div>
                <p class="text-[10px] font-black uppercase tracking-widest text-gray-400">Ganancia Estimada</p>
                <p class="text-xl font-black text-violet-600 dark:text-violet-400">{{ totalProfit() | appCurrency }}</p>
            </div>
        </div>
      </div>

      <!-- Charts Section -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Top 5 Vendidos -->
        <div class="bg-[#1a1c2e] p-6 rounded-3xl border border-white/5 shadow-2xl overflow-hidden relative group">
           <div class="absolute -top-24 -right-24 w-48 h-48 bg-primary-500/10 blur-[100px] rounded-full"></div>
           <div class="flex items-center gap-2 mb-6 relative z-10">
              <span class="material-icons-outlined text-primary-400 text-[18px]">trending_up</span>
              <h3 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Top 5 Más Vendidos</h3>
           </div>
           <div class="relative z-10 h-[220px]">
              <canvas #salesChart></canvas>
              <div *ngIf="topSellingProducts().length === 0" class="absolute inset-0 flex items-center justify-center text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">
                 No hay datos suficientes
              </div>
           </div>
        </div>

        <!-- Top 5 Ingresos -->
        <div class="bg-[#1a1c2e] p-6 rounded-3xl border border-white/5 shadow-2xl overflow-hidden relative group">
           <div class="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 blur-[100px] rounded-full"></div>
           <div class="flex items-center gap-2 mb-6 relative z-10">
              <span class="material-icons-outlined text-emerald-400 text-[18px]">payments</span>
              <h3 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Top 5 Mayor Ingreso</h3>
           </div>
           <div class="relative z-10 h-[220px]">
              <canvas #revenueChart></canvas>
              <div *ngIf="topRevenueProducts().length === 0" class="absolute inset-0 flex items-center justify-center text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">
                 No hay datos suficientes
              </div>
           </div>
        </div>

        <!-- Ventas Mensuales (Real) -->
        <div class="bg-[#1a1c2e] p-6 rounded-3xl border border-white/5 shadow-2xl overflow-hidden relative group">
           <div class="absolute -top-24 -right-24 w-48 h-48 bg-violet-500/10 blur-[100px] rounded-full"></div>
           <div class="flex items-center gap-2 mb-6 relative z-10">
              <span class="material-icons-outlined text-violet-400 text-[18px]">bar_chart</span>
              <h3 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Ventas Mensuales (Tiempo Real)</h3>
           </div>
           <div class="relative z-10 h-[220px]">
              <canvas #monthlySalesChart></canvas>
              <div *ngIf="monthlySalesData().length === 0" class="absolute inset-0 flex items-center justify-center text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">
                 No hay datos de ventas
              </div>
           </div>
        </div>

        <!-- Distribución por Categoría -->
        <div class="bg-[#1a1c2e] p-6 rounded-3xl border border-white/5 shadow-2xl overflow-hidden relative group">
           <div class="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 blur-[100px] rounded-full"></div>
           <div class="flex items-center gap-2 mb-6 relative z-10">
              <span class="material-icons-outlined text-amber-400 text-[18px]">pie_chart</span>
              <h3 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Ingresos por Categoría</h3>
           </div>
           <div class="relative z-10 h-[220px]">
              <canvas #categoryChart></canvas>
              <div *ngIf="audits().length === 0" class="absolute inset-0 flex items-center justify-center text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">
                 No hay datos suficientes
              </div>
           </div>
        </div>
      </div>

      <app-table
        title="Detalle de Auditoría"
        icon="analytics"
        [columns]="auditColumns"
        [data]="audits()"
        [loading]="loading()"
        [showSearch]="true"
        [pageSize]="pageSize()"
        (pageSizeChange)="onPageSizeChange($event)">
      </app-table>

    </div>
  `
})
export class AdminProductAuditComponent implements OnInit {
  private productService = inject(ProductService);
  private utilsService = inject(UtilsService);
  private reservationService = inject(ReservationService);
  private currencyService = inject(CurrencyService);

  audits = signal<ProductAudit[]>([]);
  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalElements = signal(0);
  totalPages = signal(0);
  reservations = signal<Reservation[]>([]);
  loading = signal(false);

  auditColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Producto',
      type: 'text',
      avatar: {
        image: (item: ProductAudit) => this.resolveUrl(item.mainImageUrl),
        label: (item: ProductAudit) => item.name,
        online: (item: ProductAudit) => item.stock > 0
      },
      transform: (item: ProductAudit) => item.name,
      subValue: (item: ProductAudit) => `${item.categoryName || 'S/C'} • ${item.brandName || 'S/M'}`
    },
    {
      key: 'stock',
      label: 'Inventario',
      type: 'text',
      align: 'center',
      badge: (item: ProductAudit) => ({
        label: `${item.stock} unid.`,
        variant: item.stock > 10 ? 'success' : (item.stock > 0 ? 'warning' : 'danger')
      })
    },
    {
      key: 'price',
      label: 'Costo / Precio',
      type: 'text',
      align: 'right',
      transform: (item: ProductAudit) => `P: ${this.currencyService.convertAndFormat(item.currentPrice || 0)}`,
      subValue: (item: ProductAudit) => `C: ${this.currencyService.convertAndFormat(item.purchasePrice || 0)}`
    },
    {
      key: 'marginPercentage',
      label: 'Margen',
      type: 'text',
      align: 'center',
      cssClass: (item: ProductAudit) => {
        const p = item.marginPercentage;
        if (p > 30) return 'text-emerald-500 font-black';
        if (p > 15) return 'text-amber-500 font-bold';
        return 'text-rose-500 font-bold';
      },
      transform: (item: ProductAudit) => `${(item.marginPercentage || 0).toFixed(1)}%`
    },
    {
      key: 'totalUnitsSold',
      label: 'Unidades Vendidas',
      type: 'text',
      align: 'center',
      icon: 'trending_up',
      cssClass: (item: ProductAudit) => item.totalUnitsSold > 0 ? 'text-primary-600 font-black' : 'text-gray-400',
      transform: (item: ProductAudit) => `${item.totalUnitsSold}`,
      subValue: (item: ProductAudit) => 'Ventas'
    },
    {
      key: 'totalRevenue',
      label: 'Ingreso / Ganancia',
      type: 'text',
      align: 'right',
      transform: (item: ProductAudit) => this.currencyService.convertAndFormat(item.totalRevenue || 0),
      subValue: (item: ProductAudit) => `G: ${this.currencyService.convertAndFormat(item.totalProfit || 0)}`,
      cssClass: () => 'text-emerald-600 font-black'
    },
    {
      key: 'hasActiveOffer',
      label: 'Estado',
      type: 'text',
      align: 'center',
      badge: (item: ProductAudit) => item.hasActiveOffer ? {
        label: 'OFERTA',
        variant: 'indigo',
        icon: 'local_offer'
      } : null
    },
    {
      key: 'actions',
      label: 'Acción',
      type: 'actions',
      align: 'center',
      config: {
        actions: [
          {
            type: 'view',
            onClick: (item: ProductAudit) => window.open(`/product-id/${item.id}`, '_blank')
          },
          {
            type: 'edit',
            onClick: (item: ProductAudit) => {
               // Logic to navigate to products page with edit param
               window.location.href = `/admin/products?edit=${item.id}`;
            }
          }
        ]
      }
    }
  ];

  monthlySalesData = computed(() => {
    const data = this.reservations()
      .filter(r => r.status !== ReservationStatus.CANCELLED && r.createdAt);
    
    const salesMap = new Map<string, number>();
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    data.forEach(r => {
      const date = new Date(r.createdAt!);
      const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      salesMap.set(key, (salesMap.get(key) || 0) + 1); // Or sum r.items total quantity
    });

    return Array.from(salesMap.entries())
      .slice(-6); // Last 6 months with data
  });


  // Aggregated totals for top header cards
  totalUnitsSold = computed(() => this.audits().reduce((acc, curr) => acc + curr.totalUnitsSold, 0));
  totalRevenue = computed(() => this.audits().reduce((acc, curr) => acc + curr.totalRevenue, 0));
  totalProfit = computed(() => this.audits().reduce((acc, curr) => acc + curr.totalProfit, 0));

  // Chart Data
  topSellingProducts = computed(() => {
    return [...this.audits()].sort((a,b) => b.totalUnitsSold - a.totalUnitsSold).slice(0, 5);
  });
  maxUnitsSold = computed(() => {
    const max = this.topSellingProducts()[0]?.totalUnitsSold || 0;
    return max > 0 ? max : 1;
  });

  topRevenueProducts = computed(() => {
    return [...this.audits()].sort((a,b) => b.totalRevenue - a.totalRevenue).slice(0, 5);
  });
  maxRevenue = computed(() => {
    const max = this.topRevenueProducts()[0]?.totalRevenue || 0;
    return max > 0 ? max : 1;
  });

  @ViewChild('salesChart') salesChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('revenueChart') revenueChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('monthlySalesChart') monthlySalesChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') categoryChartRef!: ElementRef<HTMLCanvasElement>;

  private salesChartInstance?: Chart;
  private revenueChartInstance?: Chart;
  private monthlySalesInstance?: Chart;
  private categoryChartInstance?: Chart;

  constructor() {
    effect(() => {
      const sales = this.topSellingProducts();
      if (sales.length > 0) setTimeout(() => this.updateSalesChart(), 0);
    });
    effect(() => {
      const revenue = this.topRevenueProducts();
      if (revenue.length > 0) setTimeout(() => this.updateRevenueChart(), 0);
    });
    effect(() => {
      const sales = this.monthlySalesData();
      if (sales.length > 0) setTimeout(() => this.updateMonthlySalesChart(), 0);
    });
    effect(() => {
      const audits = this.audits();
      if (audits.length > 0) setTimeout(() => this.updateCategoryChart(), 0);
    });
  }

  resolveUrl(url: string | undefined | null): string {
    return this.utilsService.resolveImageUrl(url);
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.loadAudits();
  }

  onPageSizeChange(size: number) {
    this.pageSize.set(size);
    this.currentPage.set(0);
    this.loadAudits();
  }

  ngOnInit() {
    this.loadAudits();
    this.loadReservations();
  }

  loadAudits() {
    this.loading.set(true);
    this.productService.getProductAudits().subscribe({
      next: (data) => {
        this.audits.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  loadReservations() {
    this.reservationService.getAllReservationsAdmin().subscribe({
      next: (data) => {
        this.reservations.set(data);
      }
    });
  }

  private updateSalesChart() {
    if (!this.salesChartRef) return;
    const ctx = this.salesChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.salesChartInstance) this.salesChartInstance.destroy();

    const data = this.topSellingProducts();
    const gradient = ctx.createLinearGradient(0, 0, 400, 0);
    gradient.addColorStop(0, '#4f46e5'); // primary-600
    gradient.addColorStop(1, '#818cf8'); // primary-400

    this.salesChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(p => p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name),
        datasets: [{
          data: data.map(p => p.totalUnitsSold),
          backgroundColor: gradient,
          borderRadius: 20,
          borderSkipped: false,
          barThickness: 10,
        }]
      },
      options: this.getChartOptions('Unidades', 'y')
    });
  }

  private updateRevenueChart() {
    if (!this.revenueChartRef) return;
    const ctx = this.revenueChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.revenueChartInstance) this.revenueChartInstance.destroy();

    const data = this.topRevenueProducts();
    const gradient = ctx.createLinearGradient(0, 0, 400, 0);
    gradient.addColorStop(0, '#059669'); // emerald-600
    gradient.addColorStop(1, '#34d399'); // emerald-400

    this.revenueChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(p => p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name),
        datasets: [{
          data: data.map(p => p.totalRevenue),
          backgroundColor: gradient,
          borderRadius: 20,
          borderSkipped: false,
          barThickness: 10,
        }]
      },
      options: this.getChartOptions('$', 'y')
    });
  }

  private updateMonthlySalesChart() {
    if (!this.monthlySalesChartRef) return;
    const ctx = this.monthlySalesChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.monthlySalesInstance) this.monthlySalesInstance.destroy();

    const historical = this.monthlySalesData();
    const labels = historical.map(h => h[0]);
    const dataMock = historical.map(h => h[1]);

    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, '#7c3aed'); // violet-600
    gradient.addColorStop(1, '#a78bfa'); // violet-400

    this.monthlySalesInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Ventas',
          data: dataMock,
          backgroundColor: gradient,
          borderRadius: 8,
          barThickness: 15,
        }]
      },
      options: this.getChartOptions('Ventas', 'x')
    });
  }

  private updateCategoryChart() {
    if (!this.categoryChartRef) return;
    const ctx = this.categoryChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.categoryChartInstance) this.categoryChartInstance.destroy();

    const categoryMap = new Map<string, number>();
    this.audits().forEach(p => {
      const cat = p.categoryName || 'Sin Categoría';
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + p.totalRevenue);
    });

    const entries = Array.from(categoryMap.entries()).sort((a,b) => b[1] - a[1]).slice(0, 5);
    const colors = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#06b6d4'];

    this.categoryChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: entries.map(e => e[0]),
        datasets: [{
          data: entries.map(e => e[1]),
          backgroundColor: colors,
          borderWidth: 0,
          cutout: '75%'
        } as any]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: '#9ca3af',
              font: { size: 9, weight: 'bold' },
              padding: 15,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            backgroundColor: '#1a1c2e',
            callbacks: {
              label: (context: any) => ` ${this.currencyService.convertAndFormat(context.parsed)}`
            }
          }
        }
      }
    });
  }

  private getChartOptions(unitPrefix: string, axis: 'x' | 'y'): any {
    return {
      indexAxis: axis,
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1a1c2e',
          titleFont: { size: 10, weight: 'bold' },
          bodyFont: { size: 10 },
          padding: 10,
          displayColors: false,
          callbacks: {
            label: (context: any) => {
              const val = context.parsed[axis === 'y' ? 'x' : 'y'];
              return unitPrefix === '$' 
                ? this.currencyService.convertAndFormat(val)
                : `${val.toLocaleString()} ${unitPrefix.toLowerCase()}`;
            }
          }
        }
      },
      scales: {
        x: {
          display: axis === 'x',
          grid: { display: false },
          ticks: { color: '#9ca3af', font: { size: 9, weight: '700' } }
        },
        y: {
          display: axis === 'y',
          border: { display: false },
          grid: { display: false },
          ticks: {
            color: '#9ca3af',
            font: { size: 9, weight: '700' },
            padding: 5
          }
        }
      },
      animation: {
        duration: 2000,
        easing: 'easeOutQuart'
      }
    };
  }
}
