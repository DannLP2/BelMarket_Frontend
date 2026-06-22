import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { AdRequest } from '../../../../models/ad-request.model';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn, TableBulkAction } from '../../../../shared/models/table.model';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { AdConversionService } from '../../../../core/services/ad-conversion.service';
import { CurrencyService } from '../../../../core/services/currency.service';

@Component({
  selector: 'app-admin-ad-requests',
  standalone: true,
  imports: [CommonModule, AppButtonComponent, AppTableComponent],
  template: `
    <div class="p-6 max-w-7xl mx-auto animate-fade-in pb-0">
      <div class="mb-10">
        <h1 class="text-3xl font-black text-main dark:text-white brand-font tracking-tight">Solicitudes de Pauta</h1>
        <p class="text-muted text-sm font-bold uppercase tracking-widest mt-1">Nuevos prospectos interesados en anunciar en la plataforma</p>
      </div>

      <!-- Status Filters (Segmented Control) -->
      <div class="flex flex-wrap items-center gap-2 mb-8 p-1.5 bg-gray-100/50 dark:bg-gray-800/40 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-white/5 w-fit">
        <button (click)="onStatusChange('ALL')"
                [class]="statusFilter() === 'ALL' ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm ring-1 ring-black/5 dark:ring-white/10' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-white/5'"
                class="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300">
          <span class="material-icons-outlined text-sm">all_inclusive</span>
          Todos
        </button>
        <div class="w-px h-4 bg-gray-300 dark:bg-gray-700 mx-1"></div>
        <button (click)="onStatusChange('PENDING')"
                [class]="statusFilter() === 'PENDING' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'text-gray-500 hover:text-amber-600 dark:text-gray-400 dark:hover:text-amber-400 hover:bg-amber-500/5'"
                class="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300">
          <span class="material-icons-outlined text-sm">pending</span>
          Pendientes
        </button>
        <button (click)="onStatusChange('APPROVED')"
                [class]="statusFilter() === 'APPROVED' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-gray-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 hover:bg-emerald-500/5'"
                class="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300">
          <span class="material-icons-outlined text-sm">check_circle</span>
          Aprobados
        </button>
        <button (click)="onStatusChange('REJECTED')"
                [class]="statusFilter() === 'REJECTED' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'text-gray-500 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400 hover:bg-rose-500/5'"
                class="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300">
          <span class="material-icons-outlined text-sm">cancel</span>
          Rechazados
        </button>
      </div>

       <app-table #table
         [columns]="columns"
         [data]="requests()"
         [selectable]="true"
         [bulkActions]="bulkActions"
         (selectionChange)="selectedItems.set($event)"
         title="Solicitudes de Pauta"
         icon="contact_page"
         [showSearch]="true"
         (search)="onSearchChange($event)"
         [loading]="loading()">
       </app-table>
    </div>
  `
})
export class AdminAdRequestsComponent implements OnInit {
  @ViewChild('table') table!: AppTableComponent;
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private router = inject(Router);
  private conversion = inject(AdConversionService);
  private currencyService = inject(CurrencyService);
  private apiUrl = `${environment.apiUrl}/api/ad-requests/admin`;

  requests = signal<AdRequest[]>([]);
  loading = signal(false);
  selectedItems = signal<AdRequest[]>([]);

  searchTerm = signal('');
  statusFilter = signal('ALL');
  private searchTimeout: any;

  bulkActions: TableBulkAction[] = [
    {
      label: 'Aprobar Selección',
      icon: 'check',
      variant: 'success',
      onClick: (items) => this.bulkUpdateStatus(items, 'APPROVED'),
      visible: (items) => items.some(r => r.status === 'PENDING')
    },
    {
      label: 'Rechazar Selección',
      icon: 'close',
      variant: 'danger',
      onClick: (items) => this.bulkUpdateStatus(items, 'REJECTED'),
      visible: (items) => items.some(r => r.status === 'PENDING')
    }
  ];

