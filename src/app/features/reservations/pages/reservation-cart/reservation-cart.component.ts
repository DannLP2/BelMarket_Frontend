import { Component, inject, signal, OnInit, computed, effect, DestroyRef } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AppSettingsService } from '../../../../core/services/app-settings.service';
import { BannerService, BannerDto } from '../../../../core/services/banner.service';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { UtilsService } from '../../../../core/services/utils.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { AddressService } from '../../../../core/services/address.service';
import { AuthService } from '../../../../core/services/auth.service';
import { GamificationService } from '../../../../core/services/gamification.service';
import { RecentlyViewedService } from '../../../../core/services/recently-viewed.service';
import { OtpService } from '../../../../core/services/otp.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Address } from '../../../../models/user.model';
import { DeliveryMethod } from '../../../../models/reservation.model';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppProductCardComponent } from '../../../../shared/components/app-product-card/app-product-card.component';
import { AppEmptyStateComponent } from '../../../../shared/components/app-empty-state/app-empty-state.component';
import { ImgFallbackDirective } from '../../../../shared/directives/img-fallback.directive';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { AppPriceComponent } from '../../../../shared/components/app-price/app-price.component';

import { AddressModalComponent } from '../../../../shared/components/address-modal/address-modal.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';

import { AppExternalAdsComponent } from '../../../../shared/components/app-external-ads/app-external-ads.component';
@Component({
  selector: 'app-reservation-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, AppButtonComponent, AppProductCardComponent, ImgFallbackDirective, AddressModalComponent, ScrollRevealDirective, AppEmptyStateComponent, AppExternalAdsComponent, AppCurrencyPipe, AppPriceComponent],
  styles: [`
    @keyframes slideInUp {
      from { opacity: 0; transform: translateY(24px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes floatBasket {
      0%, 100% { transform: translateY(0px); }
      50%       { transform: translateY(-10px); }
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }
    @keyframes toastIn {
      from { opacity: 0; transform: translateY(20px) scale(.96); }
      to   { opacity: 1; transform: translateY(0)   scale(1);    }
    }

    @keyframes overlayIn {
      from { opacity: 0; backdrop-filter: blur(0px); }
      to { opacity: 1; backdrop-filter: blur(8px); }
    }
    @keyframes modalPop {
      0% { opacity: 0; transform: scale(0.9) translateY(20px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes scaleUp {
      0% { transform: scale(0); }
      60% { transform: scale(1.1); }
      100% { transform: scale(1); }
    }
    @keyframes checkDraw {
      0% { opacity: 0; transform: scale(0.5) rotate(-45deg); }
      100% { opacity: 1; transform: scale(1) rotate(0deg); }
    }
    @keyframes pulse-red-glow {
      0%, 100% { border-color: #ef4444; box-shadow: 0 0 15px rgba(239, 68, 68, 0.4); }
      50% { border-color: #fca5a5; box-shadow: 0 0 5px rgba(239, 68, 68, 0.1); }
    }
    @keyframes pulse-amber-glow {
      0%, 100% { border-color: #f59e0b; box-shadow: 0 0 15px rgba(245, 158, 11, 0.4); }
      50% { border-color: #fcd34d; box-shadow: 0 0 5px rgba(245, 158, 11, 0.1); }
    }

    .cart-item { animation: slideInUp .35s ease both; }
    .empty-state { animation: fadeIn .5s ease; }
    .float-icon  { animation: floatBasket 3s ease-in-out infinite; }
    .spin-icon   { animation: spin .9s linear infinite; }
    .toast-enter { animation: toastIn .3s cubic-bezier(.34,1.56,.64,1) both; }
    
    .animate-overlay-in { animation: overlayIn .4s ease-out forwards; }
    .animate-modal-pop { animation: modalPop .5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
    .animate-scale-up { animation: scaleUp .6s cubic-bezier(0.34, 1.56, 0.64, 1) .1s both; }
    .animate-check { animation: checkDraw .4s cubic-bezier(0.34, 1.56, 0.64, 1) .3s both; }
    .animate-pulse-red { animation: pulse-red-glow 1.5s infinite ease-in-out; }
    .animate-pulse-amber { animation: pulse-amber-glow 1.5s infinite ease-in-out; }

    /* Item card */
    .item-card {
      transition: all .3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .item-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px -10px rgba(99, 102, 241, 0.15);
      border-color: #6366f1;
    }

    /* Quantity stepper */
    .qty-btn {
      width: 32px; height: 32px;
      display: flex; align-items: center; justify-content: center;
      border-radius: 10px;
      transition: all .2s;
      cursor: pointer; border: none;
    }
    .qty-btn:hover:not(:disabled) { transform: scale(1.1); }
    .qty-btn:active:not(:disabled) { transform: scale(.9);   }

    /* Delete btn */
    .del-btn { transition: all .2s; }
    .del-btn:hover { color: #ef4444; transform: scale(1.15) rotate(-5deg); }

    /* Toast */
    .toast-success { background: linear-gradient(135deg,#059669,#10b981); }
    .toast-error   { background: linear-gradient(135deg,#dc2626,#ef4444); }

    .special-price-badge {
      display: flex;
      align-items: center;
      gap: 3px;
      padding: 3px 8px;
      border-radius: 10px;
      background: linear-gradient(135deg, #f59e0b, #ea580c);
      color: white;
      font-size: 8px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      box-shadow: 0 4px 10px rgba(234, 88, 12, 0.2);
    }

    :host { display: block; background: transparent; }
  `],
  template: `
    <!-- ── Page wrapper ──────────────────────────────────── -->
    
    <!-- ── Animated Success Overlay ──────────────────────────────────── -->
    <div *ngIf="showSuccessOverlay()" class="fixed inset-0 z-[200] flex items-center justify-center bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm animate-overlay-in">
      <div class="bg-white dark:bg-gray-900 rounded-[3rem] p-10 md:p-14 flex flex-col items-center justify-center shadow-2xl animate-modal-pop border border-gray-100 dark:border-gray-800 max-w-sm mx-4 text-center">
        
        <!-- Animated Circle and Check -->
        <div class="relative w-32 h-32 mb-6">
          <div class="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping" style="animation-duration: 2s;"></div>
          <div class="absolute inset-0 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/40 animate-scale-up">
             <span class="material-icons-outlined text-6xl animate-check font-black">check</span>
          </div>
        </div>
        
        <h2 class="text-3xl font-black text-gray-900 dark:text-white mt-2 mb-2 tracking-tight">¡Reserva Exitosa!</h2>
        <p class="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">Tu pedido ha sido registrado. Estamos preparando todo para ti.</p>
        
        <!-- Small redirecting text -->
        <div class="mt-8 flex items-center gap-2 text-primary-500">
          <span class="material-icons-outlined text-sm spin-icon">sync</span>
          <span class="text-xs font-bold uppercase tracking-widest">Redirigiendo...</span>
        </div>
      </div>
    </div>

    <div class="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-10 animate-fade-in">
      
      <!-- ═══ STEP INDICATOR ═══ -->
      <div appScrollReveal revealClass="reveal-visible" class="reveal-up flex items-center justify-center max-w-xl mx-auto mb-10">
        <div class="flex items-center w-full relative">
          <!-- Step 1: Cart -->
          <div class="flex flex-col items-center z-10 transition-all duration-500"
               [class.opacity-100]="reservationService.cartItems().length > 0"
               [class.opacity-50]="reservationService.cartItems().length === 0">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500"
                 [ngClass]="reservationService.cartItems().length > 0 ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'">
              <span class="material-icons-outlined text-sm">shopping_cart</span>
            </div>
            <span class="text-[9px] font-black uppercase tracking-widest mt-2.5 transition-colors"
                  [class.text-primary-600]="reservationService.cartItems().length > 0"
                  [class.text-gray-500]="reservationService.cartItems().length === 0">Carrito</span>
          </div>

          <!-- Separator 1 -->
          <div class="flex-1 h-[1px] mx-2 -mt-5 transition-colors duration-500"
               [class.bg-primary-500]="isShippingReady()"
               [class.bg-gray-200]="!isShippingReady()"
               [class.dark:bg-gray-800]="!isShippingReady()"></div>

          <!-- Step 2: Shipping -->
          <div (click)="reservationService.cartItems().length > 0 ? openAddressManager() : null" 
               class="flex flex-col items-center z-10 transition-all duration-500"
               [ngClass]="reservationService.cartItems().length > 0 ? 'cursor-pointer' : ''"
               [class.opacity-100]="isShippingReady()"
               [class.opacity-40]="!isShippingReady()">
            <div class="w-10 h-10 rounded-xl transition-all duration-500 flex items-center justify-center"
                 [class.bg-primary-600]="isShippingReady()" [class.text-white]="isShippingReady()" [class.shadow-lg]="isShippingReady()"
                 [class.bg-gray-100]="!isShippingReady()" [class.dark:bg-gray-800]="!isShippingReady()" [class.text-gray-500]="!isShippingReady()">
              <span class="material-icons-outlined text-sm">{{ isShippingReady() ? 'check_circle' : 'location_on' }}</span>
            </div>
            <span class="text-[9px] font-black uppercase tracking-widest mt-2.5"
                  [class.text-primary-600]="isShippingReady()"
                  [class.text-gray-500]="!isShippingReady()">Envío</span>
          </div>

          <!-- Separator 2 -->
          <div class="flex-1 h-[1px] mx-2 -mt-5 transition-colors duration-500"
               [class.bg-primary-500]="false"
               [class.bg-gray-200]="true"
               [class.dark:bg-gray-800]="true"></div>

          <!-- Step 3: Success -->
          <div class="flex flex-col items-center z-10 opacity-40">
            <div class="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-500 flex items-center justify-center">
              <span class="material-icons-outlined text-sm">verified</span>
            </div>
            <span class="text-[9px] font-black uppercase tracking-widest mt-2.5 text-gray-500">Éxito</span>
          </div>
        </div>
      </div>

      <div class="relative">
        <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <!-- ── Main Items Column ── -->
          <div [class.lg:col-span-8]="reservationService.cartItems().length > 0"
               [class.lg:col-span-12]="reservationService.cartItems().length === 0"
               class="space-y-6">
            
            <!-- Header Hero -->
            <div appScrollReveal revealClass="reveal-visible" class="reveal-up flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
              <div class="space-y-1">
                <h1 class="text-2xl md:text-3xl lg:text-4xl font-black text-gray-900 dark:text-white brand-font tracking-tight uppercase">
                  Tu <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-amber-500">Bolsa</span>
                </h1>
                <p class="mt-2 text-gray-500 dark:text-gray-400 text-sm md:text-base font-medium">
                  Revisa tu selección premium antes de procesar el envío.
                </p>
              </div>
              <app-button
                *ngIf="reservationService.cartItems().length > 0"
                (click)="clearAll()"
                label="Vaciar Bolsa"
                icon="delete_sweep"
                variant="ghost"
                size="xs"
                rounded="xl"
                class="!text-rose-500 hover:!bg-rose-500/10 self-start md:self-auto">
              </app-button>
            </div>

            <!-- ── Premium Empty State (Global) ── -->
            <app-empty-state
              *ngIf="reservationService.cartItems().length === 0"
              class="block mt-10"
              icon="shopping_cart_checkout"
              title="Tu bolsa está vacía"
              description="Parece que aún no has encontrado ese producto perfecto. ¡Explora nuestro catálogo exclusivo y estrena algo increíble hoy!"
              [showAction]="true"
              actionLabel="Ir al Catálogo"
              actionLink="/"
              actionVariant="indigo">
            </app-empty-state>

            <!-- ── Unified Shop Bag Container ── -->
            <div *ngIf="reservationService.cartItems().length > 0" 
                 appScrollReveal revealClass="reveal-visible" 
                 class="reveal-up bg-white/70 dark:bg-gray-900/40 backdrop-blur-2xl rounded-[2.5rem] border border-white/60 dark:border-gray-800 shadow-2xl shadow-gray-200/40 dark:shadow-none overflow-hidden">
              
              <!-- Cart Header -->
              <div class="px-6 md:px-8 py-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/30 dark:bg-gray-800/20">
                <div class="flex items-center gap-3">
                   <div class="w-8 h-8 rounded-lg bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-primary-500">
                      <span class="material-icons-outlined text-sm">shopping_bag</span>
                   </div>
                   <h2 class="text-xs font-black uppercase tracking-[0.15em] text-gray-500">Artículos en tu pedido</h2>
                </div>
                <div class="flex items-center gap-2">
                   <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest hidden sm:inline">Total:</span>
                   <span class="px-4 py-1.5 bg-gray-950 text-white dark:bg-primary-600 text-[10px] font-black rounded-full shadow-lg shadow-black/10">
                    {{ reservationService.cartItems().length }} Productos
                  </span>
                </div>
              </div>

              <!-- Items List -->
              <div class="divide-y divide-gray-100/50 dark:divide-gray-800/50">
                <div *ngFor="let item of reservationService.cartItems(); let i = index"
                     class="group transition-all duration-300 hover:bg-primary-50/30 dark:hover:bg-primary-500/5 items-container"
                     [class.border-2]="item.highlightUpdate || item.isOutOfStock"
                     [class.border-rose-500]="item.highlightUpdate"
                     [class.border-amber-500]="item.isOutOfStock"
                     [class.animate-pulse-red]="item.highlightUpdate"
                     [class.animate-pulse-amber]="item.isOutOfStock">
                  <div class="flex flex-col sm:flex-row items-center gap-6 p-6 md:p-8" [class.opacity-60]="item.isOutOfStock">
                    
                    <!-- Product Image -->
                    <div class="relative flex-shrink-0 group/img cursor-pointer" [routerLink]="item.productSlug ? ['/product', item.productSlug] : ['/product/id', item.productId]">
                      <div class="w-24 h-24 md:w-32 md:h-32 rounded-[1.8rem] bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700 p-2 overflow-hidden transition-all duration-500 group-hover/img:scale-105 group-hover/img:shadow-2xl group-hover/img:border-primary-500/30">
                        <img [src]="resolveUrl(item.imageUrl)" appImgFallback class="w-full h-full object-cover rounded-[1.2rem]" [class.grayscale]="item.isOutOfStock">
                        
                        <!-- Quick View Overlay -->
                        <div class="absolute inset-2 flex items-center justify-center translate-y-2 opacity-0 group-hover/img:translate-y-0 group-hover/img:opacity-100 transition-all duration-300 pointer-events-none">
                           <div class="w-10 h-10 rounded-full bg-primary-600 text-white shadow-xl flex items-center justify-center">
                              <span class="material-icons-outlined text-sm">visibility</span>
                           </div>
                        </div>
                      </div>
                      <!-- Best Price Badge (Only if real saving) -->
                      <div *ngIf="item.priceModified && item.price < (item.originalPrice || item.price)" 
                           class="absolute -top-1 -right-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-[8px] font-black px-2 py-1 rounded-full shadow-lg ring-2 ring-white dark:ring-gray-900 animate-bounce-subtle">
                        MEJOR PRECIO
                      </div>

                      <!-- Offer Finished Badge -->
                      <div *ngIf="item.highlightUpdate" 
                           class="absolute -top-1 -right-1 bg-gray-500 text-white text-[8px] font-black px-2 py-1 rounded-full shadow-lg ring-2 ring-white dark:ring-gray-900 opacity-80">
                        OFERTA FINALIZADA
                      </div>
                    </div>
   
                    <!-- Info Center -->
                    <div class="flex-1 min-w-0 text-center sm:text-left h-full flex flex-col justify-center gap-1">
                      <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                         <span class="text-[8px] font-black uppercase tracking-widest text-primary-500 bg-primary-500/5 px-2 py-0.5 rounded-md border border-primary-500/10">Producto Verificado</span>
                      </div>
                      <h4 class="text-lg md:text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight truncate leading-tight transition-colors group-hover:text-primary-600 dark:group-hover:text-primary-400">
                        {{ item.productName }}
                      </h4>
                      
                      <div class="flex items-center justify-center sm:justify-start gap-4 mt-2">
                        <div class="flex flex-col">
                           <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Unitario</span>
                           <div [class.mt-3]="item.originalPrice && item.originalPrice > item.price">
                             <app-price 
                               [value]="item.price" 
                               [originalValue]="item.originalPrice"
                               size="md"
                               align="start">
                             </app-price>
                           </div>
                        </div>

                        <div class="w-px h-8 bg-gray-100 dark:bg-gray-800"></div>

                        <div class="flex flex-col">
                           <span class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Tu Subtotal</span>
                           <app-price [value]="item.price * item.quantity" size="lg" colorClass="text-primary-600 dark:text-primary-400 font-black" align="start"></app-price>
                        </div>
                      </div>

                      <!-- Offer Alert -->
                      <div *ngIf="item.offerInfo && item.quantity < (item.offerInfo.minQuantity || 1)" 
                           class="mt-4 p-2.5 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex items-center gap-3 max-w-fit mx-auto sm:ml-0 group/offer">
                        <div class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                        <p class="text-[9px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest">
                          Agrega <span class="font-black text-amber-600">{{ (item.offerInfo.minQuantity || 1) - item.quantity }} más</span> para activar oferta por volumen
                        </p>
                        <span class="material-icons-outlined text-[14px] text-amber-500 animate-bounce-subtle">trending_down</span>
                      </div>

                      <!-- Real-time Countdown Timer (Only if < 3 days) -->
                      <div *ngIf="item.offerInfo?.endDate && isExpiringSoon(item.offerInfo?.endDate)" 
                           class="mt-3 p-2.5 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-600/10 border border-orange-500/20 flex items-center gap-3 max-w-fit mx-auto sm:ml-0 overflow-hidden relative group/timer">
                        <div class="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-600 opacity-10 group-hover/timer:opacity-20 transition-opacity animate-pulse-slow"></div>
                        <span class="material-icons-outlined text-[16px] text-orange-600 dark:text-orange-400 animate-spin-slow">schedule</span>
                        <div class="flex flex-col">
                          <span class="text-[8px] font-black text-orange-800 dark:text-orange-300 uppercase tracking-tighter opacity-70">La oferta termina en</span>
                          <span class="text-[11px] font-black text-orange-600 dark:text-orange-400 tracking-wider font-mono">
                            {{ getRemainingTime(item.offerInfo?.endDate) }}
                          </span>
                        </div>
                      </div>
                    </div>
   
                    <!-- Actions Column -->
                    <div class="flex flex-col items-center sm:items-end gap-5 w-full sm:w-auto self-stretch justify-between">
                      <div class="flex flex-col items-center sm:items-end gap-1.5">
                         <span class="text-[9px] font-black uppercase tracking-widest text-gray-400 mr-2">Cantidad</span>
                        <div class="flex items-center bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-2xl p-1.5 shadow-sm ring-4 ring-gray-50 dark:ring-gray-800/30 gap-3">
                          <app-button (click)="decrease(item)" 
                                      icon="remove"
                                      variant="ghost"
                                      size="xs"
                                      shape="circle"
                                      [disabled]="item.quantity <= 1 || (item.stock || 0) <= 0"
                                      class="!bg-gray-50 dark:!bg-gray-800 hover:!bg-gray-100 transition-all opacity-100"
                                      [ngClass]="item.quantity <= 1 ? 'grayscale opacity-30 !cursor-not-allowed' : ''">
                          </app-button>
                          <span class="w-6 text-center text-sm font-black text-gray-900 dark:text-white" [class.opacity-30]="(item.stock || 0) <= 0">{{ item.quantity }}</span>
                          <app-button (click)="increase(item)" 
                                      icon="add"
                                      variant="ghost"
                                      size="xs"
                                      shape="circle"
                                      [disabled]="item.quantity >= (item.stock || 999) || (item.stock || 0) <= 0"
                                      class="!bg-gray-50 dark:!bg-gray-800 hover:!bg-gray-100 transition-all opacity-100"
                                      [ngClass]="item.quantity >= (item.stock || 999) || (item.stock || 0) <= 0 ? 'grayscale opacity-30 !cursor-not-allowed' : ''">
                          </app-button>
                        </div>
                      </div>

                      <div class="flex items-center gap-2">
                        <app-button (click)="remove(item.productId)" 
                                    label="Eliminar"
                                    icon="delete_outline"
                                    variant="ghost"
                                    size="xs"
                                    class="!text-gray-500 hover:!text-rose-500 hover:!bg-transparent dark:hover:!bg-transparent !px-4 !py-2 transition-colors">
                        </app-button>
                      </div>
                    </div>
                  </div>

                  <!-- Smart Recommendations Panel -->
                  <div *ngIf="item.isOutOfStock && item.relatedProducts && item.relatedProducts.length > 0" 
                       class="px-6 pb-8 animate-fade-in">
                    <div class="bg-amber-50/50 dark:bg-amber-900/10 rounded-2xl p-6 border border-amber-200/50 dark:border-amber-800/30">
                      <div class="flex items-center gap-3 mb-4">
                        <div class="p-2 bg-amber-100 dark:bg-amber-800/50 rounded-xl">
                          <i class="fas fa-lightbulb text-amber-600 dark:text-amber-400"></i>
                        </div>
                        <div>
                          <h4 class="text-sm font-bold text-amber-900 dark:text-amber-100">Alternativas Sugeridas</h4>
                          <p class="text-xs text-amber-700/70 dark:text-amber-400/70">Este producto se agotó, pero estas opciones son muy similares:</p>
                        </div>
                      </div>

                      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div *ngFor="let rec of item.relatedProducts" 
                             class="group/rec bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
                          <div class="flex gap-3 items-center">
                            <img [src]="resolveUrl(rec.imageUrl)" class="w-12 h-12 object-cover rounded-lg shadow-inner">
                            <div class="flex-1 min-w-0">
                              <p class="text-[10px] font-bold text-gray-900 dark:text-gray-100 truncate">{{rec.name}}</p>
                              <app-price [value]="rec.price" size="xs" align="start"></app-price>
                            </div>
                            <button (click)="replaceItem(item, rec)" 
                                    class="p-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-600 hover:text-white transition-colors duration-300">
                              <i class="fas fa-exchange-alt text-[10px]"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Cart Footer / Note -->
              <div class="p-6 bg-gray-50/50 dark:bg-gray-800/10 flex flex-col md:flex-row items-center justify-between gap-4">
                 <div class="flex items-center gap-3">
                    <span class="material-icons-outlined text-gray-400">info</span>
                    <p class="text-[10px] font-bold text-gray-500 dark:text-gray-400">Los artículos en tu bolsa se mantienen reservados temporalmente para ti.</p>
                 </div>
                 <div class="flex items-center gap-6">
                    <div class="flex flex-col items-end">
                       <span class="text-[10px] font-black uppercase tracking-widest text-gray-400">Subtotal Parcial</span>
                       <app-price [value]="subtotal()" size="lg" colorClass="text-gray-900 dark:text-white font-black" align="end"></app-price>
                    </div>
                 </div>
              </div>
            </div>


          </div>

          <!-- ── Floating Summary Card ── -->
          <div *ngIf="reservationService.cartItems().length > 0" appScrollReveal revealClass="reveal-visible" class="reveal-up lg:col-span-4 sticky top-28 space-y-5 z-[100]">
            <div class="bg-gray-950 rounded-[2.5rem] p-8 text-white shadow-2xl relative">
               <div class="absolute inset-0 rounded-[2.5rem] overflow-hidden pointer-events-none">
                 <div class="absolute -top-20 -right-20 w-48 h-48 bg-primary-600/10 blur-[80px]"></div>
               </div>

               <div class="relative z-10 space-y-6">
                 <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shadow-lg"><span class="material-icons-outlined text-sm">receipt_long</span></div>
                    <h3 class="text-xl font-black uppercase tracking-tight">Resumen</h3>
                 </div>

                 <!-- Calcs -->
                 <div class="space-y-3">
                   <div class="flex justify-between items-center text-xs">
                      <span class="font-bold text-gray-500">Subtotal</span>
                      <app-price [value]="subtotal()" size="sm" colorClass="text-white font-black" align="end"></app-price>
                   </div>
                   <div *ngIf="paymentMethod() !== 'STORE'" class="flex justify-between items-start text-xs pt-1">
                      <div class="flex flex-col">
                        <span class="font-bold text-gray-500">Envío Logístico</span>
                        <span *ngIf="shippingCalculationType() === 'DYNAMIC' && shippingDistance() !== null && shippingCost() !== 0" 
                              class="text-[8px] text-primary-500 font-black uppercase tracking-widest mt-0.5 bg-primary-500/10 px-1.5 py-0.5 rounded-md self-start">
                          {{ shippingDistance()! | number:'1.1-1' }} km detectados
                        </span>
                        <span *ngIf="shippingCalculationType() === 'FIXED' && shippingCost() !== null && shippingCost()! > 0" 
                              class="text-[8px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                          Tarifa Única Fija
                        </span>
                      </div>
                      <div class="flex flex-col items-end gap-1">
                        <div class="flex items-center gap-2">
                          <!-- Info Icon with Breakdown Tooltip (Unified with Product Detail) -->
                          <div *ngIf="shippingCost() !== 0 && shippingCalculationDetails() && shippingCalculationType() === 'DYNAMIC'" class="relative">
                            <button (click)="showShippingInfo.set(!showShippingInfo())" 
                                    class="w-5 h-5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-primary-400 flex items-center justify-center transition-all group">
                              <span class="material-icons-outlined text-xs">info</span>
                            </button>

                            <!-- Intelligent Tooltip (Receipt Style) -->
                            <div *ngIf="showShippingInfo()" 
                                 class="absolute top-full right-0 mt-3 w-72 sm:w-80 bg-slate-900 border border-white/10 rounded-[1.8rem] p-6 shadow-2xl z-[999] animate-modal-pop text-left overflow-hidden">
                                <div class="absolute -top-10 -right-10 w-32 h-32 bg-primary-500/10 blur-3xl"></div>
                                
                                <div class="relative space-y-4">
                                  <div class="flex items-center gap-3 border-b border-white/5 pb-3">
                                     <div class="w-8 h-8 rounded-xl bg-primary-600/20 text-primary-400 flex items-center justify-center">
                                        <span class="material-icons-outlined text-xs">analytics</span>
                                     </div>
                                     <h4 class="text-[10px] font-black uppercase tracking-widest text-white">Desglose de Envío</h4>
                                  </div>
                                  
                                  <div class="space-y-4">
                                    <div class="flex justify-between items-center text-[9px] pb-1 border-b border-white/5">
                                       <span class="font-bold text-gray-500 uppercase tracking-[0.2em]">Origen</span>
                                       <a [href]="storeGoogleMapsUrl()" target="_blank" 
                                          class="font-black text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1 group/link">
                                         Tienda BelMarket
                                         <span class="material-icons-outlined text-[10px] opacity-50 group-hover/link:opacity-100 group-hover/link:translate-x-0.5 transition-all">open_in_new</span>
                                       </a>
                                    </div>

                                    <!-- Distancia total -->
                                    <div class="flex justify-between items-center text-[9px] pb-1.5 border-b border-white/5">
                                       <span class="font-bold text-gray-500 uppercase tracking-[0.2em]">Distancia total</span>
                                       <span class="font-black text-white bg-primary-500/10 px-2 py-0.5 rounded-full">{{ shippingCalculationDetails()?.totalDist | number:'1.1-1' }} km</span>
                                    </div>
                                    
                                    <div class="space-y-2.5">
                                       <div class="flex justify-between items-center text-[10px]">
                                          <div class="flex flex-col">
                                             <span class="font-bold text-gray-400">Tarifa Base</span>
                                             <span class="text-[7px] text-gray-600 uppercase">Envíos de 0 a {{ shippingCalculationDetails()?.baseDist }}km</span>
                                          </div>
                                          <app-price [value]="(shippingCalculationDetails()?.baseCost || 0)" size="xs" colorClass="text-white font-black" align="end"></app-price>
                                       </div>
                                       
                                       <div *ngIf="shippingCalculationDetails()!.extraCost > 0" class="flex justify-between items-start text-[10px]">
                                          <div class="flex flex-col">
                                             <span class="font-bold text-gray-400">Recargo Distancia</span>
                                             <span class="text-[8px] text-primary-500 font-extrabold uppercase mt-0.5">+ {{ shippingCalculationDetails()?.extraKm | number:'1.1-1' }} km adicionales</span>
                                          </div>
                                          <app-price [value]="(shippingCalculationDetails()?.extraCost || 0)" size="xs" colorClass="text-white font-black" align="end"></app-price>
                                       </div>
                                    </div>
                                    
                                    <div class="h-px bg-white/10 w-full my-3 border-dashed border-t"></div>
                                    
                                    <div class="flex flex-col pt-1 gap-1">
                                       <span class="text-[10px] font-black uppercase tracking-widest text-primary-400">Total Envío</span>
                                       <div class="flex flex-col items-end">
                                          <app-price *ngIf="shippingCost() !== 0" [value]="shippingCalculationDetails()?.totalCost || 0" size="lg" colorClass="text-white font-black" align="end" class="self-end"></app-price>
                                          <span *ngIf="shippingCost() === 0" class="text-sm font-black text-emerald-400 uppercase">Gratis</span>
                                          <span *ngIf="shippingCost() === 0" class="text-[9px] text-gray-500 font-bold line-through mt-0.5">
                                             {{ (shippingCalculationDetails()?.totalCost || 0) | appCurrency }}
                                          </span>
                                       </div>
                                    </div>
                                  </div>
                                </div>

                                <!-- Close Action (For mobile/simplicity) -->
                                <button (click)="showShippingInfo.set(false)" 
                                        class="w-full mt-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[9px] font-black uppercase tracking-widest text-gray-400 transition-all">
                                   Entendido
                                </button>
                            </div>

                            <!-- Overlay to close on click outside -->
                            <div *ngIf="showShippingInfo()" 
                                 (click)="showShippingInfo.set(false)" 
                                 class="fixed inset-0 z-[998] bg-transparent">
                            </div>
                          </div>

                          <span *ngIf="shippingCost() === 0" class="text-[9px] font-black bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-md uppercase tracking-widest shadow-sm ring-1 ring-emerald-500/30 ring-inset">Gratis</span>
                          <span *ngIf="shippingCost() !== 0" class="font-black">
                            <span *ngIf="shippingCost() === null" class="text-[10px] font-black text-amber-500 animate-pulse uppercase tracking-tighter">
                              {{ selectedAddress() ? 'Esperando coordenadas...' : 'Selecciona una dirección' }}
                            </span>
                            <app-price *ngIf="shippingCost() !== null" [value]="shippingCost()!" size="sm" colorClass="text-white font-black" align="end"></app-price>
                          </span>
                        </div>
                        <p *ngIf="shippingCalculationType() === 'DYNAMIC' && shippingCost() === null && selectedAddress() && !selectedAddress()?.latitude" 
                           class="text-[7px] font-black text-rose-400 uppercase text-right leading-none max-w-[120px]">
                           Esta dirección no tiene coordenadas. Por favor, edítala o usa el mapa.
                        </p>
                      </div>
                   </div>
                   <div *ngIf="reservationService.taxEnabled()" class="flex justify-between items-center text-xs">
                      <span class="font-bold text-gray-500">IVA ({{ reservationService.taxRate() }}%)</span>
                      <app-price [value]="reservationService.taxAmount()" size="sm" colorClass="text-white font-black" align="end"></app-price>
                   </div>
                   <div *ngIf="paymentMethod() !== 'STORE'" class="pt-1" [class.pb-1]="amountToFreeShipping() > 0" [class.-mb-3]="amountToFreeShipping() === 0">
                     <div class="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                        <div class="h-full bg-gradient-to-r from-primary-500 to-indigo-500 transition-all duration-[1s]" [style.width.%]="freeShippingProgress()"></div>
                     </div>
                     <p *ngIf="amountToFreeShipping() > 0" class="text-[8px] font-bold text-gray-500 mt-1.5 text-center flex items-center justify-center gap-1">Faltan <app-price [value]="amountToFreeShipping()" size="xs" colorClass="text-gray-400 font-black"></app-price> para envío gratis</p>
                     
                     <!-- Free Shipping Met Goal -->
                     <div *ngIf="amountToFreeShipping() === 0" class="mt-2 flex flex-col items-center justify-center bg-emerald-500/10 py-1.5 px-3 rounded-xl border border-emerald-500/20 shadow-inner">
                        <div class="flex items-center justify-center gap-1.5 text-[9px] font-black text-emerald-400">
                           <span class="material-icons-outlined text-[12px]">local_shipping</span>
                           <span>¡Completaste la meta de envío gratis!</span>
                        </div>
                        <div class="flex items-center justify-center gap-1 mt-0.5 text-[8px] font-bold text-emerald-500/70">
                           Valor alcanzado: <app-price [value]="reservationService.shippingThreshold()" size="xs" colorClass="text-emerald-500 font-black"></app-price>
                        </div>
                     </div>
                   </div>
                 </div>

                  <div class="h-px bg-white/10 w-full"></div>

                  <!-- Grand Total -->
                 <div>
                    <span class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-500 mb-1 block">Total Final</span>
                    <app-price [value]="grandTotal()" size="xl" colorClass="text-white font-black" align="start"></app-price>
                 </div>

                 <!-- Address Selector -->
                 <div *ngIf="paymentMethod() !== 'STORE'" class="space-y-3">
                    <div class="flex items-center justify-between pl-1">
                      <p class="text-[9px] font-black uppercase text-gray-500 tracking-widest">Entrega</p>
                      <app-button *ngIf="authService.isLoggedIn()" 
                                  (click)="addressModalView.set('add'); showAddressModal.set(true)"
                                  label="Nueva"
                                  icon="add_circle"
                                  variant="ghost"
                                  size="xxs"
                                  [noScale]="true"
                                  class="!text-primary-400 !p-0">
                      </app-button>
                    </div>

                    <div *ngIf="addresses().length > 0; else noAddresses" class="space-y-2 max-h-40 overflow-y-auto pr-1 flex flex-col gap-1.5 custom-scrollbar">
                       <label *ngFor="let addr of addresses()" class="flex items-center gap-3 p-3.5 rounded-[1.5rem] border transition-all cursor-pointer"
                              [ngClass]="selectedAddress()?.id === addr.id ? 'bg-primary-500/10 border-primary-500 shadow-md' : 'bg-white/5 border-white/5'">
                          <input type="radio" name="shippingAddress" [value]="addr" (change)="selectedAddress.set(addr)" [checked]="selectedAddress()?.id === addr.id" class="hidden">
                          <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
                               [ngClass]="selectedAddress()?.id === addr.id ? 'bg-primary-500 text-white' : 'bg-white/10 text-gray-500'">
                             <img *ngIf="addr.imageUrl" [src]="resolveUrl(addr.imageUrl)" appImgFallback class="w-full h-full object-cover">
                             <span *ngIf="!addr.imageUrl" class="material-icons-outlined text-lg">{{ addr.title.toLowerCase() === 'casa' ? 'home' : 'business' }}</span>
                          </div>
                          <div class="flex-1 min-w-0">
                             <h4 class="text-[10px] font-black uppercase tracking-tight" [class.text-primary-400]="selectedAddress()?.id === addr.id">{{ addr.title }}</h4>
                             <p class="text-[10px] font-bold text-white/90 truncate">{{ addr.street }}{{ addr.apartmentOffice ? ', ' + addr.apartmentOffice : '' }}</p>
                             <div class="flex items-center gap-2 mt-0.5">
                               <p *ngIf="addr.receiverName" class="text-[8px] font-black text-primary-400 truncate uppercase tracking-wider flex items-center gap-1">
                                 <span class="material-icons-outlined text-[10px]">person</span> {{ addr.receiverName }}
                               </p>
                               <p class="text-[8px] font-medium text-white/50 truncate uppercase tracking-wider">
                                 {{ addr.neighborhood ? addr.neighborhood + ' | ' : '' }}{{ addr.city }}{{ addr.department ? ', ' + addr.department : '' }}
                               </p>
                             </div>
                          </div>
                          <span *ngIf="selectedAddress()?.id === addr.id" class="material-icons-outlined text-primary-500 text-base">check_circle</span>
                       </label>
                    </div>
                    <ng-template #noAddresses>
                       <div class="p-4 rounded-[1.5rem] border border-dashed border-white/10 text-center space-y-3 bg-white/5">
                          <p class="text-[9px] font-bold text-gray-500 uppercase tracking-widest">No hay direcciones guardadas</p>
                          <app-button
                             (click)="addressModalView.set('add'); showAddressModal.set(true)"
                             label="Configurar ahora"
                             size="xs"
                             variant="white"
                             [fullWidth]="true"
                             class="!rounded-xl shadow-lg shadow-white/5 !text-gray-900">
                          </app-button>
                       </div>
                    </ng-template>
                 </div>

                 <!-- Delivery Notes -->
                 <div *ngIf="paymentMethod() !== 'STORE'" class="space-y-3 mb-6">
                   <div class="flex items-center gap-2 pl-1 mb-2">
                      <span class="material-icons-outlined text-gray-400 text-sm">edit_note</span>
                      <label class="text-[10px] font-black uppercase tracking-widest text-gray-400">Notas de Entrega (Opcional)</label>
                   </div>
                   <textarea 
                     [ngModel]="deliveryNotes()"
                     (ngModelChange)="deliveryNotes.set($event)"
                     placeholder="Ej: Portería 3, dejar con el guardia, casa de reja roja..."
                     class="w-full h-24 bg-white/5 border border-white/10 rounded-[1.8rem] p-5 text-xs text-white placeholder:text-gray-600 focus:border-primary-500 outline-none transition-all resize-none custom-scrollbar"
                   ></textarea>
                 </div>

                 <!-- Primary Action -->
                 <div class="pt-2 space-y-3">
                    <!-- Integrity Warning -->
                    <div *ngIf="hasOutOfStockItems()" 
                         class="flex items-center gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 animate-pulse">
                       <span class="material-icons-outlined text-rose-500 text-lg">error_outline</span>
                       <p class="text-[9px] font-black uppercase tracking-widest text-rose-500 leading-tight">
                         Tienes productos agotados. <br>
                         <span class="text-[7px] opacity-70">Elimínalos o busca un reemplazo para continuar.</span>
                       </p>
                    </div>

                    <app-button
                      *ngIf="authService.isLoggedIn()"
                      (click)="checkout()"
                      [loading]="loading()"
                      [disabled]="!canCheckout() || loading()"
                      label="Confirmar Reserva"
                      icon="rocket_launch"
                      [fullWidth]="true"
                      class="!rounded-[1.8rem] shadow-xl shadow-primary-500/10"
                      [ngClass]="!canCheckout() ? 'grayscale opacity-50 cursor-not-allowed' : ''"
                      variant="primary"
                      size="md">
                    </app-button>

                    <app-button
                      *ngIf="!authService.isLoggedIn()"
                      (click)="authService.openLogin()"
                      label="Iniciar Sesión"
                      icon="login"
                      [fullWidth]="true"
                      variant="white"
                      class="!rounded-[1.8rem] !text-gray-950"
                      size="md">
                    </app-button>
                 </div>
               </div>
            </div>

            <!-- Alternate Methods & Security -->
            <div class="space-y-4">
              <div class="bg-white/60 dark:bg-gray-950 rounded-[2.5rem] p-6 border border-white/40 dark:border-gray-800 shadow-sm">
                 <div class="flex items-center gap-2 mb-4 px-1">
                    <span class="material-icons-outlined text-gray-400 text-sm">local_shipping</span>
                    <h4 class="text-[10px] font-black uppercase tracking-widest text-gray-500">Logística de Entrega</h4>
                 </div>
                 <div class="grid grid-cols-1 gap-3">
                    <label class="flex items-center gap-3.5 p-4 rounded-3xl border cursor-pointer transition-all group"
                           [ngClass]="paymentMethod() === 'ONLINE' ? 'bg-indigo-500/10 border-indigo-500 shadow-sm' : 'bg-transparent border-gray-100 dark:border-gray-800 hover:border-gray-200'">
                       <input type="radio" value="ONLINE" (change)="paymentMethod.set('ONLINE')" [checked]="paymentMethod() === 'ONLINE'" class="hidden">
                       <div class="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
                            [ngClass]="paymentMethod() === 'ONLINE' ? 'bg-indigo-500 text-white shadow-lg' : 'bg-indigo-500/10 text-indigo-500'">
                          <span class="material-icons-outlined text-base">credit_card</span>
                       </div>
                       <div class="flex-1">
                          <h4 class="text-xs font-black uppercase tracking-tight text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">Pago Online</h4>
                          <p class="text-[9px] font-bold text-gray-500">Envío Directo a tu Domicilio</p>
                       </div>
                       <div class="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
                            [ngClass]="paymentMethod() === 'ONLINE' ? 'border-primary-500 bg-primary-500' : 'border-gray-200 dark:border-gray-700'">
                          <span *ngIf="paymentMethod() === 'ONLINE'" class="material-icons-outlined text-white text-[12px]">check</span>
                       </div>
                    </label>
  
                    <label class="flex items-center gap-3.5 p-4 rounded-3xl border cursor-pointer transition-all group"
                           [ngClass]="paymentMethod() === 'STORE' ? 'bg-emerald-500/10 border-emerald-500 shadow-sm' : 'bg-transparent border-gray-100 dark:border-gray-800 hover:border-gray-200'">
                       <input type="radio" value="STORE" (change)="paymentMethod.set('STORE')" [checked]="paymentMethod() === 'STORE'" class="hidden">
                        <div class="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
                             [ngClass]="paymentMethod() === 'STORE' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-emerald-500/10 text-emerald-500'">
                          <span class="material-icons-outlined text-base">store</span>
                        </div>
                        <div class="flex-1">
                          <h4 class="text-xs font-black uppercase tracking-tight text-gray-900 dark:text-white group-hover:text-emerald-600 transition-colors">Recogida en Local</h4>
                          <p class="text-[9px] font-bold text-gray-500">Ahorra costos de envío</p>
                        </div>
                        <div class="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
                            [ngClass]="paymentMethod() === 'STORE' ? 'border-primary-500 bg-primary-500' : 'border-gray-200 dark:border-gray-700'">
                          <span *ngIf="paymentMethod() === 'STORE'" class="material-icons-outlined text-white text-[12px]">check</span>
                        </div>
                     </label>

                     <!-- Store Location Map (Visible when STORE is selected) -->
                     <div *ngIf="paymentMethod() === 'STORE'" class="mt-1 p-5 rounded-3xl bg-emerald-500/5 border border-emerald-500/20 shadow-inner overflow-hidden animate-fadeIn">
                       <h5 class="text-[11px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
                           <span class="material-icons-outlined text-sm">location_on</span>
                           Nuestra Ubicación
                       </h5>
                       <p class="text-[10px] font-bold text-gray-600 dark:text-gray-400 mb-3 ml-1">
                           {{ appSettingsService.settings()?.address || 'Ubicación local' }}
                       </p>
                       <div class="w-full h-48 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 relative z-0 shadow-lg border border-emerald-500/10">
                           <iframe *ngIf="safeMapUrl()"
                               [src]="safeMapUrl()"
                               width="100%" 
                               height="100%" 
                               style="border:0;" 
                               allowfullscreen="" 
                               loading="lazy" 
                               referrerpolicy="no-referrer-when-downgrade">
                           </iframe>
                           <div *ngIf="!safeMapUrl()" class="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-100 dark:bg-gray-800">
                               <span class="material-icons-outlined text-3xl mb-2 opacity-50">map</span>
                               <span class="text-[10px] font-black uppercase tracking-widest">Mapa no disponible</span>
                           </div>
                       </div>
                       <div class="mt-4 flex justify-center">
                           <a [href]="storeGoogleMapsUrl()" target="_blank" rel="noopener noreferrer"
                              class="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 text-xs font-bold rounded-xl transition-colors shadow-sm group">
                               <span class="material-icons-outlined text-[16px]">place</span>
                               Abrir en Maps
                               <span class="material-icons-outlined text-[14px] ml-1 opacity-50 group-hover:opacity-100 transition-opacity">open_in_new</span>
                           </a>
                       </div>
                     </div>
                  </div>
               </div>

               <!-- Security Badge -->
               <div class="flex items-center justify-center gap-3 px-6 py-4 rounded-[1.5rem] bg-gray-50 dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800">
                  <span class="material-icons-outlined text-emerald-500 text-lg">verified_user</span>
                  <div class="text-left">
                     <p class="text-[9px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-300">Reserva 100% Segura</p>
                     <p class="text-[8px] font-medium text-gray-400">Tus datos están protegidos con cifrado SSL</p>
                  </div>
               </div>
            </div>
           </div>
        </div>
      </div>

      <!-- External Targeted Ads -->
      <app-external-ads placement="CHECKOUT"></app-external-ads>

      <!-- ── Section: Recently Viewed (Premium full-width bottom layout) ── -->
      <div *ngIf="recentlyViewedService.recentlyViewed().length > 0" 
           appScrollReveal revealClass="reveal-visible"
           class="reveal-up mt-20 px-2 sm:px-0">
        <div class="glass-card rounded-[2.5rem] p-6 md:p-10 border-primary-500/10 dark:border-gray-800 shadow-xl shadow-primary-500/5">
          <div class="flex flex-col sm:flex-row items-center sm:items-end justify-between mb-8 px-2 gap-6 text-center sm:text-left">
            <div class="space-y-1 flex flex-col items-center sm:items-start">
              <h3 class="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight brand-font uppercase">
                Vistos <span class="brand-gradient-text">Recientemente</span>
              </h3>
              <p class="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 opacity-70">Continúa explorando tus favoritos</p>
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

             <!-- Skeletons -->
             <ng-container *ngIf="recentlyViewedService.recentlyViewed().length < 5">
               <div *ngFor="let i of [].constructor(5 - Math.min(5, recentlyViewedService.recentlyViewed().length))"
                    class="hidden md:flex flex-col h-full bg-gray-50/20 dark:bg-gray-800/5 rounded-[1.5rem] sm:rounded-[2.2rem] border-2 border-dashed border-gray-100 dark:border-gray-800/50 items-center justify-center p-8 opacity-40">
                  <div class="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-5 text-gray-300 dark:text-gray-700 shadow-inner">
                     <span class="material-icons-outlined text-3xl">visibility</span>
                  </div>
                  <div class="space-y-3 w-full">
                     <div class="h-2 bg-gray-100 dark:bg-gray-800 rounded-full w-2/3 mx-auto"></div>
                     <div class="h-2 bg-gray-100 dark:bg-gray-800 rounded-full w-1/3 mx-auto"></div>
                  </div>
               </div>
             </ng-container>
           </div>
        </div>
      </div>
      <!-- External Targeted Ads -->
      <div appScrollReveal revealClass="reveal-visible" class="reveal-up mt-12">
        <app-external-ads placement="CHECKOUT"></app-external-ads>
      </div>
    </div>

    <app-address-modal 
      [(show)]="showAddressModal" 
      [initialView]="addressModalView()"
      (addressAdded)="toastService.success('Dirección añadida correctamente')">
    </app-address-modal>
  `
})
export class ReservationCartComponent implements OnInit {
  public reservationService = inject(ReservationService);
  public authService = inject(AuthService);
  private addressService = inject(AddressService);
  private bannerService = inject(BannerService);
  private router = inject(Router);
  private utilsService = inject(UtilsService);
  private notificationService = inject(NotificationService);
  private gamificationService = inject(GamificationService);
  public recentlyViewedService = inject(RecentlyViewedService);
  private confirmService = inject(ConfirmService);
  public toastService = inject(ToastService);
  private destroyRef = inject(DestroyRef);
  public sanitizer = inject(DomSanitizer);
  public appSettingsService = inject(AppSettingsService);
  
