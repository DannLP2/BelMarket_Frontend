import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy, OnDestroy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';

import { UtilsService } from '../../../core/services/utils.service';
import { OfferService } from '../../../core/services/offer.service';
import { Offer } from '../../../models/offer.model';
import { AppButtonComponent } from '../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { AppCurrencyPipe } from '../../../shared/pipes/app-currency.pipe';
import { AppPriceComponent } from '../../../shared/components/app-price/app-price.component';

type SortOption = 'EXPIRING_SOON' | 'HIGHEST_DISCOUNT' | 'NEWEST';

@Component({
  selector: 'app-offer-modal',
  standalone: true,
  imports: [CommonModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, AppCurrencyPipe, AppPriceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- =========================================================
         DESKTOP: AppModalComponent (lg+)
    ========================================================= -->
    <app-modal
      *ngIf="!isMobile()"
      [isOpen]="isOpen()"
      (close)="closeModal()"
      size="xl"
      bodyClass="!pt-0 !px-0"
      [closable]="true">

      <!-- HEADER -->
      <div modal-header class="flex flex-col gap-0 w-full">
        <div class="flex items-center gap-4 pb-5">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center shadow-md shadow-rose-500/20 shrink-0">
            <span class="material-icons-outlined text-xl text-white">local_offer</span>
          </div>
          <div>
            <h2 class="text-xl font-black brand-font text-main dark:text-white leading-tight">Ofertas Especiales</h2>
            <p class="text-[9px] font-black uppercase tracking-[0.2em] text-rose-500">Solo por tiempo limitado</p>
          </div>
        </div>

      </div>

      <!-- SUBHEADER: Filters (Outside Scroll Area) -->
      <div modal-subheader *ngIf="!isLoading() && activeOffers().length > 0"
           class="w-full flex items-center gap-2 flex-wrap px-8 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900">
        <span class="text-[9px] font-black text-muted uppercase tracking-widest opacity-50 mr-1">Ordena:</span>
        <button *ngFor="let opt of sortOptions" (click)="currentSort.set(opt.key)"
                class="px-3 py-1.5 rounded-xl text-[10px] font-black transition-colors border flex items-center gap-1.5"
                [ngClass]="currentSort() === opt.key ? opt.activeClass : 'bg-white dark:bg-gray-800 text-muted border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'">
          <span class="material-icons-outlined text-[13px]">{{ opt.icon }}</span>
          {{ opt.label }}
        </button>
      </div>

      <!-- BODY -->
      <div modal-body>
        <div class="p-8 pt-6">
          <!-- Loading -->
          <div *ngIf="isLoading()" class="flex justify-center items-center py-16">
            <div class="w-10 h-10 rounded-full border-2 border-rose-500 border-t-transparent animate-spin"></div>
          </div>

          <!-- Empty -->
          <div *ngIf="!isLoading() && activeOffers().length === 0"
               class="flex flex-col items-center justify-center py-12 text-center">
            <div class="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
              <span class="material-icons-outlined text-2xl text-gray-400">local_offer</span>
            </div>
            <h3 class="text-lg font-black text-main dark:text-white brand-font mb-1">Sin ofertas activas</h3>
            <p class="text-xs text-muted max-w-xs font-medium">Vuelve pronto para descubrir nuevas exclusividades.</p>
          </div>

          <!-- Grid -->
          <div *ngIf="!isLoading() && sortedOffers().length > 0"
               class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div *ngFor="let offer of sortedOffers(); trackBy: trackByOffer"
                 class="group relative bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-100 dark:border-gray-700/50 shadow-sm hover:shadow-md transition-shadow duration-300 cursor-pointer overflow-hidden flex flex-col"
                 (click)="goToProduct(offer.productId)">

              <!-- Image -->
              <div class="relative h-40 w-full overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                <img [src]="getBackendImageUrl(offer.productImageUrl)"
                     [alt]="offer.productName"
                     class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]">

                <!-- Discount Badge -->
                <div class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-rose-500 shadow-sm">
                  <span class="text-white text-[10px] font-black uppercase tracking-wide">
                    <ng-container *ngIf="offer.discountType === 'PERCENTAGE'">-{{ offer.discountValue }}%</ng-container>
                    <ng-container *ngIf="offer.discountType === 'FIXED'">-<app-price [value]="offer.discountValue" size="xs" colorClass="text-white" align="start"></app-price></ng-container>
                  </span>
                </div>

                <!-- Expiry Badge -->
                <div *ngIf="offer.endDate && getOfferStatus(offer) as status"
                     class="absolute top-3 left-3 z-10 px-2 py-1 rounded-lg backdrop-blur-sm border flex items-center gap-1"
                     [ngClass]="status.class">
                  <span class="material-icons-outlined text-[10px]">{{ status.icon }}</span>
                  <span class="text-[9px] font-black uppercase tracking-wide">{{ status.label }}</span>
                </div>
              </div>

              <!-- Content -->
              <div class="p-4 flex flex-col flex-1">
                <div class="mb-3">
                  <h3 class="text-sm font-black text-main dark:text-white uppercase tracking-tight leading-tight line-clamp-1 group-hover:text-rose-500 transition-colors">
                    {{ offer.title }}
                  </h3>
                  <p class="text-[10px] font-bold text-muted mt-0.5 uppercase tracking-widest opacity-60">{{ offer.productName }}</p>
                </div>

                <div class="mt-auto pt-3 border-t border-gray-100 dark:border-gray-700/50 flex flex-col gap-1.5">
                  <div class="flex items-center justify-between">
                    <p class="text-[9px] font-black text-muted uppercase tracking-[0.2em] m-0">Antes</p>
                    <app-price [value]="offer.originalPrice || 0" size="sm" colorClass="text-gray-400 font-bold line-through" align="end"></app-price>
                  </div>
                  <div class="flex items-center justify-between">
                    <p class="text-[11px] font-black text-rose-500 uppercase tracking-[0.2em] m-0">Ahora</p>
                    <app-price [value]="offer.finalPrice || 0" size="lg" colorClass="text-rose-600 dark:text-rose-400 font-black" align="end"></app-price>
                  </div>
                </div>

                <div *ngIf="(offer.minQuantity || 1) > 1" class="mt-3">
                  <span class="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[8px] font-black uppercase tracking-widest border border-amber-500/20">
                    Mín. {{ offer.minQuantity }} unid.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- FOOTER -->
      <div modal-footer class="flex items-center justify-between -mx-8 px-8 pt-6 border-t border-gray-100 dark:border-gray-800">
        <p class="text-[9px] font-black text-muted uppercase tracking-[0.25em] opacity-40">BelMarket Exclusivo</p>
        <div class="mr-2">
          <app-button (click)="closeModal()" label="Cerrar" variant="secondary" size="sm"></app-button>
        </div>
      </div>
    </app-modal>

    <!-- =========================================================
         MOBILE: AppMobileModalComponent (< lg)
    ========================================================= -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="isOpen()"
      (close)="closeModal()"
      [closable]="true">

      <!-- HEADER -->
      <div modal-header class="flex flex-col gap-0 w-full">
        <div class="flex items-center gap-3 pb-4">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center shadow-sm shrink-0">
            <span class="material-icons-outlined text-[18px] text-white">local_offer</span>
          </div>
          <div>
            <h2 class="text-base font-black brand-font text-main dark:text-white leading-tight">Ofertas Especiales</h2>
            <p class="text-[8px] font-black uppercase tracking-[0.2em] text-rose-500">Solo por tiempo limitado</p>
          </div>
        </div>

      </div>

      <!-- SUBHEADER -->
      <div modal-subheader *ngIf="!isLoading() && activeOffers().length > 0"
           class="flex items-center gap-1.5 flex-wrap px-6 py-2.5 bg-gray-50/50 dark:bg-gray-900">
        <button *ngFor="let opt of sortOptions" (click)="currentSort.set(opt.key)"
                class="px-2.5 py-1 rounded-lg text-[9px] font-black transition-colors border flex items-center gap-1"
                [ngClass]="currentSort() === opt.key ? opt.activeClass : 'bg-white dark:bg-gray-800 text-muted border-gray-200 dark:border-gray-700'">
          <span class="material-icons-outlined text-[11px]">{{ opt.icon }}</span>
          {{ opt.label }}
        </button>
      </div>

      <!-- BODY -->
      <div modal-body>
        <div class="pt-4">
          <!-- Loading -->
        <div *ngIf="isLoading()" class="flex justify-center items-center py-12">
          <div class="w-8 h-8 rounded-full border-2 border-rose-500 border-t-transparent animate-spin"></div>
        </div>

        <!-- Empty -->
        <div *ngIf="!isLoading() && activeOffers().length === 0"
             class="flex flex-col items-center justify-center py-10 text-center">
          <span class="material-icons-outlined text-4xl text-gray-300 dark:text-gray-600 mb-3">local_offer</span>
          <h3 class="text-base font-black text-main dark:text-white brand-font mb-1">Sin ofertas activas</h3>
          <p class="text-xs text-muted font-medium">Vuelve pronto para nuevas exclusividades.</p>
        </div>

        <!-- List (Single column on mobile) -->
        <div *ngIf="!isLoading() && sortedOffers().length > 0" class="space-y-3 pb-4">
          <div *ngFor="let offer of sortedOffers(); trackBy: trackByOffer"
               class="flex gap-3 bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-100 dark:border-gray-700/50 shadow-sm overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
               (click)="goToProduct(offer.productId)">

            <!-- Thumbnail -->
            <div class="relative w-24 h-24 shrink-0">
              <img [src]="getBackendImageUrl(offer.productImageUrl)"
                   [alt]="offer.productName"
                   class="w-full h-full object-cover">
              <div class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-rose-500 shadow-sm">
                <span class="text-white text-[8px] font-black">
                  <ng-container *ngIf="offer.discountType === 'PERCENTAGE'">-{{ offer.discountValue }}%</ng-container>
                  <ng-container *ngIf="offer.discountType === 'FIXED'">-<app-price [value]="offer.discountValue" size="xs" colorClass="text-white" align="start"></app-price></ng-container>
                </span>
              </div>
            </div>

            <!-- Info -->
            <div class="flex-1 py-3 pr-4 flex flex-col justify-between min-w-0">
              <div>
                <h3 class="text-sm font-black text-main dark:text-white uppercase tracking-tight leading-tight line-clamp-1">
                  {{ offer.title }}
                </h3>
                <p class="text-[10px] text-muted font-bold uppercase tracking-widest opacity-60 mt-0.5 line-clamp-1">{{ offer.productName }}</p>
              </div>

              <div class="flex flex-col gap-1.5 mt-2">
                <div class="flex items-center justify-between">
                  <p class="text-[8px] font-black text-muted uppercase tracking-[0.15em] m-0">Antes</p>
                  <app-price [value]="offer.originalPrice || 0" size="xs" colorClass="text-gray-400 font-bold line-through" align="end"></app-price>
                </div>
                <div class="flex items-center justify-between">
                  <p class="text-[10px] font-black text-rose-500 uppercase tracking-[0.15em] m-0">Ahora</p>
                  <app-price [value]="offer.finalPrice || 0" size="md" colorClass="text-rose-600 dark:text-rose-400 font-black" align="end"></app-price>
                </div>
              </div>

              <!-- Expiry -->
              <div *ngIf="offer.endDate && getOfferStatus(offer) as status" class="mt-1.5">
                <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-black" [ngClass]="status.class">
                  <span class="material-icons-outlined text-[9px]">{{ status.icon }}</span>
                  {{ status.label }}
                </span>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>

      <!-- FOOTER -->
      <div modal-footer class="flex items-center justify-between w-full -mx-6 px-6 pt-4 mt-2 border-t border-gray-100 dark:border-gray-800">
        <p class="text-[8px] font-black text-muted uppercase tracking-[0.2em] opacity-40">BelMarket Exclusivo</p>
        <app-button (click)="closeModal()" label="Cerrar" variant="secondary" size="sm"></app-button>
      </div>
    </app-mobile-modal>
  `,
  styles: []
})
export class OfferModalComponent implements OnInit, OnDestroy {
  private offerService = inject(OfferService);
  private router = inject(Router);
  private utilsService = inject(UtilsService);
  private breakpointObserver = inject(BreakpointObserver);
  private sub?: Subscription;

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(r => r.matches)
    ),
    { initialValue: false }
  );

  isOpen = signal<boolean>(false);
  activeOffers = signal<Offer[]>([]);
  isLoading = signal<boolean>(false);
  now = signal<Date>(new Date());
  currentSort = signal<SortOption>('EXPIRING_SOON');
  private timerInterval?: ReturnType<typeof setInterval>;

  sortOptions = [
    { key: 'EXPIRING_SOON' as SortOption, label: 'Próximas', icon: 'timer', activeClass: 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30' },
    { key: 'HIGHEST_DISCOUNT' as SortOption, label: 'Mayor Desc.', icon: 'local_fire_department', activeClass: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30' },
    { key: 'NEWEST' as SortOption, label: 'Nuevas', icon: 'new_releases', activeClass: 'bg-primary-50 text-primary-600 border-primary-200 dark:bg-primary-500/20 dark:text-primary-400 dark:border-primary-500/30' },
  ];

  sortedOffers = computed(() => {
    const offers = [...this.activeOffers()];
    const sort = this.currentSort();

    if (sort === 'EXPIRING_SOON') {
      return offers.sort((a, b) => {
        if (!a.endDate) return 1;
        if (!b.endDate) return -1;
        return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
      });
    } else if (sort === 'HIGHEST_DISCOUNT') {
      return offers.sort((a, b) => {
        const percA = a.originalPrice ? (a.originalPrice - (a.finalPrice || 0)) / a.originalPrice : 0;
        const percB = b.originalPrice ? (b.originalPrice - (b.finalPrice || 0)) / b.originalPrice : 0;
        return percB - percA;
      });
    } else {
      return offers.sort((a, b) => (b.id || 0) - (a.id || 0));
    }
  });

  private timerEffect = effect(() => {
    if (this.isOpen()) {
      this.startTimer();
    } else {
      this.stopTimer();
    }
  });

  ngOnInit() {
    this.checkAndShowOffers(false);
    this.sub = this.offerService.openModal$.subscribe(() => {
      this.checkAndShowOffers(true);
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    this.stopTimer();
  }

  private startTimer() {
    this.stopTimer();
    this.timerInterval = setInterval(() => this.now.set(new Date()), 1000);
  }

  private stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = undefined;
    }
  }

  checkAndShowOffers(manualOpen: boolean) {
    if (!manualOpen && sessionStorage.getItem('hasSeenOffersModal')) return;

    this.isLoading.set(true);

    this.offerService.getActiveOffers().subscribe({
      next: (offers: Offer[]) => {
        this.isLoading.set(false);
        this.activeOffers.set(offers || []);
        if (offers && offers.length > 0) {
          this.isOpen.set(true);
          sessionStorage.setItem('hasSeenOffersModal', 'true');
        }
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  closeModal() {
    this.isOpen.set(false);
  }

  goToProduct(productId: number) {
    this.closeModal();
    this.router.navigate(['/product-id', productId]);
  }

  getOfferStatus(offer: Offer): { label: string; icon: string; class: string } | null {
    if (!offer.endDate) return null;
    const diffMs = new Date(offer.endDate).getTime() - this.now().getTime();
    if (diffMs <= 0) return null;

    const totalHours = Math.floor(diffMs / 3600000);

    if (totalHours < 24) {
      const h = String(Math.floor(diffMs / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diffMs % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diffMs % 60000) / 1000)).padStart(2, '0');
      return { label: `${h}:${m}:${s}`, icon: 'schedule', class: 'bg-rose-500 text-white border-rose-400/50' };
    } else if (totalHours < 72) {
      return { label: `${Math.floor(totalHours / 24)}d ${totalHours % 24}h`, icon: 'timer', class: 'bg-amber-500/80 text-white border-amber-400/50' };
    } else {
      const d = new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: '2-digit' }).format(new Date(offer.endDate));
      return { label: `Vence: ${d}`, icon: 'event', class: 'bg-black/40 text-white/90 border-white/10' };
    }
  }

  getBackendImageUrl(url: string | undefined): string {
    return this.utilsService.resolveImageUrl(url);
  }

  trackByOffer(_: number, offer: Offer): number {
    return offer.id || 0;
  }
}
