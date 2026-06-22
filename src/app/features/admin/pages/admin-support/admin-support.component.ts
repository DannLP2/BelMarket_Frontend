import { Component, OnInit, inject, signal, computed, effect, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { SupportService } from '../../../../core/services/support.service';
import { ToastService } from '../../../../core/services/toast.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn } from '../../../../shared/models/table.model';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { NotificationService } from '../../../../core/services/notification.service';
import { TableBulkAction } from '../../../../shared/models/table.model';

@Component({
  selector: 'app-admin-support',
  standalone: true,
  imports: [CommonModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, AppTableComponent],
  providers: [DatePipe],
  template: `
    <div class="space-y-8 animate-fade-in">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-none">Gestión de Soporte</h2>
          <p class="text-slate-500 dark:text-slate-400 mt-3 font-medium">Administra y responde a las solicitudes de ayuda de los clientes.</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="px-4 py-2 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-gray-700 shadow-sm flex items-center gap-3">
            <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <span class="text-xs font-bold text-slate-600 dark:text-slate-300">{{ pendingCount() }} Pendientes</span>
          </div>
          <app-button 
            label="Actualizar" 
            variant="secondary" 
            size="sm" 
            icon="refresh" 
            (click)="loadRequests()"
            [loading]="isLoading()">
          </app-button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div class="glass-card p-6 rounded-[2rem] border border-slate-200 dark:border-gray-700">
          <div class="flex flex-col items-center gap-3 text-center">
            <div class="w-14 h-14 rounded-2xl bg-primary-500/10 text-primary-500 flex items-center justify-center">
              <span class="material-icons-outlined text-2xl">forum</span>
            </div>
            <div>
              <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Tickets</p>
              <h3 class="text-2xl font-black text-slate-900 dark:text-white">{{ requests().length }}</h3>
            </div>
          </div>
        </div>
        <div class="glass-card p-6 rounded-[2rem] border border-slate-200 dark:border-gray-700">
          <div class="flex flex-col items-center gap-3 text-center">
            <div class="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <span class="material-icons-outlined text-2xl">pending_actions</span>
            </div>
            <div>
              <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Pendientes</p>
              <h3 class="text-2xl font-black text-slate-900 dark:text-white">{{ pendingCount() }}</h3>
            </div>
          </div>
        </div>
        <div class="glass-card p-6 rounded-[2rem] border border-slate-200 dark:border-gray-700">
          <div class="flex flex-col items-center gap-3 text-center">
            <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <span class="material-icons-outlined text-2xl">check_circle</span>
            </div>
            <div>
              <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Resueltos</p>
              <h3 class="text-2xl font-black text-slate-900 dark:text-white">{{ resolvedCount() }}</h3>
            </div>
          </div>
        </div>
      </div>

      <!-- Tickets Table -->
      <app-table #table
        [columns]="supportColumns"
        [data]="requests()"
        [loading]="isLoading()"
        [selectable]="true"
        [bulkActions]="bulkActions"
        (selectionChange)="selectedItems.set($event)"
        title="SOLICITUDES DE SOPORTE"
        icon="support_agent"
        [showSearch]="true"
        (refresh)="loadRequests()">
      </app-table>

      <!-- Detail Modal (DESKTOP) -->
      <app-modal
        *ngIf="!isMobile()"
        [isOpen]="!!selectedRequest()"
        (close)="selectedRequest.set(null)"
        size="lg"
        [title]="selectedRequest()?.name || 'Cargando...'"
        [subtitle]="(selectedRequest()?.createdAt | date:'dd/MM/yy, HH:mm') + ' • ' + selectedRequest()?.email">
        
        <div modal-header>
          <ng-container *ngTemplateOutlet="modalHeaderExtended"></ng-container>
        </div>

        <div modal-body>
          <ng-container *ngTemplateOutlet="modalBodyContent"></ng-container>
        </div>

        <div modal-footer>
          <ng-container *ngTemplateOutlet="modalFooterActions"></ng-container>
        </div>
      </app-modal>

      <!-- Detail Modal (MOBILE) -->
      <app-mobile-modal
        *ngIf="isMobile()"
        [isOpen]="!!selectedRequest()"
        (close)="selectedRequest.set(null)"
        [title]="selectedRequest()?.name || 'Cargando...'"
        [subtitle]="(selectedRequest()?.createdAt | date:'dd/MM/yy, HH:mm') + ' • ' + selectedRequest()?.email">
        
        <div modal-header>
          <ng-container *ngTemplateOutlet="modalHeaderExtended"></ng-container>
        </div>

        <div modal-body>
          <ng-container *ngTemplateOutlet="modalBodyContent"></ng-container>
        </div>

        <div modal-footer>
          <ng-container *ngTemplateOutlet="modalFooterActions"></ng-container>
        </div>
      </app-mobile-modal>

      <!-- Reusable Modal Templates -->
      <ng-template #modalHeaderExtended>
        <div class="mt-2 flex items-center gap-3">
          <div class="px-2.5 py-1 rounded-lg bg-primary-500/10 text-primary-500 text-[10px] font-black uppercase tracking-widest border border-primary-500/20">
            ID: #{{ selectedRequest()?.id }}
          </div>
          <div [ngClass]="{
            'bg-amber-500/10 text-amber-500 border-amber-500/20': selectedRequest()?.status === 'PENDING',
            'bg-emerald-500/10 text-emerald-500 border-emerald-500/20': selectedRequest()?.status === 'RESOLVED'
          }" class="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border">
            {{ selectedRequest()?.status === 'PENDING' ? 'Nuevo' : 'Resuelto' }}
          </div>
        </div>
      </ng-template>

      <ng-template #modalBodyContent>
        <div class="space-y-6 pt-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="p-4 rounded-2xl bg-slate-50/50 dark:bg-white/5 border border-slate-200 dark:border-gray-700">
              <p class="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Tipo de Solicitud</p>
              <p class="text-sm font-black text-slate-700 dark:text-slate-200">{{ selectedRequest()?.requestType }}</p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50/50 dark:bg-white/5 border border-slate-200 dark:border-gray-700">
              <p class="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Número de Orden</p>
              <p class="text-sm font-black text-primary-500">{{ selectedRequest()?.orderNumber || 'No aplica' }}</p>
            </div>
          </div>

          <div class="p-6 rounded-3xl bg-slate-50/50 dark:bg-white/5 border border-slate-200 dark:border-gray-700">
            <div class="flex items-center gap-2 mb-4">
               <span class="material-icons-outlined text-sm text-slate-400">chat_bubble_outline</span>
               <p class="text-[9px] font-black uppercase tracking-widest text-slate-400">Mensaje del Usuario</p>
            </div>
            <div class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
              {{ selectedRequest()?.message }}
            </div>
          </div>

          <div *ngIf="selectedRequest()?.attachmentUrl" class="p-4 rounded-2xl bg-primary-500/5 border border-primary-500/10 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-primary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/20">
                <span class="material-icons-outlined">attachment</span>
              </div>
              <div>
                <p class="text-xs font-black text-slate-900 dark:text-white">Archivo Adjunto</p>
                <p class="text-[10px] font-bold text-primary-500">Documento/Imagen adjunta</p>
              </div>
            </div>
            <a [href]="selectedRequest()?.attachmentUrl" target="_blank" class="px-4 py-2 rounded-xl bg-white dark:bg-white/10 text-primary-500 text-xs font-black uppercase tracking-wider shadow-sm hover:translate-y-[-2px] transition-all no-underline">
              Ver Archivo
            </a>
          </div>
        </div>
      </ng-template>

      <ng-template #modalFooterActions>
        <div class="flex flex-col sm:flex-row gap-3 w-full">
          <app-button 
            label="Responder por Email" 
            variant="primary" 
            icon="alternate_email" 
            class="flex-1"
            (click)="replyEmail(selectedRequest()!)">
          </app-button>
          <app-button 
            *ngIf="selectedRequest()?.status === 'PENDING'"
            label="Marcar como Resuelto" 
            variant="secondary" 
            icon="check_circle" 
            class="flex-1"
            (click)="markAsResolved(selectedRequest()!)">
          </app-button>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .glass-card {
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }
    :host-context(.dark) .glass-card {
      background: rgba(15, 23, 42, 0.6);
    }
  `]
})
export class AdminSupportComponent implements OnInit {
  @ViewChild('table') table!: AppTableComponent;
  private supportService = inject(SupportService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private breakpointObserver = inject(BreakpointObserver);
  private notificationService = inject(NotificationService);

  constructor() {
    effect(() => {
      const update = this.notificationService.lastSupportUpdate();
      if (update) {
        console.log('⚡ AdminSupport: Silent sync (Tickets)', update.reason);
        this.loadRequests();
      }
    });
  }

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  requests = signal<any[]>([]);
  isLoading = signal(false);
  selectedRequest = signal<any | null>(null);
  selectedItems = signal<any[]>([]);

  bulkActions: TableBulkAction[] = [
    {
      label: 'Resolver Selección',
      icon: 'check_circle',
      variant: 'success',
      onClick: (items) => this.bulkUpdateStatus(items, 'RESOLVED'),
      visible: (items) => items.some(r => r.status === 'PENDING')
    },
    {
      label: 'Eliminar Selección',
      icon: 'delete',
      variant: 'danger',
      onClick: (items) => this.bulkDelete(items)
    }
  ];

  supportColumns: TableColumn[] = [
    { 
      key: 'createdAt', 
      label: 'Fecha Recibido', 
      type: 'date',
      sortable: true,
      subValue: (req) => new Date(req.createdAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true })
    },
    { 
      key: 'name', 
      label: 'Usuario', 
      type: 'text',
      avatar: {
        label: (req) => req.name.charAt(0).toUpperCase(),
        background: () => 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)'
      },
      subValue: (req) => req.email
    },
    { 
      key: 'requestType', 
      label: 'Tipo de Solicitud', 
      type: 'text',
      subValue: (req) => req.orderNumber ? `Orden: ${req.orderNumber}` : 'Sin orden vinculada',
      cssClass: 'font-bold'
    },
    { 
      key: 'status', 
      label: 'Estado', 
      type: 'status',
      align: 'center',
      badge: (req) => ({
        label: req.status === 'PENDING' ? 'NUEVO' : 'RESUELTO',
        variant: req.status === 'PENDING' ? 'warning' : 'success'
      })
    },
    { 
      key: 'actions', 
      label: 'Acciones', 
      type: 'actions',
      align: 'right',
      config: {
        actions: [
          {
            type: 'view',
            onClick: (req: any) => this.openDetail(req),
            title: 'Ver Detalles'
          },
          {
            type: 'confirm',
            onClick: (req: any) => this.markAsResolved(req),
            title: 'Marcar como Resuelto',
            visible: (req: any) => req.status === 'PENDING',
            variant: 'emerald'
          },
          {
            type: 'delete',
            onClick: (req: any) => this.deleteRequest(req),
            title: 'Eliminar Registro'
          }
        ]
      }
    }
  ];

  pendingCount = computed(() => this.requests().filter(r => r.status === 'PENDING').length);
  resolvedCount = computed(() => this.requests().filter(r => r.status === 'RESOLVED').length);

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.isLoading.set(true);
    this.supportService.getAdminRequests().subscribe({
      next: (res) => {
        this.requests.set(res);
        this.isLoading.set(false);
      },
      error: () => {
        this.toastService.error('Error al cargar las solicitudes');
        this.isLoading.set(false);
      }
    });
  }

  openDetail(req: any) {
    this.selectedRequest.set(req);
  }

  markAsResolved(req: any) {
    this.supportService.updateStatus(req.id, 'RESOLVED').subscribe({
      next: () => {
        this.toastService.success('Solicitud marcada como resuelta');
        this.loadRequests();
        if (this.selectedRequest()?.id === req.id) {
          this.selectedRequest.set(null);
        }
      },
      error: () => this.toastService.error('Fallo al actualizar estado')
    });
  }

  async deleteRequest(req: any) {
    const confirmed = await this.confirmService.confirm({
      title: '¿Eliminar Solicitud?',
      message: 'Esta acción eliminará permanentemente este ticket de soporte. ¿Deseas continuar?',
      confirmText: 'Sí, eliminar',
      isDanger: true
    });

    if (confirmed) {
      this.supportService.deleteRequest(req.id).subscribe({
        next: () => {
          this.toastService.success('Solicitud eliminada');
          this.loadRequests();
          if (this.selectedRequest()?.id === req.id) {
            this.selectedRequest.set(null);
          }
        },
        error: () => this.toastService.error('Error al eliminar')
      });
    }
  }

  replyEmail(req: any) {
    const subject = encodeURIComponent(`Respuesta a tu solicitud: ${req.requestType}`);
    window.location.href = `mailto:${req.email}?subject=${subject}`;
  }

  async bulkUpdateStatus(items: any[], status: string) {
    const targetItems = status === 'RESOLVED' ? items.filter(r => r.status === 'PENDING') : items;
    if (targetItems.length === 0) return;

    const confirmed = await this.confirmService.confirm({
      title: '¿Procesar Lote?',
      message: `¿Estás seguro de que deseas marcar como resueltas las ${targetItems.length} solicitudes seleccionadas?`,
      confirmText: 'Procesar',
      isDanger: false
    });

    if (confirmed) {
      this.isLoading.set(true);
      const obs = targetItems.map(r => this.supportService.updateStatus(r.id, status));
      forkJoin(obs).subscribe({
        next: () => {
          this.toastService.success(`${targetItems.length} solicitudes actualizadas correctamente`);
          this.loadRequests();
          this.table.clearSelection();
        },
        error: () => {
          this.toastService.error('Error al actualizar algunas solicitudes');
          this.loadRequests();
          this.isLoading.set(false);
        }
      });
    }
  }

  async bulkDelete(items: any[]) {
    if (items.length === 0) return;

    const confirmed = await this.confirmService.confirm({
      title: '¿Eliminar Selección?',
      message: `¿Estás seguro de que deseas eliminar permanentemente las ${items.length} solicitudes seleccionadas? Esta acción es irreversible.`,
      confirmText: 'Eliminar Lote',
      isDanger: true
    });

    if (confirmed) {
      this.isLoading.set(true);
      const obs = items.map(r => this.supportService.deleteRequest(r.id));
      forkJoin(obs).subscribe({
        next: () => {
          this.toastService.success(`${items.length} solicitudes eliminadas correctamente`);
          this.loadRequests();
          this.table.clearSelection();
        },
        error: () => {
          this.toastService.error('Error al eliminar algunas solicitudes');
          this.loadRequests();
          this.isLoading.set(false);
        }
      });
    }
  }
}
