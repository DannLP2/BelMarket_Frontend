import { Component, OnInit, OnDestroy, inject, signal, computed, ViewChild, ElementRef, ChangeDetectionStrategy, Renderer2, effect, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { SeoService } from '../../../../core/services/seo.service';
import { ProductService } from '../../../../core/services/product.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Product, Review } from '../../../../models/product.model';
import { UtilsService } from '../../../../core/services/utils.service';
import { ToastService } from '../../../../core/services/toast.service';
import { RecentlyViewedService } from '../../../../core/services/recently-viewed.service';
import { AppSettingsService } from '../../../../core/services/app-settings.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { FormsModule } from '@angular/forms';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppRatingComponent } from '../../../../shared/components/app-rating/app-rating.component';
import { ImgFallbackDirective } from '../../../../shared/directives/img-fallback.directive';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { ImageViewerComponent } from '../../../../shared/components/image-viewer/image-viewer.component';
import { AppPriceComponent } from '../../../../shared/components/app-price/app-price.component';

@Component({
  selector: 'app-product-history-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AppButtonComponent, ImgFallbackDirective, ScrollRevealDirective, AppRatingComponent, ImageViewerComponent, AppCurrencyPipe, AppPriceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *ngIf="loading()" class="max-w-7xl mx-auto px-4 py-12">
      <!-- Back link skeleton -->
      <div class="h-4 w-24 skeleton-shimmer rounded-full mb-10"></div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <!-- Image skeleton -->
        <div class="aspect-square skeleton-shimmer rounded-[2.5rem]"></div>
        <!-- Info skeleton -->
        <div class="space-y-6 pt-2">
          <!-- Category pill -->
          <div class="h-5 w-1/4 skeleton-shimmer rounded-full"></div>
          <!-- Title -->
          <div class="space-y-3">
            <div class="h-9 w-3/4 skeleton-shimmer rounded-xl"></div>
            <div class="h-9 w-1/2 skeleton-shimmer rounded-xl"></div>
          </div>
          <!-- Stars -->
          <div class="flex gap-2">
            <div *ngFor="let s of [1,2,3,4,5]" class="h-5 w-5 skeleton-shimmer rounded-full"></div>
            <div class="h-5 w-16 skeleton-shimmer rounded-full ml-2"></div>
          </div>
          <!-- Price -->
          <div class="h-12 w-1/3 skeleton-shimmer rounded-2xl"></div>
          <!-- Description lines -->
          <div class="space-y-2 pt-2">
            <div class="h-4 w-full skeleton-shimmer rounded-lg"></div>
            <div class="h-4 w-full skeleton-shimmer rounded-lg"></div>
            <div class="h-4 w-2/3 skeleton-shimmer rounded-lg"></div>
          </div>
          <!-- CTA buttons -->
          <div class="flex gap-3 pt-4">
            <div class="h-14 flex-1 skeleton-shimmer rounded-2xl"></div>
            <div class="h-14 w-14 skeleton-shimmer rounded-2xl"></div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="!loading() && product" class="max-w-7xl mx-auto px-4 pt-4 pb-12 md:pt-6 animate-fade-in">
      <!-- Right-aligned Breadcrumbs -->
      <nav appScrollReveal revealClass="reveal-visible" class="reveal-up flex items-center justify-end gap-3 text-[11px] font-black uppercase tracking-[0.15em] text-muted mb-6 overflow-x-auto whitespace-nowrap pb-4 scrollbar-hide border-b border-subtle">
        <a routerLink="/my-reservations" class="hover:text-primary-600 transition-colors">RESERVAS</a>
        <span class="material-icons-outlined text-[10px] opacity-20">fiber_manual_record</span>
        <span class="text-main dark:text-white truncate max-w-[200px]">{{ product.name }}</span>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 xl:gap-20 items-start">
        <!-- Visuals Column -->
        <div appScrollReveal revealClass="reveal-visible" class="reveal-up lg:col-span-6 space-y-6 order-first lg:order-none lg:sticky lg:top-24">
          <div class="relative group rounded-[2.5rem] overflow-hidden bg-white dark:bg-gray-800/40 border-2 border-subtle shadow-2xl aspect-square cursor-zoom-in group"
               (click)="openViewer(selectedImage() || product.imageUrl)">
            
            <div class="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 z-0" [class.hidden]="imgMain.complete">
              <span class="material-icons-outlined text-primary-500 text-4xl md:text-5xl animate-spin">autorenew</span>
            </div>
            <img #imgMain [src]="resolvedSelectedImage()" 
                 [alt]="product.name"
                 appImgFallback
                 (load)="0"
                 class="relative z-10 w-full h-full object-cover transition-all duration-1000 ease-out group-hover:scale-105 will-change-transform opacity-0"
                 [class.!opacity-100]="imgMain.complete">

            <!-- New Badge (Symmetrical Corner Ribbon) shifted right -->
            <div *ngIf="isNewProduct()" 
                 class="absolute top-0 right-0 w-24 h-24 overflow-hidden z-40 pointer-events-none">
              <div class="absolute top-[20px] -right-[31px] w-[140%] rotate-45 bg-gradient-to-r from-red-600 to-rose-500 text-white text-[11px] font-black uppercase tracking-[0.2em] py-1.5 shadow-2xl border-b border-white/20 text-center">
                NUEVO
              </div>
            </div>

            <!-- Hover zoom overlay -->
            <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none bg-black/50 z-30">
              <div class="flex flex-col items-center gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                <div class="w-16 h-16 rounded-full bg-white/20 border border-white/30 flex items-center justify-center shadow-2xl">
                  <span class="material-icons-outlined text-white text-3xl drop-shadow-lg">zoom_in</span>
                </div>
                <span class="text-white text-[10px] font-black uppercase tracking-[0.3em] drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">Explorar detalle</span>
              </div>
            </div>



            <!-- Category/Brand Floating Badge - Bottom Left -->
            <div class="absolute bottom-6 left-6 z-20 flex gap-2">
              <span class="px-4 py-2 bg-black/60 backdrop-blur-md text-white rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/10">
                {{ product.brand }}
              </span>
            </div>
          </div>

          <!-- Gallery thumbnails with better sizing and spacing -->
          <div *ngIf="resolvedGallery().length > 1" class="flex gap-4 overflow-x-auto py-2 scrollbar-hide">
            <button *ngFor="let img of resolvedGallery(); trackBy: trackByUrl" 
                    (click)="selectedImage.set(img.original)"
                    class="relative flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ring-4 ring-transparent will-change-transform"
                    style="transform: translateZ(0);"
                    [class.border-primary-500]="selectedImage() === img.original || (!selectedImage() && img.original === product.imageUrl)"
                    [class.border-subtle]="selectedImage() !== img.original && (selectedImage() || img.original !== product.imageUrl)">
              <div class="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 z-0" [class.hidden]="imgThumb.complete">
                <span class="material-icons-outlined text-primary-500 text-xl animate-spin">autorenew</span>
              </div>
              <img #imgThumb [src]="img.resolved" (load)="0" 
                   appImgFallback
                   class="relative z-10 w-full h-full object-cover grayscale-[0.3] hover:grayscale-0 transition-all opacity-0" 
                   [class.!opacity-100]="imgThumb.complete">
              <div *ngIf="selectedImage() === img.original || (!selectedImage() && img.original === product.imageUrl)" 
                   class="absolute inset-0 z-20 bg-primary-500/10 backdrop-blur-[1px]"></div>
            </button>
          </div>
        </div>

        <!-- Details Column (Full 6 columns on large screens) -->
        <div appScrollReveal revealClass="reveal-visible" class="reveal-up lg:col-span-6 space-y-10 py-2">
          
          <!-- Historical Snapshot Banner -->
          <div class="p-6 rounded-[2rem] bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/30 relative overflow-hidden group shadow-sm">
            <div class="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
            <div class="flex flex-col sm:flex-row gap-4 sm:items-start">
              <div class="w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 shadow-sm flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-800/50">
                <span class="material-icons-outlined text-xl text-indigo-500">history</span>
              </div>
              <div class="flex flex-col">
                <h3 class="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400 mb-2">Copia Histórica de Reserva</h3>
                <p class="text-sm text-main/70 dark:text-gray-400 leading-relaxed font-medium max-w-sm">Estás viendo una instantánea exacta de este artículo y su precio original tal como estaban en el momento que realizaste la reserva.</p>
              </div>
            </div>
          </div>

          <!-- Information Block -->
          <div class="space-y-4">
            <div class="flex items-center justify-between w-full">
               <span class="text-[11px] font-black text-primary-600 dark:text-primary-400 uppercase tracking-[0.25em] bg-primary-50 dark:bg-primary-900/30 px-3 py-1 rounded-lg">
                 {{ product.categories && product.categories.length > 0 ? product.categories[0] : 'General' }}
               </span>
               <div class="flex items-center gap-1 opacity-40">
                 <span class="material-icons-outlined text-xs">verified</span>
                 <span class="text-[10px] font-black uppercase tracking-widest">Original Garantizado</span>
               </div>
            </div>
            
            <h1 class="text-3xl md:text-4xl lg:text-5xl font-black text-main dark:text-white leading-[1.2] brand-font tracking-tight uppercase">
              {{ product.name }}
            </h1>


               <!-- Row 2: Price -->
               <div class="flex flex-col gap-2 w-full">
                 <div class="flex items-end justify-between w-full">
                   <span class="text-[11px] font-black text-muted uppercase tracking-[0.25em] mb-1">Precio en Reserva</span>
                   <div *ngIf="product.discountedPrice" class="px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-500 text-[9px] font-black uppercase tracking-tighter border border-amber-500/20 mb-1">
                     Descuento Aplicado
                   </div>
                 </div>
                 
                 <div class="flex items-center justify-between w-full" [class.mt-6]="product.discountedPrice">
                   <app-price 
                      [value]="product.discountedPrice || product.price" 
                      [originalValue]="product.discountedPrice ? product.price : undefined"
                      [isOffer]="!!product.discountedPrice"
                      size="2xl"
                      [colorClass]="product.discountedPrice ? 'text-amber-500' : 'text-main dark:text-white'"
                      align="start">
                   </app-price>
                 </div>
               </div>
            </div>             <!-- Stats Row -->
             <div class="flex items-center gap-10 py-4" *ngIf="product.averageRating !== undefined">
               <div class="flex items-center gap-4 bg-gray-50/50 dark:bg-gray-800/20 p-3.5 pr-6 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
                 <div class="flex flex-col gap-1">
                    <app-rating   
                      [rating]="product.averageRating || 0" 
                      [showCount]="false"
                      size="xs">
                    </app-rating>
                    <div class="flex items-center gap-2">
                      <span class="text-xl font-black text-main dark:text-white leading-none">{{ product.averageRating | number:'1.1-1' }}</span>
                      <span class="text-[9px] uppercase font-black text-muted tracking-[0.2em] pt-0.5">{{ product.reviewCount }} {{ product.reviewCount === 1 ? 'Reseña' : 'Reseñas' }}</span>
                    </div>
                 </div>
               </div>
             </div>



          <!-- Description Section -->
          <div class="space-y-4">
            <h3 class="text-xs font-black uppercase tracking-[0.4em] text-muted flex items-center gap-3">
               <span class="w-8 h-px bg-subtle"></span> DESCRIPCIÓN DEL PRODUCTO
            </h3>
            <div class="text-sm md:text-base text-main/80 dark:text-gray-300 leading-relaxed font-medium max-w-2xl whitespace-pre-line">
              {{ product.description }}
            </div>
          </div>


          <!-- Dynamic Detail Lists (Specs, Features, etc.) -->
          <div *ngIf="product.detailLists && product.detailLists.length > 0" class="space-y-10 animate-fade-in pt-4">
            <div *ngFor="let list of product.detailLists" class="space-y-4">
              <h3 class="text-[11px] font-black uppercase tracking-[0.4em] text-muted flex items-center gap-3">
                 <span class="w-8 h-px bg-subtle"></span> {{ list.title }}
              </h3>

              <!-- GRID STYLE: High-impact benefits/features -->
              <div *ngIf="list.displayType === 'GRID'" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div *ngFor="let item of list.items" class="flex items-start gap-3 p-4 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-subtle group hover:border-primary-500/30 transition-all shadow-sm hover:shadow-md">
                  <span class="material-icons-outlined text-primary-500 text-sm mt-0.5">check_circle</span>
                  <span class="text-xs font-bold text-main/80 dark:text-gray-300 leading-relaxed">{{ item }}</span>
                </div>
              </div>

              <!-- SPEC STYLE: Technical table (Split by :) -->
              <div *ngIf="list.displayType === 'SPEC'" class="bg-gray-50/30 dark:bg-white/5 rounded-3xl border border-subtle overflow-hidden">
                <div *ngFor="let item of list.items; let odd = odd" 
                     class="grid grid-cols-2 border-b border-subtle last:border-0 hover:bg-white/40 dark:hover:bg-white/10 transition-colors"
                     [ngClass]="odd ? 'bg-black/[0.02] dark:bg-white/[0.02]' : ''">
                  
                  <div class="px-5 py-4 text-[10px] font-black uppercase tracking-widest text-muted border-r border-subtle bg-black/[0.01] dark:bg-white/[0.01]">
                    {{ item.includes(':') ? item.split(':')[0].trim() : 'Información' }}
                  </div>
                  <div class="px-5 py-4 text-xs font-bold text-main dark:text-gray-200">
                    {{ item.includes(':') ? item.split(':')[1].trim() : item }}
                  </div>

                </div>
              </div>
            </div>
          </div>
          

        </div>
      </div>




    </div>

    <!-- Not Found State -->
    <div *ngIf="!loading() && !product" class="max-w-7xl mx-auto px-4 py-32 text-center space-y-6">
      <div class="w-32 h-32 mx-auto rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center border-2 border-dashed border-subtle">
        <span class="material-icons-outlined text-5xl text-gray-300">search_off</span>
      </div>
      <h2 class="text-4xl font-black brand-font text-main dark:text-white">Producto no encontrado</h2>
      <app-button
              routerLink="/catalog"
              label="Volver al Catálogo"
              variant="primary"
              size="lg">
      </app-button>
    </div>

    <!-- Image Viewer Dialog -->
    <app-image-viewer #imageViewer></app-image-viewer>
  `,
  styles: [`


    /* ─── Premium Shimmer Skeleton ─── */
    .skeleton-shimmer {
      position: relative;
      overflow: hidden;
      background-color: #e9ecef;
    }
    :host-context(.dark) .skeleton-shimmer {
      background-color: #1e293b;
    }
    .skeleton-shimmer::after {
      content: '';
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255,255,255,0.6) 50%,
        transparent 100%
      );
      animation: shimmer-wave 1.5s infinite;
    }
    :host-context(.dark) .skeleton-shimmer::after {
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255,255,255,0.07) 50%,
        transparent 100%
      );
    }
    @keyframes shimmer-wave {
      0%   { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
  `]
})
export class ProductHistoryDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private appSettingsService = inject(AppSettingsService);
  public reservationService = inject(ReservationService);
  public authService = inject(AuthService);
  private router = inject(Router);
  private renderer = inject(Renderer2);
  private utilsService = inject(UtilsService);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private seoService = inject(SeoService);
  private toastService = inject(ToastService);
  private recentlyViewedService = inject(RecentlyViewedService);
  private confirmService = inject(ConfirmService);
  private cdr = inject(ChangeDetectorRef);

  @ViewChild('imageViewer') imageViewer!: ImageViewerComponent;


  private wheelListener?: () => void;

  product: Product | null = null;
  loading = signal(true);
  quantity = signal(1);
  selectedImage = signal<string | null>(null);
  relatedProducts = signal<Product[]>([]);




  allImages = computed(() => {
    if (!this.product) return [];
    const main = this.product.imageUrl;
    const gallery = (this.product.galleryImageUrls || []).filter(u => !!u);
    return [main, ...gallery] as string[];
  });

  resolvedGallery = computed(() => {
    return this.allImages().map(url => ({
      original: url,
      resolved: this.resolveUrl(url)
    }));
  });

  resolvedSelectedImage = computed(() => {
    return this.resolveUrl(this.selectedImage() || this.product?.imageUrl);
  });

  isNewProduct = computed(() => {
    const createdAt = this.product?.createdAt;
    if (!createdAt) return false;
    const createdDate = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3;
  });

  ngOnInit() {
    this.route.params.subscribe(params => {
      const historyItemId = params['historyItemId'];

      if (historyItemId) {
        this.loadReservationItem(Number(historyItemId));
      }
    });
  }



  private loadReservationItem(itemId: number) {
    this.loading.set(true);
    this.reservationService.getReservationItem(itemId).subscribe({
      next: (item) => {
        const paidPrice = item.price;
        const originalPrice = item.originalPrice || item.price;
        const hasDiscount = originalPrice > paidPrice;

        this.product = {
          id: item.productId,
          name: item.productName || 'Producto Reservado',
          slug: item.productSlug || '',
          brand: 'Historial BelMarket',
          description: 'Esta es una vista histórica (snapshot) del producto tal cual fue reservado. Parte de la información detallada no está disponible en la vista simplificada de historial.',
          price: originalPrice,
          discountedPrice: hasDiscount ? paidPrice : undefined,
          stock: item.quantity,
          imageUrl: item.imageUrl,
          categories: ['Historial Reservas'],
          averageRating: undefined,
          reviewCount: 0
        };
        
        this.updateSeoMetaTags(this.product);
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/my-reservations']);
      }
    });
  }

  ngOnDestroy() {
    // Restore global SEO tags when leaving
    const settings = this.appSettingsService.settings();
    if (settings) {
      this.seoService.updateSeoTags(settings);
    }
  }

  private updateSeoMetaTags(product: Product) {
    const pageTitle = `${product.name} | The BelMarket`;
    const description = product.description || '';
    const pageDescription = description.substring(0, 150) + (description.length > 150 ? '...' : '');

    this.titleService.setTitle(pageTitle);
    this.metaService.updateTag({ name: 'description', content: pageDescription });
    this.metaService.updateTag({ property: 'og:title', content: pageTitle });
    this.metaService.updateTag({ property: 'og:description', content: pageDescription });
    if (product.imageUrl) {
      this.metaService.updateTag({ property: 'og:image', content: this.resolveUrl(product.imageUrl) });
    }
    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
  }




  openViewer(url: string | undefined | null) {
    if (!url) return;
    
    const currentIndex = this.allImages().indexOf(url);
    this.imageViewer.open(this.allImages(), currentIndex >= 0 ? currentIndex : 0);
  }

  resolveUrl(url: string | undefined | null): string {
    return this.utilsService.resolveImageUrl(url);
  }

  trackByUrl(index: number, item: any): string {
    return item.original;
  }
}
