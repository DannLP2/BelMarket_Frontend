import { Component, inject, signal, computed, HostListener, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap, finalize } from 'rxjs/operators';
import { Product } from '../../../models/product.model';
import { AuthService } from '../../../core/services/auth.service';
import { RecentlyViewedService } from '../../../core/services/recently-viewed.service';
import { OfferService } from '../../../core/services/offer.service';
import { FormsModule } from '@angular/forms';
import { ReservationService } from '../../../core/services/reservation.service';
import { ThemeService } from '../../../core/services/theme.service';
import { AuthModalComponent } from '../../../shared/components/auth-modal/auth-modal.component';
import { OfferModalComponent } from '../../../shared/components/offer-modal/offer-modal.component';
import { AppButtonComponent } from '../../../shared/components/app-button/app-button.component';
import { ImgFallbackDirective } from '../../../shared/directives/img-fallback.directive';
import { UtilsService } from '../../../core/services/utils.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductService } from '../../../core/services/product.service';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { SeoService } from '../../../core/services/seo.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { FloatingSupportComponent } from '../../../shared/components/floating-support/floating-support.component';
import { AdAcquisitionModalComponent } from '../../../shared/components/ad-acquisition-modal/ad-acquisition-modal.component';
import { BrandInfoModalComponent } from '../../../shared/components/brand-info-modal/brand-info-modal.component';
import { AppCurrencyPipe } from '../../../shared/pipes/app-currency.pipe';
import { AppPriceComponent } from '../../../shared/components/app-price/app-price.component';