  columns: TableColumn[] = [
    {
      key: 'company',
      label: 'Empresa / Contacto',
      type: 'text',
      avatar: { image: (r: AdRequest) => r.logoUrl },
      transform: (r: AdRequest) => r.companyName,
      subValue: (r: AdRequest) => r.contactName
    },
    {
      key: 'contact',
      label: 'Acompañamiento',
      type: 'text',
      icon: 'email',
      transform: (r: AdRequest) => r.email,
      subValue: (r: AdRequest) => r.phone ? r.phone : ''
    },
    {
      key: 'plan',
      label: 'Plan / Meses',
      type: 'text',
      align: 'center',
      transform: (r: AdRequest) => `${r.durationMonths || 1} Mes${(r.durationMonths || 1) > 1 ? 'es' : ''} - ${this.currencyService.convertAndFormat(this.calculatePrice(r.durationMonths || 1))}`,
      subValue: (r: AdRequest) => r.endDate ? `Vence: ${new Date(r.endDate).toLocaleDateString('es-CO')}` : ''
    },
    {
      key: 'status',
      label: 'Estado',
      type: 'status',
      align: 'center',
      transform: (r: AdRequest) => r.status,
      config: {
        getStatusClass: (val: string) => {
          switch(val) {
            case 'PENDING': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
            case 'APPROVED': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';
            case 'REJECTED': return 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400';
            case 'EXPIRED': return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400';
            default: return '';
          }
        },
        translateStatus: (val: string) => val
      }
    },
    {
      key: 'actions',
      label: 'Acciones',
      type: 'actions',
      align: 'right',
      config: {
        actions: [
          {
            type: 'custom',
            icon: 'check',
            title: 'Aprobar',
            variant: 'success',
            visible: (r: AdRequest) => r.status === 'PENDING',
            onClick: (r: AdRequest) => this.updateStatus(r, 'APPROVED')
          },
          {
            type: 'custom',
            icon: 'close',
            title: 'Rechazar',
            variant: 'danger',
            visible: (r: AdRequest) => r.status === 'PENDING',
            onClick: (r: AdRequest) => this.updateStatus(r, 'REJECTED')
          },
          {
            type: 'custom',
            icon: 'add_business',
            title: 'Crear Anunciante',
            variant: 'primary',
            visible: (r: AdRequest) => r.status === 'APPROVED',
            onClick: (r: AdRequest) => this.convertToAdvertiser(r)
          },
          {
            type: 'custom',
            icon: 'chat_bubble_outline',
            title: 'Ver mensaje',
            variant: 'secondary',
            onClick: (r: AdRequest) => this.viewMessage(r)
          }
        ]
      }
    }
  ];

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    let url = this.apiUrl;
    const params = new URLSearchParams();
    if (this.searchTerm().trim()) params.set('search', this.searchTerm().trim());
    if (this.statusFilter() !== 'ALL') params.set('status', this.statusFilter());
    const qString = params.toString();
    if (qString) url += `?${qString}`;

    this.http.get<AdRequest[]>(url).subscribe(data => {
      this.requests.set(data);
      this.loading.set(false);
    });
  }

  onSearchChange(term: string) {
    this.searchTerm.set(term);
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.load(), 350);
  }

  onStatusChange(status: string) {
    this.statusFilter.set(status);
    this.load();
  }

  updateStatus(req: AdRequest, status: string) {
    this.loading.set(true);
    this.http.patch<AdRequest>(`${this.apiUrl}/${req.id}/status?status=${status}`, {}).subscribe(() => {
      this.toast.success(`Solicitud ${status === 'APPROVED' ? 'aprobada' : 'rechazada'}`);
      this.load();
    });
  }

  calculatePrice(months: number): number {
    switch (months) {
      case 2: return 109900;
      case 3: return 149900;
      default: return 59900;
    }
  }

  viewMessage(req: AdRequest) {
    const details = `
      EMPRESA: ${req.companyName}
      WEB: ${req.websiteUrl || 'N/A'}
      
      CONTACTO: ${req.contactName} (${req.phone || 'Sin tel'})
      
      DESCRIPCIÓN EMPRESA:
      ${req.companyDescription || 'No se proporcionó descripción de empresa.'}

      MENSAJE / COMENTARIOS:
      ${req.message || 'Sin mensaje adicional.'}
    `;
    this.confirm.confirm({
      title: 'Detalles de la Solicitud',
      message: details,
      confirmText: 'Cerrar',
      isDanger: false
    });
  }

  convertToAdvertiser(req: AdRequest) {
    this.conversion.setPendingConversion({
      name: req.companyName,
      contactEmail: req.email,
      contactName: req.contactName,
      phone: req.phone,
      logoUrl: req.logoUrl,
      websiteUrl: req.websiteUrl,
      adImageUrl: req.adImageUrl,
      adTitle: req.adTitle,
      adDescription: req.adDescription,
      companyDescription: req.companyDescription,
      buttonText: req.buttonText,
      redirectUrl: req.redirectUrl,
      placement: req.placement,
      durationMonths: req.durationMonths ?? 1,
      active: true
    });
    this.router.navigate(['/admin/advertisers']);
  }

  async bulkUpdateStatus(requests: AdRequest[], status: string) {
    const targetRequests = requests.filter(r => r.status === 'PENDING');
    if (targetRequests.length === 0) return;

    const confirmed = await this.confirm.confirm({
      title: '¿Procesar Lote?',
      message: `¿Estás seguro de que deseas ${status === 'APPROVED' ? 'aprobar' : 'rechazar'} las ${targetRequests.length} solicitudes seleccionadas?`,
      confirmText: 'Procesar',
      isDanger: status === 'REJECTED'
    });

    if (confirmed) {
      this.loading.set(true);
      const obs = targetRequests.map(req => 
        this.http.patch<AdRequest>(`${this.apiUrl}/${req.id}/status?status=${status}`, {})
      );

      forkJoin(obs).subscribe({
        next: () => {
          this.toast.success(`${targetRequests.length} solicitudes ${status === 'APPROVED' ? 'aprobadas' : 'rechazadas'} correctamente`);
          this.load();
          this.table.clearSelection();
        },
        error: () => {
          this.toast.error('Error al actualizar algunas solicitudes');
          this.load();
          this.loading.set(false);
        }
      });
    }
  }
}