  // Timer para ofertas
  public currentTime = signal<number>(Date.now());
  
  constructor() {
    // Motor de actualización de tiempo real (cada segundo)
    const intervalId = setInterval(() => {
      this.currentTime.set(Date.now());
    }, 1000);

    this.destroyRef.onDestroy(() => {
      clearInterval(intervalId);
    });
  }
  
  Math = Math;
  
  // Checkout flow: Address -> Confirm -> Reserva
  loading = signal(false);
  showSuccessOverlay = signal(false);
  paymentMethod = signal<'ONLINE' | 'STORE' | 'RESERVATION'>('ONLINE');
  deliveryNotes = signal('');

  // Use shared addresses from service
  addresses = this.addressService.addresses;
  selectedAddress = signal<Address | null>(null);

  // Quick Address Modal
  showAddressModal = signal(false);
  addressModalView = signal<'list' | 'add' | 'map'>('list');
  showShippingInfo = signal(false);

  storeGoogleMapsUrl = computed(() => {
    const s = this.appSettingsService.settings();
    return s?.storeLatitude && s?.storeLongitude 
      ? `https://www.google.com/maps/search/?api=1&query=${s.storeLatitude},${s.storeLongitude}`
      : 'https://maps.google.com';
  });

  safeMapUrl = computed<SafeResourceUrl | null>(() => {
    const s = this.appSettingsService.settings();
    if (!s) return null;
    if (s.storeLatitude && s.storeLongitude) {
       return this.sanitizer.bypassSecurityTrustResourceUrl(`https://maps.google.com/maps?q=${s.storeLatitude},${s.storeLongitude}&hl=es&z=16&output=embed`);
    } else if (s.address) {
       return this.sanitizer.bypassSecurityTrustResourceUrl(`https://maps.google.com/maps?q=${encodeURIComponent(s.address)}&hl=es&z=16&output=embed`);
    }
    return null;
  });

