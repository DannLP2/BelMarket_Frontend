import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminSecurityService } from '../../../../core/services/admin-security.service';
import { SecurityLog, SecurityStats, SecurityAction, DelivererAudit, UserAudit, ProductAudit } from '../../../../core/models/security-log.model';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn } from '../../../../shared/models/table.model';

@Component({
  selector: 'app-admin-security-audit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppButtonComponent, AppTableComponent],
  template: `
    <div class="space-y-10 animate-fade-in pb-0">
      
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Auditoría de Seguridad</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Centro de Monitoreo Forense y Control de Acceso</p>
        </div>
        <div class="flex items-center gap-3 bg-white dark:bg-gray-800 p-2 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm">
          <app-button
            (click)="exportCSV()"
            label="Exportar Historial"
            icon="cloud_download"
            variant="ghost"
            size="xs">
          </app-button>
          <div class="w-px h-6 bg-gray-100 dark:bg-gray-700 mx-1"></div>
          <app-button
            (click)="refreshData()"
            label="Refrescar"
            icon="sync"
            variant="primary"
            size="xs"
            [loading]="loading()">
          </app-button>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="relative overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-md rounded-[2.5rem] p-8 border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all group">
          <div class="absolute inset-0 bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div class="flex items-center justify-between mb-6 relative z-10">
            <div class="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-500 flex items-center justify-center">
              <span class="material-icons-outlined text-3xl">history</span>
            </div>
            <div class="text-right">
              <p class="text-[10px] font-black uppercase tracking-widest text-primary-500/60 leading-none">Actividad</p>
              <p class="text-xs font-black text-primary-600 mt-1 uppercase">Histórico</p>
            </div>
          </div>
          <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 relative z-10">Total Registros</p>
          <h3 class="text-4xl font-black text-gray-900 dark:text-white leading-none relative z-10">{{ (stats()?.totalLogs || 0) | number }}</h3>
        </div>
        <div class="relative overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-md rounded-[2.5rem] p-8 border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all group">
          <div class="absolute inset-0 bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div class="flex items-center justify-between mb-6 relative z-10">
            <div class="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-500 flex items-center justify-center">
              <span class="material-icons-outlined text-3xl">speed</span>
            </div>
            <div class="text-right">
              <p class="text-[10px] font-black uppercase tracking-widest text-primary-500/60 leading-none">Frecuencia</p>
              <p class="text-xs font-black text-primary-600 mt-1 uppercase">Última Hora</p>
            </div>
          </div>
          <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 relative z-10">Eventos / Hora</p>
          <h3 class="text-4xl font-black text-gray-900 dark:text-white leading-none relative z-10">{{ stats()?.logsLastHour || 0 }}</h3>
        </div>
        <div class="relative overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-md rounded-[2.5rem] p-8 border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all group">
          <div class="absolute inset-0 bg-rose-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div class="flex items-center justify-between mb-6 relative z-10">
            <div class="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-900/30 text-rose-500 flex items-center justify-center">
              <span class="material-icons-outlined text-3xl">gpp_maybe</span>
            </div>
            <div class="text-right">
              <p class="text-[10px] font-black uppercase tracking-widest text-rose-500/60 leading-none">Retención</p>
              <p class="text-xs font-black text-rose-600 mt-1 uppercase">Purga Activa</p>
            </div>
          </div>
          <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 relative z-10">Días de Historia</p>
          <h3 class="text-4xl font-black text-gray-900 dark:text-white leading-none relative z-10">90</h3>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white dark:bg-gray-800 rounded-[2.5rem] p-8 border border-slate-200 dark:border-gray-700 shadow-sm mt-6 font-bold">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="space-y-1">
             <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Administrador</label>
             <input type="text" [(ngModel)]="filters.email" (ngModelChange)="refreshData()"
                    class="w-full bg-gray-50 dark:bg-gray-900 border-none rounded-2xl px-4 py-3 text-xs focus:ring-2 focus:ring-primary-500 transition-all font-bold"
                    placeholder="Email o Usuario">
          </div>
          <div class="space-y-1">
             <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Tipo de Acción</label>
             <select [(ngModel)]="filters.action" (ngModelChange)="refreshData()"
                     class="w-full bg-gray-50 dark:bg-gray-900 border-none rounded-2xl px-4 py-3 text-xs focus:ring-2 focus:ring-primary-500 transition-all font-bold">
                <option [ngValue]="null">Todas las acciones</option>
                <option *ngFor="let enum of actionList" [value]="enum">{{ translateAction(enum) }}</option>
             </select>
          </div>
          <div class="space-y-1">
             <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Dirección IP</label>
             <input type="text" [(ngModel)]="filters.ip" (ngModelChange)="refreshData()"
                    class="w-full bg-gray-50 dark:bg-gray-900 border-none rounded-2xl px-4 py-3 text-xs focus:ring-2 focus:ring-primary-500 transition-all font-mono"
                    placeholder="Ej: 192.168...">
          </div>
          <div class="flex items-end">
             <app-button
               (click)="clearFilters()"
               label="Limpiar Filtros"
               icon="backspace"
               variant="ghost"
               size="sm"
               class="w-full">
             </app-button>
          </div>
        </div>
      </div>

      <!-- Detail Table -->
      <div class="mt-8">
        <app-table
          title="Bitácora de Eventos de Seguridad"
          icon="gpp_good"
          [count]="totalElements()"
          [columns]="columns"
          [data]="logs()"
          [loading]="loading()"
          [page]="currentPage() + 1"
          (pageChange)="onPageChange($event)">
        </app-table>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236B7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 1rem center; background-size: 1em; }
  `]
})
export class AdminSecurityAuditComponent implements OnInit {
  private securityService = inject(AdminSecurityService);