@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, AuthModalComponent, OfferModalComponent, AppButtonComponent, ImgFallbackDirective, FloatingSupportComponent, AdAcquisitionModalComponent, BrandInfoModalComponent, AppCurrencyPipe, AppPriceComponent],
  template: `
    <div class="min-h-screen flex flex-col transition-colors duration-500 font-sans">
      <!-- ═══ OFFLINE BANNER ═══ -->
      <div *ngIf="isOffline()" class="bg-rose-500 text-white px-4 py-2 text-center text-[10px] sm:text-xs font-black uppercase tracking-widest animate-pulse flex items-center justify-center gap-2 z-[200] relative">
        <span class="material-icons-outlined text-sm">wifi_off</span>
        Estás sin conexión a internet - reconectando...
      </div>

      <!-- ═══ HEADER ═══ -->
      <header class="sticky top-0 z-[100] px-3 sm:px-4 md:px-8 py-3 md:py-4">
        <nav class="glass-card mx-auto max-w-7xl px-4 md:px-6 py-3 rounded-3xl flex justify-between items-center animate-fade-in border-subtle">

          <!-- Left: Brand + Desktop links -->
          <div class="flex items-center gap-6 md:gap-10">
            <!-- Brand -->
            <div class="flex items-center gap-3 cursor-pointer group flex-shrink-0" routerLink="/">
              <ng-container *ngIf="appSettingsService.effectiveLogoUrl(); else noLogoClient">
                <div class="w-8 h-8 md:w-10 md:h-10 rounded-xl overflow-hidden shadow-sm border border-subtle bg-white dark:bg-gray-800 p-1 group-hover:scale-110 transition-transform">
                  <img [src]="appSettingsService.effectiveLogoUrl()" appImgFallback class="w-full h-full object-contain">
                </div>
              </ng-container>
              <ng-template #noLogoClient>
                <div class="w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center font-black text-xs md:text-sm text-white flex-shrink-0 shadow-sm bg-gradient-to-br from-primary-600 to-indigo-600 relative overflow-hidden group-hover:scale-110 transition-transform">
                  <div class="absolute inset-0 bg-white/10"></div>
                  <span class="relative z-10">{{ (settings()?.storeName || 'B').charAt(0).toUpperCase() }}</span>
                </div>
              </ng-template>
              <div class="flex flex-col">
                <h1 class="text-xl md:text-2xl font-black brand-font brand-gradient-text group-hover:text-primary-600 transition-colors">
                  {{ settings()?.storeName || 'BelMarket' }}
                </h1>
                <span class="text-[8px] md:text-[9px] font-bold uppercase tracking-[0.2em] opacity-40 -mt-1 block hidden sm:block">{{ settings()?.tagline ?? 'Elegancia & Calidad' }}</span>
              </div>
            </div>

            <!-- Intelligent Search (Desktop) -->
            <div class="hidden lg:block relative search-container min-w-[300px] xl:min-w-[400px]">
               <div class="relative group">
                 <span class="absolute left-4 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 text-[18px] group-focus-within:text-primary-500 transition-colors">search</span>
                 <input type="text" 
                        [value]="searchQuery()"
                        (input)="onSearchInput($event)"
                        (keyup.enter)="executeFullSearch()"
                        (focus)="searchQuery().length >= 1 && showSuggestions.set(true)"
                        placeholder="Buscar productos..."
                        class="w-full pl-11 pr-12 h-10 rounded-2xl bg-white/50 dark:bg-gray-950/40 border border-subtle dark:border-transparent outline-none focus:outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-gray-900/60 focus:ring-4 focus:ring-primary-500/20 font-bold text-xs text-gray-900 dark:text-white placeholder:text-gray-400 shadow-inner transition-all duration-300">
                  
                  <!-- Clear button (Relocated to right edge) -->
                  <button *ngIf="searchQuery().length > 0" 
                          (click)="clearSearch()"
                          class="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-white/5 text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all active:scale-90"
                          title="Limpiar búsqueda">
                    <span class="material-icons-outlined text-[16px]">close</span>
                  </button>
                </div>

               <div *ngIf="showSuggestions() && searchQuery().length >= 1" 
                    class="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-gray-950 backdrop-blur-3xl rounded-[2rem] border border-subtle shadow-2xl overflow-hidden animate-slide-up z-[110]">
                 
                 <!-- Suggestions Header -->
                 <div class="px-5 py-3 border-b border-subtle bg-gray-50 dark:bg-gray-900 flex justify-between items-center">
                   <span class="text-[10px] font-black uppercase tracking-widest text-primary-500/70">Asistente de búsqueda</span>
                 </div>

                 <!-- Deep Links: Categories and Brands -->
                 <div *ngIf="matchedCategories().length > 0 || matchedBrands().length > 0" class="p-2 grid grid-cols-1 gap-1 border-b border-subtle bg-primary-50/20 dark:bg-primary-500/5">
                   <!-- Categories -->
                   <div *ngFor="let cat of matchedCategories()" 
                        (click)="selectCategorySuggestion(cat)"
                        class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white dark:hover:bg-gray-900 cursor-pointer transition-all group/cat shadow-sm hover:shadow-md border border-transparent hover:border-primary-100 dark:hover:border-primary-900/40">
                     <div class="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center group-hover/cat:scale-110 transition-transform">
                       <span class="material-icons-outlined text-sm">category</span>
                     </div>
                     <div class="flex flex-col">
                       <span class="text-[11px] font-black uppercase tracking-widest text-muted group-hover/cat:text-primary-500 transition-colors">Ir a Categoría</span>
                       <span class="text-xs font-black text-main dark:text-white">{{ cat }}</span>
                     </div>
                     <span class="material-icons-outlined text-xs ml-auto opacity-0 group-hover/cat:opacity-100 transition-opacity text-primary-500">east</span>
                   </div>

                   <!-- Brands -->
                   <div *ngFor="let brand of matchedBrands()" 
                        (click)="selectBrandSuggestion(brand)"
                        class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white dark:hover:bg-gray-900 cursor-pointer transition-all group/brand shadow-sm hover:shadow-md border border-transparent hover:border-primary-100 dark:hover:border-primary-900/40">
                     <div class="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover/brand:scale-110 transition-transform">
                       <span class="material-icons-outlined text-sm">verified</span>
                     </div>
                     <div class="flex flex-col">
                       <span class="text-[11px] font-black uppercase tracking-widest text-muted group-hover/brand:text-indigo-500 transition-colors">Ver Marca</span>
                       <span class="text-xs font-black text-main dark:text-white">{{ brand }}</span>
                     </div>
                     <span class="material-icons-outlined text-xs ml-auto opacity-0 group-hover/brand:opacity-100 transition-opacity text-indigo-500">east</span>
                   </div>
                 </div>

                 <!-- Products Label -->
                 <div *ngIf="suggestions().length > 0" class="px-5 py-2 bg-gray-50/50 dark:bg-gray-900/40">
                    <span class="text-[9px] font-black text-muted uppercase tracking-widest">Productos sugeridos</span>
                 </div>

                 <div *ngIf="suggestions().length > 0; else desktopNoResults" class="max-h-80 overflow-y-auto w-full custom-scrollbar">
                   <div *ngFor="let prod of suggestions()" 
                        (click)="selectSuggestion(prod)"
                        class="flex items-center gap-4 p-4 hover:bg-primary-50/50 dark:hover:bg-primary-500/10 cursor-pointer transition-all border-b border-gray-50 dark:border-gray-800/10 last:border-0 group/sugg">
                     <div class="w-12 h-12 rounded-xl border border-subtle overflow-hidden flex-shrink-0 bg-white dark:bg-gray-900 group-hover/sugg:scale-110 transition-transform shadow-sm">
                       <img [src]="resolveUrl(prod.imageUrl)" appImgFallback class="w-full h-full object-cover">
                     </div>
                     <div class="flex-1 min-w-0">
                       <h5 class="text-[13px] font-bold text-main dark:text-gray-200 truncate group-hover/sugg:text-primary-600 dark:group-hover/sugg:text-primary-400 transition-colors">{{ prod.name }}</h5>
                       <p class="text-[11px] font-medium text-muted truncate opacity-50">{{ prod.categories && prod.categories.length > 0 ? prod.categories[0] : 'General' }}</p>
                     </div>
                     <div class="text-right flex-shrink-0">
                       <span class="text-xs font-black text-main dark:text-white">{{ prod.price | currency:'COP':'symbol-narrow':'1.0-0' }}</span>
                     </div>
                   </div>
                 </div>

                 <ng-template #desktopNoResults>
                   <div *ngIf="!isSearching() && matchedCategories().length === 0 && matchedBrands().length === 0" class="flex flex-col items-center justify-center py-10 px-4 text-center animate-fade-in">
                     <div class="w-14 h-14 rounded-2xl bg-gray-50 dark:bg-gray-900 flex items-center justify-center mb-3 text-gray-300 dark:text-gray-700">
                       <span class="material-icons-outlined text-3xl">search_off</span>
                     </div>
                     <span class="text-[13px] font-black text-main dark:text-white uppercase tracking-tight">No hay resultados</span>
                     <p class="text-[11px] text-muted font-medium mt-1">No encontramos nada para "{{ searchQuery() }}"</p>
                   </div>
                 </ng-template>

                 <div *ngIf="suggestions().length > 0" class="p-4 border-t border-subtle bg-gray-50 dark:bg-gray-900 text-center">
                    <app-button
                            (click)="executeFullSearch()"
                            label="Ver todos los resultados"
                            variant="ghost"
                            size="sm"
                            [fullWidth]="true"
                            class="!text-primary-600 dark:!text-primary-400 !bg-primary-500/5 !border !border-primary-500/10 hover:!bg-primary-500/10 transition-all">
                    </app-button>
                 </div>
               </div>
            </div>

            <!-- Desktop Nav Links -->
            <div class="hidden md:flex items-center space-x-1">
              <a routerLink="/" routerLinkActive="!bg-primary-500/10 !text-primary-600 dark:!bg-primary-500/10 dark:!text-primary-400 font-bold"
                 [routerLinkActiveOptions]="{exact: true}"
                 class="px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-all flex items-center gap-2 group">
                 <span class="material-icons-outlined text-lg opacity-60">storefront</span>
                 Catálogo
              </a>
              <a *ngIf="authService.currentUser()" routerLink="/my-reservations" routerLinkActive="!bg-primary-50 !text-primary-600 dark:!bg-primary-500/10 dark:!text-primary-400 font-bold"
                 class="px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-all flex items-center gap-2 group">
                 <span class="material-icons-outlined text-lg opacity-60">shopping_bag</span>
                 Mis Reservas
              </a>
            </div>
          </div>

          <!-- Right: Actions -->
          <div class="flex items-center space-x-2">
            <!-- Theme Toggle -->
            <button (click)="themeService.toggleTheme()"
                    class="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-2xl transition-all active:scale-90 shadow-sm border group
                           bg-indigo-50/70 border-indigo-100/60 text-indigo-400 hover:bg-indigo-100 hover:text-indigo-600 
                           dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400/80 dark:hover:bg-amber-500/20 dark:hover:text-amber-300">
               <span class="material-icons-outlined text-[20px] transition-transform duration-500 group-hover:rotate-45">{{ themeService.isDarkMode() ? 'light_mode' : 'dark_mode' }}</span>
            </button>

            <!-- Authenticated Actions -->
            <ng-container *ngIf="authService.currentUser()">
              <!-- Admin Icon Removed from Header (Moved to Dropdown) -->

              <!-- ================= NOTIFICATIONS ================= -->
              <!-- Notifications Button (MOBILE ONLY) -->
              <button (click)="toggleNotificationSidebar($event)"
                 [ngClass]="isNotificationSidebarOpen() ? '!bg-primary-100 dark:!bg-primary-900/30 ring-2 ring-primary-400/40' : ''"
                 class="md:hidden relative w-9 h-9 flex items-center justify-center hover:bg-primary-50 dark:hover:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-2xl transition-all active:scale-95 group/notifbtn z-20">
                <span class="material-icons-outlined text-[20px] group-active/notifbtn:scale-90 transition-transform">notifications</span>
                <span *ngIf="notificationService.clientUnreadCount() > 0" 
                      class="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] leading-[10px] w-5 h-5 flex items-center justify-center p-0 m-0 pt-[1px] rounded-full font-bold shadow-none border-2 border-white dark:border-gray-900 z-10 box-border animate-fade-in">
                  {{ notificationService.clientUnreadCount() > 99 ? '99+' : notificationService.clientUnreadCount() }}
                </span>
              </button>

              <!-- Notifications Container (DESKTOP CLICK) -->
              <div class="relative notification-menu-container hidden md:block z-[40]">
                <button (click)="toggleNotificationMenu($event)"
                   [ngClass]="isNotificationMenuOpen() ? '!bg-primary-100 dark:!bg-primary-900/30 ring-2 ring-primary-400/40' : 'hover:bg-primary-50 dark:hover:bg-primary-900/20'"
                   class="relative w-10 h-10 flex items-center justify-center text-primary-600 dark:text-primary-400 rounded-2xl transition-all active:scale-95">
                  <span class="material-icons-outlined text-[20px]">notifications</span>
                  <!-- Unread Dot -->
                  <span *ngIf="notificationService.clientUnreadCount() > 0" 
                        class="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] leading-[10px] w-5 h-5 flex items-center justify-center p-0 m-0 pt-[1px] rounded-full font-bold shadow-none border-2 border-white dark:border-gray-900 z-10 box-border animate-fade-in">
                    {{ notificationService.clientUnreadCount() > 99 ? '99+' : notificationService.clientUnreadCount() }}
                  </span>
                </button>

                <!-- Dropdown -->
                <div *ngIf="isNotificationMenuOpen()" class="absolute right-0 mt-3 w-80 lg:w-96 bg-white dark:bg-gray-950 rounded-3xl border border-subtle backdrop-blur-3xl shadow-2xl py-2 overflow-hidden animate-slide-up z-[110]">
                  <!-- Header -->
                  <div class="px-5 py-3 border-b border-subtle flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/20">
                    <div class="flex items-center gap-2">
                       <h4 class="text-sm font-black text-main dark:text-white">Notificaciones</h4>
                       <span *ngIf="notificationService.clientUnreadCount() > 0" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 uppercase tracking-widest">{{ notificationService.clientUnreadCount() }} Nuevas</span>
                    </div>
                    <app-button
                            *ngIf="notificationService.clientUnreadCount() > 0"
                            (click)="notificationService.markAllAsRead(false)"
                            icon="done_all"
                            variant="ghost"
                            size="sm"
                            class="!text-primary-600 dark:!text-primary-400">
                    </app-button>
                  </div>
                        <!-- Items List -->
                  <div class="max-h-72 overflow-y-auto w-full custom-scrollbar">
                    <!-- Empty State -->
                    <div *ngIf="recentNotifications().length === 0" class="flex flex-col items-center justify-center py-8 opacity-50 px-4">
                       <div class="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3 text-gray-400">
                         <span class="material-icons-outlined text-2xl">notifications_off</span>
                       </div>
                       <span class="text-xs font-bold text-main dark:text-gray-300">Sin notificaciones recientes</span>
                       <span class="text-[10px] text-muted text-center mt-1 text-wrap">Te avisaremos cuando pase algo interesante.</span>
                    </div>

                    <!-- Populated Items -->
                    <div *ngFor="let notif of recentNotifications()" 
                         class="relative flex items-start gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all cursor-pointer group/notif border-b border-gray-50 dark:border-gray-800/50 last:border-0" 
                         [ngClass]="{'opacity-60 grayscale-[0.5]': notif.isRead}"
                         (click)="onNotificationClick(notif)">
                      
                      <!-- Unread Indicator (Left edge) -->
                      <div *ngIf="!notif.isRead" class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 rounded-r-md z-20 shadow-lg"
                           [ngStyle]="{'background-color': getCategoryStyles(notif.category).accent}"></div>

                      <!-- Icon box (Squircle with Glow) -->
                      <div class="w-11 h-11 rounded-2xl flex-shrink-0 flex items-center justify-center transition-all group-hover/notif:scale-110 group-hover/notif:rotate-3 shadow-lg relative overflow-hidden"
                           [ngClass]="notif.isRead ? 'bg-gray-100 dark:bg-gray-800 text-gray-400' : ''"
                           [ngStyle]="!notif.isRead ? {
                             'background': getCategoryStyles(notif.category).gradient,
                             'color': 'white',
                             'box-shadow': '0 8px 20px -4px ' + getCategoryStyles(notif.category).accent + '66'
                           } : {}">
                         <span class="material-icons-outlined text-[20px]">{{ notif.icon || 'notifications' }}</span>
                         <div *ngIf="!notif.isRead" class="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-40"></div>
                      </div>
                      
                      <!-- Info -->
                      <div class="flex-1 min-w-0 pr-2 pb-0.5">
                        <div class="flex justify-between items-start mb-0.5">
                          <div class="flex flex-col min-w-0">
                            <span class="text-[8px] font-black uppercase tracking-widest mb-0.5" 
                                  [ngStyle]="{'color': !notif.isRead ? getCategoryStyles(notif.category).accent : 'inherit'}"
                                  [class.opacity-40]="notif.isRead">
                              {{ getCategoryLabel(notif.category) }}
                            </span>
                            <h5 class="text-[12px] font-black text-main dark:text-white truncate" [class.opacity-60]="notif.isRead">{{ notif.title }}</h5>
                          </div>
                          <span class="text-[8px] font-bold uppercase tracking-wider text-muted/60 whitespace-nowrap ml-2 mt-1">{{ notif.createdAt | date:'h:mm a' }}</span>
                        </div>
                        <p class="text-[11px] text-muted line-clamp-2 leading-relaxed" [class.font-black]="!notif.isRead">{{ notif.description }}</p>
                      </div>
                    </div>
                  </div>

                  <div class="p-3 border-t border-subtle bg-gray-50/50 dark:bg-gray-900/20 text-center">
                    <app-button
                            routerLink="/notifications"
                            (click)="isNotificationMenuOpen.set(false)"
                            label="Ver todas las Notificaciones"
                            variant="ghost"
                            [fullWidth]="true"
                            size="sm"
                            class="!text-primary-600 dark:!text-primary-400 !bg-primary-500/5 !border !border-primary-500/10 hover:!bg-primary-500/10 transition-all">
                    </app-button>
                  </div>
                </div>
              </div>
              <!-- ============================================== -->

              <!-- Cart Button (MOBILE ONLY) -->
              <button *ngIf="authService.currentUser()" (click)="toggleCartSidebar($event)"
                 [ngClass]="isCartSidebarOpen() ? '!bg-primary-100 dark:!bg-primary-900/30 ring-2 ring-primary-400/40' : ''"
                 class="md:hidden relative w-9 h-9 flex items-center justify-center hover:bg-primary-50 dark:hover:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-2xl transition-all active:scale-95 group/cartbtn z-20">
                <span class="material-icons-outlined text-[20px]">shopping_cart</span>
                <span *ngIf="reservationService.cartItems().length > 0"
                      class="absolute -top-1 -right-1 bg-primary-500 text-white !opacity-100 text-[10px] leading-[10px] w-5 h-5 flex items-center justify-center p-0 m-0 pt-[1px] rounded-full font-bold shadow-none border-2 border-white dark:border-gray-900 z-10 box-border">
                  {{ reservationService.cartItems().length }}
                </span>
              </button>

              <!-- Cart Button & Dropdown Container (DESKTOP CLICK) -->
              <div *ngIf="authService.currentUser()" class="relative cart-menu-container hidden md:block z-[40]">
                <button (click)="toggleCartMenu($event)"
                   [ngClass]="isCartMenuOpen() ? '!bg-primary-100 dark:!bg-primary-900/30 ring-2 ring-primary-400/40' : 'hover:bg-primary-50 dark:hover:bg-primary-900/20'"
                   class="relative w-10 h-10 flex items-center justify-center text-primary-600 dark:text-primary-400 rounded-2xl transition-all active:scale-95">
                  <span class="material-icons-outlined text-[20px]">shopping_cart</span>
                  <span *ngIf="reservationService.cartItems().length > 0"
                        class="absolute -top-1 -right-1 bg-primary-500 text-white !opacity-100 text-[10px] leading-[10px] w-5 h-5 flex items-center justify-center p-0 m-0 pt-[1px] rounded-full font-bold shadow-none border-2 border-white dark:border-gray-900 z-10 box-border">
                    {{ reservationService.cartItems().length }}
                  </span>
                </button>

                <!-- Dropdown Mini-Cart (Only visible on explicitly clicked) -->
                <div *ngIf="isCartMenuOpen()" class="absolute right-0 mt-3 w-80 bg-white dark:bg-gray-950 rounded-3xl border border-subtle backdrop-blur-3xl shadow-2xl py-2 overflow-hidden animate-slide-up z-[110]">
                  <!-- Header -->
                  <div class="px-5 py-3 border-b border-subtle flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/20">
                    <div class="flex flex-col text-left">
                      <h4 class="text-sm font-black text-main dark:text-white">Mi Carrito</h4>
                      <span class="text-[10px] font-bold text-muted uppercase tracking-wider">{{ reservationService.cartItems().length }} items</span>
                    </div>
                    <app-button
                            *ngIf="reservationService.cartItems().length > 0"
                            (click)="$event.stopPropagation(); clearCartWithConfirm()"
                            label="Vaciar"
                            variant="danger-outline"
                            rounded="xl"
                            size="xs">
                    </app-button>
                  </div>
                  
                  <!-- Items List -->
                  <div class="max-h-64 overflow-y-auto px-2 py-2 w-full custom-scrollbar">
                    <!-- Empty State -->
                    <div *ngIf="reservationService.cartItems().length === 0" class="flex flex-col items-center justify-center py-10 opacity-50 px-6">
                       <div class="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3 text-gray-400 font-black">
                         <span class="material-icons-outlined text-2xl">production_quantity_limits</span>
                       </div>
                       <span class="text-xs font-black text-main dark:text-gray-300">Tu carrito está vacío</span>
                       <span class="text-[10px] text-muted text-center mt-1 px-4 text-wrap font-bold">Añade productos del catálogo para comenzar.</span>
                    </div>

                    <!-- Populated Items -->
                    <div *ngFor="let item of reservationService.cartItems()" 
                         class="flex flex-row w-full items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-2xl transition-all group/item">
                      <!-- Image & Info (Clickable for navigation) -->
                      <div class="flex flex-1 min-w-0 items-center gap-3 cursor-pointer pr-2" 
                           (click)="isCartMenuOpen.set(false)" [routerLink]="['/product', item.productSlug || item.productId]">
                        <div class="w-12 h-12 rounded-xl border border-subtle overflow-hidden flex-shrink-0 bg-white dark:bg-gray-900 shadow-sm transition-transform group-hover/item:scale-105">
                           <img [src]="item.imageUrl || 'assets/images/placeholder.png'" class="w-full h-full object-cover">
                        </div>
                        <div class="min-w-0 flex-1 flex flex-col items-start text-left overflow-hidden">
                          <h5 class="text-[13px] font-bold text-main dark:text-white w-full block truncate" [title]="item.productName">{{ item.productName }}</h5>
                          <app-price [value]="item.price" size="sm" align="start"></app-price>
                        </div>
                      </div>

                      <!-- Quantity Controls -->
                      <div class="flex-shrink-0 flex items-center bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full p-1 gap-2 border border-subtle">
                        <app-button (click)="$event.stopPropagation(); reservationService.updateQuantity(item.productId, -1)" 
                                    icon="remove"
                                    variant="white"
                                    size="xxs"
                                    shape="circle"
                                    class="!shadow-sm">
                        </app-button>
                        <span class="text-[11px] font-black min-w-[12px] text-center text-main dark:text-white">{{ item.quantity }}</span>
                        <app-button (click)="$event.stopPropagation(); reservationService.updateQuantity(item.productId, 1)" 
                                    icon="add"
                                    variant="white"
                                    size="xxs"
                                    shape="circle"
                                    class="!shadow-sm">
                        </app-button>
                      </div>
                    </div>
                  </div>

                  <!-- Footer / Checkout -->
                  <div class="p-3 border-t border-subtle bg-gray-50/50 dark:bg-gray-900/20 text-center" *ngIf="reservationService.cartItems().length === 0">
                    <app-button
                            routerLink="/"
                            (click)="isCartMenuOpen.set(false)"
                            label="Ver Catálogo"
                            variant="ghost"
                            [fullWidth]="true"
                            size="sm"
                            class="!text-primary-600 dark:!text-primary-400 !bg-primary-500/5 !border !border-primary-500/10 hover:!bg-primary-500/10 transition-all">
                    </app-button>
                  </div>

                  <!-- Footer / Checkout with items -->
                  <div class="p-4 border-t border-subtle bg-gray-50/50 dark:bg-gray-900/20" *ngIf="reservationService.cartItems().length > 0">
                    <div class="flex justify-between items-center mb-3 px-1">
                       <span class="text-[10px] font-black text-muted uppercase tracking-[0.2em] opacity-60">Total</span>
                       <app-price [value]="reservationService.cartTotal()" size="lg" colorClass="text-primary-600 dark:text-primary-400 font-black" align="end"></app-price>
                    </div>
                    <div class="px-1">
                      <app-button
                              routerLink="/cart"
                              (click)="isCartMenuOpen.set(false)"
                              label="Finalizar Reserva"
                              icon="arrow_forward"
                              variant="ghost"
                              [fullWidth]="true"
                              size="sm"
                              class="!text-primary-600 dark:!text-primary-400 !bg-primary-500/5 !border !border-primary-500/10 hover:!bg-primary-500/10 transition-all">
                      </app-button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Divider (desktop only) -->
              <div class="h-6 w-px bg-gray-200 dark:bg-gray-700 mx-1 hidden md:block"></div>

              <!-- User Dropdown (DESKTOP) -->
              <div class="relative user-menu-container hidden md:block">
                <button (click)="toggleUserMenu($event)"
                        [ngClass]="isUserMenuOpen() ? '!bg-primary-100 dark:!bg-primary-900/30 ring-2 ring-primary-400/40 border-primary-100 dark:border-primary-900' : 'hover:bg-gray-100 dark:hover:bg-gray-800 border-transparent hover:border-subtle'"
                        class="flex items-center space-x-2 p-1.5 rounded-2xl transition-all active:scale-95 border group">
                  <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white shadow-md shadow-primary-500/20 overflow-hidden font-black text-xs">
                    <ng-container *ngIf="authService.currentUser()?.profilePictureUrl; else noAvatarNav">
                      <img [src]="resolveUrl(authService.currentUser()?.profilePictureUrl)" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                    </ng-container>
                    <ng-template #noAvatarNav>
                      {{ (authService.currentUser()?.name || 'A').charAt(0).toUpperCase() }}
                    </ng-template>
                  </div>
                  <span class="material-icons-outlined text-sm opacity-40 transition-transform duration-300"
                        [class.rotate-180]="isUserMenuOpen()">
                    expand_more
                  </span>
                </button>

                <!-- Dropdown Card -->
                <div *ngIf="isUserMenuOpen()"
                     class="absolute right-0 mt-3 w-72 bg-white dark:bg-gray-950 rounded-[2rem] border border-subtle backdrop-blur-3xl shadow-2xl py-2 overflow-hidden animate-slide-up z-[110]">
                  <!-- Premium Header Area -->
                  <div class="px-6 pt-6 pb-5 relative group/header">
                    <div class="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-indigo-500/5 opacity-30"></div>
                    <div class="flex items-center gap-4 relative z-10">
                      <div class="relative flex-shrink-0">
                        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 via-primary-500 to-accent-500 p-[1.5px] shadow-lg shadow-primary-500/10">
                          <div class="w-full h-full rounded-[14px] bg-white dark:bg-gray-950 flex items-center justify-center overflow-hidden">
                             <div class="w-full h-full bg-gradient-to-br from-indigo-500/10 to-primary-500/10 flex items-center justify-center overflow-hidden font-black text-2xl">
                               <ng-container *ngIf="authService.currentUser()?.profilePictureUrl; else noAvatarDrop">
                                 <img [src]="resolveUrl(authService.currentUser()?.profilePictureUrl)" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                               </ng-container>
                               <ng-template #noAvatarDrop>
                                 <span class="text-primary-600 dark:text-primary-400">{{ (authService.currentUser()?.name || 'A').charAt(0).toUpperCase() }}</span>
                               </ng-template>
                             </div>
                          </div>
                        </div>
                        <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-[3px] border-white dark:border-gray-950 rounded-full"></div>
                      </div>
                      <div class="min-w-0 flex-1">
                        <span class="text-[9px] font-black uppercase tracking-[0.2em] text-primary-500 mb-0.5 block">Sesión Activa</span>
                        <h4 class="text-sm font-black text-main dark:text-white truncate leading-tight mb-0.5" [title]="authService.currentUser()?.name || ''">
                          {{ authService.currentUser()?.name }}
                        </h4>
                        <p class="text-[11px] font-medium text-muted truncate opacity-60">{{ authService.currentUser()?.email }}</p>
                      </div>
                    </div>
                  </div>

                  <div class="mx-3 mb-2 border-t border-gray-100/50 dark:border-white/5"></div>

                  <!-- Menu Links -->
                  <div class="px-2 space-y-1">
                    <button (click)="authService.openProfile(); isUserMenuOpen.set(false)"
                       class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all duration-300 w-full text-left">
                      <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex items-center justify-center text-muted group-hover/item:text-primary-600 group-hover/item:bg-white dark:group-hover/item:bg-gray-800 dark:group-hover/item:text-primary-400 transition-all">
                          <span class="material-icons-outlined text-[20px]">account_circle</span>
                        </div>
                        <span class="text-[13px] font-bold text-main dark:text-gray-300 group-hover/item:text-primary-700 dark:group-hover/item:text-white transition-colors">Mi Perfil</span>
                      </div>
                      <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                    </button>

                    <a *ngIf="authService.isAdmin()" routerLink="/admin" (click)="isUserMenuOpen.set(false)"
                       class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all duration-300 w-full mb-1 border border-indigo-50/50 dark:border-indigo-900/20">
                      <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-500 group-hover/item:text-indigo-600 group-hover/item:bg-white dark:group-hover/item:bg-indigo-800 transition-all">
                          <span class="material-icons-outlined text-[20px]">dashboard</span>
                        </div>
                        <span class="text-[13px] font-bold text-indigo-600 dark:text-indigo-400 group-hover/item:text-indigo-700 dark:group-hover/item:text-white transition-colors">Panel Admin</span>
                      </div>
                      <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                    </a>

                    <a *ngIf="authService.isDeliverer()" routerLink="/delivery/dashboard" (click)="isUserMenuOpen.set(false)"
                       class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all duration-300 w-full mb-1 border border-emerald-50/50 dark:border-emerald-900/20">
                      <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-500 group-hover/item:text-emerald-600 group-hover/item:bg-white dark:group-hover/item:bg-emerald-800 transition-all">
                          <span class="material-icons-outlined text-[20px]">local_shipping</span>
                        </div>
                        <span class="text-[13px] font-bold text-emerald-600 dark:text-emerald-400 group-hover/item:text-emerald-700 dark:group-hover/item:text-white transition-colors">Panel Repartidor</span>
                      </div>
                      <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                    </a>

                    <a routerLink="/my-reservations" (click)="isUserMenuOpen.set(false)"
                       class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all duration-300 w-full mb-1">
                      <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex items-center justify-center text-muted group-hover/item:text-primary-600 group-hover/item:bg-white dark:group-hover/item:bg-gray-800 dark:group-hover/item:text-primary-400 transition-all">
                          <span class="material-icons-outlined text-[20px]">shopping_bag</span>
                        </div>
                        <span class="text-[13px] font-bold text-main dark:text-gray-300 group-hover/item:text-primary-700 dark:group-hover/item:text-white transition-colors">Mis Reservas</span>
                      </div>
                      <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                    </a>

                    <a routerLink="/my-devices" (click)="isUserMenuOpen.set(false)"
                       class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all duration-300 w-full mb-1">
                      <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex items-center justify-center text-muted group-hover/item:text-primary-600 group-hover/item:bg-white dark:group-hover/item:bg-gray-800 dark:group-hover/item:text-primary-400 transition-all">
                          <span class="material-icons-outlined text-[20px]">smart_toy</span>
                        </div>
                        <span class="text-[13px] font-bold text-main dark:text-gray-300 group-hover/item:text-primary-700 dark:group-hover/item:text-white transition-colors">Mis Dispositivos IoT</span>
                      </div>
                      <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                    </a>
                  </div>

                  <!-- Footer / Logout -->
                  <div class="mt-2 p-3 border-t border-subtle bg-gray-50/50 dark:bg-gray-900/20 text-center">
                    <app-button
                            (click)="authService.logout(); isUserMenuOpen.set(false)"
                            label="Cerrar Sesión"
                            icon="logout"
                            variant="ghost"
                            [fullWidth]="true"
                            size="sm"
                            class="!text-rose-500 !bg-rose-500/10 dark:!bg-rose-500/20 !border !border-rose-500/10 hover:!bg-rose-500/20 !rounded-2xl font-black">
                    </app-button>
                  </div>
                </div>
              </div>


            </ng-container>

            <!-- Unauthenticated -->
            <ng-container *ngIf="!authService.currentUser()">
              <!-- Login button (desktop) -->
              <app-button
                      (click)="authService.openLogin()"
                      label="Acceder"
                      variant="primary"
                      size="sm">
              </app-button>
            </ng-container>

            <!-- Hamburger (mobile only, always visible) -->
            <button (click)="toggleMobileMenu()"
                    class="md:hidden w-9 h-9 flex items-center justify-center rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all active:scale-90"
                    aria-label="Menú">
              <span class="material-icons-outlined text-[22px] transition-all duration-300">
                {{ isMobileMenuOpen() ? 'close' : 'menu' }}
              </span>
            </button>
          </div>
        </nav>
      </header>


      <!-- ═══ MOBILE NOTIFICATION SIDEBAR ═══ -->
      <div *ngIf="isNotificationSidebarOpen()" 
           class="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm md:hidden"
           (click)="isNotificationSidebarOpen.set(false)">
      </div>
      <div [class]="'fixed top-0 right-0 h-full w-80 z-[210] bg-white dark:bg-gray-950 shadow-2xl flex flex-col md:hidden transition-transform duration-300 ease-out ' + (isNotificationSidebarOpen() ? 'translate-x-0' : 'translate-x-full')">
        <div class="flex items-center justify-between px-6 py-5 border-b border-subtle bg-gray-50/50 dark:bg-gray-900/40">
          <div class="flex flex-col">
            <h4 class="text-sm font-black text-main dark:text-white uppercase tracking-tight">Notificaciones</h4>
            <span *ngIf="unreadCount() > 0" class="text-[9px] font-bold text-rose-500 uppercase tracking-widest">{{ unreadCount() }} pendientes</span>
          </div>
          <div class="flex items-center gap-2">
            <button *ngIf="unreadCount() > 0" (click)="notificationService.markAllAsRead(false)" 
                    class="w-8 h-8 flex items-center justify-center rounded-xl bg-primary-500/10 text-primary-500">
              <span class="material-icons-outlined text-lg">done_all</span>
            </button>
            <button (click)="isNotificationSidebarOpen.set(false)"
                    class="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              <span class="material-icons-outlined text-lg">close</span>
            </button>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto w-full custom-scrollbar">
          <div *ngIf="recentNotifications().length === 0" class="flex flex-col items-center justify-center py-20 opacity-50 px-6 text-center">
            <div class="w-16 h-16 rounded-3xl bg-gray-50 dark:bg-gray-900 flex items-center justify-center mb-4 text-gray-400">
              <span class="material-icons-outlined text-3xl">notifications_off</span>
            </div>
            <h4 class="text-xs font-black text-main dark:text-gray-300 uppercase tracking-widest">Sin novedades</h4>
            <p class="text-[10px] text-muted mt-2 font-medium">Te avisaremos de cualquier actualización importante aquí.</p>
          </div>
          <div *ngFor="let notif of recentNotifications()" 
               class="relative flex items-start gap-4 p-5 hover:bg-gray-50 dark:hover:bg-gray-900/40 transition-all cursor-pointer group/notif border-b border-gray-50 dark:border-gray-800/30 last:border-0" 
               [ngClass]="{'opacity-60 grayscale-[0.5]': notif.isRead}"
               (click)="onNotificationSidebarClick(notif)">
            <div *ngIf="!notif.isRead" class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 rounded-r-md z-20"
                 [ngStyle]="{'background-color': getCategoryStyles(notif.category).accent}"></div>
            <div class="w-11 h-11 rounded-2xl flex-shrink-0 flex items-center justify-center transition-all group-hover/notif:scale-110 shadow-lg relative overflow-hidden"
                 [ngClass]="notif.isRead ? 'bg-gray-100 dark:bg-gray-800 text-gray-400' : ''"
                 [ngStyle]="!notif.isRead ? {
                   'background': getCategoryStyles(notif.category).gradient,
                   'color': 'white'
                 } : {}">
               <span class="material-icons-outlined text-xl">{{ notif.icon || 'notifications' }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-start mb-0.5">
                <div class="flex flex-col min-w-0">
                  <span class="text-[8px] font-black uppercase tracking-widest mb-0.5" 
                        [ngStyle]="{'color': !notif.isRead ? getCategoryStyles(notif.category).accent : 'inherit'}"
                        [class.opacity-40]="notif.isRead">
                    {{ getCategoryLabel(notif.category) }}
                  </span>
                  <h5 class="text-[12px] font-black text-main dark:text-white truncate" [class.opacity-60]="notif.isRead">{{ notif.title }}</h5>
                </div>
                <span class="text-[8px] font-bold text-muted/60 ml-2 mt-1 uppercase">{{ notif.createdAt | date:'h:mm a' }}</span>
              </div>
              <p class="text-[11px] text-muted line-clamp-2 leading-relaxed" [class.font-black]="!notif.isRead">{{ notif.description }}</p>
            </div>
          </div>
        </div>
        <div class="p-4 bg-gray-50/50 dark:bg-gray-900/20 border-t border-subtle">
          <app-button
                  routerLink="/notifications"
                  (click)="isNotificationSidebarOpen.set(false)"
                  label="Ver todo el historial"
                  variant="ghost"
                  [fullWidth]="true"
                  size="sm"
                  class="!text-primary-600 dark:!text-primary-400 !bg-primary-500/5 !border !border-primary-500/10 !rounded-2xl font-black uppercase tracking-widest text-[10px]">
          </app-button>
        </div>
      </div>

      <!-- ═══ MOBILE CART SIDEBAR ═══ -->
      <div *ngIf="isCartSidebarOpen()" 
           class="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm md:hidden"
           (click)="isCartSidebarOpen.set(false)">
      </div>
      <div [class]="'fixed top-0 right-0 h-full w-80 z-[210] bg-white dark:bg-gray-950 shadow-2xl flex flex-col md:hidden transition-transform duration-300 ease-out ' + (isCartSidebarOpen() ? 'translate-x-0' : 'translate-x-full')">
        <div class="flex items-center justify-between px-6 py-5 border-b border-subtle bg-primary-50/30 dark:bg-primary-900/10">
          <div class="flex flex-col">
            <h4 class="text-sm font-black text-main dark:text-white uppercase tracking-tight">Mi Carrito</h4>
            <span class="text-[9px] font-bold text-primary-500 uppercase tracking-widest">{{ reservationService.cartItems().length }} productos</span>
          </div>
          <div class="flex items-center gap-2">
            <button *ngIf="reservationService.cartItems().length > 0" (click)="clearCartWithConfirm()" 
                    class="w-8 h-8 flex items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
              <span class="material-icons-outlined text-lg">delete_sweep</span>
            </button>
            <button (click)="isCartSidebarOpen.set(false)"
                    class="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              <span class="material-icons-outlined text-lg">close</span>
            </button>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto w-full custom-scrollbar p-3">
          <div *ngIf="reservationService.cartItems().length === 0" class="flex flex-col items-center justify-center py-20 opacity-50 px-6 text-center">
            <div class="w-16 h-16 rounded-[1.5rem] bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-5 text-gray-400 flex-shrink-0 overflow-hidden">
              <span class="material-icons-outlined text-[32px] leading-none whitespace-nowrap">production_quantity_limits</span>
            </div>
            <h4 class="text-xs font-black text-main dark:text-gray-300 uppercase tracking-widest">Tu carrito está vacío</h4>
            <p class="text-[10px] text-muted mt-2 font-medium">Explora el catálogo y añade tus productos favoritos.</p>
          </div>
          <div *ngFor="let item of reservationService.cartItems()" 
               class="flex items-center gap-3 p-3 mb-2 rounded-2xl bg-white dark:bg-gray-900/60 border border-subtle group active:scale-[0.98] transition-all">
            <div class="w-14 h-14 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-800 border border-subtle flex-shrink-0">
               <img [src]="item.imageUrl || 'assets/images/placeholder.png'" class="w-full h-full object-cover">
            </div>
            <div class="flex-1 min-w-0">
              <h5 class="text-[13px] font-black text-main dark:text-white truncate mb-0.5">{{ item.productName }}</h5>
              <div class="flex items-center justify-between">
                <app-price [value]="item.price" size="xs" align="start"></app-price>
                
                <div class="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-0.5 border border-subtle">
                  <button (click)="reservationService.updateQuantity(item.productId, -1)" 
                          class="w-6 h-6 flex items-center justify-center rounded-full text-gray-500 active:scale-90">
                    <span class="material-icons-outlined text-base">remove</span>
                  </button>
                  <span class="text-[11px] font-black px-2 min-w-[20px] text-center dark:text-white">{{ item.quantity }}</span>
                  <button (click)="reservationService.updateQuantity(item.productId, 1)" 
                          class="w-6 h-6 flex items-center justify-center rounded-full text-gray-500 active:scale-90">
                    <span class="material-icons-outlined text-base">add</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Footer Empty State -->
        <div class="p-4 bg-gray-50/50 dark:bg-gray-900/20 border-t border-subtle" *ngIf="reservationService.cartItems().length === 0">
          <app-button
                  routerLink="/"
                  (click)="isCartSidebarOpen.set(false)"
                  label="Explorar Catálogo"
                  variant="ghost"
                  [fullWidth]="true"
                  size="sm"
                  class="!text-primary-600 dark:!text-primary-400 !bg-primary-500/5 !border !border-primary-500/10 !rounded-2xl font-black uppercase tracking-widest text-[10px]">
          </app-button>
        </div>

        <!-- Footer Populated State -->
        <div class="p-6 border-t border-subtle bg-gray-50/50 dark:bg-gray-900/40" *ngIf="reservationService.cartItems().length > 0">
          <div class="flex justify-between items-center mb-6 px-1">
             <span class="text-[10px] font-black text-muted uppercase tracking-[0.2em] opacity-60">Total a pagar</span>
             <app-price [value]="reservationService.cartTotal()" size="xl" colorClass="brand-gradient-text font-black" align="end"></app-price>
          </div>
          <app-button
                  routerLink="/cart"
                  (click)="isCartSidebarOpen.set(false)"
                  label="Finalizar Reserva Ahora"
                  icon="shopping_bag"
                  variant="primary"
                  [fullWidth]="true"
                  size="md"
                  class="shadow-xl shadow-primary-500/20">
          </app-button>
        </div>
      </div>

      <!-- ═══ MOBILE NAVIGATION MENU (DRAWER) ═══ -->
      <div *ngIf="isMobileMenuOpen()" 
           class="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm md:hidden"
           (click)="isMobileMenuOpen.set(false)">
      </div>
      <div [class]="'fixed top-0 right-0 h-full w-80 z-[210] bg-white dark:bg-gray-950 shadow-2xl flex flex-col md:hidden transition-transform duration-300 ease-out ' + (isMobileMenuOpen() ? 'translate-x-0' : 'translate-x-full')">
        
        <!-- Drawer Header (Matches Dashboard Sidebars) -->
        <div class="px-6 py-6 border-b border-subtle flex items-center justify-between bg-slate-50/30 dark:bg-white/5">
           <div class="flex flex-col">
              <span class="text-xs font-black brand-font brand-gradient-text">{{ settings()?.storeName || 'BelMarket' }}</span>
              <span class="text-[8px] font-bold uppercase tracking-widest opacity-40">Menú de Navegación</span>
           </div>
           <button (click)="isMobileMenuOpen.set(false)" class="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-primary-300 hover:bg-slate-200 transition-all">
             <span class="material-icons-outlined text-xl">close</span>
           </button>
        </div>

        <!-- STICKY PROFILE CARD (MATCHES DASHBOARD COMPACT) -->
        <div *ngIf="authService.currentUser()" class="px-6 py-5 mobile-profile-card mx-0 rounded-none border-x-0 border-t-0 border-b border-subtle relative z-10">
          <div class="flex items-center gap-4">
            <div class="relative flex-shrink-0">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 via-primary-500 to-accent-500 p-[1.5px] shadow-lg shadow-primary-500/10">
                <div class="w-full h-full rounded-[14px] bg-white dark:bg-gray-950 flex items-center justify-center overflow-hidden">
                   <ng-container *ngIf="authService.currentUser()?.profilePictureUrl; else noAvatarSidebarMob">
                     <img [src]="resolveUrl(authService.currentUser()?.profilePictureUrl)" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                   </ng-container>
                   <ng-template #noAvatarSidebarMob>
                     <span class="text-xl font-black text-primary-600 dark:text-primary-400">{{ (authService.currentUser()?.name || 'A').charAt(0).toUpperCase() }}</span>
                   </ng-template>
                </div>
              </div>
              <div class="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-gray-950 rounded-full shadow-md"></div>
            </div>
            <div class="min-w-0 flex-1">
              <span class="text-[9px] font-black uppercase tracking-[0.2em] text-primary-500 mb-0.5 block">Sesión Activa</span>
              <h4 class="text-sm font-black text-slate-900 dark:text-white leading-tight truncate mb-0.5">{{ authService.currentUser()?.name }}</h4>
              <p class="text-[10px] font-medium text-slate-500 dark:text-gray-400 truncate opacity-70">{{ authService.currentUser()?.email }}</p>
            </div>
          </div>
        </div>

        <!-- Scrollable Content -->
        <div class="flex-1 overflow-y-auto w-full custom-scrollbar flex flex-col">
          
          <!-- POLISHED SEARCH BAR -->
          <div class="px-5 py-6 bg-white dark:bg-gray-950 border-b border-subtle sticky -top-[1px] z-30 search-container pt-[24px]">
             <div class="relative group">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 text-lg transition-colors group-focus-within:text-primary-500">search</span>
                <input type="text" 
                       #mobileSearchInput
                       [value]="searchQuery()" 
                       (input)="onSearchInput($event)" 
                       (focus)="showSuggestions.set(searchQuery().length > 0)"
                       (keyup.enter)="executeFullSearch(); isMobileMenuOpen.set(false)"
                       placeholder="¿Qué estás buscando hoy?"
                       class="w-full pl-12 pr-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-900 border-none outline-none font-bold text-xs text-main dark:text-white placeholder:text-gray-500 shadow-sm focus:ring-4 focus:ring-primary-500/10 transition-all">
                
                <!-- CLEAR BUTTON (X) -->
                <button *ngIf="searchQuery().length > 0" 
                        (click)="clearSearch(); mobileSearchInput.focus()"
                        class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-white/5 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all active:scale-90"
                        title="Limpiar búsqueda">
                  <span class="material-icons-outlined text-lg">close</span>
                </button>
             </div>
          </div>

          <!-- SEARCH RESULTS (MOBILE - EXPANDED) -->
          <div *ngIf="showSuggestions() && searchQuery().length > 0" 
               class="flex-1 px-4 py-8 bg-gray-50/50 dark:bg-white/5 animate-slide-up relative z-20">
            
            <!-- Products -->
            <div *ngIf="suggestions().length > 0" class="mb-8">
              <p class="text-[10px] font-black uppercase tracking-widest text-muted px-2 mb-4">Productos sugeridos</p>
              <div class="space-y-3">
                <button *ngFor="let p of suggestions()" (click)="selectSuggestion(p); isMobileMenuOpen.set(false)"
                        class="w-full flex items-center gap-4 p-4 rounded-3xl bg-white dark:bg-gray-950 border border-transparent hover:border-primary-500/30 hover:shadow-xl transition-all text-left group">
                  <div class="w-14 h-14 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-subtle overflow-hidden flex-shrink-0 transition-transform group-hover:scale-110">
                    <img [src]="resolveUrl(p.imageUrl)" class="w-full h-full object-contain">
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-black text-main dark:text-white truncate">{{ p.name }}</p>
                    <p class="text-xs font-bold text-primary-600 dark:text-primary-400 mt-1">{{ p.price | currency }}</p>
                  </div>
                  <span class="material-icons-outlined text-gray-300 dark:text-gray-700 text-lg opacity-0 group-hover:opacity-100 transition-all">chevron_right</span>
                </button>
              </div>
            </div>

            <!-- Categories -->
            <div *ngIf="matchedCategories().length > 0" class="mb-8">
               <p class="text-[10px] font-black uppercase tracking-widest text-muted px-2 mb-4">Explorar Categorías</p>
               <div class="flex flex-wrap gap-2 px-1">
                 <button *ngFor="let cat of matchedCategories()" (click)="selectCategorySuggestion(cat); isMobileMenuOpen.set(false)"
                         class="px-4 py-2.5 rounded-2xl bg-white dark:bg-gray-950 border border-subtle text-xs font-black text-main dark:text-gray-300 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-all shadow-sm">
                   {{ cat }}
                 </button>
               </div>
            </div>

            <!-- Brands -->
            <div *ngIf="matchedBrands().length > 0">
               <p class="text-[10px] font-black uppercase tracking-widest text-muted px-2 mb-4">Marcas Relacionadas</p>
               <div class="flex flex-wrap gap-2 px-1">
                 <button *ngFor="let b of matchedBrands()" (click)="selectBrandSuggestion(b); isMobileMenuOpen.set(false)"
                         class="px-4 py-2.5 rounded-2xl bg-white dark:bg-gray-950 border border-subtle text-xs font-black text-main dark:text-gray-300 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-all shadow-sm">
                   {{ b }}
                 </button>
               </div>
            </div>

            <!-- No results -->
            <div *ngIf="suggestions().length === 0 && matchedCategories().length === 0 && matchedBrands().length === 0 && !isSearching()" 
                 class="py-16 flex flex-col items-center justify-center text-center">
              <div class="w-20 h-20 rounded-[2.5rem] bg-gray-100 dark:bg-gray-900 flex items-center justify-center mb-6">
                <span class="material-icons-outlined text-gray-300 dark:text-gray-700 text-5xl">search_off</span>
              </div>
              <p class="text-xs font-black text-muted uppercase tracking-widest">No encontramos lo que buscas</p>
              <p class="text-[10px] text-muted italic mt-2 opacity-60">Intenta con otros términos</p>
            </div>
          </div>

          <!-- NAV LINKS (HIDDEN WHEN SEARCHING) -->
          <nav *ngIf="!showSuggestions() || searchQuery().length === 0" class="flex-1 px-4 py-8 space-y-6">
             <!-- Section: Shop -->
             <div>
               <p class="text-[9px] font-black uppercase tracking-[0.3em] text-muted px-4 mb-3">Catálogo de Productos</p>
               <div class="space-y-1">
                 <a routerLink="/" [routerLinkActiveOptions]="{exact: true}" routerLinkActive="active" (click)="isMobileMenuOpen.set(false)" class="nav-link">
                    <span class="material-icons-outlined icon">storefront</span>
                    <span>Tienda Principal</span>
                 </a>
                 <a *ngIf="authService.isLoggedIn()" routerLink="/my-reservations" routerLinkActive="active" (click)="isMobileMenuOpen.set(false)" class="nav-link">
                    <span class="material-icons-outlined icon">receipt_long</span>
                    <span>Mis Reservas</span>
                 </a>
                 <a routerLink="/help-center" routerLinkActive="active" (click)="isMobileMenuOpen.set(false)" class="nav-link">
                    <span class="material-icons-outlined icon">help_outline</span>
                    <span>Ayuda y Soporte</span>
                 </a>
               </div>
             </div>

             <!-- Section: Panels (Dynamic) -->
             <div *ngIf="authService.isAdmin() || authService.isDeliverer()">
               <p class="text-[9px] font-black uppercase tracking-[0.3em] text-muted px-4 mb-3">Administración</p>
               <div class="space-y-1">
                 <a *ngIf="authService.isAdmin()" routerLink="/admin" (click)="isMobileMenuOpen.set(false)" class="nav-link !text-indigo-600 dark:!text-indigo-400">
                    <span class="material-icons-outlined icon">dashboard</span>
                    <span>Panel Admin</span>
                 </a>
                 <a *ngIf="authService.isDeliverer()" routerLink="/delivery/dashboard" (click)="isMobileMenuOpen.set(false)" class="nav-link !text-emerald-600 dark:!text-emerald-400">
                    <span class="material-icons-outlined icon">local_shipping</span>
                    <span>Panel Repartidor</span>
                 </a>
               </div>
             </div>

             <!-- Section: Account -->
             <div>
               <p class="text-[9px] font-black uppercase tracking-[0.3em] text-muted px-4 mb-3">Configuración</p>
               <div class="space-y-1">
                 <button (click)="authService.openProfile(); isMobileMenuOpen.set(false)" class="nav-link w-full text-left group">
                    <span class="material-icons-outlined icon text-slate-400 group-hover:text-primary-500 transition-colors">account_circle</span>
                    <span>Mi Perfil Personal</span>
                 </button>
               </div>
             </div>
          </nav>
        </div>

        <!-- FOOTER ACTIONS -->
        <div class="p-6 bg-slate-50/50 dark:bg-white/5 border-t border-subtle">
          <ng-container *ngIf="!authService.isLoggedIn()">
            <app-button
                    (click)="authService.openLogin(); isMobileMenuOpen.set(false)"
                    label="Iniciar Sesión"
                    [fullWidth]="true"
                    variant="primary"
                    class="shadow-lg shadow-primary-500/20">
            </app-button>
          </ng-container>
          <ng-container *ngIf="authService.isLoggedIn()">
            <app-button
                    (click)="authService.logout(); isMobileMenuOpen.set(false)"
                    label="Cerrar Sesión"
                    icon="logout"
                    variant="ghost"
                    [fullWidth]="true"
                    size="sm"
                    class="!text-rose-500 !bg-rose-500/10 dark:!bg-rose-500/20 !rounded-2xl font-black">
            </app-button>
          </ng-container>
        </div>
      </div>

      <!-- ═══ MAIN CONTENT ═══ -->
      <main class="flex-grow max-w-7xl mx-auto w-full px-4 md:px-8 py-2 md:py-4 animate-slide-up">
        <router-outlet></router-outlet>
      </main>

      <app-brand-info-modal />

      <!-- ═══ PREMIUM FOOTER ═══ -->
      <footer class="relative mt-20 pt-16 pb-8 border-t border-slate-200 dark:border-gray-800 bg-slate-50/80 dark:bg-gray-950/40 backdrop-blur-3xl overflow-hidden">
        
        <!-- Subtle Glow Effect -->
        <div class="absolute -bottom-24 -left-24 w-64 h-64 bg-primary-500/10 dark:bg-primary-500/5 blur-[100px] rounded-full pointer-events-none"></div>
        <div class="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none"></div>

        <div class="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
            
            <!-- Brand Section -->
            <div class="md:col-span-4 space-y-6">
              <div class="flex items-center gap-4 group cursor-default">
                <ng-container *ngIf="appSettingsService.effectiveLogoUrl(); else noLogoFooter">
                  <div class="w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 p-2 shadow-xl border border-white/20 dark:border-gray-800 transition-transform group-hover:scale-110">
                    <img [src]="appSettingsService.effectiveLogoUrl()" class="w-full h-full object-contain">
                  </div>
                </ng-container>
                <ng-template #noLogoFooter>
                  <div class="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl text-white flex-shrink-0 shadow-lg bg-gradient-to-br from-primary-600 to-indigo-600 relative overflow-hidden group-hover:scale-110 transition-transform">
                    <div class="absolute inset-0 bg-white/10"></div>
                    <span class="relative z-10">{{ (settings()?.storeName || 'B').charAt(0).toUpperCase() }}</span>
                  </div>
                </ng-template>
                <div class="flex flex-col">
                  <h3 class="text-2xl font-black brand-font brand-gradient-text tracking-tight">{{ settings()?.storeName || 'BelMarket' }}</h3>
                  <span class="text-[10px] font-black uppercase tracking-[0.3em] opacity-70 -mt-1">{{ settings()?.tagline ?? 'Elegancia & Calidad' }}</span>
                </div>
              </div>
              
              <p class="text-sm text-muted leading-relaxed font-medium max-w-sm opacity-80">
                {{ settings()?.footerText || 'Tu destino exclusivo para locionería original, tecnología de vanguardia y productos premium. Redescubriendo la experiencia de compra digital.' }}
              </p>

              <!-- Premium Social Links -->
              <div class="flex items-center gap-3">
                <a *ngIf="settings()?.instagramUrl" [href]="settings()?.instagramUrl!" target="_blank" 
                   class="w-10 h-10 rounded-xl bg-white/50 dark:bg-gray-900 flex items-center justify-center text-pink-500 shadow-lg shadow-gray-200/20 backdrop-blur-md border border-white/40 dark:border-gray-800 hover:bg-pink-500 hover:text-white hover:-translate-y-1 transition-all duration-300 group"
                   title="Instagram">
                  <svg class="w-5 h-5 transition-transform group-hover:scale-110" fill="currentColor" viewBox="0 0 24 24">
                    <path fill-rule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.783.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clip-rule="evenodd" />
                  </svg>
                </a>
                <a *ngIf="settings()?.facebookUrl" [href]="settings()?.facebookUrl!" target="_blank" 
                   class="w-10 h-10 rounded-xl bg-white/50 dark:bg-gray-900 flex items-center justify-center text-blue-600 shadow-lg shadow-gray-200/20 backdrop-blur-md border border-white/40 dark:border-gray-800 hover:bg-blue-600 hover:text-white hover:-translate-y-1 transition-all duration-300 group"
                   title="Facebook">
                  <svg class="w-6 h-6 transition-transform group-hover:scale-110" fill="currentColor" viewBox="0 0 24 24">
                    <path fill-rule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clip-rule="evenodd" />
                  </svg>
                </a>
              </div>
            </div>

            <!-- Quick Links -->
            <div class="md:col-span-3">
              <h4 class="text-xs font-black uppercase tracking-[0.25em] text-slate-800 dark:text-white mb-8 relative inline-block">
                Navegación
                <span class="absolute -bottom-2 left-0 w-8 h-1 bg-primary-500 rounded-full"></span>
              </h4>
              <ul class="space-y-4">
                <li>
                  <a routerLink="/" class="text-sm font-bold text-muted hover:text-primary-600 dark:hover:text-primary-400 transition-all flex items-center gap-3 group/link">
                    <span class="w-1.5 h-1.5 rounded-full bg-primary-500/20 group-hover/link:bg-primary-500 transition-colors"></span>
                    Catálogo Shop
                  </a>
                </li>
                <li>
                  <a routerLink="/help-center" class="text-sm font-bold text-muted hover:text-primary-600 dark:hover:text-primary-400 transition-all flex items-center gap-3 group/link">
                    <span class="w-1.5 h-1.5 rounded-full bg-primary-500/20 group-hover/link:bg-primary-500 transition-colors"></span>
                    Centro de Ayuda
                  </a>
                </li>
                <li *ngIf="authService.isLoggedIn()">
                  <a (click)="authService.openProfile()" class="cursor-pointer text-sm font-bold text-muted hover:text-primary-600 dark:hover:text-primary-400 transition-all flex items-center gap-3 group/link">
                    <span class="w-1.5 h-1.5 rounded-full bg-primary-500/20 group-hover/link:bg-primary-500 transition-colors"></span>
                    Mi Perfil
                  </a>
                </li>
                <li *ngIf="authService.isLoggedIn()">
                  <a routerLink="/my-reservations" class="text-sm font-bold text-muted hover:text-primary-600 dark:hover:text-primary-400 transition-all flex items-center gap-3 group/link">
                    <span class="w-1.5 h-1.5 rounded-full bg-primary-500/20 group-hover/link:bg-primary-500 transition-colors"></span>
                    Mis Reservas
                  </a>
                </li>
                <li *ngIf="authService.isLoggedIn() && offerService.activeOfferCount() > 0">
                  <a (click)="offerService.openModal()" class="cursor-pointer text-sm font-bold text-rose-500 hover:text-rose-600 transition-all flex items-center gap-3 group/link">
                    <span class="w-1.5 h-1.5 rounded-full bg-rose-500/20 group-hover/link:bg-rose-500 transition-colors"></span>
                    Ofertas Exclusivas
                  </a>
                </li>
                <li *ngIf="authService.isAdmin()">
                  <a routerLink="/admin" class="text-sm font-black text-indigo-500 hover:text-indigo-600 transition-all flex items-center gap-3 group/link">
                    <span class="w-1.5 h-1.5 rounded-full bg-indigo-500/20 group-hover/link:bg-indigo-500 transition-colors"></span>
                    Panel Administrativo
                  </a>
                </li>
                <li>
                  <a (click)="showAdModal.set(true)" class="cursor-pointer text-sm font-black text-primary-500 hover:text-primary-600 transition-all flex items-center gap-3 group/link">
                    <span class="w-1.5 h-1.5 rounded-full bg-primary-500/20 group-hover/link:bg-primary-500 transition-colors"></span>
                    Anuncia Aquí (Pauta)
                  </a>
                </li>
              </ul>
            </div>

            <!-- Contact Section -->
            <div class="md:col-span-5 space-y-6">
              <h4 class="text-xs font-black uppercase tracking-[0.25em] text-slate-800 dark:text-white mb-8 relative inline-block">
                Contacto Directo
                <span class="absolute -bottom-2 left-0 w-8 h-1 bg-emerald-500 rounded-full"></span>
              </h4>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- Address Card -->
                <div *ngIf="settings()?.address" class="group p-4 rounded-2xl bg-white dark:bg-gray-900/40 border border-slate-200 dark:border-gray-800 hover:shadow-xl hover:shadow-primary-500/5 hover:border-primary-500/20 transition-all duration-500 shadow-sm">
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-500 flex items-center justify-center">
                      <span class="material-icons-outlined text-xl">location_on</span>
                    </div>
                    <div class="min-w-0">
                      <p class="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 mb-0.5">Visítanos</p>
                      <p class="text-[11px] font-bold text-main dark:text-gray-300 truncate">{{ settings()?.address }}</p>
                    </div>
                  </div>
                </div>

                <!-- Email Card -->
                <a *ngIf="settings()?.contactEmail" [href]="'mailto:' + settings()?.contactEmail" 
                   class="group p-4 rounded-2xl bg-white dark:bg-gray-900/40 border border-slate-200 dark:border-gray-800 hover:shadow-xl hover:shadow-orange-500/5 hover:border-orange-500/20 transition-all duration-500 shadow-sm">
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span class="material-icons-outlined text-xl">alternate_email</span>
                    </div>
                    <div class="min-w-0">
                      <p class="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 mb-0.5">Escríbenos</p>
                      <p class="text-[11px] font-bold text-main dark:text-gray-300 truncate">{{ settings()?.contactEmail }}</p>
                    </div>
                  </div>
                </a>

                <!-- WhatsApp Card -->
                <a *ngIf="settings()?.whatsappNumber" [href]="'https://wa.me/' + settings()?.whatsappNumber" target="_blank"
                   class="group p-4 rounded-2xl bg-white dark:bg-gray-900/40 border border-slate-200 dark:border-gray-800 hover:shadow-xl hover:shadow-emerald-500/5 hover:border-emerald-500/20 transition-all duration-500 shadow-sm sm:col-span-2">
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span class="material-icons-outlined text-xl">chat</span>
                    </div>
                    <div class="flex-1">
                      <div class="flex justify-between items-center pr-2">
                        <div>
                          <p class="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-gray-500 mb-0.5">WhatsApp Directo</p>
                          <p class="text-[12px] font-bold text-main dark:text-gray-300">{{ settings()?.contactPhone || ('+' + settings()?.whatsappNumber) }}</p>
                        </div>
                        <span class="text-[10px] font-black text-emerald-500 uppercase tracking-widest group-hover:translate-x-1 transition-transform">Chatea con nosotros →</span>
                      </div>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>

          <!-- Bottom Copyright Bar -->
          <div class="pt-8 border-t border-slate-200 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-6">
            <div class="flex items-center gap-6">
              <span class="text-[10px] font-black text-slate-500 dark:text-gray-400 uppercase tracking-[0.25em]">
                &copy; {{ currentYear }} {{ settings()?.storeName || 'BelMarket' }} &bull; {{ settings()?.copyrightText || 'Tu mercado en línea' }}
              </span>
            </div>
            
            <div class="flex items-center gap-4 md:gap-8 text-slate-500 dark:text-gray-400">
              <button (click)="authService.showPrivacyModal.set(true)" class="text-[9px] font-black uppercase tracking-[0.2em] hover:text-primary-500 dark:hover:text-primary-400 transition-all duration-300">
                Políticas de Privacidad
              </button>
              <div class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-gray-800"></div>
              <button (click)="authService.showTermsModal.set(true)" class="text-[9px] font-black uppercase tracking-[0.2em] hover:text-primary-500 dark:hover:text-primary-400 transition-all duration-300">
                Términos y Condiciones
              </button>
            </div>
          </div>
        </div>
      </footer>
      
      
      <!-- Floating WhatsApp Support -->
      <app-floating-support></app-floating-support>
      
      <!-- Shared Modals -->
      <app-auth-modal></app-auth-modal>
      <app-offer-modal></app-offer-modal>
      <!-- Ad Acquisition Modal -->
      <app-ad-acquisition-modal [show]="showAdModal" (closed)="showAdModal.set(false)"></app-ad-acquisition-modal>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/icon?family=Material+Icons+Outlined');
    :host { display: block; }
    .glass-card {
      background: rgba(255, 250, 244, 0.85);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(249, 115, 22, 0.18);
    }
    :host-context(.dark) .glass-card {
      background: rgba(15, 23, 42, 0.8) !important;
      border: 1px solid rgba(255, 255, 255, 0.08) !important;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.5) !important;
    }
    .border-subtle {
      border: 1px solid rgba(249, 115, 22, 0.20);
    }
    :host-context(.dark) .border-subtle {
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
    }
    input::placeholder {
      color: #78716c; /* stone-500: warmer and darker for visibility on cream bg */
    }
    :host-context(.dark) input::placeholder {
      color: #6b7280;
    }
    :host-context(.dark) .text-main, :host-context(.dark) .text-gray-900 {
      color: #f8fafc !important;
    }
    :host-context(.dark) .text-muted, :host-context(.dark) .text-gray-700, :host-context(.dark) .text-gray-500 {
      color: #94a3b8 !important;
    }
    :host-context(.dark) .hover\:bg-gray-100:hover {
      background-color: rgba(30, 41, 59, 0.5) !important;
    }
    .animate-slide-up {
      animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes slide-up {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { 
      background: rgba(0,0,0,0.1); 
      border-radius: 10px; 
    }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { 
      background: rgba(255,255,255,0.1); 
    }
    .brand-gradient-text {
      background: var(--brand-gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    /* MATCH DASHBOARD STYLES */
    .mobile-profile-card {
      background: linear-gradient(to bottom, rgba(79, 70, 229, 0.03), transparent);
    }
    .dark .mobile-profile-card {
      background: linear-gradient(to bottom, rgba(255, 255, 255, 0.02), transparent);
    }
    
    .nav-link {
      @apply flex items-center gap-3 px-4 py-3 rounded-2xl text-[13px] font-bold text-slate-600 dark:text-gray-300 transition-all duration-300;
    }
    .nav-link:hover {
      @apply bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400;
    }
    .nav-link.active {
      @apply bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 font-black shadow-sm;
    }
    .nav-link .icon {
      @apply text-[20px] opacity-60 transition-transform duration-300;
    }
    .nav-link:hover .icon {
      @apply opacity-100 scale-110;
    }
  `]
})
export class ClientLayoutComponent implements OnInit {
  authService: AuthService = inject(AuthService);
  reservationService: ReservationService = inject(ReservationService);
  themeService: ThemeService = inject(ThemeService);
  utilsService: UtilsService = inject(UtilsService);
  notificationService: NotificationService = inject(NotificationService);
  productService: ProductService = inject(ProductService);
  offerService: OfferService = inject(OfferService);
  private confirmService = inject(ConfirmService);
  public appSettingsService: AppSettingsService = inject(AppSettingsService);
  seoService: SeoService = inject(SeoService);
  router: Router = inject(Router);

