import { Component, OnInit, inject, signal, computed, ViewChild, ElementRef, ChangeDetectionStrategy, Renderer2, effect, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { SeoService } from '../../../../core/services/seo.service';
import { ProductService } from '../../../../core/services/product.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Product, Review } from '../../../../models/product.model';
import { UtilsService } from '../../../../core/services/utils.service';
import { FavoriteService } from '../../../../core/services/favorite.service';
import { ComparisonService } from '../../../../core/services/comparison.service';
import { ToastService } from '../../../../core/services/toast.service';
import { RecentlyViewedService } from '../../../../core/services/recently-viewed.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { FormsModule } from '@angular/forms';
import { AppSettingsService } from '../../../../core/services/app-settings.service';
import { ImageViewerComponent } from '../../../../shared/components/image-viewer/image-viewer.component';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppProductCardComponent } from '../../../../shared/components/app-product-card/app-product-card.component';
import { AppRatingComponent } from '../../../../shared/components/app-rating/app-rating.component';
import { ImgFallbackDirective } from '../../../../shared/directives/img-fallback.directive';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { AddressService } from '../../../../core/services/address.service';
import { AddressModalComponent } from '../../../../shared/components/address-modal/address-modal.component';
import { MecatronicInfoModalComponent } from '../../../mecatronic/components/info-modal/info-modal.component';
import { MecatronicService, MecatronicVariable } from '../../../mecatronic/services/mecatronic.service';
import { BannerService, BannerDto } from '../../../../core/services/banner.service';
import { AppExternalAdsComponent } from '../../../../shared/components/app-external-ads/app-external-ads.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { AppPriceComponent } from '../../../../shared/components/app-price/app-price.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AppButtonComponent, AppProductCardComponent, ImgFallbackDirective, ScrollRevealDirective, AppRatingComponent, AddressModalComponent, ImageViewerComponent, MecatronicInfoModalComponent, AppExternalAdsComponent, AppCurrencyPipe, AppPriceComponent],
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

    <!-- NOT FOUND / UNAVAILABLE state -->
    <div *ngIf="!loading() && (notFound() || (product && product.isActive === false))"
         class="max-w-2xl mx-auto px-4 py-24 flex flex-col items-center text-center animate-fade-in">

      <!-- Icon -->
      <div class="relative mb-8">
        <div class="w-24 h-24 rounded-3xl bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center">
          <span class="material-icons-outlined text-5xl text-rose-400 dark:text-rose-500">search_off</span>
        </div>
        <div class="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-amber-400 dark:bg-amber-500 flex items-center justify-center shadow-md">
          <span class="material-icons-outlined text-white text-[14px]">priority_high</span>
        </div>
      </div>

      <!-- Title -->
      <h1 class="text-3xl sm:text-4xl font-black brand-font text-main dark:text-white tracking-tight mb-3">
        Producto no encontrado
      </h1>
      <p class="text-sm font-medium text-muted max-w-sm leading-relaxed mb-2">
        El producto que buscas no existe, fue eliminado o ya no está disponible en {{ appSettingsService.settings()?.storeName || 'BelMarket' }}.
      </p>
      <p class="text-[11px] font-bold uppercase tracking-widest text-muted opacity-50 mb-10">
        Si crees que esto es un error, contacta soporte.
      </p>

      <!-- Actions -->
      <div class="flex flex-wrap items-center justify-center gap-3">
        <a routerLink="/catalog"
           class="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-black uppercase tracking-wider transition-colors shadow-lg shadow-primary-500/30">
          <span class="material-icons-outlined text-[18px]">storefront</span>
          Ver catálogo
        </a>
      </div>
    </div>

    <div *ngIf="!loading() && product && product.isActive !== false && !notFound()" class="max-w-[1400px] mx-auto px-4 pt-4 pb-12 md:pt-6 animate-fade-in">
      <!-- Right-aligned Breadcrumbs -->
      <nav appScrollReveal revealClass="reveal-visible" class="reveal-up flex items-center justify-end gap-3 text-[11px] font-black uppercase tracking-[0.15em] text-muted mb-6 overflow-x-auto whitespace-nowrap pb-4 scrollbar-hide border-b border-subtle">
        <a routerLink="/catalog" class="hover:text-primary-600 transition-colors">PRODUCTOS</a>
        <span class="material-icons-outlined text-[10px] opacity-20">fiber_manual_record</span>
        <span class="text-main dark:text-white truncate max-w-[200px]">{{ product.name }}</span>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 xl:gap-20 items-start">
        <!-- Visuals Column -->
        <div appScrollReveal revealClass="reveal-visible" class="reveal-up lg:col-span-6 space-y-6 order-first lg:order-none lg:sticky lg:top-24">
          <div class="relative group rounded-[2.5rem] overflow-hidden bg-white dark:bg-gray-800/40 border-2 border-subtle shadow-2xl aspect-square cursor-zoom-in"
               (click)="!isVideoSelected() && product && imageViewer.open(allImages(), getCurrentImageIndex())">
            
            <div class="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 z-0" [class.hidden]="isMainImageLoaded() || isVideoSelected()">
              <span class="material-icons-outlined text-primary-500 text-4xl md:text-5xl animate-spin">autorenew</span>
            </div>

            <!-- Video Player -->
            <div *ngIf="isVideoSelected() && safeVideoUrl()" class="absolute inset-0 z-20 bg-black">
              <iframe [src]="safeVideoUrl()" 
                      class="w-full h-full border-0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                      allowfullscreen>
              </iframe>
            </div>

            <!-- Main Images (Layered for instant switching) -->
            <ng-container *ngFor="let img of resolvedGallery(); let i = index; trackBy: trackByUrl">
              <img [src]="img.resolved" 
                   [alt]="product.name"
                   appImgFallback
                   (load)="onImageLoaded(img.original)"
                   [hidden]="isVideoSelected()"
                   [attr.fetchpriority]="i === 0 ? 'high' : 'auto'"
                   [attr.loading]="i === 0 ? 'eager' : 'lazy'"
                   class="absolute inset-0 z-10 w-full h-full object-cover transition-all duration-500 ease-out will-change-transform opacity-0 group-hover:scale-105"
                   [class.!opacity-100]="img.original === (selectedImage() || product.imageUrl) && isImageLoaded(img.original)"
                   [class.pointer-events-none]="img.original !== (selectedImage() || product.imageUrl)">
            </ng-container>

            <!-- New Badge -->
            <div *ngIf="isNewProduct()" 
                 class="absolute top-0 right-0 w-24 h-24 overflow-hidden z-40 pointer-events-none">
              <div class="absolute top-[20px] -right-[31px] w-[140%] rotate-45 bg-gradient-to-r from-red-600 to-rose-500 text-white text-[11px] font-black uppercase tracking-[0.2em] py-1.5 shadow-2xl border-b border-white/20 text-center">
                NUEVO
              </div>
            </div>

            <!-- Hover zoom overlay -->
            <div *ngIf="!isVideoSelected()"
                 class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none bg-black/50 z-30">
              <div class="flex flex-col items-center gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                <div class="w-16 h-16 rounded-full bg-white/20 border border-white/30 flex items-center justify-center shadow-2xl">
                  <span class="material-icons-outlined text-white text-3xl drop-shadow-lg">zoom_in</span>
                </div>
                <span class="text-white text-[10px] font-black uppercase tracking-[0.3em] drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">Explorar detalle</span>
              </div>
            </div>

            <!-- Dynamic Offer Badge -->
            <div *ngIf="product.activeOffer" 
                 class="absolute top-4 left-4 lg:top-6 lg:left-6 flex flex-col items-start gap-1.5 lg:gap-2 scale-90 sm:scale-100 lg:scale-110 origin-top-left z-20">
              <div class="px-4 py-1.5 lg:px-5 lg:py-2 bg-rose-500 text-white rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-rose-500/40 border border-rose-400/30 flex items-center gap-2 w-fit max-w-[180px] lg:max-w-none">
                <span class="material-icons-outlined text-[10px] lg:text-xs">local_offer</span>
                <span class="truncate">{{ product.activeOffer.title || 'OFERTA' }}</span>
              </div>
              
              <div *ngIf="product.activeOffer.endDate && getOfferStatus(product.activeOffer) as status" 
                   class="px-3 py-1.5 lg:px-4 lg:py-2 rounded-2xl backdrop-blur-xl border flex items-center justify-center gap-2 shadow-xl transition-colors duration-500 w-fit max-w-[180px] lg:max-w-none"
                   [ngClass]="status.class">
                <span class="material-icons-outlined text-[10px] lg:text-xs">{{ status.icon }}</span>
                <span class="text-[10px] lg:text-[11px] font-black uppercase tracking-widest truncate">{{ status.label }}</span>
              </div>

              <div class="px-3 py-1.5 lg:px-4 lg:py-2 bg-white/95 dark:bg-black/80 backdrop-blur-xl rounded-2xl text-[11px] lg:text-[12px] font-black shadow-xl text-rose-500 border border-subtle flex items-center justify-center w-fit">
                {{ product.activeOffer.discountType === 'PERCENTAGE' ? '-' + product.activeOffer.discountValue + '%' : '-' + (product.activeOffer.discountValue | number:'1.0-0') + ' COP' }}
              </div>
            </div>

            <div class="absolute bottom-6 left-6 z-20 flex gap-2">
              <span class="px-4 py-2 bg-black/60 backdrop-blur-md text-white rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/10">
                {{ product.brand }}
              </span>
            </div>

            <!-- Favorite Floating Button -->
            <button (click)="product && favoriteService.toggleFavorite(product); $event.stopPropagation()"
                    class="absolute bottom-4 right-4 lg:bottom-6 lg:right-6 z-40 w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-xl border border-white/20 group/fav"
                    [ngClass]="{
                      'bg-rose-500/90 text-white hover:bg-rose-600': product && favoriteService.isFavorite(product.id),
                      'bg-black/40 text-white hover:bg-black/60': !product || !favoriteService.isFavorite(product.id)
                    }">
              <span class="material-icons-outlined transition-transform duration-300 group-hover/fav:scale-110"
                    [class.text-rose-200]="product && favoriteService.isFavorite(product.id)">
                {{ product && favoriteService.isFavorite(product.id) ? 'favorite' : 'favorite_border' }}
              </span>
            </button>
          </div>

          <!-- Gallery thumbnails with better sizing and spacing -->
          <div *ngIf="resolvedGallery().length > 1 || product.videoUrl" class="flex gap-4 overflow-x-auto py-2 scrollbar-hide">
            <button *ngFor="let img of resolvedGallery(); trackBy: trackByUrl" 
                    (click)="selectedImage.set(img.original); isVideoSelected.set(false)"
                    class="relative flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ring-4 ring-transparent will-change-transform"
                    style="transform: translateZ(0);"
                    [class.border-primary-500]="!isVideoSelected() && (selectedImage() === img.original || (!selectedImage() && img.original === product.imageUrl))"
                    [class.border-subtle]="isVideoSelected() || (selectedImage() !== img.original && (selectedImage() || img.original !== product.imageUrl))">
              <div class="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 z-0" [class.hidden]="isImageLoaded(img.original)">
                <span class="material-icons-outlined text-primary-500 text-xl animate-spin">autorenew</span>
              </div>
              <img [src]="img.resolved" 
                   (load)="onImageLoaded(img.original)" 
                   appImgFallback
                   class="relative z-10 w-full h-full object-cover grayscale-[0.3] hover:grayscale-0 transition-all opacity-0" 
                   [class.!opacity-100]="isImageLoaded(img.original)">
              <div *ngIf="!isVideoSelected() && (selectedImage() === img.original || (!selectedImage() && img.original === product.imageUrl))" 
                   class="absolute inset-0 z-20 bg-primary-500/10 backdrop-blur-[1px]"></div>
            </button>

            <!-- Video Thumbnail -->
            <button *ngIf="product.videoUrl"
                    (click)="isVideoSelected.set(true)"
                    class="relative flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ring-4 ring-transparent bg-slate-900 flex flex-col items-center justify-center gap-1 group/video"
                    [class.border-rose-500]="isVideoSelected()"
                    [class.border-subtle]="!isVideoSelected()">
              <div class="w-10 h-10 rounded-full bg-rose-500/20 group-hover/video:bg-rose-500/40 flex items-center justify-center transition-colors">
                <span class="material-icons-outlined text-rose-500 text-2xl">play_arrow</span>
              </div>
              <span class="text-[8px] font-black text-rose-500 uppercase tracking-widest">Ver Video</span>
              <div *ngIf="isVideoSelected()" class="absolute inset-0 z-20 bg-rose-500/10 backdrop-blur-[1px]"></div>
            </button>
          </div>
        </div>

        <!-- Details Column (Full 6 columns on large screens) -->
        <div appScrollReveal revealClass="reveal-visible" class="reveal-up lg:col-span-6 space-y-10 py-2">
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
            
            <h1 class="text-3xl md:text-4xl lg:text-5xl 2xl:text-6xl font-black text-main dark:text-white leading-[1.2] brand-font tracking-tight uppercase">
              {{ product.name }}
            </h1>

            <div class="flex flex-col gap-6 pt-4 pb-8 border-b border-subtle">
              <!-- Row 1: Shipping -->
              <div class="flex items-center justify-between w-full">
                <div class="flex flex-col gap-1">
                  <span class="text-[13px] 2xl:text-sm font-black text-muted uppercase tracking-[0.25em]">Envío</span>
                  <span class="text-sm 2xl:text-base font-bold text-main dark:text-gray-300 flex items-center gap-2">
                    <ng-container *ngIf="shippingMode() === 'DYNAMIC' && defaultAddress() as addr; else genericText">
                      Envío a {{ addr.title }}
                      <button (click)="openAddressModal()" class="text-[11px] 2xl:text-xs font-black text-primary-600 hover:text-primary-500 uppercase tracking-widest px-2 py-1 rounded-md bg-primary-500/10 hover:bg-primary-500/20 transition-all">Cambiar</button>
                    </ng-container>
                    <ng-template #genericText>
                      {{ shippingMode() === 'DYNAMIC' ? 'Cálculo por ubicación' : 'Entrega garantizada' }}
                      <button *ngIf="shippingMode() === 'DYNAMIC' && authService.isLoggedIn() && !defaultAddress()" (click)="openAddressModal()" class="text-[11px] 2xl:text-xs font-black text-primary-600 hover:text-primary-500 uppercase tracking-widest px-2 py-1 rounded-md bg-primary-500/10 hover:bg-primary-500/20 transition-all ml-1">Configurar</button>
                    </ng-template>
                  </span>
                </div>
                <div *ngIf="localizedShippingCost() !== null || shippingMode() === 'FIXED'" class="flex flex-col items-end gap-1.5">
                  <div class="flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300"
                       [ngClass]="[ 
                         product!.price >= reservationService.shippingThreshold() ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-400',
                         justCalculated() ? 'animate-sparkle-success ring-4 ring-primary-500/20' : ''
                       ]">
                    <span class="material-icons-outlined text-[18px]">local_shipping</span>
                     <span>
                       <ng-container *ngIf="localizedShippingCost() !== null; else genericPrice">
                          <span *ngIf="localizedShippingCost() === 0" class="text-emerald-600 dark:text-emerald-400 font-black text-[12px] uppercase tracking-widest">GRATIS</span>
                          <app-price *ngIf="localizedShippingCost() !== 0" [value]="localizedShippingCost()!" size="xs" colorClass="text-gray-400 font-black"></app-price>
                       </ng-container>
                       <ng-template #genericPrice>
                          {{ product!.price >= reservationService.shippingThreshold() 
                             ? 'Gratis' 
                             : '' }}
                          <app-price *ngIf="product!.price < reservationService.shippingThreshold()" [value]="shippingBaseCost()" size="xs" colorClass="text-gray-400 font-black"></app-price>
                       </ng-template>
                     </span>
                  </div>
                  <div *ngIf="shippingMode() === 'DYNAMIC' && shippingDistance() !== null" 
                        class="relative flex flex-col items-end gap-1">
                    <div class="flex items-center gap-1.5 px-2 py-1 rounded-md bg-primary-500/10 transition-all hover:bg-primary-500/20 cursor-help group/info"
                         (click)="showShippingInfo.set(!showShippingInfo())">
                      <span class="text-[9px] text-primary-500 font-black uppercase tracking-widest animate-fade-in">
                        {{ shippingDistance()! | number:'1.1-1' }} km detectados
                      </span>
                      <span class="material-icons-outlined text-[11px] text-primary-500">info</span>

                      <!-- Invisible Overlay to close on outside click -->
                      <div *ngIf="showShippingInfo()" 
                           class="fixed inset-0 z-[998] cursor-default"
                           (click)="$event.stopPropagation(); showShippingInfo.set(false)">
                      </div>

                      <!-- Floating Tooltip-like Calculation Info (Intelligent: Opens Downwards to avoid header) -->
                       <div *ngIf="showShippingInfo()" 
                            class="absolute top-full right-0 mt-3 w-64 bg-slate-900 border border-white/10 rounded-[1.8rem] p-6 shadow-2xl z-[999] animate-modal-pop text-left overflow-hidden"
                            (click)="$event.stopPropagation()">
                         <div class="absolute -top-10 -right-10 w-32 h-32 bg-primary-500/10 blur-3xl"></div>
                         
                         <div class="relative space-y-4">
                           <div class="flex items-center gap-3 border-b border-white/5 pb-3">
                              <div class="w-8 h-8 rounded-xl bg-primary-600/20 text-primary-400 flex items-center justify-center">
                                 <span class="material-icons-outlined text-xs">analytics</span>
                              </div>
                              <h4 class="text-[10px] font-black uppercase tracking-widest text-white">Desglose de Envío</h4>
                           </div>
                           
                           <div class="space-y-4">
                             <!-- Origen -->
                             <div class="flex justify-between items-center text-[9px] pb-1 border-b border-white/5">
                                <span class="font-bold text-gray-500 uppercase tracking-[0.2em]">Origen</span>
                                <a [href]="storeGoogleMapsUrl()" target="_blank" 
                                   class="font-black text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1 group/link">
                                  Tienda {{ appSettingsService.settings()?.storeName || 'BelMarket' }}
                                  <span class="material-icons-outlined text-[10px] opacity-50 group-hover/link:opacity-100 group-hover/link:translate-x-0.5 transition-all">open_in_new</span>
                                </a>
                             </div>

                             <!-- Distancia total -->
                             <div class="flex justify-between items-center text-[9px] pb-1.5 border-b border-white/5">
                                <span class="font-bold text-gray-500 uppercase tracking-[0.2em]">Distancia total</span>
                                <span class="font-black text-white bg-primary-500/10 px-2 py-0.5 rounded-full">{{ shippingCalculationDetails().totalDist | number:'1.1-1' }} km</span>
                             </div>
                             
                             <div class="space-y-2.5">
                                <div class="flex justify-between items-center text-[10px]">
                                   <div class="flex flex-col">
                                      <span class="font-bold text-gray-400">Tarifa Base</span>
                                      <span class="text-[7px] text-gray-600 uppercase">Envíos de 0 a {{ shippingCalculationDetails().baseDist }}km</span>
                                   </div>
                                    <app-price [value]="shippingCalculationDetails().baseCost" size="xs" colorClass="text-white font-black" align="end"></app-price>
                                </div>
                                
                                <div *ngIf="shippingCalculationDetails().extraCost > 0" class="flex justify-between items-start text-[10px]">
                                   <div class="flex flex-col">
                                      <span class="font-bold text-gray-400">Recargo Distancia</span>
                                      <span class="text-[8px] text-primary-500 font-extrabold uppercase mt-0.5">+ {{ shippingCalculationDetails().extraKm | number:'1.1-1' }} km adicionales</span>
                                   </div>
                                    <app-price [value]="shippingCalculationDetails().extraCost" size="xs" colorClass="text-white font-black" align="end"></app-price>
                                </div>
                             </div>
                             
                             <div class="h-px bg-white/10 w-full my-3 border-dashed border-t"></div>
                             
                             <div class="flex justify-between items-center pt-1">
                                <span class="text-[10px] font-black uppercase tracking-widest text-primary-400">Total Envío</span>
                                 <app-price [value]="shippingCalculationDetails().totalCost" size="lg" colorClass="text-white font-black" align="end"></app-price>
                             </div>
                           </div>
                         </div>

                         <!-- Close Action -->
                         <button (click)="showShippingInfo.set(false)" 
                                 class="w-full mt-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[9px] font-black uppercase tracking-widest text-gray-400 transition-all">
                            Entendido
                         </button>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
               <!-- Row 2: Price -->
               <div class="flex flex-col gap-2 w-full">
                 <div class="flex items-end justify-between w-full">
                   <span class="text-[12px] 2xl:text-sm font-black text-muted uppercase tracking-[0.25em] mb-1">Precio Actual</span>
                   <div class="flex items-center gap-2 mb-1">
                     <div *ngIf="product.activeOffer" class="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[9px] font-black uppercase tracking-tighter">
                       -{{ (100 - (product.discountedPrice! * 100 / product.price)) | number:'1.0-0' }}%
                     </div>
                   </div>
                 </div>
                 
                 <div class="flex items-center justify-between w-full" [class.mt-6]="product.activeOffer">
                   <app-price 
                      [value]="product.discountedPrice || product.price" 
                      [originalValue]="product.activeOffer ? product.price : undefined"
                      [isOffer]="!!product.activeOffer"
                      size="2xl"
                      align="start">
                    </app-price>
                   
                   <div *ngIf="product.activeOffer" class="flex flex-col items-end">
                     <span class="text-[9px] font-black text-rose-500 uppercase tracking-widest leading-none mb-1">Ahorras</span>
                     <app-price 
                        [value]="product.price - (product.discountedPrice || product.price)" 
                        size="lg" 
                        colorClass="text-rose-500 font-black" 
                        align="end">
                      </app-price>
                   </div>
                 </div>
               </div>
            </div>

             <!-- Stats Row (Rating Bar) -->
             <div class="w-full py-4" *ngIf="product.averageRating !== undefined">
               <div class="flex items-center gap-5 w-full bg-gray-50/60 dark:bg-gray-800/30 rounded-2xl border border-gray-100 dark:border-white/5 px-5 py-4 shadow-sm">
                 <!-- Big Score -->
                 <span class="text-4xl font-black brand-font text-main dark:text-white leading-none tracking-tighter shrink-0">
                   {{ (product.averageRating || 0) | number:'1.1-1' }}
                 </span>
                 <!-- Divider -->
                 <span class="w-px h-10 bg-gray-200 dark:bg-white/10 shrink-0"></span>
                 <!-- Stars + Label -->
                 <div class="flex flex-col gap-1 flex-grow">
                   <app-rating
                     [rating]="product.averageRating || 0"
                     [showCount]="false"
                     size="sm">
                   </app-rating>
                   <span class="text-[12px] 2xl:text-sm font-black uppercase tracking-[0.2em] text-muted leading-none">
                     {{ product.reviewCount || 0 }} {{ (product.reviewCount || 0) === 1 ? 'Reseña' : 'Reseñas' }}
                   </span>
                 </div>
                 <!-- Stars visual 1-5 mini bars -->
                 <div class="hidden sm:flex flex-col gap-[3px] shrink-0">
                   <div *ngFor="let n of [5,4,3,2,1]" class="flex items-center gap-1.5">
                     <span class="text-[10px] font-black text-muted w-2.5 text-right">{{ n }}</span>
                     <div class="w-20 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                       <div class="h-full rounded-full bg-amber-400 transition-all duration-700"
                            [style.width.%]="getRatingBarWidth(n)"></div>
                     </div>
                   </div>
                 </div>
               </div>
             </div>

            <!-- Special Condition Banner -->
            <div *ngIf="product.activeOffer && (product.activeOffer.minQuantity || 1) > 1" 
                 class="flex items-start gap-4 p-5 rounded-3xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200/50 dark:border-amber-800/30">
              <span class="material-icons-outlined text-amber-500 mt-0.5">info</span>
              <div class="flex flex-col gap-1">
                <span class="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest">Condición de Descuento</span>
                <p class="text-[12px] font-bold text-amber-900/70 dark:text-amber-100/70 leading-relaxed">
                  Para aplicar este precio especial, debes llevar un mínimo de <span class="text-lg font-black text-amber-600 px-1">{{ product.activeOffer.minQuantity }}</span> unidades.
                </p>
              </div>
            </div>
          </div>

          <!-- Description Section -->
          <div class="space-y-4">
            <h3 class="text-xs font-black uppercase tracking-[0.4em] text-muted flex items-center gap-3">
               <span class="w-8 h-px bg-subtle"></span> DESCRIPCIÓN DEL PRODUCTO
            </h3>
            <div class="mb-8">
              <p class="text-sm md:text-base text-muted leading-relaxed font-bold tracking-tight inline">
                {{ product.description }}
              </p>
            </div>
          </div>

          <!-- Trust Cards Grid -->
          <div class="grid grid-cols-3 gap-2 md:gap-3">
             <div class="p-3 md:p-4 rounded-2xl bg-surface dark:bg-gray-800/20 border border-subtle flex flex-col items-center text-center gap-1.5 md:gap-2 group hover:border-primary-500/30 transition-colors">
               <span class="material-icons-outlined text-primary-500 text-lg md:text-xl">payments</span>
               <span class="text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-60">Pago contra entrega</span>
             </div>
             <div class="p-3 md:p-4 rounded-2xl bg-surface dark:bg-gray-800/20 border border-subtle flex flex-col items-center text-center gap-1.5 md:gap-2 group transition-all duration-300"
                  [ngClass]="product.price >= reservationService.shippingThreshold() ? 'border-emerald-500/30 bg-emerald-50/10' : 'hover:border-primary-500/30'">
               <span class="material-icons-outlined text-lg md:text-xl transition-colors" 
                     [ngClass]="product.price >= reservationService.shippingThreshold() ? 'text-emerald-500' : 'text-primary-500'">local_shipping</span>
               <span class="text-[8px] md:text-[9px] font-black uppercase tracking-widest transition-colors" 
                     [ngClass]="product.price >= reservationService.shippingThreshold() ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-60'">
                 {{ product.price >= reservationService.shippingThreshold() ? 'Envío Gratis' : (shippingMode() === 'DYNAMIC' ? 'Cálculo Inteligente' : 'Envío Inmediato') }}
               </span>
             </div>
             <div class="p-3 md:p-4 rounded-2xl bg-surface dark:bg-gray-800/20 border border-subtle flex flex-col items-center text-center gap-1.5 md:gap-2 group hover:border-primary-500/30 transition-colors">
               <span class="material-icons-outlined text-primary-500 text-lg md:text-xl">shield</span>
               <span class="text-[8px] md:text-[9px] font-black uppercase tracking-widest opacity-60">Garantía {{ appSettingsService.settings()?.storeName || 'BelMarket' }}</span>
             </div>
          </div>
          
          <!-- IoT / Mecatronic Monitoring Banner (Premium) -->
          <div *ngIf="product.isMecatronic" 
               class="relative group cursor-pointer animate-in fade-in slide-in-from-bottom-4 duration-1000" 
               (click)="showMecatronicInfo.set(true)">
             <div class="absolute -inset-1 bg-gradient-to-r from-orange-500 to-amber-600 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
             <div class="relative flex items-center gap-5 p-6 bg-white dark:bg-slate-900 rounded-[2.2rem] border border-orange-500/10 shadow-2xl overflow-hidden active:scale-[0.98] transition-all">
                <div class="w-14 h-14 bg-orange-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-orange-500/20 group-hover:bg-orange-500 group-hover:border-transparent transition-all duration-500 shadow-inner">
                   <i class="ph-duotone ph-cpu text-3xl text-orange-600 group-hover:text-white transition-colors animate-pulse"></i>
                </div>
                <div class="flex-1">
                   <div class="flex items-center gap-2 mb-0.5">
                      <h4 class="text-[10px] font-black uppercase tracking-[0.25em] text-orange-600">Tecnología {{ appSettingsService.settings()?.storeName || 'BelMarket' }} IoT</h4>
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                   </div>
                   <p class="text-base font-black text-slate-800 dark:text-white brand-font tracking-tight leading-tight">Especificaciones IoT Avanzadas</p>
                   <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Explorar sensores y capacidades de control</p>
                </div>
                <div class="w-10 h-10 rounded-full bg-slate-50 dark:bg-white/5 flex items-center justify-center group-hover:bg-orange-500/10 group-hover:translate-x-1 transition-all">
                   <span class="material-icons-outlined text-orange-500">chevron_right</span>
                </div>
             </div>
          </div>

          <!-- Dynamic Detail Lists (Specs, Features, etc.) -->
          <div *ngIf="product.detailLists && product.detailLists.length > 0" class="space-y-12 animate-fade-in pt-6">
            <div *ngFor="let list of product.detailLists" class="space-y-6">
              <h3 class="text-[11px] font-black uppercase tracking-[0.5em] text-muted flex items-center gap-4">
                 <span class="w-10 h-px bg-primary-500/30"></span> {{ list.title }}
              </h3>

              <!-- GRID STYLE: High-impact benefits/features -->
              <div *ngIf="list.displayType === 'GRID'" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div *ngFor="let item of list.items" 
                     class="flex items-center gap-4 p-5 rounded-[2.2rem] bg-white/70 dark:bg-gray-800/40 backdrop-blur-xl border border-subtle group hover:border-primary-500/40 hover:-translate-y-1.5 transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-primary-500/10">
                  <div class="w-11 h-11 rounded-2xl bg-primary-500/10 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0 group-hover:bg-primary-500 group-hover:text-white transition-all duration-500 shadow-inner">
                    <span class="material-icons-outlined text-[20px]">check_circle</span>
                  </div>
                  <span class="text-xs md:text-[13px] font-black text-main/90 dark:text-gray-200 leading-snug tracking-tight">{{ item }}</span>
                </div>
              </div>

              <!-- LIST STYLE: Elegant simple list -->
              <div *ngIf="list.displayType === 'LIST'" class="grid grid-cols-1 gap-2 pl-2">
                <div *ngFor="let item of list.items" class="flex items-center gap-4 group/item py-2 px-4 rounded-[1.5rem] hover:bg-gray-50/50 dark:hover:bg-white/5 transition-all duration-300">
                  <div class="relative w-6 h-6 flex items-center justify-center shrink-0">
                    <div class="absolute inset-0 bg-primary-500/20 rounded-full scale-0 group-hover/item:scale-125 transition-transform duration-500 ease-out"></div>
                    <div class="w-2 hs-2 rounded-full bg-primary-500 shadow-[0_0_15px_rgba(var(--primary-rgb),0.6)] z-10 transition-transform group-hover/item:scale-125"></div>
                  </div>
                  <span class="text-sm md:text-base font-bold text-main/80 dark:text-gray-300 group-hover/item:text-main dark:group-hover/item:white transition-colors tracking-tight">{{ item }}</span>
                </div>
              </div>

              <!-- SPEC STYLE: Technical Table -->
              <div *ngIf="list.displayType === 'SPEC'" 
                   class="bg-white/60 dark:bg-gray-800/30 backdrop-blur-xl rounded-[2.5rem] border border-subtle overflow-hidden shadow-sm">
                <div *ngFor="let item of list.items; let odd = odd" 
                     class="grid grid-cols-2 border-b border-subtle last:border-0 hover:bg-white/40 dark:hover:bg-white/10 transition-all duration-300 group/spec"
                     [ngClass]="odd ? 'bg-black/[0.01] dark:bg-white/[0.01]' : ''">
                  
                  <div class="px-7 py-5 text-[10px] font-black uppercase tracking-[0.25em] text-muted border-r border-subtle flex items-center gap-3">
                    <div class="w-1.5 h-1.5 rounded-full bg-primary-500 opacity-0 group-hover/spec:opacity-100 transition-all duration-300 scale-0 group-hover/spec:scale-100"></div>
                    {{ item.includes(':') ? item.split(':')[0].trim() : 'Información' }}
                  </div>
                  <div class="px-7 py-5 text-xs font-black text-main dark:text-gray-100 flex items-center tracking-tight">
                    {{ item.includes(':') ? item.split(':')[1].trim() : item }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Shipping Threshold Info -->
          <div *ngIf="product.price < reservationService.shippingThreshold()" 
               class="flex items-center gap-3 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/30">
            <span class="material-icons-outlined text-indigo-500 text-sm">info</span>
            <p class="text-[10px] font-bold text-indigo-900/60 dark:text-indigo-200/60 uppercase tracking-widest leading-relaxed">
              Completa <app-price [value]="reservationService.shippingThreshold()" size="xs" colorClass="text-indigo-600 dark:text-indigo-400 font-black inline-block"></app-price> en tu carrito para <span class="text-emerald-600 dark:text-emerald-400 font-black">ENVÍO GRATIS</span>
            </p>
          </div>

          <!-- Purchase Action Area -->
          <div class="p-1.5 rounded-[3rem] bg-gray-100 dark:bg-gray-900 border border-subtle shadow-2xl overflow-hidden will-change-transform" style="transform: translateZ(0);">
            <div class="bg-main dark:bg-gray-800 rounded-[2.8rem] p-8 md:p-10 text-white relative overflow-hidden">
              <div class="absolute -right-10 -top-10 w-48 h-48 bg-primary-500/10 blur-[60px] rounded-full pointer-events-none"></div>
              
              <!-- Layout Wrapper for Stock and Quantity -->
              <div class="relative z-10 flex flex-col gap-10">
                <div class="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-white/10 pb-10">
                  <div class="text-center sm:text-left shrink-0">
                    <p class="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-3 whitespace-nowrap">INVENTARIO</p>
                    <div class="flex items-center gap-3 justify-center sm:justify-start">
                      <div class="relative flex items-center justify-center shrink-0">
                        <span class="absolute w-6 h-6 rounded-full animate-ping bg-emerald-400/20" *ngIf="product.stock > 0"></span>
                        <span class="relative w-4 h-4 rounded-full" 
                              [ngClass]="product.stock > 0 ? 'bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.5)]' : 'bg-rose-500'"></span>
                      </div>
                      <p class="text-2xl sm:text-3xl font-black tracking-tighter whitespace-nowrap" [ngClass]="product.stock > 0 ? 'text-white' : 'text-rose-400'">
                        {{ product.stock > 0 ? product.stock + ' en Stock' : 'Agotado' }}
                      </p>

                    </div>
                    <!-- Low Stock Alert -->
                    <p *ngIf="product.stock > 0 && product.stock <= 5" 
                       class="text-[10px] font-black text-rose-400 uppercase tracking-widest mt-3 flex items-center gap-2 justify-center sm:justify-start">
                      <span class="material-icons-outlined text-sm animate-pulse">warning</span>
                      <span>¡Últimas {{ product.stock }} unidades disponibles!</span>
                    </p>
                  </div>

                  <!-- Pro Quantity control - Refined -->
                  <div class="flex items-center bg-white/5 rounded-[2rem] p-1.5 border border-white/10 shadow-2xl backdrop-blur-md">
                    <button (click)="updateQuantity(-1)" 
                            [disabled]="quantity() <= 1"
                            class="w-14 h-14 flex items-center justify-center rounded-full hover:bg-white/10 transition-all active:scale-90 disabled:opacity-20 text-white">
                      <span class="material-icons-outlined">remove</span>
                    </button>
                    <div class="flex flex-col items-center px-6 min-w-[80px]">
                      <span class="text-3xl font-black text-white">{{ quantity() }}</span>
                      <span class="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 mt-[-2px]">Unidades</span>
                    </div>
                    <button (click)="updateQuantity(1)" 
                            [disabled]="quantity() >= product.stock"
                            class="w-14 h-14 flex items-center justify-center rounded-full hover:bg-white/10 transition-all active:scale-90 disabled:opacity-20 text-white">
                      <span class="material-icons-outlined">add</span>
                    </button>
                  </div>
                </div>

                <!-- Subtotal Block -->
                <div class="flex flex-col gap-6">
                   <div class="flex justify-between items-end px-2">
                     <div class="flex flex-col gap-1">
                        <span class="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Resumen de compra</span>
                        <span class="text-xs font-bold text-white/60">Subtotal Estimado</span>
                     </div>
                     <app-price 
                        [value]="(product.discountedPrice || product.price) * quantity()" 
                        [originalValue]="product.activeOffer ? (product.price * quantity()) : undefined"
                        [isOffer]="!!product.activeOffer"
                        size="xl" 
                        colorClass="text-white" 
                        align="end">
                     </app-price>
                   </div>

                   <!-- Action Block - Vertical Stack for Spaciousness -->
                   <div class="flex flex-col gap-5">
                     <!-- Main CTA (Full Width for Maximum Symmetry) -->
                     <app-button
                             (click)="addToCart()"
                             [disabled]="product.stock <= 0"
                             label="Añadir al Carrito"
                             icon="shopping_bag"
                             variant="primary"
                             [fullWidth]="true"
                             rounded="3xl"
                             size="lg"
                             class="h-20 text-sm font-black tracking-[0.2em] uppercase shadow-[0_10px_25px_rgba(var(--primary-rgb),0.3)]">
                     </app-button>

                     <!-- Secondary Action Row (Symmetrical Icons below) -->
                     <div class="flex items-center justify-between gap-4">
                        <button (click)="comparisonService.addProduct(product!)"
                                class="flex-1 h-16 rounded-[1.5rem] bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all border border-white/10 active:scale-95 group/compare"
                                [title]="comparisonService.isComparing(product.id) ? 'Quitar de comparación' : 'Añadir a comparación'">
                          <div class="flex flex-col items-center gap-1">
                             <span class="material-icons-outlined text-xl transition-transform"
                                   [class.text-primary-400]="comparisonService.isComparing(product.id)">
                               compare_arrows
                             </span>
                             <span class="text-[8px] font-black uppercase tracking-widest text-white/40">Comparar</span>
                          </div>
                        </button>

                        <button (click)="shareProduct()"
                                class="flex-1 h-16 rounded-[1.5rem] bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all border border-white/10 active:scale-95 group/share"
                                title="Compartir Producto">
                          <div class="flex flex-col items-center gap-1">
                             <span class="material-icons-outlined text-xl transition-transform group-hover/share:rotate-12 text-white/60">
                               share
                             </span>
                             <span class="text-[8px] font-black uppercase tracking-widest text-white/40">Compartir</span>
                          </div>
                        </button>

                        <button (click)="favoriteService.toggleFavorite(product!)"
                                class="flex-1 h-16 rounded-[1.5rem] bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all border border-white/10 active:scale-95 group/fav"
                                [title]="favoriteService.isFavorite(product.id) ? 'Quitar de favoritos' : 'Añadir a favoritos'">
                          <div class="flex flex-col items-center gap-1">
                             <span class="material-icons-outlined text-xl transition-transform"
                                   [class.text-rose-500]="favoriteService.isFavorite(product.id)">
                               {{ favoriteService.isFavorite(product.id) ? 'favorite' : 'favorite_border' }}
                             </span>
                             <span class="text-[8px] font-black uppercase tracking-widest text-white/40">Favoritos</span>
                          </div>
                        </button>
                     </div>
                   </div>
                </div>

                <div class="flex items-center justify-center gap-3 py-4 bg-white/5 rounded-3xl border border-white/10 border-dashed">
                  <span class="material-icons-outlined text-base text-emerald-400">verified_user</span>
                  <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Reserva Segura SSL</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Technical Resources (Manuals) Section -->
      <div *ngIf="(product.manuals && product.manuals.length > 0) || product.technicalManualUrl" 
           id="technical-resources"
           class="mt-20 pt-16 border-t border-subtle animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <h2 class="text-2xl md:text-3xl font-black text-main dark:text-white brand-font tracking-tight mb-8">
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-indigo-700">Recursos</span> Técnicos
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div *ngFor="let manual of (product.manuals?.length ? product.manuals : [{url: product.technicalManualUrl, title: product.technicalManualTitle}]); let i = index" 
                 class="p-6 rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl border-2 border-indigo-500/10 hover:border-indigo-500/40 dark:hover:border-indigo-500/60 transition-all duration-500 group/manual relative overflow-hidden flex flex-col md:flex-row items-center gap-5 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10">
                
                <div class="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/5 blur-[40px] rounded-full pointer-events-none group-hover/manual:bg-indigo-500/15 transition-all"></div>

                <!-- PDF Icon Container (Premium Glow) -->
                <div class="w-16 h-16 bg-white dark:bg-slate-950 rounded-[1.4rem] flex items-center justify-center shadow-xl border border-indigo-500/10 group-hover/manual:border-indigo-500/20 transition-all duration-500 shrink-0 relative overflow-hidden">
                   <div class="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover/manual:opacity-100 transition-opacity"></div>
                   <img [src]="utilsService.resolvePdfThumbnail(manual.url)" 
                        class="w-full h-full object-cover relative z-10 transition-transform group-hover/manual:scale-110">
                   <div class="absolute inset-0 z-20 bg-rose-500/10 flex items-center justify-center opacity-0 group-hover/manual:opacity-100 transition-opacity">
                      <i class="ph ph-file-pdf text-2xl text-rose-500 drop-shadow-lg"></i>
                   </div>
                </div>
                
                <div class="flex-1 text-center md:text-left min-w-0">
                   <span class="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400 mb-0.5 block">Recurso Técnico</span>
                   <h4 class="text-sm font-black text-slate-800 dark:text-white brand-font tracking-tight mb-1 truncate">
                      {{ manual.title || 'Manual de Usuario' }}
                   </h4>
                   <div class="flex items-center justify-center md:justify-start gap-2 mt-1.5">
                      <div class="px-2 py-0.5 rounded-md bg-slate-100/50 dark:bg-white/5 border border-slate-200/30 dark:border-white/10 flex items-center gap-1.5">
                         <span class="w-1 h-1 rounded-full bg-indigo-500/60"></span>
                         <span class="text-[8px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Documento PDF</span>
                      </div>
                      <div class="px-2 py-0.5 rounded-md bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-1.5">
                         <span class="w-1 h-1 rounded-full bg-emerald-500"></span>
                         <span class="text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Oficial</span>
                      </div>
                   </div>
                </div>
                
                <div class="flex items-center gap-3 shrink-0">
                   <button (click)="viewManual(i)"
                           class="w-11 h-11 rounded-2xl bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 active:scale-90 transition-all flex items-center justify-center border border-indigo-400/20"
                           title="Ver Online">
                      <span class="material-icons-outlined text-sm">visibility</span>
                   </button>

                   <a [href]="manual.url" target="_blank" 
                      class="w-11 h-11 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg hover:bg-slate-800 dark:hover:bg-slate-100 active:scale-90 transition-all flex items-center justify-center border border-white/10 dark:border-slate-900/10"
                      title="Descargar PDF">
                      <span class="material-icons-outlined text-sm">download</span>
                   </a>
                </div>
            </div>
        </div>

        <!-- PDF Viewer (Reader Suite) -->
        <div *ngIf="isPreviewingManual() && safeManualUrl()" 
             id="manual-viewer-container"
             class="mt-12 flex flex-col bg-slate-950 rounded-[3rem] overflow-hidden border-4 border-indigo-500/30 shadow-[0_32px_64px_-12px_rgba(79,70,229,0.3)] transition-all duration-700 animate-in zoom-in slide-in-from-bottom-8"
             [class.fixed]="isFullScreenManual()" 
             [class.inset-4]="isFullScreenManual()" 
             [class.z-[100]]="isFullScreenManual()"
             [class.h-[700px]]="!isFullScreenManual()">
           
           <!-- Reader Header Toolbar -->
           <div class="h-16 px-8 flex items-center justify-between border-b border-white/10 bg-slate-900/50 backdrop-blur-md">
             <div class="flex items-center gap-4">
               <div class="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center">
                 <i class="ph-duotone ph-file-pdf text-rose-500 text-lg"></i>
               </div>
               <h5 class="text-xs font-black text-white uppercase tracking-widest truncate max-w-[200px] md:max-w-md">
                 {{ (product.manuals && product.manuals.length > 0) ? product.manuals[activeManualIndex()].title : product.technicalManualTitle }}
               </h5>
             </div>

             <div class="flex items-center gap-3">
               <!-- Open Original (Native Reader) -->
               <a [href]="safeManualOriginalUrl()" target="_blank" 
                  class="px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all flex items-center gap-2.5 group/btn border border-white/10 shadow-lg"
                  title="Abrir original">
                 <span class="text-[10px] font-black uppercase tracking-[0.2em] hidden md:block">Abrir Original</span>
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
               </a>
               
               <!-- Close -->
               <button (click)="isPreviewingManual.set(false)"
                       class="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white border border-rose-500/20 transition-all active:scale-90 group/close shadow-lg"
                       title="Cerrar visor">
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 transition-transform group-hover/close:rotate-90"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
               </button>
             </div>
           </div>

               <!-- The Content Area -->
               <div class="flex-1 relative bg-white">
                  <!-- Loading State Over Viewer -->
                  <div *ngIf="isManualLoading()" class="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900">
                    <div class="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                    <span class="mt-4 text-[10px] font-black uppercase tracking-widest text-indigo-500">Cargando Documentación...</span>
                  </div>

                  <iframe [src]="safeManualUrl()" 
                          (load)="isManualLoading.set(false)"
                          class="w-full h-full" 
                          frameborder="0">
                  </iframe>
               </div>
               
               <!-- Footer Legend -->
               <div class="h-10 px-8 flex items-center justify-center border-t border-white/10 bg-slate-900/80">
                 <p class="text-[9px] font-black text-white/30 uppercase tracking-[0.4em]">{{ (appSettingsService.settings()?.storeName || 'BelMarket').toUpperCase() }} TECHNICAL DOCUMENT SUITE v1.0</p>
               </div>
        </div>
      </div>


      <!-- Reviews Section -->
      <div appScrollReveal revealClass="reveal-visible" class="reveal-up mt-20 pt-16 border-t border-subtle">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          <div class="lg:col-span-4 space-y-8">
            <h2 class="text-2xl md:text-3xl font-black text-main dark:text-white brand-font tracking-tight mb-2">
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">Opiniones</span> de Clientes
            </h2>
            <div class="p-6 rounded-3xl bg-surface dark:bg-gray-800/20 border border-subtle shadow-sm">
              <div class="flex items-center gap-4 mb-6">
                <span class="text-5xl font-black brand-font text-main dark:text-white tracking-tighter mb-1">{{ (product.averageRating || 0) | number:'1.1-1' }}</span>
                <div class="flex flex-col">
                  <div class="flex items-center gap-1 text-amber-500">
                    <app-rating   
                      [rating]="product.averageRating || 0" 
                      [showCount]="false"
                      size="sm">
                    </app-rating>
                  </div>
                  <span class="text-[10px] font-black uppercase text-muted tracking-widest mt-1">De {{ product.reviewCount || 0 }} reseñas</span>
                </div>
              </div>

              <!-- Write Review Form (Only logged in) -->
              <div *ngIf="authService.isLoggedIn()" class="pt-6 border-t border-subtle space-y-4">
                <p class="text-[11px] font-black uppercase text-main dark:text-white tracking-widest mb-2">{{ myReview() ? 'Tu Reseña' : 'Deja tu opinión' }}</p>
                
                <div class="flex items-center gap-1 mb-2">
                  <button *ngFor="let st of [1,2,3,4,5]" (click)="reviewRating.set(st)"
                          class="material-icons-outlined text-2xl transition-all"
                          [class.text-amber-500]="st <= reviewRating()"
                          [class.text-gray-300]="st > reviewRating()"
                          [class.dark:text-gray-600]="st > reviewRating()">
                    star
                  </button>
                </div>
                
                <textarea [(ngModel)]="reviewComment" rows="3" placeholder="¿Qué te pareció este producto? Escribe aquí tu experiencia..."
                          class="w-full bg-gray-50 dark:bg-gray-900 border border-subtle rounded-xl p-3 text-sm focus:ring-2 focus:ring-amber-500/30 text-main dark:text-white placeholder:text-muted/50"></textarea>
                
                <app-button
                        (click)="submitReview()"
                        [loading]="isSubmittingReview()"
                        [label]="myReview() ? 'Actualizar Mi Reseña' : 'Publicar Reseña'"
                        [fullWidth]="true"
                        variant="primary">
                </app-button>

                <!-- Pending Badge -->
                <div *ngIf="myReview()?.status === 'PENDING'" class="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30">
                  <span class="material-icons-outlined text-amber-500" style="font-size:16px">schedule</span>
                  <span class="text-[10px] font-bold text-amber-700 dark:text-amber-400">Tu reseña está en revisión y se publicará pronto.</span>
                </div>
                <div *ngIf="myReview()?.status === 'REJECTED'" class="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/30">
                  <span class="material-icons-outlined text-rose-500" style="font-size:16px">info</span>
                  <span class="text-[10px] font-bold text-rose-700 dark:text-rose-400">Tu reseña fue rechazada. Puedes editarla y enviarla de nuevo.</span>
                </div>
                
                <app-button
                        *ngIf="myReview()"
                        (click)="deleteMyReview()"
                        label="Eliminar Reseña"
                        variant="danger-outline"
                        [fullWidth]="true"
                        size="xs">
                </app-button>
              </div>
              <div *ngIf="!authService.isLoggedIn()" class="pt-6 border-t border-subtle">
                 <p class="text-xs text-muted mb-3 font-medium">Inicia sesión para dejar una opinión si compraste este artículo.</p>
                  <app-button
                          (click)="authService.openLogin()"
                          label="Iniciar Sesión"
                          variant="white"
                          [fullWidth]="true"
                          size="xs">
                  </app-button>
              </div>
            </div>
          </div>
          
          <div class="lg:col-span-8 flex flex-col gap-4">
            <div *ngIf="reviews().length === 0" class="flex flex-col items-center justify-center h-full min-h-[200px] text-center bg-gray-50/50 dark:bg-gray-900/30 rounded-3xl border border-dashed border-subtle">
              <span class="material-icons-outlined text-4xl text-muted/30 mb-2">forum</span>
              <p class="text-sm font-bold text-main dark:text-white">Aún no hay reseñas</p>
              <p class="text-xs text-muted mt-1">Sé el primero en dar tu opinión.</p>
            </div>

            <div *ngFor="let rv of reviews()" class="p-5 md:p-6 rounded-[2rem] bg-white dark:bg-gray-800 border border-subtle shadow-sm flex flex-col md:flex-row gap-4 md:gap-6 hover:shadow-md transition-shadow">
              <div class="flex items-center gap-3 w-48 shrink-0">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 text-white flex items-center justify-center font-black shadow-inner object-cover overflow-hidden">
                  <img *ngIf="rv.userPictureUrl" [src]="resolveUrl(rv.userPictureUrl)" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                  <span *ngIf="!rv.userPictureUrl">{{ rv.userName.charAt(0).toUpperCase() }}</span>
                </div>
                <div class="flex flex-col">
                  <span class="text-xs font-black text-main dark:text-white">{{ rv.userName }}</span>
                  <span class="text-[9px] font-bold uppercase tracking-widest text-muted">{{ rv.createdAt | date:'MMM d, y' }}</span>
                  
                  <!-- Verified Purchase Badge -->
                  <div *ngIf="rv.userId === authService.currentUser()?.id ? isVerifiedPurchase() : true" 
                       class="flex items-center gap-1 mt-1 text-emerald-600 dark:text-emerald-400">
                    <span class="material-icons-outlined text-[10px]">verified</span>
                    <span class="text-[8px] font-black uppercase tracking-tighter">Compra Verificada</span>
                  </div>
                </div>
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-0.5 mb-2">
                   <app-rating [rating]="rv.rating" [showCount]="false" size="xs"></app-rating>
                </div>
                <p class="text-sm text-main/80 dark:text-gray-300 font-medium leading-relaxed whitespace-pre-wrap">{{ rv.comment }}</p>
              </div>
            </div>

            <!-- More Reviews Button -->
            <div *ngIf="reviewPage() < reviewTotalPages() - 1" class="pt-4 flex justify-center">
              <app-button
                (click)="loadMoreReviews()"
                [loading]="loadingMoreReviews()"
                label="Ver más opiniones"
                variant="white"
                icon="expand_more"
                class="min-w-[200px]">
              </app-button>
            </div>
          </div>
        </div>
      </div>

      <!-- External Targeted Ads -->
      <div appScrollReveal revealClass="reveal-visible" class="reveal-up mt-20 mb-10">
        <app-external-ads placement="PRODUCT_DETAIL"></app-external-ads>
      </div>

      <!-- Related Products Section -->
      <div *ngIf="relatedProducts().length > 0" 
           appScrollReveal revealClass="reveal-visible"
           class="reveal-up mt-20 pt-16 border-t border-subtle">
        <h2 class="text-2xl md:text-3xl font-black text-main dark:text-white brand-font tracking-tight mb-8">
          También te podría <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-amber-500">interesar</span>...
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <app-product-card *ngFor="let rel of relatedProducts()" 
               variant="mini"
               [product]="rel">
          </app-product-card>
        </div>
      </div>
    </div>



    <app-image-viewer #imageViewer />
    <app-address-modal [(show)]="showAddressModal"></app-address-modal>
    <app-mecatronic-info-modal 
      [isOpen]="showMecatronicInfo()" 
      [variables]="mecatronicVariables()"
      (close)="showMecatronicInfo.set(false)">
    </app-mecatronic-info-modal>
  `,
  styles: [`
    /* --- Premium Shimmer Skeleton --- */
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
export class ProductDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  public reservationService = inject(ReservationService);
  public authService = inject(AuthService);
  public router = inject(Router);
  private sanitizer = inject(DomSanitizer);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private seoService = inject(SeoService);
  public favoriteService = inject(FavoriteService);
  public comparisonService = inject(ComparisonService);
  public utilsService = inject(UtilsService);
  private notificationService = inject(NotificationService);
  private recentlyViewedService = inject(RecentlyViewedService);
  private settingsService = inject(AppSettingsService);
  private bannerService = inject(BannerService);
  private toastService = inject(ToastService);
  private addressService = inject(AddressService);
  private confirmService = inject(ConfirmService);
  private mecatronicService = inject(MecatronicService);
  public appSettingsService = inject(AppSettingsService);
  private renderer = inject(Renderer2);
  private cdr = inject(ChangeDetectorRef);

  showAddressModal = signal(false);
  showMecatronicInfo = signal(false);
  mecatronicVariables = signal<MecatronicVariable[]>([]);
  justCalculated = signal(false);

  // Sparkle feedback when shipping is calculated
  private calcEffect = effect(() => {
    if (this.localizedShippingCost() !== null && this.localizedShippingCost() !== undefined) {
      this.justCalculated.set(true);
      setTimeout(() => this.justCalculated.set(false), 1500);
    }
  }, { allowSignalWrites: true });

  private syncEffect = effect(() => {
    const update = this.notificationService.lastCatalogUpdate();
    if (update && this.product) {
      console.log('⚡ Detail Sync Triggered:', (update as any).reason);
      this.loadProductBySlug(this.product.slug, true);
    }
  }, { allowSignalWrites: true });

  openAddressModal() {
    this.showAddressModal.set(true);
  }

  @ViewChild('imageViewer') imageViewer!: ImageViewerComponent;

  product: Product | null = null;
  loading = signal(true);
  notFound = signal(false);
  quantity = signal(1);
  selectedImage = signal<string | null>(null);
  isVideoSelected = signal(false);
  loadedImages = signal<Set<string>>(new Set());
  isPreviewingManual = signal(false);
  activeManualIndex = signal(0);
  isManualLoading = signal(true);
  isFullScreenManual = signal(false);
  relatedProducts = signal<Product[]>([]);

  onImageLoaded(url: string | undefined) {
    if (!url) return;
    this.loadedImages.update(set => {
      const newSet = new Set(set);
      newSet.add(url);
      return newSet;
    });
  }

  isImageLoaded(url: string | undefined): boolean {
    if (!url) return false;
    return this.loadedImages().has(url);
  }

  isMainImageLoaded(): boolean {
    const currentUrl = this.selectedImage() || this.product?.imageUrl;
    return this.isImageLoaded(currentUrl);
  }

  viewManual(index: number) {
    this.activeManualIndex.set(index);
    this.isPreviewingManual.set(true);
    this.isManualLoading.set(true);
    
    // Smooth scroll to the reader after a slight delay to allow Angular to render the *ngIf block
    setTimeout(() => {
      this.utilsService.scrollToElement('manual-viewer-container');
    }, 150);
  }

  safeVideoUrl = computed(() => {
    const url = this.product?.videoUrl;
    if (!url) return null;

    // Auto-transform standard YouTube links to embed format
    let embedUrl = url;
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      if (videoId) embedUrl = `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      if (videoId) embedUrl = `https://www.youtube.com/embed/${videoId}`;
    }

    return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
  });

  safeManualUrl = computed(() => {
    const manuals = this.product?.manuals || [];
    const url = manuals.length > 0
      ? manuals[this.activeManualIndex()].url
      : this.product?.technicalManualUrl;

    if (!url) return null;

    // If it's Cloudinary, use direct link to get native browser controls (Print, Zoom, Download)
    if (url.includes('cloudinary.com')) {
      return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }

    // For external dummy sites with CSP, use Google Docs Viewer proxy
    const viewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(viewerUrl);
  });

  safeManualOriginalUrl = computed(() => {
    const manuals = this.product?.manuals || [];
    return manuals.length > 0
      ? manuals[this.activeManualIndex()].url
      : this.product?.technicalManualUrl;
  });

  // Reviews State
  reviews = signal<Review[]>([]);
  myReview = signal<Review | null>(null);
  reviewRating = signal(5);
  reviewComment = signal('');
  isSubmittingReview = signal(false);

  // Shipping Logic
  shippingMode = computed(() => {
    const s = this.appSettingsService.settings();
    return s?.distanceShippingEnabled ? 'DYNAMIC' : 'FIXED';
  });

  shippingBaseCost = computed(() => {
    return this.appSettingsService.settings()?.defaultShippingCost || 0;
  });

  storeGoogleMapsUrl = computed(() => {
    const s = this.appSettingsService.settings();
    return s?.storeLatitude && s?.storeLongitude
      ? `https://www.google.com/maps/search/?api=1&query=${s.storeLatitude},${s.storeLongitude}`
      : 'https://maps.google.com';
  });

  // Personalized Shipping Logic
  defaultAddress = computed(() => this.addressService.addresses().find(a => a.isDefault));

  localizedShippingCost = computed(() => {
    const addr = this.defaultAddress();
    const prod = this.product;
    if (!addr || !addr.latitude || !addr.longitude || !prod) return null;

    // Check for free shipping first
    if (prod.price >= this.reservationService.shippingThreshold()) return 0;

    return this.reservationService.calculateLiveShippingCost(addr.latitude, addr.longitude);
  });

  shippingDistance = computed(() => {
    const addr = this.defaultAddress();
    if (!addr || !addr.latitude || !addr.longitude || this.shippingMode() !== 'DYNAMIC') return null;
    return this.reservationService.calculateKilometers(addr.latitude, addr.longitude);
  });
  showShippingInfo = signal(false);
  shippingCalculationDetails = computed(() => {
    const settings = this.appSettingsService.settings();
    const dist = this.shippingDistance() || 0;
    const baseDist = settings?.baseDistanceKm || 0;
    const baseCost = settings?.defaultShippingCost || 0;
    const costPerKm = settings?.costPerKm || 0;

    const extraKm = Math.max(0, dist - baseDist);
    const extraCost = Math.round(extraKm * costPerKm);

    return {
      baseDist,
      baseCost,
      totalDist: dist,
      extraKm,
      costPerKm,
      extraCost,
      totalCost: baseCost + extraCost
    };
  });
  isVerifiedPurchase = signal(false);

  // Pagination for Reviews
  reviewPage = signal(0);
  reviewTotalPages = signal(0);
  loadingMoreReviews = signal(false);
  reviewSize = 5;
  now = signal<Date>(new Date());
  private timerInterval?: any;

  private startTimer() {
    this.stopTimer();
    this.timerInterval = setInterval(() => {
      this.now.set(new Date());
    }, 1000);
  }

  private stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = undefined;
    }
  }

  // Real-time Countdown logic


  allImages = computed(() => {
    if (!this.product) return [];
    const main = this.product.imageUrl;
    const gallery = (this.product.galleryImageUrls || []).filter(u => !!u);
    return [main, ...gallery] as string[];
  });

  resolvedGallery = computed(() => {
    return this.allImages().map(url => ({
      original: url,
      resolved: this.utilsService.resolveThumbnailUrl(url, 300, 300)
    }));
  });

  resolvedSelectedImage = computed(() => {
    return this.resolveUrl(this.selectedImage() || this.product?.imageUrl || '');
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

  /** Returns the fill % for the mini rating bar of a given star level */
  getCurrentImageIndex(): number {
    if (!this.product) return 0;
    const current = this.selectedImage() || this.product.imageUrl || '';
    const index = this.allImages().indexOf(current);
    return index >= 0 ? index : 0;
  }

  getRatingBarWidth(star: number): number {
    const reviews = this.reviews();
    if (!reviews.length) return 0;
    const count = reviews.filter(r => Math.round(r.rating) === star).length;
    return Math.round((count / reviews.length) * 100);
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const slug = params['slug'];
      const id = params['id'];

      if (slug) {
        this.loadProductBySlug(slug);
      } else if (id) {
        this.loadProductById(Number(id));
      }
      
    });
    this.startTimer();

    if (this.authService.isLoggedIn()) {
      this.addressService.loadAddresses();
    }
  }

  handleBannerClick(event: MouseEvent, banner: BannerDto) {
    if (banner.id) {
      this.bannerService.trackMetric(banner.id, 'CLICK').subscribe();
    }
  }

  isExternalLink(url?: string): boolean {
    return !!url && (url.startsWith('http') || url.startsWith('https'));
  }

  ngOnDestroy() {
    this.stopTimer();
    // Restore global SEO tags when leaving the product detail page
    const settings = this.appSettingsService.settings();
    if (settings) {
      this.seoService.updateSeoTags(settings);
    }
  }

  private loadProductById(id: number) {
    this.loading.set(true);
    this.notFound.set(false);
    this.productService.getProductById(id).subscribe({
      next: (product) => {
        if (!product) {
          this.loading.set(false);
          this.notFound.set(true);
          this.cdr.markForCheck();
          return;
        }
        this.product = product;
        this.updateSeoMetaTags(product);
        this.recentlyViewedService.addProduct(product);
        this.loading.set(false);
        this.loadRelatedProducts(product.id);
        this.loadReviews(product.id);
        
        if (product.isMecatronic && this.authService.isLoggedIn()) {
          this.loadMecatronicData(product.id);
        }

        this.cdr.markForCheck();
        if (product.slug) {
          this.router.navigate(['/product', product.slug], { replaceUrl: true });
        }
      },
      error: () => {
        this.loading.set(false);
        this.notFound.set(true);
        this.cdr.markForCheck();
      }
    });
  }

  loadProductBySlug(slug: string, silent: boolean = false) {
    if (!silent) {
      this.loading.set(true);
      this.notFound.set(false);
    }
    this.productService.getProductBySlug(slug).subscribe({
      next: (res) => {
        if (!res) {
          this.loading.set(false);
          this.notFound.set(true);
          this.cdr.markForCheck();
          return;
        }
        this.product = res;
        this.updateSeoMetaTags(res);
        this.recentlyViewedService.addProduct(res);
        this.loading.set(false);
        this.loadRelatedProducts(res.id);
        this.loadReviews(res.id);

        if (res.isMecatronic && this.authService.isLoggedIn()) {
          this.loadMecatronicData(res.id);
        }

        this.cdr.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        this.notFound.set(true);
        this.cdr.markForCheck();
      }
    });
  }

  private loadRelatedProducts(id: number) {
    this.productService.getRelatedProducts(id, 4).subscribe({
      next: (res) => this.relatedProducts.set(res)
    });
  }

  private loadMecatronicData(productId: number) {
    this.mecatronicService.getDashboard(productId).subscribe({
      next: (dashboard) => {
        this.mecatronicVariables.set(dashboard.variables || []);
        this.cdr.markForCheck();
      },
      error: () => {
        // Fallo cargando datos IoT. Silenciar para no ensuciar consola,
        // ya que el interceptor maneja los problemas de autenticación.
      }
    });
  }

  private updateSeoMetaTags(product: Product) {
    const storeName = this.appSettingsService.settings()?.storeName || 'BelMarket';
    const pageTitle = `${product.name} | ${storeName}`;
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

  private loadReviews(productId: number, append: boolean = false) {
    if (!append) {
      this.reviewPage.set(0);
      this.loading.set(true);
    } else {
      this.loadingMoreReviews.set(true);
    }

    this.productService.getReviews(productId, this.reviewPage(), this.reviewSize).subscribe({
      next: (res) => {
        // Sort by date descending (intelligent display)
        const newReviews = res.content.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        if (append) {
          this.reviews.update(prev => [...prev, ...newReviews]);
        } else {
          this.reviews.set(newReviews);
        }

        this.reviewTotalPages.set(res.totalPages);
        this.loading.set(false);
        this.loadingMoreReviews.set(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        this.loadingMoreReviews.set(false);
      }
    });

    if (!append && this.authService.isLoggedIn()) {
      this.productService.getMyReview(productId).subscribe({
        next: (rv) => {
          this.myReview.set(rv);
          if (rv) {
            this.reviewRating.set(rv.rating);
            this.reviewComment.set(rv.comment || '');
          }
        }
      });

      // CHECK VERIFIED PURCHASE
      this.reservationService.checkUserPurchase(productId).subscribe({
        next: (res) => this.isVerifiedPurchase.set(res)
      });
    }
  }

  loadMoreReviews() {
    if (!this.product || this.loadingMoreReviews()) return;
    if (this.reviewPage() < this.reviewTotalPages() - 1) {
      this.reviewPage.update(p => p + 1);
      this.loadReviews(this.product.id, true);
    }
  }

  submitReview() {
    if (!this.product) return;
    if (!this.reviewComment().trim()) {
      this.toastService.error('El comentario no puede estar vacío.');
      return;
    }
    this.isSubmittingReview.set(true);
    this.productService.addOrUpdateReview(this.product.id, {
      rating: this.reviewRating(),
      comment: this.reviewComment()
    }).subscribe({
      next: (rv) => {
        this.toastService.success('¡Reseña enviada! Será revisada y publicada pronto.');
        this.isSubmittingReview.set(false);
        this.loadProductBySlug(this.product!.slug); // reload average stats
        this.loadReviews(this.product!.id); // reload list
      },
      error: (err) => {
        this.isSubmittingReview.set(false);
        this.toastService.error(err.error?.message || 'Error al guardar. Solo puedes opinar si compraste este artículo.');
      }
    });
  }

  async deleteMyReview() {
    if (!this.product || !this.myReview()) return;

    const confirmed = await this.confirmService.confirm({
      title: 'Eliminar Reseña',
      message: '¿Estás seguro de que deseas eliminar permanentemente tu reseña? Esta acción no se puede deshacer.',
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      isDanger: true
    });

    if (confirmed) {
      this.isSubmittingReview.set(true);
      this.productService.deleteReview(this.product.id, this.myReview()!.id).subscribe({
        next: () => {
          this.toastService.success('Reseña eliminada.');
          this.isSubmittingReview.set(false);
          this.myReview.set(null);
          this.reviewComment.set('');
          this.reviewRating.set(5);
          this.loadProductBySlug(this.product!.slug);
          this.loadReviews(this.product!.id);
        },
        error: () => this.isSubmittingReview.set(false)
      });
    }
  }

  updateQuantity(delta: number) {
    if (!this.product) return;
    const next = this.quantity() + delta;
    if (next >= 1 && next <= this.product.stock) {
      this.quantity.set(next);
    }
  }

  shareProduct() {
     if (!this.product) return;

     const shareData = {
       title: this.product.name,
       text: `Mira este producto en ${this.appSettingsService.settings()?.storeName || 'BelMarket'}: ${this.product.name}`,
       url: window.location.href
     };

     if (navigator && navigator.share) {
       navigator.share(shareData)
         .then(() => console.log('Successfully shared'))
         .catch((error) => console.log('Error sharing', error));
     } else {
       // Fallback: Copy to clipboard
       navigator.clipboard.writeText(window.location.href).then(() => {
         this.toastService.success('¡Enlace copiado al portapapeles!', 3000);
       });
     }
  }

  addToCart() {
    if (!this.authService.isLoggedIn()) {
      this.authService.openLogin();
      return;
    }
    if (this.product) {
      try {
        this.reservationService.addToCart({
          productId: this.product.id,
          productSlug: this.product.slug,
          productName: this.product.name,
          quantity: this.quantity(),
          price: this.product.price,
          originalPrice: this.product.price,
          priceModified: false,
          imageUrl: this.product.imageUrl,
          stock: this.product.stock,
          offerInfo: this.product.activeOffer ? {
            discountType: this.product.activeOffer.discountType,
            discountValue: this.product.activeOffer.discountValue,
            minQuantity: this.product.activeOffer.minQuantity || 1,
            endDate: this.product.activeOffer.endDate
          } : undefined
        }, this.product.stock);
        this.toastService.success(`¡${this.product.name} añadido al carrito!`);
      } catch (e: any) {
        this.toastService.error(e.message);
      }
    }
  }

  public getOfferStatus(offer: any): { label: string, icon: string, class: string } | null {
    if (!offer || !offer.endDate) return null;

    const nowTime = this.now().getTime();
    const end = new Date(offer.endDate);
    const diffMs = end.getTime() - nowTime;

    if (diffMs <= 0) return null;

    const diffHoursTotal = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHoursTotal < 24) {
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diffMs % (1000 * 60)) / 1000);

      const hh = hours.toString().padStart(2, '0');
      const mm = mins.toString().padStart(2, '0');
      const ss = secs.toString().padStart(2, '0');

      return {
        label: `${hh}:${mm}:${ss}`,
        icon: 'schedule',
        class: 'bg-rose-500 text-white border-rose-400/50 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
      };
    } else {
      const diffDays = Math.floor(diffHoursTotal / 24);
      if (diffDays < 3) {
        return {
          label: `Quedan ${diffDays}d ${diffHoursTotal % 24}h`,
          icon: 'timer',
          class: 'bg-amber-500/80 text-white border-amber-400/50'
        };
      } else {
        return {
          label: `Vence: ${new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: '2-digit' }).format(end)}`,
          icon: 'event',
          class: 'bg-black/40 text-white/90 border-white/10'
        };
      }
    }
  }

  public resolveUrl(url: string | undefined | null): string {
    return this.utilsService.resolveImageUrl(url);
  }

  public trackByUrl(index: number, item: any): string {
    return item.original;
  }
}