  logs = signal<SecurityLog[]>([]);
  stats = signal<SecurityStats | null>(null);
  loading = signal(false);
  currentPage = signal(0);
  totalElements = signal(0);

  filters = {
    email: '',
    action: null as SecurityAction | null,
    ip: ''
  };

  actionList = Object.values(SecurityAction);

  columns: TableColumn[] = [
    {
      key: 'timestamp',
      label: 'Fecha y Hora',
      type: 'text',
      transform: (item: SecurityLog) => new Date(item.timestamp).toLocaleString(),
      cssClass: () => 'text-gray-500 font-medium text-xs'
    },
    {
      key: 'action',
      label: 'Evento',
      type: 'text',
      badge: (item: SecurityLog) => ({
        label: this.translateAction(item.action),
        variant: this.getActionVariant(item.action)
      })
    },
    {
      key: 'email',
      label: 'Administrador / Usuario',
      type: 'text',
      transform: (item: SecurityLog) => {
        if (!item.email || item.email === 'null' || item.email === 'anonymousUser') return 'Sistema';
        return item.email;
      },
      cssClass: (item: SecurityLog) => (item.email?.includes('@') ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-400')
    },
    {
      key: 'details',
      label: 'Detalles de la Acción',
      type: 'text',
      cssClass: () => 'text-xs text-gray-600 dark:text-gray-400 max-w-sm'
    },
    {
      key: 'ipAddress',
      label: 'IP',
      type: 'text',
      transform: (item: SecurityLog) => this.formatIp(item.ipAddress),
      cssClass: () => 'font-mono text-[10px] text-primary-600 dark:text-primary-400'
    }
  ];

  ngOnInit() {
    this.refreshData();
  }

  onPageChange(page: number) {
    this.currentPage.set(page - 1);
    this.refreshData(false);
  }

  clearFilters() {
    this.filters = { email: '', action: null, ip: '' };
    this.refreshData();
  }

  refreshData(resetPage: boolean = true) {
    if (resetPage) this.currentPage.set(0);
    this.loading.set(true);

    const params: any = {
      page: this.currentPage(),
      size: 20
    };
    
    if (this.filters.email) params.email = this.filters.email;
    if (this.filters.action) params.action = this.filters.action;
    if (this.filters.ip) params.ip = this.filters.ip;

    this.securityService.getLogs(params).subscribe({
      next: (page: any) => {
        this.logs.set(page.content);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.securityService.getStats().subscribe({
      next: (data) => this.stats.set(data)
    });
  }

  exportCSV() {
    const headers = ['Fecha', 'Accion', 'Usuario', 'Detalles', 'IP'];
    const rows = this.logs().map(log => [
      new Date(log.timestamp).toLocaleString(),
      this.translateAction(log.action),
      log.email || 'Sistema',
      log.details.replace(/,/g, ';'),
      this.formatIp(log.ipAddress)
    ]);

    const BOM = '\uFEFF';
    const csvContent = BOM + [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `auditoria_SEGURIDAD_BelMarket_${new Date().toLocaleDateString()}.csv`;
    link.click();
  }

  formatIp(ip: string): string {
    if (ip === '0:0:0:0:0:0:0:1' || ip === '127.0.0.1' || ip === 'localhost') return '127.0.0.1 (Local)';
    return ip || 'N/A';
  }

  translateAction(action: SecurityAction): string {
    const translations: Record<string, string> = {
      [SecurityAction.LOGIN_SUCCESS]: 'Inicio de Sesión',
      [SecurityAction.LOGIN_FAILED]: 'Fallo en Contraseña',
      [SecurityAction.REGISTER_SUCCESS]: 'Nuevo Registro',
      [SecurityAction.RATE_LIMIT_EXCEEDED]: 'Bloqueo DDoS/RateLimit',
      [SecurityAction.UNAUTHORIZED_ACCESS]: 'Acceso Prohibido',
      [SecurityAction.ROLE_CHANGED]: 'Cambio de Privilegios',
      [SecurityAction.PRODUCT_CREATED]: 'Nuevo Producto',
      [SecurityAction.PRODUCT_UPDATED]: 'Edición Producto',
      [SecurityAction.PRODUCT_DELETED]: 'Producto Eliminado',
      [SecurityAction.PRODUCT_STOCK_ADJUSTED]: 'Ajuste de Stock',
      [SecurityAction.RESERVATION_STATUS_CHANGED]: 'Logística: Cambio Estado',
      [SecurityAction.RESERVATION_CANCELLED]: 'Logística: Cancelación',
      [SecurityAction.USER_ROLES_UPDATED]: 'Permisos de Usuario',
      [SecurityAction.USER_STATUS_TOGGLED]: 'Estado de Usuario (Bloqueo)',
      [SecurityAction.BANNER_CREATED]: 'Banner Publicitario',
      [SecurityAction.BANNER_DELETED]: 'Banner Eliminado',
      [SecurityAction.REVIEW_APPROVED]: 'Reseña Aprobada',
      [SecurityAction.REVIEW_REJECTED]: 'Reseña Rechazada',
      [SecurityAction.REVIEW_DELETED]: 'Reseña Eliminada',
      [SecurityAction.SETTING_UPDATED]: 'Cambio Configuración'
    };
    return translations[action] || action;
  }

  getActionVariant(action: SecurityAction): any {
    if (action.includes('CREATED') || action === SecurityAction.LOGIN_SUCCESS || action === SecurityAction.REVIEW_APPROVED) return 'success';
    if (action.includes('DELETED') || action.includes('FAILED') || action.includes('CANCELLED') || action === SecurityAction.REVIEW_REJECTED) return 'danger';
    if (action.includes('UPDATED') || action.includes('CHANGED') || action.includes('ADJUSTED')) return 'warning';
    return 'slate';
  }
}
