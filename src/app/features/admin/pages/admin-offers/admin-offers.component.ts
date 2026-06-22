import { Component, OnInit, OnDestroy, inject, signal, computed, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { OfferService } from '../../../../core/services/offer.service';
import { ProductService } from '../../../../core/services/product.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Offer } from '../../../../models/offer.model';
import { Product } from '../../../../models/product.model';
import { TableBulkAction, TableColumn } from '../../../../shared/models/table.model';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';

import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { CurrencyService } from '../../../../core/services/currency.service';
import { OfferAdminModalComponent } from '../../components/offer-admin-modal/offer-admin-modal.component';

@Component({
  selector: 'app-admin-offers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AppButtonComponent, AppTableComponent, OfferAdminModalComponent, AppCurrencyPipe],
  template: `
    <div class="space-y-6 animate-fade-in pb-0">

      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Ofertas y Descuentos</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Aplica descuentos a productos del catálogo</p>
        </div>
        <div class="w-full sm:w-auto flex-shrink-0">
          <app-button
            (click)="showModal.set(true)"
            label="Nueva Oferta"
            icon="add_circle"
            variant="primary"
            [fullWidth]="true"
            class="sm:w-fit">
          </app-button>
        </div>
      </div>

      <!-- Quick Metrics -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
            <span class="material-icons-outlined text-primary-500 text-2xl">local_offer</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Total Ofertas</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ totalOffers() }}</h3>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center flex-shrink-0 relative">
            <span class="material-icons-outlined text-orange-500 text-2xl">local_fire_department</span>
            <div *ngIf="activeOffersCount() > 0" class="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full animate-ping"></div>
            <div *ngIf="activeOffersCount() > 0" class="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full"></div>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Activas</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ activeOffersCount() }}</h3>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center flex-shrink-0">
            <span class="material-icons-outlined text-gray-500 text-2xl">history</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Finalizadas</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ inactiveOffersCount() }}</h3>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center flex-shrink-0">
            <span class="material-icons-outlined text-emerald-500 text-2xl">shopping_cart_checkout</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Unids. Vendidas</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ totalUnitsSold() }}</h3>
          </div>
        </div>
      </div>

      <!-- Offers Table -->
      <app-table #table
        title="HISTORIAL DE OFERTAS"
        icon="list_alt"
        [columns]="offerColumns"
        [data]="filteredOffers()"
        [loading]="loading()"
        [selectable]="true"
        [bulkActions]="bulkActions"
        (selectionChange)="selectedItems.set($event)"
        [showSearch]="true"
        (search)="searchTerm.set($event)">
      </app-table>

       <!-- specialized Admin Offer Modal -->
       <app-offer-admin-modal
        [show]="showModal()"
        [products]="products()"
        [loading]="saving()"
        (close)="showModal.set(false)"
        (save)="onSaveOffer($event)">
      </app-offer-admin-modal>

    </div>
  `
})
export class AdminOffersComponent implements OnInit, OnDestroy {
  @ViewChild('table') table!: AppTableComponent;
  private offerService = inject(OfferService);
  private productService = inject(ProductService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private currencyService = inject(CurrencyService);

  offers = signal<Offer[]>([]);
  products = signal<Product[]>([]);
  searchTerm = signal('');
  loading = signal(false);
  saving = signal(false);
  showModal = signal(false);
  selectedItems = signal<Offer[]>([]);

  bulkActions: TableBulkAction[] = [
    {
      label: 'Desactivar Selección',
      icon: 'lock',
      variant: 'danger',
      onClick: (items) => this.bulkDeactivate(items),
      visible: (items) => items.some(o => this.isOfferActive(o))
    }
  ];

  // ── Tiempo Real ──
  currentTime = signal(new Date());
  private timerId: any;

  filteredOffers = computed(() => {
    let list = this.offers();
    const q = this.searchTerm().toLowerCase().trim();
    if (q) {
      list = list.filter(o => 
        (o.title || '').toLowerCase().includes(q) || 
        (o.productName || '').toLowerCase().includes(q)
      );
    }
    return list;
  });

  offerColumns: TableColumn[] = [
    {
      key: 'title',
      label: 'Producto / Título',
      type: 'text',
      avatar: {
        background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
        label: (item: Offer) => item.productName ? item.productName.charAt(0).toUpperCase() : '%',
        image: (item: Offer) => item.productImageUrl
      },
      cssClass: (item: Offer) => this.isOfferActive(item) ? '' : 'opacity-60 grayscale',
      transform: (item: Offer) => item.title || 'Oferta Especial',
      subValue: (item: Offer) => item.productName || 'Producto no especificado'
    },
    {
      key: 'discountType',
      label: 'Modalidad',
      type: 'text',
      align: 'center',
      cssClass: (item: Offer) => this.isOfferActive(item) ? '' : 'opacity-60 grayscale',
      badge: (item: Offer) => ({
        label: item.discountType === 'PERCENTAGE' ? 'PORCENTAJE' : 'MONTO FIJO',
        variant: item.discountType === 'PERCENTAGE' ? 'indigo' : 'emerald'
      }),
      icon: 'tune'
    },
    {
      key: 'discountValue',
      label: 'Valor Desc.',
      type: 'text',
      align: 'center',
      cssClass: (item: Offer) => this.isOfferActive(item) ? '' : 'opacity-60 grayscale',
      transform: (item: Offer) => item.discountType === 'PERCENTAGE' 
        ? `${item.discountValue}%` 
        : this.currencyService.convertAndFormat(item.discountValue || 0),
      icon: 'local_offer'
    },
    {
      key: 'startDate',
      label: 'Vigencia',
      type: 'text',
      align: 'center',
      width: '280px',
      transform: (item: Offer) => {
        const start = item.startDate ? new Date(item.startDate).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '—';
        return `Desde: ${start}`;
      },
      subValue: (item: Offer) => {
        const endDateObj = item.endDate ? new Date(item.endDate) : null;
        const endStr = endDateObj ? endDateObj.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' }) : 'Indefinida';
        
        if (!item.active || !endDateObj) return `Hasta: ${endStr}`;
        
        const now = this.currentTime().getTime();
        const end = endDateObj.getTime();
        const diff = end - now;

        if (diff <= 0) return `Hasta: ${endStr} · FINALIZADA`;

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        const timeStr = days > 0 
          ? `${days}d ${hours.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m`
          : `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        return `Hasta: ${endStr} · EXPIRA EN: ${timeStr}`;
      },
      cssClass: (item: Offer) => {
        const now = this.currentTime().getTime();
        const end = item.endDate ? new Date(item.endDate).getTime() : 0;
        const diff = end - now;
        
        if (!this.isOfferActive(item)) return 'opacity-60 grayscale';
        if (diff > 0 && diff < 86400000) return 'text-orange-500 font-bold'; // Menos de 24h
        return '';
      }
    },
    {
      key: 'finalPrice',
      label: 'Precio Final',
      type: 'text',
      align: 'right',
      cssClass: (item: Offer) => this.isOfferActive(item) ? 'text-emerald-600 font-black' : 'opacity-60 grayscale',
      transform: (item: Offer) => this.currencyService.convertAndFormat(item.finalPrice || 0),
      subValue: (item: Offer) => `${this.currencyService.convertAndFormat(item.originalPrice || 0)} (Original)`
    },
    {
      key: 'unitsSold',
      label: 'Ventas',
      type: 'text',
      align: 'center',
      cssClass: (item: Offer) => this.isOfferActive(item) ? 'text-primary-500' : 'opacity-60 grayscale',
      transform: (item: Offer) => `${item.unitsSold || 0} unid.`,
      icon: 'trending_up'
    },
    {
      key: 'active',
      label: 'Estado',
      type: 'status',
      align: 'center',
      config: {
        getStatusClass: (val: any, item: Offer) => {
          // 1. Prioridad: ¿Ya expiró el tiempo? -> Completada
          if (item.endDate && new Date(item.endDate).getTime() <= new Date().getTime()) {
             return 'bg-transparent border border-primary-200 text-primary-500 dark:border-primary-800/50 dark:text-primary-400';
          }
          // 2. ¿Se desactivó manualmente antes de tiempo? -> Cancelada
          if (!item.active) {
            return 'bg-transparent border border-rose-200 text-rose-500 dark:border-rose-800/50 dark:text-rose-400';
          }
          // 3. De lo contrario, está viva -> Activa
          return 'bg-emerald-100 text-emerald-700 border border-transparent dark:bg-emerald-900/40 dark:text-emerald-400';
        },
        translateStatus: (val: any, item: Offer) => {
          if (item.endDate && new Date(item.endDate).getTime() <= new Date().getTime()) return 'Completada';
          if (!item.active) return 'Cancelada';
          return 'Activa';
        }
      }
    },
    {
      key: 'actions',
      label: 'Acciones',
      type: 'actions',
      align: 'center',
      config: {
        actions: [
          {
            type: 'view',
            onClick: (item: Offer) => window.open(`/product-id/${item.productId}`, '_blank')
          },
          {
            type: 'lock',
            label: 'Desactivar',
            onClick: (item: Offer) => this.deactivate(item.id!),
            visible: (item: Offer) => this.isOfferActive(item)
          }
        ]
      }
    }
  ];

  totalOffers = computed(() => this.offers().length);
  activeOffersCount = computed(() => this.offers().filter(o => this.isOfferActive(o)).length);
  inactiveOffersCount = computed(() => this.offers().filter(o => !this.isOfferActive(o)).length);
  totalUnitsSold = computed(() => this.offers().reduce((acc, curr) => acc + (curr.unitsSold || 0), 0));

  ngOnInit() {
    this.loadOffers();
    this.loadProducts();
    
    // Iniciar cronómetro de tiempo real
    this.timerId = setInterval(() => {
      this.currentTime.set(new Date());
    }, 1000);
  }

  ngOnDestroy() {
    if (this.timerId) clearInterval(this.timerId);
  }

  loadOffers() {
    this.offerService.getAll().subscribe(data => this.offers.set(data));
  }

  loadProducts() {
    this.productService.getPublicProducts(0, 500).subscribe(page => {
      this.products.set(page.content);
    });
  }

  onSaveOffer(data: any) {
    this.saving.set(true);
    this.offerService.create(data).subscribe({
      next: () => {
        this.saving.set(false);
        this.showModal.set(false);
        this.loadOffers();
        this.toastService.success('Nueva oferta creada satisfactoriamente');
      },
      error: () => this.saving.set(false),
    });
  }

  async deactivate(id: number) {
    const confirmed = await this.confirmService.confirm({
      title: '¿Desactivar Oferta?',
      message: 'Esta oferta dejará de aplicarse a los productos inmediatamente.',
      confirmText: 'Desactivar',
      isDanger: true
    });

    if (confirmed) {
      this.offerService.deactivate(id).subscribe(() => {
        this.loadOffers();
        this.toastService.success('Oferta desactivada correctamente');
      });
    }
  }

  isOfferActive(offer: Offer): boolean {
    if (!offer.active) return false;
    if (!offer.endDate) return true;
    return new Date(offer.endDate).getTime() > new Date().getTime();
  }

  async bulkDeactivate(offers: Offer[]) {
    const targetOffers = offers.filter(o => this.isOfferActive(o));
    if (targetOffers.length === 0) return;

    const confirmed = await this.confirmService.confirm({
      title: '¿Desactivar Selección?',
      message: `¿Estás seguro de que deseas desactivar las ${targetOffers.length} ofertas seleccionadas? Ya no se aplicarán nuevos descuentos.`,
      confirmText: 'Desactivar Lote',
      isDanger: true
    });

    if (confirmed) {
      this.loading.set(true);
      const obs = targetOffers.map(o => this.offerService.deactivate(o.id!));
      
      forkJoin(obs).subscribe({
        next: () => {
          this.toastService.success(`${targetOffers.length} ofertas desactivadas correctamente`);
          this.loadOffers();
          this.table.clearSelection();
        },
        error: () => {
          this.toastService.error('Error al desactivar algunas ofertas');
          this.loadOffers();
          this.loading.set(false);
        }
      });
    }
  }
}