  isShippingReady = computed(() => {
    if (this.reservationService.cartItems().length === 0) return false;
    if (this.paymentMethod() === 'STORE') return true;
    return !!this.selectedAddress();
  });

  canCheckout = computed(() => {
    if (!this.isShippingReady()) return false;
    
    // ARMOR REINFORCEMENT: Check if ANY item is out of stock or has 0 quantity
    return !this.hasOutOfStockItems();
  });

  hasOutOfStockItems = computed(() => {
    return this.reservationService.cartItems().some(item => item.isOutOfStock || item.quantity <= 0);
  });

  openAddressManager() {
    this.addressModalView.set(this.addresses().length === 0 ? 'add' : 'list');
    this.showAddressModal.set(true);
  }

  // Effect to keep selectedAddress updated when addresses change
  private syncAddressEffect = effect(() => {
    const list = this.addresses();
    
    if (list.length === 0) {
      this.selectedAddress.set(null);
      return;
    }

    // Always favor the one marked as default/principal if it exists
    const def = list.find(a => a.isDefault);
    if (def) {
      this.selectedAddress.set(def);
      return;
    }

    // If no principal exists, but we had a selection that still exists, keep it
    const currentSelected = this.selectedAddress();
    if (currentSelected) {
      const stillExists = list.find(a => a.id === currentSelected.id);
      if (stillExists) {
        this.selectedAddress.set(stillExists); // Update with fresh data
        return;
      }
    }

    // Fallback to the first one available
    this.selectedAddress.set(list[0]);
  }, { allowSignalWrites: true });

