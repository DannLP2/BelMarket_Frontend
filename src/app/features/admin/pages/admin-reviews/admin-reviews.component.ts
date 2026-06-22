import { Component, OnInit, inject, signal, computed, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ProductService, ReviewStats } from '../../../../core/services/product.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Review } from '../../../../models/product.model';
import { TableBulkAction } from '../../../../shared/models/table.model';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn } from '../../../../shared/models/table.model';

@Component({
  selector: 'app-admin-reviews',
  standalone: true,
  imports: [CommonModule, AppButtonComponent, AppTableComponent],
  template: `
    <div class="space-y-6 animate-fade-in pb-0">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Moderación de Reseñas</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Gestiona los comentarios de los clientes</p>
        </div>
        <div class="w-full sm:w-auto flex-shrink-0">
          <app-button
            (click)="refreshData()"
            [loading]="loading()"
            label="Actualizar"
            icon="refresh"
            variant="primary"
            [fullWidth]="true"
            class="sm:w-fit">
          </app-button>
        </div>
      </div>

      <!-- Performance Analytics -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Average Rating Card -->
        <div class="lg:col-span-1 bg-gradient-to-br from-primary-600 to-primary-800 rounded-[2.5rem] p-8 text-white shadow-xl shadow-primary-500/20 relative overflow-hidden group">
          <div class="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform"></div>
          <div class="relative z-10 flex flex-col h-full justify-between">
            <div>
              <p class="text-[10px] font-black uppercase tracking-[0.3em] text-primary-200">Satisfacción General</p>
              <div class="flex items-center gap-4 mt-4">
                <h3 class="text-6xl font-black leading-none">{{ stats()?.averageRating || '0.0' }}</h3>
                <div class="flex flex-col">
                  <div class="flex text-amber-400">
                    <span class="material-icons-outlined">star</span>
                    <span class="material-icons-outlined">star</span>
                    <span class="material-icons-outlined">star</span>
                    <span class="material-icons-outlined">star</span>
                    <span class="material-icons-outlined">{{ (stats()?.averageRating || 0) >= 4.8 ? 'star' : 'star_half' }}</span>
                  </div>
                  <p class="text-[10px] font-bold text-primary-200 mt-1 uppercase tracking-widest">Basado en {{ stats()?.totalReviews || 0 }} reseñas</p>
                </div>
              </div>
            </div>
            <div class="mt-8 pt-6 border-t border-white/10">
               <p class="text-[10px] font-black uppercase tracking-widest text-primary-300">Reseñas Pendientes</p>
               <div class="flex items-center justify-between mt-2">
                  <span class="text-2xl font-black">{{ stats()?.pendingReviews || 0 }}</span>
                  <span class="px-3 py-1 bg-white/10 rounded-full text-[9px] font-black uppercase tracking-widest">
                    {{ (stats()?.pendingReviews || 0) > 0 ? 'Moderación Necesaria' : 'Todo al día' }}
                  </span>
               </div>
            </div>
          </div>
        </div>

        <!-- Rating Distribution (Histogram) -->
        <div class="lg:col-span-2 bg-white dark:bg-gray-800 rounded-[2.5rem] p-8 border border-slate-200 dark:border-gray-700 shadow-sm">
          <div class="flex items-center justify-between mb-8">
            <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">Distribución de Calificaciones</h3>
            <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Métricas de Calidad</span>
          </div>
          
          <div class="space-y-4">
            <ng-container *ngFor="let star of [5,4,3,2,1]">
              <div class="flex items-center gap-4">
                <span class="text-[10px] font-black text-gray-400 w-12">{{ star }} Estrellas</span>
                <div class="flex-1 h-3 bg-gray-50 dark:bg-gray-900 rounded-full overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-1000" 
                    [ngClass]="{
                      'bg-emerald-500': star >= 4,
                      'bg-amber-500': star === 3,
                      'bg-rose-500': star <= 2
                    }"
                    [style.width.%]="getRatingPercentage(star)"></div>
                </div>
                <span class="text-[10px] font-black text-gray-900 dark:text-white w-8 text-right">{{ getRatingPercentage(star) }}%</span>
              </div>
            </ng-container>
          </div>
        </div>
      </div>

      <!-- Reviews Table -->
      <app-table #table
        [columns]="reviewColumns"
        [data]="filteredReviews()"
        [loading]="loading()"
        [selectable]="true"
        [bulkActions]="bulkActions"
        (selectionChange)="selectedItems.set($event)"
        title="MODERACIÓN DE RESEÑAS"
        icon="rate_review"
        [showSearch]="true"
        (search)="searchTerm.set($event)"
        [expandable]="true"
        [expandedTemplate]="reviewDetails"
        [expandedId]="expandedId()"
        (expandedIdChange)="expandedId.set($any($event))">
      </app-table>

      <!-- Template for Expanded Review -->
      <ng-template #reviewDetails let-review>
        <div class="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-slate-200 dark:border-gray-800 animate-in fade-in slide-in-from-top-2 duration-300">
          <div class="flex items-start gap-4">
            <div class="w-10 h-10 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-500 flex-shrink-0">
              <span class="material-icons-outlined">format_quote</span>
            </div>
            <div class="flex-1">
              <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Comentario Completo</p>
              <p class="text-sm text-gray-700 dark:text-gray-300 italic leading-relaxed">
                "{{ review.comment || 'Sin comentario escrito.' }}"
              </p>
            </div>
          </div>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AdminReviewsComponent implements OnInit {
  @ViewChild('table') table!: AppTableComponent;
  private productService = inject(ProductService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);

  pendingReviews = signal<Review[]>([]);
  searchTerm = signal('');
  loading = signal(true);
  moderatingId = signal<number | null>(null);
  expandedId = signal<number | null>(null);
  stats = signal<ReviewStats | null>(null);
  selectedItems = signal<Review[]>([]);

  bulkActions: TableBulkAction[] = [
    {
      label: 'Aprobar Selección',
      icon: 'check_circle',
      variant: 'success',
      onClick: (items) => this.bulkModerate(items, 'APPROVED')
    },
    {
      label: 'Rechazar Selección',
      icon: 'cancel',
      variant: 'danger',
      onClick: (items) => this.bulkModerate(items, 'REJECTED')
    }
  ];

  reviewColumns: TableColumn[] = [
    { 
      key: 'rating', 
      label: 'Calificación', 
      type: 'text',
      align: 'center',
      cssClass: () => 'font-black text-amber-500 text-lg flex items-center justify-center gap-1',
      transform: (r: Review) => r.rating,
      subValue: () => 'Estrellas'
    },
    { 
      key: 'userName', 
      label: 'Usuario', 
      type: 'text',
      cssClass: () => 'font-bold text-gray-900 dark:text-white',
      transform: (r: Review) => r.userName
    },
    { 
      key: 'productName', 
      label: 'Producto', 
      type: 'text',
      transform: (r: Review) => r.productName || 'Producto Desconocido',
      subValue: (r: Review) => new Date(r.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
    },
    {
      key: 'comment',
      label: 'Resumen',
      type: 'text',
      transform: (r: Review) => r.comment ? (r.comment.length > 50 ? r.comment.substring(0, 50) + '...' : r.comment) : 'Sin comentario',
      cssClass: () => 'text-xs text-gray-500 italic'
    },
    { 
      key: 'actions', 
      label: 'Moderación', 
      type: 'actions', 
      align: 'right', 
      config: {
        actions: [
          { 
            type: 'confirm', 
            onClick: (r: Review) => this.moderateReview(r, 'APPROVED'),
            title: 'Aprobar Reseña'
          },
          { 
            type: 'delete', 
            onClick: (r: Review) => this.moderateReview(r, 'REJECTED'),
            title: 'Rechazar Reseña'
          }
        ]
      }
    }
  ];

  filteredReviews = computed(() => {
    let list = this.pendingReviews();
    const q = this.searchTerm().toLowerCase().trim();
    if (q) {
      list = list.filter(r => 
        r.userName.toLowerCase().includes(q) || 
        (r.productName?.toLowerCase().includes(q) || false) ||
        (r.comment || '').toLowerCase().includes(q)
      );
    }
    return list;
  });

  ngOnInit() {
    this.refreshData();
  }

  refreshData() {
    this.loadPendingReviews();
    this.loadStats();
  }

  loadStats() {
    this.productService.getReviewStats().subscribe({
      next: (stats) => this.stats.set(stats),
      error: () => console.error('Error loading review stats')
    });
  }

  getRatingPercentage(stars: number): number {
    const s = this.stats();
    if (!s || s.totalReviews === 0) return 0;
    const count = s.ratingDistribution[stars] || 0;
    return Math.round((count / s.totalReviews) * 100);
  }

  loadPendingReviews() {
    this.loading.set(true);
    this.productService.getPendingReviews().subscribe({
      next: (page) => {
        this.pendingReviews.set(page.content);
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('Error al cargar las reseñas.');
        this.loading.set(false);
      }
    });
  }

  async moderateReview(review: Review, status: 'APPROVED' | 'REJECTED') {
    if (status === 'REJECTED') {
      const confirmed = await this.confirmService.confirm({
        title: '¿Rechazar Reseña?',
        message: 'Esta reseña no será visible para otros clientes. ¿Estás seguro?',
        confirmText: 'Sí, Rechazar',
        isDanger: true
      });
      if (!confirmed) return;
    }

    this.moderatingId.set(review.id);
    this.productService.moderateReview(review.productId, review.id, status).subscribe({
      next: () => {
        const msg = status === 'APPROVED' ? 'aprobada ✅' : 'rechazada ❌';
        this.toastService.success(`Reseña ${msg}`);
        this.pendingReviews.update(list => list.filter(r => r.id !== review.id));
        this.loadStats();
        this.moderatingId.set(null);
      },
      error: () => {
        this.toastService.error('Error al moderar la reseña.');
        this.moderatingId.set(null);
      }
    });
  }

  async bulkModerate(reviews: Review[], status: 'APPROVED' | 'REJECTED') {
    if (status === 'REJECTED') {
      const confirmed = await this.confirmService.confirm({
        title: '¿Rechazar Selección?',
        message: `¿Estás seguro de que deseas rechazar las ${reviews.length} reseñas seleccionadas?`,
        confirmText: 'Sí, Rechazar Lote',
        isDanger: true
      });
      if (!confirmed) return;
    }

    this.loading.set(true);
    const obs = reviews.map(r => this.productService.moderateReview(r.productId, r.id, status));
    
    forkJoin(obs).subscribe({
      next: () => {
        const msg = status === 'APPROVED' ? 'aprobadas ✅' : 'rechazadas ❌';
        this.toastService.success(`${reviews.length} reseñas ${msg}`);
        this.refreshData();
        this.table.clearSelection();
      },
      error: () => {
        this.toastService.error('Hubo un error al procesar algunas reseñas.');
        this.refreshData();
        this.loading.set(false);
      }
    });
  }
}