  isCartMenuOpen = signal(false);
  isNotificationMenuOpen = signal(false);
  isUserMenuOpen = signal(false);
  isMobileMenuOpen = signal(false);
  showAdModal = signal(false);
  currentYear = new Date().getFullYear();

  // Settings
  settings = this.appSettingsService.settings;

  // Search Logic
  searchQuery = signal('');
  suggestions = signal<Product[]>([]);
  allCategories = signal<string[]>([]);
  allBrands = signal<string[]>([]);
  matchedCategories = signal<string[]>([]);
  matchedBrands = signal<string[]>([]);
  isSearching = signal(false);
  showSuggestions = signal(false);
  myReservationsCount = signal(0);
  isNotificationSidebarOpen = signal(false);
  isCartSidebarOpen = signal(false);
  private searchSubject = new Subject<string>();

  notifications = this.notificationService.clientNotifications;
  unreadCount = this.notificationService.clientUnreadCount;
  recentNotifications = computed(() => this.notifications().slice(0, 10));

  loadUserReservationsCount() {
    this.reservationService.getMyReservations().subscribe({
      next: (res) => this.myReservationsCount.set(res.length),
      error: () => {}
    });
  }

  isOffline = signal(!navigator.onLine);

  @HostListener('window:offline')
  setOffline() {
    this.isOffline.set(true);
  }