  subtotal = computed(() => this.reservationService.cartTotal());
  
  shippingCost = computed(() => {
    if (this.reservationService.cartItems().length === 0) return 0;
    if (this.paymentMethod() === 'STORE') return 0;
    if (this.subtotal() >= this.reservationService.shippingThreshold()) return 0;

    const addr = this.selectedAddress();
    // Use the new live calculation method from the service
    return this.reservationService.calculateLiveShippingCost(addr?.latitude, addr?.longitude);
  });

  shippingDistance = computed(() => {
    const addr = this.selectedAddress();
    if (!addr || this.paymentMethod() === 'STORE') return null;
    return this.reservationService.calculateKilometers(addr.latitude, addr.longitude);
  });

  shippingCalculationType = computed(() => {
    const settings = this.reservationService['appSettingsService'].settings();
    return settings?.distanceShippingEnabled ? 'DYNAMIC' : 'FIXED';
  });

  shippingCalculationDetails = computed(() => {
    const s = this.reservationService['appSettingsService'].settings();
    const dist = this.shippingDistance() || 0;
    const baseDist = s?.baseDistanceKm || 0;
    const baseCost = s?.defaultShippingCost || 0;
    const costPerKm = s?.costPerKm || 0;
    
    if (this.paymentMethod() === 'STORE') return null;
    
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

  grandTotal = computed(() => {
    const ship = this.shippingCost();
    const finalShip = (!ship || ship === -1) ? 0 : ship;
    return this.subtotal() + finalShip + this.reservationService.taxAmount();
  });

  amountToFreeShipping = computed(() => {
    return Math.max(0, this.reservationService.shippingThreshold() - this.subtotal());
  });

  freeShippingProgress = computed(() => {
    return Math.min(100, (this.subtotal() / this.reservationService.shippingThreshold()) * 100);
  });

  ngOnInit() {
    if (this.authService.isLoggedIn()) {
      // Ensure addresses are loaded in the service
      this.addressService.loadAddresses();
    }
  }

  resolveUrl(url: string | undefined | null): string {
    return this.utilsService.resolveImageUrl(url);
  }

  calculateTotal() {
    return this.reservationService.cartItems().reduce((acc, item) => acc + (item.price * item.quantity), 0);
  }

  handleBannerClick(event: MouseEvent, banner: BannerDto) {
    if (banner.id) {
      this.bannerService.trackMetric(banner.id, 'CLICK').subscribe();
    }
  }

  isExternalLink(url?: string): boolean {
    return !!url && (url.startsWith('http') || url.startsWith('https'));
  }

  // Lógica de Cuenta Regresiva de Ofertas
  isExpiringSoon(endDate?: string): boolean {
    if (!endDate) return false;
    const end = new Date(endDate).getTime();
    const now = this.currentTime();
    const diff = end - now;
    return diff > 0; // Mostrar siempre que la oferta no haya expirado ya
  }

  getRemainingTime(endDate?: string): string {
    if (!endDate) return '';
    const end = new Date(endDate).getTime();
    const now = this.currentTime();
    const diff = end - now;

    if (diff <= 0) return '¡OFERTA FINALIZADA!';

    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((diff % (60 * 1000)) / 1000);

    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    parts.push(`${hours.toString().padStart(2, '0')}h`);
    parts.push(`${minutes.toString().padStart(2, '0')}m`);
    parts.push(`${seconds.toString().padStart(2, '0')}s`);

    return parts.join(' ');
  }

  increase(item: any) {
    try {
      this.reservationService.updateQuantity(item.productId, 1, item.stock || 999);
    } catch (e: any) {
      this.toastService.error(e.message);
    }
  }

  decrease(item: any) {
    try {
      this.reservationService.updateQuantity(item.productId, -1, item.stock || 999);
    } catch (e: any) {
      this.toastService.error(e.message);
    }
  }

  remove(productId: number) {
    this.reservationService.removeFromCart(productId);
    this.toastService.success('Producto eliminado del carrito');
  }

  replaceItem(oldItem: any, replacementProduct: any) {
    // 1. Eliminar el item agotado
    this.reservationService.removeFromCart(oldItem.productId);
    
    // 2. Mapear ProductDto a ReservationItem para el nuevo producto
    const newItem: any = {
      productId: replacementProduct.id,
      productName: replacementProduct.name,
      productSlug: replacementProduct.slug,
      imageUrl: replacementProduct.imageUrl,
      price: replacementProduct.discountedPrice || replacementProduct.price,
      originalPrice: replacementProduct.price,
      quantity: oldItem.quantity,
      stock: replacementProduct.stock,
      offerInfo: replacementProduct.activeOffer
    };

    // 3. Añadir el reemplazo con la misma cantidad
    this.reservationService.addToCart(newItem, replacementProduct.stock);
    
    this.toastService.success(`¡Sustituido con éxito por ${replacementProduct.name}!`);
  }

  async clearAll() {
    const confirmed = await this.confirmService.confirm({
      title: 'Vaciar Carrito',
      message: '¿Estás seguro de que deseas eliminar todos los productos de tu carrito? Esta acción no se puede deshacer.',
      confirmText: 'Sí, vaciar',
      cancelText: 'Mantener productos',
      isDanger: true
    });

    if (confirmed) {
      this.reservationService.clearCart();
    }
  }

  async checkout() {
    if (this.reservationService.cartItems().length === 0) return;

    // Check if shipping address is missing for non-store orders and user is logged in
    if (this.paymentMethod() !== 'STORE' && this.authService.isLoggedIn()) {
      if (this.addresses().length === 0) {
        this.toastService.error('Debes añadir al menos una dirección en tu perfil para envío.');
        this.openAddressManager();
        return;
      }
      if (!this.selectedAddress()) {
        this.toastService.error('Por favor, selecciona una dirección de envío.');
        this.openAddressManager();
        return;
      }

      // Confirm Address with User (only for delivery)
      const address = this.selectedAddress()!;
      const confirmed = await this.confirmService.confirm({
        title: '¿Confirmar Dirección?',
        subtitle: 'Verificación de Envío',
        message: 'Por favor, asegúrate de que tu dirección de entrega sea la correcta antes de continuar.',
        address: address,
        confirmText: 'Sí, es correcta',
        cancelText: 'No, cambiar'
      });

      if (!confirmed) return;
    }

    // Proceed with Reservation
    this.finalCheckoutProcess();
  }

  private finalCheckoutProcess() {
    let shippingAddressString = '';
    if (this.paymentMethod() !== 'STORE' && this.selectedAddress()) {
       const addr = this.selectedAddress()!;
       shippingAddressString = `${addr.title.toUpperCase()} - ${addr.street}`;
       if (addr.apartmentOffice) shippingAddressString += `, ${addr.apartmentOffice}`;
       if (addr.neighborhood) shippingAddressString += `, Barrio: ${addr.neighborhood}`;
       shippingAddressString += `, ${addr.city}`;
       if (addr.department) shippingAddressString += ` (${addr.department})`;
       if (addr.country) shippingAddressString += ` - ${addr.country}`;
       if (addr.reference) shippingAddressString += ` (Ref: ${addr.reference})`;
        if (addr.receiverName) shippingAddressString += ` - Recibe: ${addr.receiverName}`;
        if (addr.receiverPhone) shippingAddressString += ` - Telf: ${addr.receiverPhone}`;
    }

    this.loading.set(true);
    const addr = this.selectedAddress();
    const deliveryMethod: DeliveryMethod = this.paymentMethod() === 'STORE' ? 'PICKUP' : 'DELIVERY';
    
    this.reservationService.createReservation(
      deliveryMethod,
      shippingAddressString,
      addr?.latitude,
      addr?.longitude,
      addr?.neighborhood,
      addr?.receiverName,
      addr?.receiverPhone,
      this.deliveryNotes()
    ).subscribe({
      next: (reservation: any) => {
        if (this.paymentMethod() === 'ONLINE' && reservation.id) {
          this.reservationService.createPaymentPreference(reservation.id).subscribe({
            next: (url: string) => {
              this.reservationService.clearCart();
              window.location.href = url;
            },
            error: () => {
              this.loading.set(false);
              this.toastService.error('Error conectando con la pasarela de pago.');
            }
          });
        } else {
          this.loading.set(false);
          this.showSuccessOverlay.set(true); 
          this.gamificationService.celebrate();
          this.notificationService.loadNotifications();
          setTimeout(() => {
            this.reservationService.clearCart();
            this.router.navigate(['/my-reservations']);
          }, 2800);
        }
      },
      error: (err: any) => {
        this.loading.set(false);
        
        // Manejo específico de precio desactualizado (Toast Verde solicitado por el usuario)
        if (err.error?.message === 'PRECIO_DESACTUALIZADO') {
          // Ya manejado internamente por el servicio ahora, pero mantenemos por seguridad de UI
          return;
        }

        // Si el mensaje es de stock insuficiente, ignoramos aquí porque el servicio ya disparó las recomendaciones
        if (err.error?.message?.startsWith('STOCK_INSUFICIENTE:')) {
          this.loading.set(false);
          return;
        }

        this.toastService.error(err.error?.message || 'Ocurrió un error. Intenta de nuevo.');
      },
      complete: () => {
        this.loading.set(false);
      }
    });
  }
}
