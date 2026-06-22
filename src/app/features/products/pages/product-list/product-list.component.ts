import { Component, OnInit, OnDestroy, signal, computed, effect, ViewChild, ElementRef, Renderer2 } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { Product } from '../../../../models/product.model';
import { ToastService } from '../../../../core/services/toast.service';
import { UtilsService } from '../../../../core/services/utils.service';
import { OfferService } from '../../../../core/services/offer.service';
import { FavoriteService } from '../../../../core/services/favorite.service';
import { RouterLink } from '@angular/router';
import { RecentlyViewedService } from '../../../../core/services/recently-viewed.service';
import { BannerService, BannerDto } from '../../../../core/services/banner.service';
import { ImageViewerComponent } from '../../../../shared/components/image-viewer/image-viewer.component';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppProductCardComponent } from '../../../../shared/components/app-product-card/app-product-card.component';
import { AppEmptyStateComponent } from '../../../../shared/components/app-empty-state/app-empty-state.component';
import { ImgFallbackDirective } from '../../../../shared/directives/img-fallback.directive';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';

import { NotificationService } from '../../../../core/services/notification.service';

import { AdAcquisitionModalComponent } from '../../../../shared/components/ad-acquisition-modal/ad-acquisition-modal.component';
import { AppExternalAdsComponent } from '../../../../shared/components/app-external-ads/app-external-ads.component';
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AppButtonComponent, AppProductCardComponent, AppEmptyStateComponent, ImgFallbackDirective, ScrollRevealDirective, ImageViewerComponent, AdAcquisitionModalComponent, AppExternalAdsComponent],
  template: `
    <div class="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      
      <!-- Premium Header -->
      <!-- Premium Header -->
      <header appScrollReveal revealClass="reveal-visible" class="reveal-up mb-8 text-center lg:text-left relative z-[70]">
        <h1 class="text-3xl md:text-4xl lg:text-5xl font-black text-gray-950 dark:text-white brand-font tracking-tight flex flex-wrap items-center justify-center lg:justify-start gap-3 md:gap-4">
          <div>Descubre <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-amber-500">Lo Mejor</span> Para Ti</div>
          <div class="relative group/help inline-block z-50">
             <button class="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all shadow-sm">
                <span class="material-icons-outlined text-base md:text-xl relative top-[1px]">help_outline</span>
             </button>
             <!-- minimalist assist tooltip -->
             <div class="absolute left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-0 top-full mt-3 w-64 p-5 bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-800 opacity-0 invisible group-hover/help:opacity-100 group-hover/help:visible transition-all duration-300 z-[100] transform group-hover/help:translate-y-0 translate-y-2 whitespace-normal origin-top">
                <div class="space-y-4 font-sans normal-case tracking-normal text-left">
                   <div class="flex items-start gap-3">
                      <span class="material-icons-outlined text-lg text-primary-500 mt-0.5">travel_explore</span> 
                      <p class="text-[11px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                         Usa el panel de la izquierda para afinar tu búsqueda.
                      </p>
                   </div>
                   <div class="flex items-start gap-3">
                      <span class="material-icons-outlined text-lg text-amber-500 mt-0.5">sell</span> 
                      <p class="text-[11px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                         Añade productos a tu canasta para comenzar tu compra.
                      </p>
                   </div>
                </div>
                <div class="absolute -top-1.5 left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-10 w-3 h-3 bg-white dark:bg-gray-900 border-t border-l border-gray-100 dark:border-gray-800 rotate-45"></div>
             </div>
          </div>
        </h1>

        <!-- Banner Carousel -->
        <div *ngIf="activeBanners().length > 0" 
             (mouseenter)="pauseBannerTimer()" 
             (mouseleave)="resumeBannerTimer()"
             (mousedown)="onBannerDragStart($event)"
             (touchstart)="onBannerDragStart($event)"
             (mousemove)="onBannerDragMove($event)"
             (touchmove)="onBannerDragMove($event)"
             (mouseup)="onBannerDragEnd()"
             (touchend)="onBannerDragEnd()"
             (mouseleave)="onBannerDragEnd()"
             class="mt-8 relative group cursor-grab active:cursor-grabbing select-none">
          <div class="relative overflow-hidden rounded-[2.5rem] bg-gray-100 dark:bg-gray-800 shadow-2xl aspect-[16/10] sm:aspect-[21/9] lg:aspect-[3/1]">
            <div class="flex transition-transform duration-700 ease-out h-full"
                 [class.transition-none]="isBannerDragging()"
                 [style.transform]="'translateX(calc(-' + (currentBannerIndex() * 100) + '% + ' + bannerDragDelta() + 'px))'">
              <div *ngFor="let banner of activeBanners(); let idx = index" class="w-full h-full flex-shrink-0 relative overflow-hidden group/slide">
                <!-- Clickable Wrapper -->
                <a [href]="banner.linkUrl || 'javascript:void(0)'" 
                   [target]="isExternalLink(banner.linkUrl) ? '_blank' : '_self'"
                   (click)="handleBannerClick($event, banner)"
                   class="block w-full h-full relative"
                   draggable="false">
                  
                  <!-- Loading Placeholder -->
                  <div *ngIf="!loadedBanners().has(currentBannerIndex() === idx ? idx : -1) && !loadedBanners().has(idx)" class="absolute inset-0 skeleton-shimmer z-10"></div>
                  
                  <img [src]="banner.imageUrl" appImgFallback 
                       (load)="onBannerLoad(idx)"
                       [class.opacity-0]="!loadedBanners().has(idx)"
                       [class.opacity-100]="loadedBanners().has(idx)"
                       class="w-full h-full object-cover transition-all duration-1000 group-hover/slide:scale-105 pointer-events-none" draggable="false">
                  <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-6 md:p-14 text-left">
                    <h3 class="text-white text-2xl md:text-5xl font-black mb-3 animate-slide-up tracking-tighter">{{ banner.title }}</h3>
                    <p *ngIf="banner.description" class="text-white/70 text-[10px] md:text-base font-medium mb-6 md:mb-8 line-clamp-2 max-w-2xl animate-fade-in delay-100 italic">
                      {{ banner.description }}
                    </p>
                    <div class="w-fit px-6 py-3 md:px-8 md:py-4 bg-white text-black rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-primary-500 hover:text-white transition-all active:scale-95 shadow-2xl flex items-center gap-2">
                      {{ banner.buttonText || 'Ver Más' }}
                      <span class="material-icons-outlined text-sm">east</span>
                    </div>
                  </div>
                </a>
              </div>
            </div>

            <!-- Controls -->
            <button *ngIf="activeBanners().length > 1" (click)="prevBanner(true)" 
                    class="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/20 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center hover:bg-white/40">
              <span class="material-icons-outlined">chevron_left</span>
            </button>
            <button *ngIf="activeBanners().length > 1" (click)="nextBanner(true)" 
                    class="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/20 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center hover:bg-white/40">
              <span class="material-icons-outlined">chevron_right</span>
            </button>

            <!-- Indicators -->
            <div *ngIf="activeBanners().length > 1" class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              <div *ngFor="let b of activeBanners(); let i = index" 
                   (click)="setBanner(i)"
                   [class]="currentBannerIndex() === i ? 'w-8 bg-white' : 'w-2 bg-white/40'"
                   class="h-1.5 rounded-full cursor-pointer transition-all">
              </div>
            </div>
          </div>
        </div>
        <p class="mt-2 text-gray-500 dark:text-gray-400 text-sm md:text-base font-medium">
          Explora nuestra selección curada de productos premium.
        </p>
      </header>


      <div class="flex flex-col lg:flex-row gap-8 items-start">

        <!-- Sidebar Filters -->
        <aside appScrollReveal revealClass="reveal-visible" class="reveal-up w-full lg:w-[280px] xl:w-[320px] flex-shrink-0">
          <div class="sticky top-24 space-y-6 lg:space-y-8 bg-white/90 dark:bg-gray-900 backdrop-blur-md p-6 rounded-3xl border border-primary-500/10 dark:border-gray-800 shadow-xl shadow-gray-200/40 dark:shadow-none">
            
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">Filtros</h2>
              <app-button
                      (click)="resetFilters()"
                      label="Limpiar"
                      icon="restart_alt"
                      variant="danger-outline"
                      size="xs">
              </app-button>
            </div>

            <!-- Búsqueda -->
            <div>
              <label class="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Buscar</label>
              <div class="relative group">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 text-[18px]">search</span>
                <input type="text" [ngModel]="searchQuery()" (ngModelChange)="searchQuery.set($event)" (keyup.enter)="onSearch()"
                       placeholder="Nombre de producto..."
                       class="w-full pl-11 h-11 rounded-xl bg-white/50 dark:bg-gray-800 border border-transparent outline-none focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-sm text-gray-900 dark:text-white placeholder:text-gray-400 shadow-inner transition-all"
                       [class.pr-10]="searchQuery()"
                       [class.pr-4]="!searchQuery()">
                <button *ngIf="searchQuery()"
                        (click)="searchQuery.set(''); onSearch()"
                        class="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full
                               bg-gray-200/80 dark:bg-gray-700/80 backdrop-blur-sm
                               text-gray-500 dark:text-gray-400
                               hover:bg-rose-500 hover:text-white
                               shadow-sm hover:shadow-rose-500/30
                               transition-all duration-200 ease-out
                               scale-90 hover:scale-100 active:scale-90"
                        title="Limpiar búsqueda">
                  <span class="material-icons-outlined" style="font-size:13px;line-height:1">close</span>
                </button>
              </div>
            </div>

            <!-- Categorías -->
            <div>
              <label class="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Categoría</label>
              <div class="relative">
                <select [ngModel]="selectedCategory()" (ngModelChange)="selectedCategory.set($event); onFilterChange()"
                        class="w-full px-4 h-11 rounded-xl bg-white/50 dark:bg-gray-800 border border-transparent outline-none focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-sm text-gray-900 dark:text-white appearance-none shadow-inner">
                  <option value="">Todas</option>
                  <option *ngFor="let cat of categories(); trackBy: trackByCategory" [value]="cat">{{ cat }}</option>
                </select>
                <span class="absolute right-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 pointer-events-none text-lg">expand_more</span>
              </div>
            </div>

            <!-- Marcas -->
            <div>
              <label class="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Marca</label>
              <div class="relative">
                <select [ngModel]="selectedBrand()" (ngModelChange)="selectedBrand.set($event); onFilterChange()"
                        class="w-full px-4 h-11 rounded-xl bg-white/50 dark:bg-gray-800 border border-transparent outline-none focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-sm text-gray-900 dark:text-white appearance-none shadow-inner">
                  <option value="">Todas</option>
                  <option *ngFor="let brand of brands(); trackBy: trackByBrand" [value]="brand">{{ brand }}</option>
                </select>
                <span class="absolute right-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 pointer-events-none text-lg">expand_more</span>
              </div>
            </div>

            <!-- Estrellas -->
            <div>
              <label class="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Valoración min</label>
              <div class="relative">
                <select [ngModel]="minRating()" (ngModelChange)="minRating.set($event); onFilterChange()"
                        class="w-full px-4 h-11 rounded-xl bg-white/50 dark:bg-gray-800 border border-transparent outline-none focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-sm text-gray-900 dark:text-white appearance-none shadow-inner">
                  <option [ngValue]="null">Cualquiera</option>
                  <option [ngValue]="5">5 Estrellas ⭐</option>
                  <option [ngValue]="4">4+ Estrellas ⭐</option>
                  <option [ngValue]="3">3+ Estrellas ⭐</option>
                  <option [ngValue]="2">2+ Estrellas ⭐</option>
                  <option [ngValue]="1">1+ Estrellas ⭐</option>
                </select>
                <span class="absolute right-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 pointer-events-none text-lg">expand_more</span>
              </div>
            </div>

            <!-- Precio -->
            <div>
               <label class="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Rango de precio ($)</label>
               <div class="flex items-center gap-2">
                 <input type="text" [value]="formattedMinPrice()" (input)="onMinPriceInput($event)" placeholder="Min"
                        class="w-full px-3 h-11 rounded-xl bg-white/50 dark:bg-gray-800 border border-transparent outline-none focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-sm text-center text-gray-900 dark:text-white placeholder:text-gray-400 shadow-inner">
                 <span class="text-gray-400">-</span>
                 <input type="text" [value]="formattedMaxPrice()" (input)="onMaxPriceInput($event)" placeholder="Max"
                        class="w-full px-3 h-11 rounded-xl bg-white/50 dark:bg-gray-800 border border-transparent outline-none focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 font-bold text-sm text-center text-gray-900 dark:text-white placeholder:text-gray-400 shadow-inner">
               </div>
            </div>

            <!-- Mecatrónica / IoT Filter -->
            <div *ngIf="activeIotCount() > 0" class="pt-2">
              <div class="bg-primary-50/50 dark:bg-primary-500/5 rounded-2xl p-4 border border-primary-100/50 dark:border-primary-500/10 transition-all hover:shadow-md hover:shadow-primary-500/5">
                <label class="block text-[10px] font-black uppercase tracking-[0.2em] text-primary-600 mb-2 flex items-center gap-2">
                  <span class="material-icons-outlined text-[16px]">memory</span>
                  Tecnología BelMarket
                </label>
                
                <label class="flex items-center justify-between cursor-pointer group">
                  <span class="text-xs font-bold text-gray-700 dark:text-gray-300 group-hover:text-primary-600 transition-colors">Solo IoT / Mecatrónica</span>
                  <div class="relative flex items-center">
                    <input type="checkbox" [ngModel]="isMecatronic()" (ngModelChange)="isMecatronic.set($event || undefined); onFilterChange()" class="sr-only peer">
                    <div class="w-9 h-5 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-500 shadow-inner"></div>
                  </div>
                </label>
              </div>
            </div>

            <!-- Ofertas -->
            <div *ngIf="activeOfferCount() > 0" class="pt-2">
              <div class="bg-rose-50/50 dark:bg-rose-500/5 rounded-2xl p-4 border border-rose-100/50 dark:border-rose-500/10 transition-all hover:shadow-md hover:shadow-rose-500/5">
                <label class="block text-[10px] font-black uppercase tracking-[0.2em] text-rose-500 mb-4 flex items-center gap-2">
                  <span class="material-icons-outlined text-[16px]">local_offer</span>
                  Ofertas Especiales
                </label>
                
                <div class="space-y-4">
                  <label class="flex items-center justify-between cursor-pointer group">
                    <span class="text-xs font-bold text-gray-700 dark:text-gray-300 group-hover:text-rose-500 transition-colors">Solo en oferta</span>
                    <div class="relative flex items-center">
                      <input type="checkbox" [ngModel]="onlyOffers()" (ngModelChange)="onlyOffers.set($event); onFilterChange()" class="sr-only peer">
                      <div class="w-9 h-5 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500 shadow-inner"></div>
                    </div>
                  </label>

                  <app-button
                          (click)="openOffersModal()"
                          label="Ver todas"
                          icon="local_offer"
                          variant="danger-outline"
                          [fullWidth]="true"
                          size="xs">
                  </app-button>
                </div>
              </div>
            </div>

            <!-- Sidebar Ad Slot -->
            <div *ngIf="sidebarBanners().length > 0" class="pt-6 animate-fade-in">
              <div class="space-y-4">
                <label class="block text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 mb-4 px-2">Publicidad Relacionada</label>
                <div *ngFor="let ad of sidebarBanners()" 
                     class="group/ad relative overflow-hidden rounded-3xl border border-primary-500/10 hover:border-primary-500/30 transition-all duration-500 shadow-lg hover:shadow-2xl">
                  <a [href]="ad.linkUrl || 'javascript:void(0)'" 
                     [target]="isExternalLink(ad.linkUrl) ? '_blank' : '_self'"
                     (click)="handleBannerClick($event, ad)"
                     class="block relative aspect-[4/5] overflow-hidden">
                    <img [src]="ad.imageUrl" class="w-full h-full object-cover transition-transform duration-700 group-hover/ad:scale-110">
                    <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5">
                      <p class="text-[8px] font-black text-primary-400 uppercase tracking-widest mb-1">Sidebar Promo</p>
                      <h4 class="text-white text-sm font-black leading-tight mb-2">{{ ad.title }}</h4>
                      <div class="w-fit px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-xl text-[8px] font-black uppercase tracking-widest text-white border border-white/20 group-hover/ad:bg-primary-500 group-hover/ad:border-transparent transition-all">
                        {{ ad.buttonText || 'Ver más' }}
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            <!-- Ad Acquisition CTA (Premium Pauta) -->
            <div class="pt-8 border-t border-gray-100 dark:border-gray-800">
              <div (click)="showAdModal.set(true)" 
                   class="group/pauta relative overflow-hidden rounded-3xl bg-slate-950 p-5 cursor-pointer border border-white/10 hover:border-primary-500/50 transition-all duration-700 shadow-2xl hover:shadow-primary-500/20 active:scale-[0.98]">
                
                <!-- Background Accents (Glows) -->
                <div class="absolute -top-12 -right-12 w-32 h-32 bg-primary-500/20 blur-[50px] group-hover/pauta:bg-primary-500/40 transition-all duration-700"></div>
                <div class="absolute -bottom-12 -left-12 w-32 h-32 bg-indigo-500/10 blur-[50px] group-hover/pauta:bg-indigo-500/30 transition-all duration-700"></div>
                
                <!-- Animated Shine Effect -->
                <div class="absolute inset-0 opacity-0 group-hover/pauta:opacity-100 transition-opacity duration-1000">
                  <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover/pauta:translate-x-full transition-transform duration-[1.5s] ease-in-out"></div>
                </div>

                <div class="relative z-10 flex flex-col gap-4">
                  <!-- Row: Icon + Texts -->
                  <div class="flex items-center gap-4">
                    <div class="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-primary-500/40 group-hover/pauta:scale-110 group-hover/pauta:rotate-3 transition-all duration-500">
                      <span class="material-icons-outlined text-2xl">rocket_launch</span>
                    </div>
                    
                    <div class="flex flex-col justify-center">
                      <h4 class="text-white text-[14px] font-black uppercase tracking-tight brand-font leading-none mb-1">
                        ¿Tu marca <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-indigo-400">aquí?</span>
                      </h4>
                      <p class="text-[9px] text-gray-400 font-bold uppercase tracking-wider leading-snug">
                        Impulsa tus ventas hoy mismo en nuestra red exclusiva.
                      </p>
                    </div>
                  </div>

                  <!-- Button -->
                  <div class="w-full px-4 py-2.5 rounded-xl bg-white text-slate-950 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 group-hover/pauta:bg-primary-500 group-hover/pauta:text-white transition-all duration-300 shadow-xl">
                    Me interesa 
                    <span class="material-icons-outlined text-xs group-hover/pauta:translate-x-1 transition-transform">east</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main #productContainer class="flex-1 w-full relative min-h-[40rem]">
          <div appScrollReveal revealClass="reveal-visible" class="reveal-up flex justify-between items-center mb-6 text-sm font-bold text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800 pb-4 relative">
             <div class="flex items-center gap-3">
               <span>Catálogo</span>
               <!-- Live Update Badge -->
               <div *ngIf="showUpdateBadge()" class="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-500/20 animate-sparkle-success shadow-sm">
                 <span class="material-icons-outlined text-[14px]">bolt</span>
                 <span>Sincronizado</span>
               </div>

               <!-- Favorites Chip -->
               <a routerLink="/favorites"
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-500/10 border border-rose-200/60 dark:border-rose-500/20 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all group">
                 <span class="material-icons-outlined text-[16px] text-rose-500 group-hover:scale-110 transition-transform"
                       [class.filled]="favoriteService.favorites().length > 0">favorite</span>
                 <span class="hidden sm:inline-block text-[10px] font-black uppercase tracking-widest text-rose-500">Favoritos</span>
                 <span *ngIf="favoriteService.favorites().length > 0"
                       class="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                   {{ favoriteService.favorites().length }}
                 </span>
               </a>
             </div>
             <span *ngIf="!loading() && totalElements() > 0">Mostrando {{ products().length }} de {{ totalElements() }}</span>
          </div>
          
        <div *ngIf="loading()" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
          <div *ngFor="let i of [1,2,3,4,5,6]" class="h-full min-h-[28rem] rounded-3xl bg-white dark:bg-gray-900 flex flex-col overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800/60">
             <!-- Image placeholder -->
             <div class="aspect-square w-full skeleton-shimmer"></div>
             <div class="p-6 flex flex-col flex-1 gap-4">
               <!-- Category pill -->
               <div class="h-3 w-1/4 skeleton-shimmer rounded-full"></div>
               <!-- Title lines -->
               <div class="space-y-2">
                 <div class="h-5 w-3/4 skeleton-shimmer rounded-lg"></div>
                 <div class="h-5 w-1/2 skeleton-shimmer rounded-lg"></div>
               </div>
               <!-- Stars -->
               <div class="flex gap-1">
                 <div *ngFor="let s of [1,2,3,4,5]" class="h-4 w-4 skeleton-shimmer rounded-full"></div>
               </div>
               <div class="mt-auto flex justify-between items-end">
                 <!-- Price -->
                 <div class="h-8 w-1/3 skeleton-shimmer rounded-xl"></div>
                 <!-- Button -->
                 <div class="h-10 w-24 skeleton-shimmer rounded-xl"></div>
               </div>
             </div>
          </div>
        </div>

        <div *ngIf="!loading() && products().length > 0">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
             <app-product-card *ngFor="let product of recommendedProducts(); trackBy: trackByProductId; let i = index" 
                appScrollReveal revealClass="reveal-visible"
                class="reveal-up h-full"
                [priority]="i < 4"
                [product]="product"
                [cartQuantity]="getQuantity(product.id)"
                (onUpdateQuantity)="updateQuantity($event.productId, $event.delta, product.stock)"
                (onAddToCart)="addToCart($event)"
                (onViewImage)="openViewer(product)">
             </app-product-card>
          </div>
        </div>


          <!-- Empty State -->
          <app-empty-state
            *ngIf="!loading() && products().length === 0"
            class="block mt-10"
            icon="inventory_2"
            title="No se encontraron productos"
            description="Prueba ajustando los filtros o la búsqueda."
            [showAction]="true"
            actionLabel="Limpiar Filtros"
            actionVariant="indigo"
            (actionClick)="resetFilters()">
          </app-empty-state>

          <!-- Pagination Controls -->
          <div *ngIf="!loading()"
               appScrollReveal revealClass="reveal-visible"
               class="reveal-up mt-12 py-8 border-t border-subtle">

            <!-- Unified pagination bar -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-2 w-full bg-white/60 dark:bg-gray-900/60 backdrop-blur-md border border-subtle rounded-2xl px-4 py-3 shadow-md">

              <!-- Row 1 (mobile) / Left (desktop): Page Size Selector -->
              <div class="flex items-center justify-between sm:justify-start gap-4 px-2">
                <span class="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-muted">Ver</span>
                <div class="flex gap-1.5">
                  <button *ngFor="let size of pageSizes; trackBy: trackByPageSize"
                          (click)="onPageSizeChange(size)"
                          class="w-10 h-10 flex items-center justify-center rounded-xl text-xs sm:text-sm font-black transition-all duration-300"
                          [ngClass]="pageSize() === size
                            ? 'bg-primary-500 text-white shadow-xl shadow-primary-500/30 font-black scale-105'
                            : 'text-muted hover:bg-gray-100 dark:hover:bg-gray-800'">
                    {{ size }}
                  </button>
                </div>
              </div>

              <!-- Divider (mobile only) -->
              <div class="border-t border-subtle sm:hidden opacity-50 my-2"></div>

              <!-- Row 2 (mobile) / Center (desktop): Page Numbers -->
              <div *ngIf="totalPages() > 1" class="flex items-center justify-center gap-2 px-2">
                <button (click)="changePage(currentPage() - 1)"
                        [disabled]="currentPage() === 0"
                        class="w-10 h-10 flex items-center justify-center rounded-xl text-muted hover:text-primary-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-25 transition-all">
                  <span class="material-icons-outlined text-xl leading-none">chevron_left</span>
                </button>

                <div class="flex items-center gap-1.5">
                  <button *ngFor="let p of getPageArray()"
                          (click)="changePage(p)"
                          class="w-10 h-10 flex items-center justify-center rounded-xl text-sm sm:text-base font-black transition-all duration-300"
                          [ngClass]="currentPage() === p
                            ? 'bg-primary-600 text-white shadow-xl shadow-primary-500/40 scale-110'
                            : 'text-muted hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-main dark:hover:text-white'">
                    {{ p + 1 }}
                  </button>
                </div>

                <button (click)="changePage(currentPage() + 1)"
                        [disabled]="currentPage() === totalPages() - 1"
                        class="w-10 h-10 flex items-center justify-center rounded-xl text-muted hover:text-primary-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-25 transition-all">
                  <span class="material-icons-outlined text-xl leading-none">chevron_right</span>
                </button>
              </div>

            </div>
          </div>
          
        </main>

      </div>

      <!-- Strategic Ad Position (Full Width Alignment) -->
      <div appScrollReveal revealClass="reveal-visible" class="reveal-up mt-12">
         <app-external-ads placement="PRODUCT_LIST"></app-external-ads>
      </div>

      <!-- Recently Viewed Section -->
      <div *ngIf="recentlyViewedService.recentlyViewed().length > 0" 
           appScrollReveal revealClass="reveal-visible"
           class="reveal-up mt-16">
        <div class="glass-card rounded-[2.5rem] p-6 md:p-10 border-primary-500/10 dark:border-gray-800 shadow-xl shadow-primary-500/5">
          <div class="flex flex-col sm:flex-row items-center sm:items-end justify-between mb-8 px-2 gap-6 text-center sm:text-left">
            <div class="space-y-1 flex flex-col items-center sm:items-start">
              <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight brand-font uppercase">
                Vistos <span class="brand-gradient-text">Recientemente</span>
              </h2>
              <p class="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400 opacity-70">Descubre de nuevo lo que te interesó</p>
            </div>
            <button (click)="recentlyViewedService.clear()" 
                    class="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-rose-500 hover:bg-rose-500/5 transition-all flex items-center gap-2 border border-primary-500/5 hover:border-rose-500/20 active:scale-95">
              <span class="material-icons-outlined text-[16px]">delete_sweep</span> Limpiar
            </button>
          </div>
          
          <div class="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6">
            <!-- Real Items -->
            <app-product-card *ngFor="let item of recentlyViewedService.recentlyViewed(); let i = index"
               [class.hidden]="i >= 4"
               [class.md:block]="i >= 4"
               variant="mini"
               [product]="item">
            </app-product-card>

            <!-- Skeletons (to fill up to 5 items) -->
            <ng-container *ngIf="recentlyViewedService.recentlyViewed().length < 5">
               <div *ngFor="let i of [].constructor(5 - Math.min(5, recentlyViewedService.recentlyViewed().length))"
                    class="hidden md:flex flex-col h-full bg-black/[0.02] dark:bg-white/[0.02] rounded-[2.2rem] border-2 border-dashed border-black/10 dark:border-white/10 items-center justify-center p-8">
                 <div class="w-16 h-16 rounded-[1.5rem] bg-black/5 dark:bg-white/5 flex items-center justify-center mb-4">
                    <span class="material-icons-outlined text-black/20 dark:text-white/20 text-3xl">visibility</span>
                 </div>
                 <div class="space-y-2 w-full">
                    <div class="h-2 bg-black/10 dark:bg-white/10 rounded-full w-3/4 mx-auto"></div>
                    <div class="h-2 bg-black/10 dark:bg-white/10 rounded-full w-1/2 mx-auto"></div>
                 </div>
               </div>
            </ng-container>
          </div>
        </div>
      </div>

      <!-- Image Viewer Dialog -->
      <app-image-viewer #imageViewer></app-image-viewer>

      <!-- Ad Acquisition Modal -->
      <app-ad-acquisition-modal [show]="showAdModal" (closed)="showAdModal.set(false)"></app-ad-acquisition-modal>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .brand-font { font-family: 'Outfit', sans-serif; }
    input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
    .cursor-grab { cursor: grab; }
    .cursor-grabbing { cursor: grabbing; }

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
        rgba(255,255,255,0.55) 50%,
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
export class ProductListComponent implements OnInit, OnDestroy {
  constructor(
    private productService: ProductService,
    private authService: AuthService,
    public reservationService: ReservationService,
    private renderer: Renderer2,
    private toastService: ToastService,
    private utilsService: UtilsService,
    private offerService: OfferService,
    private route: ActivatedRoute,
    public recentlyViewedService: RecentlyViewedService,
    public favoriteService: FavoriteService,
    private bannerService: BannerService,
    private router: Router,
    private viewportScroller: ViewportScroller,
    private notificationService: NotificationService
  ) { 
    effect(() => {
      const catUpdate = this.notificationService.lastCatalogUpdate();
      const markUpdate = this.notificationService.lastMarketingUpdate();
      
      if (catUpdate) {
        console.log('🔄 Catalog Sync Triggered:', catUpdate.reason);
        this.loadProducts(false); // Silent reload
        this.loadActiveOfferCount();
        this.loadActiveIotCount();
        
        this.showUpdateBadge.set(true);
        setTimeout(() => this.showUpdateBadge.set(false), 5000);
      }

      if (markUpdate) {
        console.log('🔄 Marketing Sync Triggered:', markUpdate.reason);
        this.loadActiveBanners();
        this.loadSidebarBanners();
      }
    }, { allowSignalWrites: true });
  }

  @ViewChild('imageViewer') imageViewer!: ImageViewerComponent;
  @ViewChild('productContainer') productContainer!: ElementRef<HTMLElement>;

  private wheelListener?: () => void;

  Math = Math;
  products = signal<Product[]>([]);
  loading = signal(true);
  showUpdateBadge = signal(false);
  activeOfferCount = signal(0);
  activeIotCount = signal(0);

  private isInitialLoad = true;


  // Real-time Countdown logic
  // Removed as per request (now, startTimer, stopTimer, timerInterval)



  isExternalLink(url?: string): boolean {
    return !!url && (url.startsWith('http') || url.startsWith('https') || url.startsWith('www'));
  }

  handleBannerClick(event: Event, banner: BannerDto) {
    if (banner.id) {
      this.bannerService.trackMetric(banner.id, 'CLICK').subscribe();
    }
    
    if (!banner.linkUrl) return;

    if (!this.isExternalLink(banner.linkUrl)) {
      event.preventDefault();
      this.router.navigateByUrl(banner.linkUrl);
    }
  }

  // Pagination
  currentPage = signal(0);
  pageSize = signal(6);
  totalPages = signal(0);
  totalElements = signal(0);
  pageSizes = [6, 12, 18, 24];

  // Filters
  searchQuery = signal('');
  selectedCategory = signal('');
  selectedBrand = signal('');
  minPrice = signal<number | null>(null);
  maxPrice = signal<number | null>(null);
  minRating = signal<number | null>(null);
  onlyOffers = signal(false);
  isMecatronic = signal<boolean | undefined>(undefined);
  loadedImages = signal<Set<number>>(new Set());
  loadedBanners = signal<Set<number>>(new Set());

  activeBanners = signal<BannerDto[]>([]);
  sidebarBanners = signal<BannerDto[]>([]);
  showAdModal = signal(false);
  currentBannerIndex = signal(0);
  private bannerTimer: any;
  private isBannerPaused = false;
  private priceDebounceTimer: any = null;

  // New: Banner Swipe/Drag System
  isBannerDragging = signal(false);
  bannerDragDelta = signal(0);
  private bannerDragStartX = 0;

  productQuantities = signal<Record<number, number>>({});

  categories = signal<string[]>([]);
  brands = signal<string[]>([]);

  formattedMinPrice = computed(() => this.formatNumberWithDots(this.minPrice() || ''));
  formattedMaxPrice = computed(() => this.formatNumberWithDots(this.maxPrice() || ''));

  recommendedProducts = computed(() => {
    const list = [...this.products()];
    return list.sort((a, b) => this.calculateProductScore(b) - this.calculateProductScore(a));
  });

  calculateProductScore(product: Product): number {
    let score = 0;

    // 1. Offer Weight (High priority)
    if (product.activeOffer) {
      score += 100;
      if (product.activeOffer.discountType === 'PERCENTAGE' && product.activeOffer.discountValue >= 20) {
        score += 20;
      }
    }

    // 2. Rating & Social Proof Weight (Trust)
    if (product.averageRating && product.averageRating >= 4.5) {
      score += 30; // Highly rated
    } else if (product.averageRating && product.averageRating >= 4.0) {
      score += 15; // Good rating
    }

    if (product.reviewCount && product.reviewCount > 0) {
      // Social proof boost: 1pt per review, capped at 20
      score += Math.min(20, product.reviewCount);
    }

    // 3. Stock Health & Urgency
    if (product.stock <= 0) {
      score -= 500; // Force out-of-stock items to the bottom
    } else if (product.stock <= 5) {
      score += 50; // Scarcity urgency
    }

    // 4. Novelty Weight (Freshness)
    if (product.createdAt) {
      const created = new Date(product.createdAt);
      const nowTime = new Date();
      const diffDays = (nowTime.getTime() - created.getTime()) / (1000 * 3600 * 24);
      if (diffDays <= 7) {
        score += 40; // New arrival boost
      } else if (diffDays <= 30) {
        score += 15;
      }
    }

    return score;
  }

  onImageLoad(productId: number) {
    this.loadedImages.update(set => {
      const newSet = new Set(set);
      newSet.add(productId);
      return newSet;
    });
  }

  onBannerLoad(index: number) {
    const banners = this.activeBanners();
    if (banners[index] && banners[index].id) {
      this.bannerService.trackMetric(banners[index].id!, 'IMPRESSION').subscribe();
    }
    
    this.loadedBanners.update(set => {
      const newSet = new Set(set);
      newSet.add(index);
      return newSet;
    });
  }

  ngOnInit() {
    this.loadFiltersData();
    this.loadActiveBanners();
    this.loadSidebarBanners();
    this.loadActiveOfferCount();
    this.loadActiveIotCount();

    // Subscribe to query params for comprehensive filter synchronization
    this.route.queryParamMap.subscribe(params => {
      // Sync signals with query params
      this.searchQuery.set(params.get('q') || '');
      this.selectedCategory.set(params.get('category') || '');
      this.selectedBrand.set(params.get('brand') || '');

      const minP = params.get('minPrice');
      this.minPrice.set(minP ? Number(minP) : null);

      const maxP = params.get('maxPrice');
      this.maxPrice.set(maxP ? Number(maxP) : null);

      const rating = params.get('minRating');
      this.minRating.set(rating ? Number(rating) : null);

      this.onlyOffers.set(params.get('onlyOffers') === 'true');
      const isMec = params.get('isMecatronic');
      this.isMecatronic.set(isMec === 'true' ? true : (isMec === 'false' ? false : undefined));

      const page = params.get('page');
      this.currentPage.set(page ? Number(page) : 0);

      // Reload products and scroll if it's not the first time the component loads
      this.loadProducts(!this.isInitialLoad);
      this.isInitialLoad = false;
    });
  }

  ngOnDestroy() {
    if (this.bannerTimer) clearInterval(this.bannerTimer);
  }

  loadActiveBanners() {
    this.bannerService.getBannersByPlacement('HOME_CAROUSEL').subscribe(banners => {
      this.activeBanners.set(banners);
      if (banners.length > 1) {
        this.startBannerTimer();
      }
    });
  }

  loadSidebarBanners() {
    this.bannerService.getBannersByPlacement('SIDEBAR').subscribe(banners => {
      this.sidebarBanners.set(banners);
    });
  }

  startBannerTimer() {
    this.stopBannerTimer();
    this.bannerTimer = setInterval(() => {
      if (!this.isBannerPaused) {
        this.nextBanner(false);
      }
    }, 5000);
  }

  stopBannerTimer() {
    if (this.bannerTimer) {
      clearInterval(this.bannerTimer);
      this.bannerTimer = null;
    }
  }

  pauseBannerTimer() {
    this.isBannerPaused = true;
  }

  resumeBannerTimer() {
    this.isBannerPaused = false;
  }

  nextBanner(manual = false) {
    if (manual) this.startBannerTimer();
    this.currentBannerIndex.update(idx => (idx + 1) % this.activeBanners().length);
  }

  prevBanner(manual = false) {
    if (manual) this.startBannerTimer();
    this.currentBannerIndex.update(idx => (idx - 1 + this.activeBanners().length) % this.activeBanners().length);
  }

  // --- Banner Swipe Methods ---
  onBannerDragStart(e: MouseEvent | TouchEvent) {
    // Only handle if multiple banners
    if (this.activeBanners().length <= 1) return;

    this.isBannerDragging.set(true);
    this.bannerDragStartX = this.getEventX(e);
    this.pauseBannerTimer();
  }

  onBannerDragMove(e: MouseEvent | TouchEvent) {
    if (!this.isBannerDragging()) return;
    const currentX = this.getEventX(e);
    this.bannerDragDelta.set(currentX - this.bannerDragStartX);
  }

  onBannerDragEnd() {
    if (!this.isBannerDragging()) return;

    const threshold = 100; // px threshold to change slide
    const delta = this.bannerDragDelta();

    this.isBannerDragging.set(false);
    this.bannerDragDelta.set(0);

    if (Math.abs(delta) > threshold) {
      if (delta > 0) this.prevBanner(true);
      else this.nextBanner(true);
    }

    this.resumeBannerTimer();
  }

  private getEventX(e: MouseEvent | TouchEvent): number {
    if (window.TouchEvent && e instanceof TouchEvent) {
      return e.touches[0].clientX;
    }
    return (e as MouseEvent).clientX;
  }

  setBanner(index: number) {
    this.startBannerTimer();
    this.currentBannerIndex.set(index);
  }

  loadFiltersData() {
    this.productService.getCategories().subscribe(res => this.categories.set(res));
    this.productService.getBrands().subscribe(res => this.brands.set(res));
  }

  loadActiveOfferCount() {
    this.offerService.getActiveOffers().subscribe({
      next: (offers) => this.activeOfferCount.set(offers.length),
      error: () => this.activeOfferCount.set(0)
    });
  }

  loadActiveIotCount() {
    this.productService.searchProducts('', '', '', undefined, undefined, 0, 1, undefined, false, true).subscribe({
      next: (res) => this.activeIotCount.set(res.totalElements),
      error: () => this.activeIotCount.set(0)
    });
  }

  loadProducts(scrollToResults: boolean = false) {
    this.loading.set(true);
    this.loadedImages.set(new Set());

    this.productService.searchProducts(
      this.searchQuery(),
      this.selectedCategory(),
      this.selectedBrand(),
      this.minPrice() ?? undefined,
      this.maxPrice() ?? undefined,
      this.currentPage(),
      this.pageSize(),
      this.minRating() ?? undefined,
      this.onlyOffers(),
      this.isMecatronic()
    ).subscribe({
      next: (res) => {
        this.products.set(res.content);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);

        const currentQuants = { ...this.productQuantities() };
        res.content.forEach(p => {
          if (!currentQuants[p.id]) currentQuants[p.id] = 1;
        });
        this.productQuantities.set(currentQuants);

        this.loading.set(false);

        // Professional scroll: Wait for DOM render AND Router scroll to finish
        if (scrollToResults) {
          setTimeout(() => {
            requestAnimationFrame(() => this.scrollToProducts());
          }, 100);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      this.loadProducts(true);
    }
  }

  private scrollToProducts() {
    if (this.productContainer) {
      const element = this.productContainer.nativeElement;
      const offset = 100; // Offset for header
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  }

  onPageSizeChange(size: number) {
    if (size !== this.pageSize()) {
      this.pageSize.set(size);
      this.currentPage.set(0);
      this.loadProducts(true);
    }
  }

  getPageArray(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    let start = Math.max(0, current - 2);
    let end = Math.min(total, start + 5);
    if (end - start < 5) start = Math.max(0, end - 5);
    for (let i = start; i < end; i++) pages.push(i);
    return pages;
  }

  onSearch() {
    this.updateQueryParams();
  }

  onFilterChange() {
    this.updateQueryParams();
  }

  private updateQueryParams() {
    const queryParams: any = {
      q: this.searchQuery() || null,
      category: this.selectedCategory() || null,
      brand: this.selectedBrand() || null,
      isMecatronic: this.isMecatronic() !== undefined ? String(this.isMecatronic()) : null,
      minPrice: this.minPrice() || null,
      maxPrice: this.maxPrice() || null,
      minRating: this.minRating() || null,
      onlyOffers: this.onlyOffers() ? 'true' : null,
      page: 0 // Reset to first page on filter change
    };

    this.router.navigate([], {
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  onMinPriceInput(event: any) {
    const rawValue = event.target.value.replace(/\D/g, '');
    this.minPrice.set(rawValue ? Number(rawValue) : null);
    event.target.value = this.formattedMinPrice();

    // Debounce: wait 600ms after user stops typing before applying filter
    clearTimeout(this.priceDebounceTimer);
    this.priceDebounceTimer = setTimeout(() => this.onFilterChange(), 600);
  }

  onMaxPriceInput(event: any) {
    const rawValue = event.target.value.replace(/\D/g, '');
    this.maxPrice.set(rawValue ? Number(rawValue) : null);
    event.target.value = this.formattedMaxPrice();

    // Debounce: wait 600ms after user stops typing before applying filter
    clearTimeout(this.priceDebounceTimer);
    this.priceDebounceTimer = setTimeout(() => this.onFilterChange(), 600);
  }

  resetFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set('');
    this.selectedBrand.set('');
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.minRating.set(null);
    this.onlyOffers.set(false);
    this.isMecatronic.set(undefined);
    this.currentPage.set(0);

    this.router.navigate([], {
      queryParams: {},
      replaceUrl: true
    });
  }

  getQuantity(productId: number): number {
    return this.productQuantities()[productId] || 1;
  }

  updateQuantity(productId: number, delta: number, maxStock: number) {
    const current = this.getQuantity(productId);
    const next = Math.max(1, Math.min(maxStock, current + delta));
    this.productQuantities.update(q => ({ ...q, [productId]: next }));
  }

  addToCart(product: Product) {
    if (!this.authService.isLoggedIn()) {
      this.authService.openLogin();
      return;
    }

    try {
      this.reservationService.addToCart({
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        quantity: this.getQuantity(product.id),
        price: product.price,
        originalPrice: product.price,
        priceModified: false,
        imageUrl: product.imageUrl,
        stock: product.stock,
        offerInfo: product.activeOffer ? {
          discountType: product.activeOffer.discountType,
          discountValue: product.activeOffer.discountValue,
          minQuantity: product.activeOffer.minQuantity || 1,
          endDate: product.activeOffer.endDate
        } : undefined
      });
      this.toastService.success(`¡${product.name} añadido al carrito!`);
    } catch (e: any) {
      this.toastService.error(e.message);
    }
  }

  openViewer(product: Product) {
    if (!product.imageUrl) return;

    // Prepare all images for the viewer
    const gallery = product.galleryImageUrls || [];
    const allImages = [product.imageUrl, ...gallery];

    this.imageViewer.open(allImages, 0);
  }


  private formatNumberWithDots(val: string | number): string {
    if (!val && val !== 0) return '';
    return val.toString().replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }


  trackByProductId(index: number, product: any): number { return product.id; }

  getBackendImageUrl(url: string | undefined): string {
    return this.utilsService.resolveImageUrl(url);
  }
  trackByCategory(index: number, cat: string): string { return cat; }
  trackByBrand(index: number, brand: string): string { return brand; }
  trackByPageSize(index: number, size: number): number { return size; }
  trackByIndex(index: number): number { return index; }

  // Offer Modal
  openOffersModal() {
    this.offerService.openModal();
  }
}
