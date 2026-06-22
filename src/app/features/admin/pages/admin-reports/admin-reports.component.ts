import { Component, inject, signal, OnInit, AfterViewInit, ElementRef, ViewChild, OnDestroy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../../../core/services/report.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ProductService } from '../../../../core/services/product.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { UserService } from '../../../../core/services/user.service';
import { UtilsService } from '../../../../core/services/utils.service';
import { CurrencyService } from '../../../../core/services/currency.service';
import { ProductAudit } from '../../../../models/product-audit.model';
import { TableColumn } from '../../../../shared/models/table.model';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppTableComponent, AppCurrencyPipe],
  template: `
    <div class="space-y-8 animate-fade-in pb-0">
      
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Inteligencia de Negocio</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Análisis de rendimiento y exportación de datos</p>
        </div>
        <div class="flex flex-col sm:flex-row items-center gap-3">
          <p class="text-[10px] font-black uppercase text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 shadow-sm">
            Última actualización: {{ lastUpdate | date:'HH:mm' }}
          </p>
          <app-button
            *ngIf="activeTab() === 'general'"
            (click)="refreshMetrics()"
            icon="refresh"
            variant="ghost"
            size="xs"
            title="Sincronizar datos">
          </app-button>
        </div>
      </div>

      <!-- Main Tabs Navigation -->
      <div class="flex items-center gap-2 p-1.5 bg-gray-100/80 dark:bg-gray-900/50 backdrop-blur-md rounded-2xl w-fit border border-gray-200/50 dark:border-gray-700/50 shadow-inner">
        <button (click)="activeTab.set('general')"
                [class]="activeTab() === 'general' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-white/50 dark:hover:bg-gray-800/50'"
                class="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 leading-none">
          Finanzas
        </button>
        <button (click)="activeTab.set('products')"
                [class]="activeTab() === 'products' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-white/50 dark:hover:bg-gray-800/50'"
                class="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 leading-none">
          Productos
        </button>
        <button (click)="activeTab.set('inventory')"
                [class]="activeTab() === 'inventory' ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-white/50 dark:hover:bg-gray-800/50'"
                class="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 leading-none">
          Inventario
        </button>
      </div>

      <!-- TAB: GENERAL (FINANZAS) -->
      <div *ngIf="activeTab() === 'general'" class="space-y-8 animate-fade-in">
        <!-- KPI Grid -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="stat-card bg-white dark:bg-gray-800 p-5 rounded-2xl border-l-4 border-primary-500 shadow-sm hover:shadow-md transition-all">
            <div class="flex items-center justify-between mb-3">
              <div class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center">
                <span class="material-icons-outlined text-primary-500 text-xl">payments</span>
              </div>
              <span class="text-[9px] font-black px-2 py-1 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600 uppercase tracking-tighter">Bruto</span>
            </div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Ventas Brutas</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ (totalRevenue() || 0) | appCurrency }}</h3>
            <div class="mt-2 flex items-center gap-1.5" *ngIf="revenueGrowth() !== 0">
              <span class="material-icons-outlined text-sm" [ngClass]="revenueGrowth() > 0 ? 'text-emerald-500' : 'text-rose-500'">
                {{ revenueGrowth() > 0 ? 'trending_up' : 'trending_down' }}
              </span>
              <span class="text-[10px] font-black" [ngClass]="revenueGrowth() > 0 ? 'text-emerald-600' : 'text-rose-600'">
                {{ revenueGrowth() > 0 ? '+' : '' }}{{ revenueGrowth() | number:'1.1-1' }}%
              </span>
              <span class="text-[9px] text-gray-400 font-bold uppercase tracking-wider">vs mes anterior</span>
            </div>
          </div>

          <div class="stat-card bg-white dark:bg-gray-800 p-5 rounded-2xl border-l-4 border-emerald-500 shadow-sm hover:shadow-md transition-all">
            <div class="flex items-center justify-between mb-3">
              <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                <span class="material-icons-outlined text-emerald-500 text-xl">trending_up</span>
              </div>
              <span class="text-[9px] font-black px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 uppercase tracking-tighter">Neto</span>
            </div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Margen Neto</p>
            <h3 class="text-3xl font-black text-emerald-600 dark:text-emerald-400 leading-none">{{ (totalProfit() || 0) | appCurrency }}</h3>
          </div>

          <div class="stat-card bg-white dark:bg-gray-800 p-5 rounded-2xl border-l-4 border-amber-500 shadow-sm hover:shadow-md transition-all">
            <div class="flex items-center justify-between mb-3">
              <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
                <span class="material-icons-outlined text-amber-500 text-xl">shopping_bag</span>
              </div>
            </div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Total Reservas</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white leading-none">{{ totalOrders() }}</h3>
          </div>

          <div class="stat-card bg-white dark:bg-gray-800 p-5 rounded-2xl border-l-4 shadow-sm hover:shadow-md transition-all"
               [class.border-rose-500]="lowStockCount() > 0" [class.border-gray-200]="lowStockCount() === 0">
            <div class="flex items-center justify-between mb-3">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center"
                   [class.bg-rose-50]="lowStockCount() > 0" [class.bg-gray-50]="lowStockCount() === 0"
                   [class.text-rose-500]="lowStockCount() > 0" [class.text-gray-400]="lowStockCount() === 0">
                <span class="material-icons-outlined text-xl">error_outline</span>
              </div>
            </div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Alerta Stock</p>
            <h3 class="text-3xl font-black leading-none" [class.text-rose-500]="lowStockCount() > 0" [class.text-gray-900]="lowStockCount() === 0">
              {{ lowStockCount() }}
            </h3>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm p-8 overflow-hidden relative">
          <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <h3 class="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                Tendencia de Ventas
                <span class="px-2 py-0.5 rounded-md bg-primary-500 text-white text-[8px] font-black tracking-widest uppercase">Evolución</span>
              </h3>
              <p class="text-xs text-gray-400 font-bold mt-1">Comparativa de ingresos mensuales del año fiscal</p>
            </div>
            
            <div class="flex items-center gap-4 p-1 bg-gray-100 dark:bg-gray-900 rounded-xl w-fit">
               <select [(ngModel)]="chartYear" (change)="refreshMetrics()" class="bg-gray-100 dark:bg-gray-800 border-none text-[10px] font-black uppercase tracking-widest px-4 py-2 outline-none dark:text-white rounded-lg cursor-pointer">
                  <option *ngFor="let y of years" [value]="y" class="bg-white dark:bg-gray-800 dark:text-white text-gray-900">{{ y }}</option>
               </select>
            </div>
          </div>

          <div class="relative h-[300px] w-full z-10">
            <canvas #salesChart></canvas>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div class="bg-white dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm p-8 space-y-6">
            <div class="flex items-center justify-between">
              <div class="w-14 h-14 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-500">
                <span class="material-icons-outlined text-3xl">receipt_long</span>
              </div>
              <div class="text-right">
                <p class="text-[10px] font-black uppercase tracking-widest text-emerald-500">Formato Excel</p>
                <h4 class="text-sm font-black text-gray-900 dark:text-white uppercase mt-1">Listado de Ventas</h4>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50">
              <select [(ngModel)]="selectedMonth" class="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border-none text-sm font-bold text-gray-900 dark:text-white outline-none ring-1 ring-gray-100 dark:ring-gray-700 focus:ring-2 focus:ring-emerald-500">
                <option *ngFor="let m of months" [value]="m.value" class="bg-white dark:bg-gray-800 dark:text-white text-gray-900">{{ m.label }}</option>
              </select>
              <select [(ngModel)]="selectedYear" class="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border-none text-sm font-bold text-gray-900 dark:text-white outline-none ring-1 ring-gray-100 dark:ring-gray-700 focus:ring-2 focus:ring-emerald-500">
                <option *ngFor="let y of years" [value]="y" class="bg-white dark:bg-gray-800 dark:text-white text-gray-900">{{ y }}</option>
              </select>
            </div>
            <app-button
              (click)="exportSales()"
              [loading]="loadingSales()"
              label="Descargar Reporte Mensual"
              icon="cloud_download"
              variant="success"
              [fullWidth]="true"
              class="!rounded-xl !h-12 shadow-sm">
            </app-button>
          </div>

          <div class="bg-white dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm p-8 space-y-6 flex flex-col">
            <div class="flex items-center justify-between">
              <div class="w-14 h-14 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-500">
                <span class="material-icons-outlined text-3xl">inventory</span>
              </div>
              <div class="text-right">
                <p class="text-[10px] font-black uppercase tracking-widest text-primary-500">Stock & Costeo</p>
                <h4 class="text-sm font-black text-gray-900 dark:text-white uppercase mt-1">Audit. de Inventario</h4>
              </div>
            </div>
            <div class="flex-1"></div>
            <app-button
              (click)="exportInventory()"
              [loading]="loadingInventory()"
              label="Descargar Inventario Actual"
              icon="assessment"
              variant="primary"
              [fullWidth]="true"
              class="!rounded-xl !h-12 shadow-sm">
            </app-button>
          </div>
        </div>
      </div>

      <!-- TAB: PRODUCT PERFORMANCE -->
      <div *ngIf="activeTab() === 'products'" class="space-y-8 animate-fade-in">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-[#1a1c2e] p-6 rounded-3xl border border-white/5 shadow-2xl relative">
             <div class="flex items-center gap-2 mb-6">
                <span class="material-icons-outlined text-primary-400 text-[18px]">trending_up</span>
                <h3 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Top 5 Más Vendidos</h3>
             </div>
             <div class="h-[220px]">
                <canvas #prodSalesChart></canvas>
             </div>
          </div>

          <div class="bg-[#1a1c2e] p-6 rounded-3xl border border-white/5 shadow-2xl relative">
             <div class="flex items-center gap-2 mb-6">
                <span class="material-icons-outlined text-emerald-400 text-[18px]">payments</span>
                <h3 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Top 5 Mayor Ingreso</h3>
             </div>
             <div class="h-[220px]">
                <canvas #prodRevenueChart></canvas>
             </div>
          </div>

          <div class="bg-[#1a1c2e] p-6 rounded-3xl border border-white/5 shadow-2xl relative">
             <div class="flex items-center gap-2 mb-6">
                <span class="material-icons-outlined text-amber-400 text-[18px]">pie_chart</span>
                <h3 class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Distribución por Categoría</h3>
             </div>
             <div class="h-[220px]">
                <canvas #categoryPieChart></canvas>
             </div>
          </div>

          <div class="bg-[#1a1c2e] p-6 rounded-3xl border border-white/5 shadow-2xl relative flex flex-col justify-center items-center text-center">
             <span class="material-icons-outlined text-primary-500 text-5xl mb-4">insights</span>
             <h4 class="text-xl font-black text-white uppercase tracking-tight">Análisis Operativo</h4>
             <p class="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mt-2 mb-6">Desempeño individual de productos</p>
             <app-button
              (click)="activeTab.set('inventory')"
              label="Ver Auditoría Detallada"
              variant="primary"
              size="sm">
             </app-button>
          </div>
        </div>
      </div>

      <!-- TAB: INVENTORY AUDIT -->
      <div *ngIf="activeTab() === 'inventory'" class="animate-fade-in">
        <app-table
          title="Detalle de Auditoría de Stock"
          icon="analytics"
          [columns]="auditColumns"
          [data]="audits()"
          [loading]="loadingAudits()"
          [showSearch]="true"
          [pageSize]="pageSize()"
          (pageSizeChange)="onPageSizeChange($event)">
        </app-table>
      </div>

    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AdminReportsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('salesChart') salesChartCanvas!: ElementRef<HTMLCanvasElement>;
  
  private reportService = inject(ReportService);
  private toastService = inject(ToastService);
  private productService = inject(ProductService);
  private reservationService = inject(ReservationService);
  private userService = inject(UserService);
  public utilsService = inject(UtilsService);
  private currencyService = inject(CurrencyService);

  activeTab = signal<'general' | 'products' | 'inventory'>('general');
  chart: Chart | null = null;
  lastUpdate = new Date();
  
  // KPI Signals
  totalRevenue = signal(0);
  totalProfit = signal(0);
  totalOrders = signal(0);
  lowStockCount = signal(0);
  revenueGrowth = signal(0);
  
  loadingInventory = signal(false);
  loadingSales = signal(false);

  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();
  chartYear = new Date().getFullYear();

  // Integrated Audit Signals
  audits = signal<ProductAudit[]>([]);
  loadingAudits = signal(false);
  pageSize = signal(10);

  @ViewChild('prodSalesChart') prodSalesChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('prodRevenueChart') prodRevenueChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryPieChart') categoryPieChartRef!: ElementRef<HTMLCanvasElement>;

  private prodSalesInstance?: Chart;
  private prodRevenueInstance?: Chart;
  private categoryPieInstance?: Chart;

  auditColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Producto',
      type: 'text',
      avatar: {
        image: (item: ProductAudit) => this.utilsService.resolveImageUrl(item.mainImageUrl),
        label: (item: ProductAudit) => item.name,
        online: (item: ProductAudit) => item.stock > 0
      },
      transform: (item: ProductAudit) => item.name,
      subValue: (item: ProductAudit) => `${item.categoryName || 'S/C'} • ${item.brandName || 'S/M'}`
    },
    {
      key: 'stock',
      label: 'Stock',
      type: 'text',
      align: 'center',
      badge: (item: ProductAudit) => ({
        label: `${item.stock} unid.`,
        variant: item.stock > 10 ? 'success' : (item.stock > 0 ? 'warning' : 'danger')
      })
    },
    {
      key: 'price',
      label: 'Precio / Costo',
      type: 'currency',
      align: 'right',
      subValue: (item: ProductAudit) => `Costo: ${this.currencyService.convertAndFormat(item.purchasePrice || 0)}`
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
      key: 'totalRevenue',
      label: 'Ingreso Acum.',
      type: 'currency',
      align: 'right',
      subValue: (item: ProductAudit) => `Gana: ${this.currencyService.convertAndFormat(item.totalProfit || 0)}`,
      cssClass: () => 'text-primary-600 font-bold'
    }
  ];

  months = [
    { label: 'Enero', value: 1 }, { label: 'Febrero', value: 2 }, { label: 'Marzo', value: 3 },
    { label: 'Abril', value: 4 }, { label: 'Mayo', value: 5 }, { label: 'Junio', value: 6 },
    { label: 'Julio', value: 7 }, { label: 'Agosto', value: 8 }, { label: 'Septiembre', value: 9 },
    { label: 'Octubre', value: 10 }, { label: 'Noviembre', value: 11 }, { label: 'Diciembre', value: 12 }
  ];

  years = Array.from({length: 5}, (_, i) => new Date().getFullYear() - i);

  constructor() {
    effect(() => {
      const tab = this.activeTab();
      if (tab === 'products') {
        setTimeout(() => {
          this.initProdCharts();
        }, 0);
      }
    });
  }

  ngOnInit() {
    this.refreshMetrics();
    this.loadAudits();
  }

  private loadAudits() {
    this.loadingAudits.set(true);
    this.productService.getProductAudits().subscribe({
      next: (data) => {
        this.audits.set(data);
        this.loadingAudits.set(false);
        if (this.activeTab() === 'products') this.initProdCharts();
      },
      error: () => this.loadingAudits.set(false)
    });
  }

  onPageChange(page: number) {
    // Inventory audit doesn't have server-side pagination yet in this component, 
    // but we can add it if needed. For now, it's client-side in the table.
  }

  ngAfterViewInit() {
    this.initChart();
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  public refreshMetrics() {
    this.reservationService.getAdminStats(this.chartYear).subscribe(stats => {
      this.totalOrders.set(stats.totalOrders as any);
      this.totalRevenue.set(stats.totalRevenue);
      this.totalProfit.set(stats.totalProfit);
      this.lowStockCount.set(stats.lowStockCount as any);
      this.revenueGrowth.set(stats.revenueGrowth);
      
      if (this.chart) {
         this.chart.data.labels = this.months.map(m => m.label.substring(0, 3));
         this.chart.data.datasets[0].data = stats.yearlyMonthlyRevenue;
         this.chart.update();
      }
    });
  }

  private initChart() {
    if (!this.salesChartCanvas) return;
    const ctx = this.salesChartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.months.map(m => m.label.substring(0, 3)),
        datasets: [{
          label: 'Ingresos Mensuales',
          data: new Array(12).fill(0),
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.05)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#fff',
          pointBorderColor: '#6366f1',
          pointBorderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleFont: { weight: 'bold' },
            padding: 12,
            cornerRadius: 12,
            callbacks: {
              label: (context: any) => `${this.currencyService.convertAndFormat(context.parsed?.y || 0)}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { display: true, color: 'rgba(0,0,0,0.03)' },
            ticks: { 
              font: { weight: 'bold', size: 10 },
              callback: (val: any) => `${this.currencyService.convertAndFormat(val)}`
            }
          },
          x: {
            grid: { display: false },
            ticks: { font: { weight: 'bold', size: 10 } }
          }
        }
      }
    });
  }

  private initProdCharts() {
    this.initProdSalesChart();
    this.initProdRevenueChart();
    this.initCategoryPieChart();
  }

  private initProdSalesChart() {
    if (!this.prodSalesChartRef) return;
    const ctx = this.prodSalesChartRef.nativeElement.getContext('2d');
    if (!ctx) return;
    if (this.prodSalesInstance) this.prodSalesInstance.destroy();

    const data = [...this.audits()].sort((a,b) => b.totalUnitsSold - a.totalUnitsSold).slice(0, 5);
    const gradient = ctx.createLinearGradient(0, 0, 400, 0);
    gradient.addColorStop(0, '#4f46e5');
    gradient.addColorStop(1, '#818cf8');

    this.prodSalesInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(p => p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name),
        datasets: [{
          data: data.map(p => p.totalUnitsSold),
          backgroundColor: gradient,
          borderRadius: 20,
          barThickness: 10,
        }]
      },
      options: this.getHBarOptions('Unidades')
    });
  }

  private initProdRevenueChart() {
    if (!this.prodRevenueChartRef) return;
    const ctx = this.prodRevenueChartRef.nativeElement.getContext('2d');
    if (!ctx) return;
    if (this.prodRevenueInstance) this.prodRevenueInstance.destroy();

    const data = [...this.audits()].sort((a,b) => b.totalRevenue - a.totalRevenue).slice(0, 5);
    const gradient = ctx.createLinearGradient(0, 0, 400, 0);
    gradient.addColorStop(0, '#059669');
    gradient.addColorStop(1, '#34d399');

    this.prodRevenueInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map(p => p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name),
        datasets: [{
          data: data.map(p => p.totalRevenue),
          backgroundColor: gradient,
          borderRadius: 20,
          barThickness: 10,
        }]
      },
      options: this.getHBarOptions('$')
    });
  }

  private initCategoryPieChart() {
    if (!this.categoryPieChartRef) return;
    const ctx = this.categoryPieChartRef.nativeElement.getContext('2d');
    if (!ctx) return;
    if (this.categoryPieInstance) this.categoryPieInstance.destroy();

    const categoryMap = new Map<string, number>();
    this.audits().forEach(p => {
      const cat = p.categoryName || 'Sin Categoría';
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + p.totalRevenue);
    });

    const entries = Array.from(categoryMap.entries()).sort((a,b) => b[1] - a[1]).slice(0, 5);
    const colors = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#06b6d4'];

    this.categoryPieInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: entries.map(e => e[0]),
        datasets: [{
          data: entries.map(e => e[1]),
          backgroundColor: colors,
          borderWidth: 0,
          cutout: '75%'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { color: '#9ca3af', font: { size: 9, weight: 'bold' }, padding: 15, usePointStyle: true }
          },
          tooltip: {
            backgroundColor: '#1a1c2e',
            callbacks: { label: (c: any) => ` ${this.currencyService.convertAndFormat(c.parsed)}` }
          }
        }
      }
    } as any);
  }

  private getHBarOptions(unit: string): any {
    return {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { 
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1a1c2e',
          callbacks: {
            label: (context: any) => {
              const val = context.parsed.x;
              return unit === '$' 
                ? ` ${this.currencyService.convertAndFormat(val)}`
                : ` ${val.toLocaleString()} ${unit}`;
            }
          }
        }
      },
      scales: {
        x: { display: false },
        y: {
          border: { display: false },
          grid: { display: false },
          ticks: { color: '#9ca3af', font: { size: 9, weight: '700' } }
        }
      }
    };
  }

  onPageSizeChange(size: number) {
    this.pageSize.set(size);
  }

  exportInventory() {
    this.loadingInventory.set(true);
    this.reportService.downloadInventoryReport().subscribe({
      next: (blob) => {
        const filename = `inventario_${new Date().toISOString().split('T')[0]}.xlsx`;
        this.reportService.saveFile(blob, filename);
        this.loadingInventory.set(false);
        this.toastService.success('Reporte de inventario generado');
      },
      error: () => {
        this.loadingInventory.set(false);
        this.toastService.error('Error al generar el reporte de inventario');
      }
    });
  }

  exportSales() {
    this.loadingSales.set(true);
    this.reportService.downloadMonthlySalesReport(this.selectedMonth, this.selectedYear).subscribe({
      next: (blob) => {
        const filename = `ventas_${this.selectedMonth}_${this.selectedYear}.xlsx`;
        this.reportService.saveFile(blob, filename);
        this.loadingSales.set(false);
        this.toastService.success('Reporte de ventas generado');
      },
      error: () => {
        this.loadingSales.set(false);
        this.toastService.error('Error al generar el reporte de ventas');
      }
    });
  }
}