  @HostListener('window:online')
  setOnline() {
    this.isOffline.set(false);
  }

  constructor() {
    this.appSettingsService.getSettings().subscribe();
    effect(() => {
      if (this.authService.currentUser()) {
        this.notificationService.loadNotifications();
        this.loadUserReservationsCount();
        
        // Disparar recordatorio de carrito si tiene items y no se ha enviado uno recientemente
        setTimeout(() => {
          const cartItems = this.reservationService.cartItems();
          if (cartItems.length > 0) {
            const reminderSent = sessionStorage.getItem('cartReminderSent');
            if (!reminderSent) {
              this.notificationService.sendCartReminder(cartItems[0].productName || 'productos');
              sessionStorage.setItem('cartReminderSent', 'true');
            }
          }
        }, 1500); // Dar un pequeño margen para que los datos carguen bien
      }
    }, { allowSignalWrites: true });

    // SEO Dynamic Update
    effect(() => {
      const settings = this.appSettingsService.settings();
      if (settings) {
        this.seoService.updateSeoTags(settings);
      }
    });

    // Initialize search subscription
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(query => {
        this.isSearching.set(true);
        // Local filtering for categories/brands
        const term = query.toLowerCase().trim();
        if (term.length >= 2) {
          this.matchedCategories.set(this.allCategories().filter(c => c.toLowerCase().includes(term)).slice(0, 3));
          this.matchedBrands.set(this.allBrands().filter(b => b.toLowerCase().includes(term)).slice(0, 3));
        } else {
          this.matchedCategories.set([]);
          this.matchedBrands.set([]);
        }
      }),
      switchMap(query => {
        if (!query || query.length < 1) {
          this.suggestions.set([]);
          this.matchedCategories.set([]);
          this.matchedBrands.set([]);
          this.showSuggestions.set(false);
          this.isSearching.set(false);
          return of(null);
        }
        return this.productService.searchProducts(query, undefined, undefined, undefined, undefined, 0, 6).pipe(
          finalize(() => this.isSearching.set(false))
        );
      })
    ).subscribe(res => {
      if (res) {
        this.suggestions.set(res.content);
        this.showSuggestions.set(this.searchQuery().length >= 1);
      }
    });
  }

  ngOnInit(): void {
    this.offerService.getActiveOffers().subscribe();
    this.loadSearchBaseData();
  }

  loadSearchBaseData() {
    this.productService.getCategories().subscribe(res => this.allCategories.set(res));
    this.productService.getBrands().subscribe(res => this.allBrands.set(res));
  }

  onNotificationClick(n: any) {
    if (!n.read) {
      this.notificationService.markAsRead(n.id);
    }

    this.isNotificationMenuOpen.set(false);

    // 1. Use backend link if available
    let link: string | null = n.link || null;

    // 2. Normalize legacy links: /products/slug → /product/slug
    if (link && link.startsWith('/products/')) {
      link = '/product/' + link.substring('/products/'.length);
    }

    // 3. Fallback: infer link from notification content when link is missing
    if (!link) {
      const combined = (n.title + ' ' + n.description).toLowerCase();
      const icon = (n.icon || '') as string;
      const idMatch = combined.match(/(?:#|reserva|pedido)\s*([a-z0-9-]+)/i);
      const ref = idMatch ? idMatch[1].toUpperCase() : null;

      if (combined.includes('pedido') || combined.includes('reserva') || ['event_note', 'receipt_long'].includes(icon)) {
        link = ref ? `/my-reservations?ref=${ref}` : '/my-reservations';
      } else if (combined.includes('perfil') || combined.includes('clave') || ['lock', 'verified', 'security'].includes(icon)) {
        link = '/profile';
      } else {
        link = '/';
      }
    }

    // 4. Navigate
    if (link && link.startsWith('/')) {
      const [path, query] = link.split('?');
      const queryParams: any = {};
      if (query) {
        query.split('&').forEach((p: string) => {
          const [k, v] = p.split('=');
          if (k) queryParams[k] = v;
        });
      }
      this.router.navigate([path], { queryParams });
    } else if (link) {
      window.location.href = link;
    }
  }

  toggleCartMenu(event: Event) {
    event.stopPropagation();
    this.isCartMenuOpen.update(v => !v);
    this.isUserMenuOpen.set(false);
    this.isNotificationMenuOpen.set(false);
  }

  toggleNotificationMenu(event: Event) {
    event.stopPropagation();
    
    // Si se está abriendo el menú, recargar las notificaciones
    if (!this.isNotificationMenuOpen()) {
      this.notificationService.loadNotifications();
    }
    
    this.isNotificationMenuOpen.update(v => !v);
    this.isUserMenuOpen.set(false);
    this.isCartMenuOpen.set(false);
  }

  toggleUserMenu(event: Event) {
    event.stopPropagation();
    this.isUserMenuOpen.update(v => !v);
    this.isCartMenuOpen.set(false);
    this.isNotificationMenuOpen.set(false);
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen.update(v => !v);
    if (this.isMobileMenuOpen()) {
      this.isUserMenuOpen.set(false);
      this.isCartMenuOpen.set(false);
      this.isNotificationMenuOpen.set(false);
      this.isNotificationSidebarOpen.set(false);
      this.isCartSidebarOpen.set(false);
      this.showSuggestions.set(false);
    }
  }

  toggleNotificationSidebar(event: Event) {
    event.stopPropagation();
    this.notificationService.loadNotifications();
    this.isNotificationSidebarOpen.update(v => !v);
    if (this.isNotificationSidebarOpen()) {
      this.isCartSidebarOpen.set(false);
      this.isMobileMenuOpen.set(false);
      this.isUserMenuOpen.set(false);
    }
  }

  toggleCartSidebar(event: Event) {
    event.stopPropagation();
    this.isCartSidebarOpen.update(v => !v);
    if (this.isCartSidebarOpen()) {
      this.isNotificationSidebarOpen.set(false);
      this.isMobileMenuOpen.set(false);
      this.isUserMenuOpen.set(false);
    }
  }

  onNotificationSidebarClick(notif: any) {
    this.onNotificationClick(notif);
    this.isNotificationSidebarOpen.set(false);
  }

  // Intelligent Search Actions
  onSearchInput(event: any) {
    const val = event.target.value;
    this.searchQuery.set(val);
    this.searchSubject.next(val);
    if (!val) {
      this.suggestions.set([]);
      this.showSuggestions.set(false);
    } else {
      this.showSuggestions.set(true);
    }
  }

  clearSearch() {
    this.searchQuery.set('');
    this.suggestions.set([]);
    this.showSuggestions.set(false);
    this.searchSubject.next('');
  }

  selectSuggestion(product: any) {
    this.showSuggestions.set(false);
    this.searchQuery.set('');
    if (product.slug) {
      this.router.navigate(['/product', product.slug]);
    } else {
      this.router.navigate(['/product-id', product.id]);
    }
  }

  selectCategorySuggestion(cat: string) {
    this.showSuggestions.set(false);
    this.searchQuery.set('');
    this.router.navigate(['/'], { queryParams: { category: cat } });
  }

  selectBrandSuggestion(brand: string) {
    this.showSuggestions.set(false);
    this.searchQuery.set('');
    this.router.navigate(['/'], { queryParams: { brand: brand } });
  }

  executeFullSearch() {
    const q = this.searchQuery().trim();
    if (q) {
      this.showSuggestions.set(false);
      this.router.navigate(['/'], { queryParams: { q } });
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu-container')) {
      this.isUserMenuOpen.set(false);
    }
    if (!target.closest('.cart-menu-container')) {
      this.isCartMenuOpen.set(false);
    }
    if (!target.closest('.notification-menu-container')) {
      this.isNotificationMenuOpen.set(false);
    }
    if (!target.closest('.search-container')) {
      this.showSuggestions.set(false);
    }
    
    // Sidebars logic
    if (this.isNotificationSidebarOpen() && !target.closest('.notification-sidebar')) {
      // isNotificationSidebarOpen already has backdrop click, but keeping consistency
    }
  }

  @HostListener('window:resize')
  onResize() {
    // Close mobile menu on desktop resize
    if (window.innerWidth >= 768) {
      this.isMobileMenuOpen.set(false);
      this.isNotificationSidebarOpen.set(false);
      this.isCartSidebarOpen.set(false);
    }
  }

  resolveUrl(url: string | undefined): string {
    return this.utilsService.resolveImageUrl(url);
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  getCategoryStyles(category: string) {
    switch (category) {
      case 'SUCCESS':  return { accent: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', gradient: 'linear-gradient(135deg, #10b981, #059669)' };
      case 'WARNING':  return { accent: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' };
      case 'ERROR':    return { accent: '#f43f5e', bg: 'rgba(244, 63, 94, 0.1)', gradient: 'linear-gradient(135deg, #f43f5e, #e11d48)' };
      case 'SECURITY': return { accent: '#dc2626', bg: 'rgba(220, 38, 38, 0.1)', gradient: 'linear-gradient(135deg, #dc2626, #b91c1c)' };
      case 'ORDER':    return { accent: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)', gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)' };
      case 'PROMO':    return { accent: '#d946ef', bg: 'rgba(217, 70, 239, 0.1)', gradient: 'linear-gradient(135deg, #d946ef, #c026d3)' };
      default:         return { accent: '#64748b', bg: 'rgba(100, 116, 139, 0.1)', gradient: 'linear-gradient(135deg, #64748b, #475569)' };
    }
  }

  getCategoryLabel(category: string): string {
    switch (category) {
      case 'SUCCESS': return 'Éxito';
      case 'WARNING': return 'Aviso';
      case 'ERROR': return 'Error';
      case 'SECURITY': return 'Seguridad';
      case 'ORDER': return 'Tu Pedido';
      case 'PROMO': return 'Promoción';
      default: return 'Notificación';
    }
  }

  clearCart() {
    this.reservationService.clearCart();
    this.isCartMenuOpen.set(false);
  }

  async clearCartWithConfirm() {
    const confirmed = await this.confirmService.confirm({
      title: '¿Vaciar Carrito?',
      message: '¿Estás seguro de que deseas eliminar todos los productos de tu carrito? Esta acción no se puede deshacer.',
      confirmText: 'Sí, vaciar',
      cancelText: 'Mantener productos',
      isDanger: true
    });

    if (confirmed) {
      this.clearCart();
    }
  }
}
