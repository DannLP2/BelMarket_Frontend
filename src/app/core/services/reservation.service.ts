import { Injectable, signal, computed, effect, PLATFORM_ID, Inject, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, forkJoin, map, of, catchError, throwError, EMPTY } from 'rxjs';
import { Reservation, ReservationItem, ReservationStatus, AdminStats, DeliveryMethod } from '../../models/reservation.model';
import { environment } from '../../../environments/environment';
import { AppSettingsService } from './app-settings.service';
import { ToastService } from './toast.service';
import { HttpContext } from '@angular/common/http';
import { SKIP_ERROR_TOAST } from '../interceptors/error.interceptor';
import { ProductService } from './product.service';
import { CurrencyService } from './currency.service';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private apiUrl = `${environment.apiUrl}/api/reservations`;

  private productService = inject(ProductService);
  private appSettingsService = inject(AppSettingsService);
  private toastService = inject(ToastService);
  
  cartItems = signal<ReservationItem[]>([]);
  cartTotal = computed(() => this.cartItems().reduce((acc, item) => acc + (item.price * item.quantity), 0));

  shippingThreshold = computed(() => this.appSettingsService.settings()?.freeShippingThreshold ?? 100000);
  shippingCost = computed(() => this.appSettingsService.settings()?.defaultShippingCost ?? 10000);

  private currencyService = inject(CurrencyService);
  
  taxEnabled = computed(() => this.appSettingsService.settings()?.taxEnabled ?? false);
  taxRate = computed(() => {
    const settings = this.appSettingsService.settings();
    const currency = this.currencyService.currentCurrencyCode();
    if (!settings || !settings.regionalTaxRates) return 0;
    return settings.regionalTaxRates[currency] ?? 0;
  });
  taxAmount = computed(() => {
    if (!this.taxEnabled()) return 0;
    return (this.cartTotal() * this.taxRate()) / 100;
  });

  // Real-time calculation logic for components
  calculateKilometers(lat?: number, lng?: number): number | null {
    const settings = this.appSettingsService.settings();
    if (!settings || !settings.storeLatitude || !settings.storeLongitude) return null;
    if (lat === undefined || lng === undefined || Math.abs(lat) < 0.1) return null;

    // Haversine Match with Backend
    const R = 6371; 
    const dLat = (lat - settings.storeLatitude) * Math.PI / 180;
    const dLon = (lng - settings.storeLongitude) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(settings.storeLatitude * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const directDist = R * c;
    
    // Apply road correction (35% same as backend)
    return directDist * 1.35;
  }

  calculateLiveShippingCost(lat?: number, lng?: number): number | null {
    const settings = this.appSettingsService.settings();
    if (!settings) return 0;
    
    const defaultCost = settings.defaultShippingCost || 0;
    
    // If distance pricing is DISABLED, return the fixed default cost immediately
    if (!settings.distanceShippingEnabled) {
      return defaultCost;
    }

    const distKm = this.calculateKilometers(lat, lng);
    
    // If distance pricing is ENABLED but no coordinates provided, return null (PENDING)
    if (distKm === null) {
      return null;
    }

    const baseDist = settings.baseDistanceKm || 0;
    const extraKmCost = settings.costPerKm || 0;

    if (distKm <= baseDist) {
      return defaultCost;
    } else {
      const extraKm = distKm - baseDist;
      return Math.round(defaultCost + (extraKm * extraKmCost));
    }
  }

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      const savedCart = localStorage.getItem('belmarket_cart');
      if (savedCart) {
        try {
          this.cartItems.set(JSON.parse(savedCart));
        } catch (e) {
          console.error('Error parsing saved cart', e);
        }
      }

      // Sync changes automatically whenever cartItems updates
      effect(() => {
        localStorage.setItem('belmarket_cart', JSON.stringify(this.cartItems()));
      });
    }
  }

  addToCart(item: ReservationItem, maxStock: number = 999) {
    const current = this.cartItems();
    const existingIndex = current.findIndex(i => i.productId === item.productId);
    const effectiveMaxStock = item.stock !== undefined ? Math.min(maxStock, item.stock) : maxStock;
    
    if (existingIndex !== -1) {
      const updatedItem = { ...current[existingIndex] };
      const totalWanted = updatedItem.quantity + item.quantity;
      
      if (totalWanted > effectiveMaxStock) {
        throw new Error(`Sólo hay ${effectiveMaxStock} unidades disponibles.`);
      }

      updatedItem.quantity = totalWanted;
      updatedItem.price = this.calculatePrice(updatedItem);
      updatedItem.priceModified = !!updatedItem.offerInfo && updatedItem.quantity >= (updatedItem.offerInfo.minQuantity || 1);
      
      const newList = [...current];
      newList[existingIndex] = updatedItem;
      this.cartItems.set(newList);
    } else {
      if (item.quantity > effectiveMaxStock) {
        throw new Error(`Sólo hay ${effectiveMaxStock} unidades disponibles.`);
      }
      const newItem = { ...item };
      newItem.price = this.calculatePrice(newItem);
      newItem.priceModified = !!newItem.offerInfo && newItem.quantity >= (newItem.offerInfo.minQuantity || 1);
      this.cartItems.set([...current, newItem]);
    }
  }

  updateQuantity(productId: number, delta: number, maxStock: number = 999) {
    const current = this.cartItems();
    const existingIndex = current.findIndex(i => i.productId === productId);
    if (existingIndex !== -1) {
      const item = { ...current[existingIndex] };
      const effectiveMaxStock = item.stock !== undefined ? Math.min(maxStock, item.stock) : maxStock;

      // ARMOR REINFORCEMENT: If stock is 0, quantity MUST stay at 0
      if (effectiveMaxStock <= 0) {
        item.quantity = 0;
        this.updateItemInCart(existingIndex, item);
        return;
      }

      const nextQty = item.quantity + delta;
      
      if (nextQty > effectiveMaxStock) {
        this.toastService.warning(`Límite de stock alcanzado (${effectiveMaxStock} unidades).`);
        return;
      }

      // Allow 0 as minimum to stay consistent with out-of-stock items
      item.quantity = Math.max(0, nextQty);
      item.price = this.calculatePrice(item);
      item.priceModified = !!item.offerInfo && item.quantity >= (item.offerInfo.minQuantity || 1);
      
      this.updateItemInCart(existingIndex, item);
    }
  }

  private updateItemInCart(index: number, item: ReservationItem) {
    const newList = [...this.cartItems()];
    newList[index] = item;
    this.cartItems.set(newList);
  }

  removeFromCart(productId: number) {
    this.cartItems.set(this.cartItems().filter(i => i.productId !== productId));
  }

  clearCart() {
    this.cartItems.set([]);
  }

  private calculatePrice(item: ReservationItem): number {
    const original = item.originalPrice || item.price;
    if (!item.offerInfo) return original;
    
    if (item.quantity >= (item.offerInfo.minQuantity || 1)) {
      if (item.offerInfo.discountType === 'PERCENTAGE') {
        return original - (original * item.offerInfo.discountValue / 100);
      } else {
        return Math.max(0, original - item.offerInfo.discountValue);
      }
    }
    return original;
  }

  createReservation(
    deliveryMethod: DeliveryMethod,
    shippingAddress?: string,
    latitude?: number,
    longitude?: number,
    neighborhood?: string,
    receiverName?: string,
    receiverPhone?: string,
    deliveryNotes?: string,
  ): Observable<Reservation> {
    const reservation: Partial<Reservation> = {
      items: this.cartItems(),
      status: ReservationStatus.PENDING,
      deliveryMethod: deliveryMethod,
      shippingAddress: shippingAddress,
      latitude: latitude,
      longitude: longitude,
      neighborhood: neighborhood,
      receiverName: receiverName,
      receiverPhone: receiverPhone,
      deliveryNotes: deliveryNotes,
      displayCurrency: this.currencyService.currentCurrencyCode(),
      total: this.cartItems().reduce((acc, item) => acc + (item.price * item.quantity), 0)
    };
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    
    return this.http.post<Reservation>(this.apiUrl, reservation, { context }).pipe(
      tap(() => this.clearCart()),
      catchError(err => {
        const errorMsg = err.error?.message || '';
        
        if (errorMsg.startsWith('STOCK_INSUFICIENTE:')) {
          const parts = errorMsg.split(':');
          const productId = parseInt(parts[1]);
          const productName = parts[2];

          this.refreshCartPrices().subscribe(() => {
            // Buscamos el item actualizado en el carrito para ver su nuevo stock
            const updatedItem = this.cartItems().find(i => i.productId === productId);
            const currentStock = updatedItem?.stock || 0;

            if (currentStock === 0) {
              // AGOTAMIENTO TOTAL: Mostrar alternativas
              this.productService.getRelatedProducts(productId, 3).subscribe({
                next: (recommendations) => {
                  if (!recommendations || recommendations.length === 0) {
                    this.productService.getPublicProducts(0, 3).subscribe(page => {
                      this.updateCartWithRecommendations(productId, productName, page.content);
                    });
                  } else {
                    this.updateCartWithRecommendations(productId, productName, recommendations);
                  }
                }
              });
            } else {
              // AGOTAMIENTO PARCIAL: El stock bajó pero aún hay algo (el ajuste ya lo hizo refreshCartPrices)
              this.toastService.warning(`¡Inventario ajustado! Solo podemos ofrecerte ${currentStock} unidades en este momento. Revisa tu total.`);
            }
          });
          return EMPTY; // Detener propagación
        }

        // Caso B: Precio Desactualizado -> Avisar éxito de refresco
        if (errorMsg === 'PRECIO_DESACTUALIZADO') {
          this.refreshCartPrices().subscribe(() => {
            this.toastService.success('¡Precios actualizados! Ya puedes confirmar tu reserva.');
          });
          return EMPTY; // Detener propagación
        }

        // Caso C: Otros errores -> Aviso rojo estándar
        this.toastService.error(err.error?.message || 'Error al procesar la reserva');
        return throwError(() => err);
      })
    );
  }

  refreshCartPrices(): Observable<void> {
    const items = this.cartItems();
    if (items.length === 0) return of(undefined);

    const requests = items.map(item => 
      this.http.get<any>(`${environment.apiUrl}/api/products/public/${item.productId}?t=${Date.now()}`).pipe(
        map(product => ({ item, product })),
        catchError(() => of({ item, product: null }))
      )
    );

    return forkJoin(requests).pipe(
      map(results => {
        const updatedItems = items.map(oldItem => {
          const res = results.find(r => r.item.productId === oldItem.productId);
          if (res && res.product) {
            const p = res.product;
            const newItem = { ...oldItem };
            const newPrice = p.discountedPrice || p.price;
            
            // Detectar si el precio subió (fin de oferta) para resaltar
            if (newPrice > oldItem.price) {
              newItem.highlightUpdate = true;
            } else {
              newItem.highlightUpdate = false;
            }

            // Sincronización absoluta con el estado del servidor
            if (p.activeOffer) {
              console.log(`[DEBUG] Offer for ${p.name}:`, p.activeOffer);
            }
            newItem.originalPrice = p.price;
            newItem.offerInfo = p.activeOffer;
            newItem.price = newPrice; 
            newItem.stock = p.stock;
            newItem.priceModified = !!p.activeOffer;

            // BLINDAJE: Si la cantidad en el carrito supera el stock real que acaba de llegar, bajamos la cantidad
            if (p.stock !== undefined && newItem.quantity > p.stock) {
              const adjustedQty = Math.max(0, p.stock);
              if (newItem.quantity !== adjustedQty) {
                 newItem.quantity = adjustedQty;
                 this.toastService.warning(`¡Ajuste de inventario! Solo quedan ${p.stock} unidades de ${p.productName}.`);
              }
            }
            
            return newItem;
          }
          return oldItem;
        });
        
        console.log('Cart Synchronization Complete:', updatedItems);
        this.cartItems.set(updatedItems);
      })
    );
  }

  private updateCartWithRecommendations(productId: number, productName: string, recommendations: any[]) {
    const currentItems = this.cartItems();
    const updatedItems = currentItems.map(item => {
      if (item.productId === productId) {
        return { 
          ...item, 
          isOutOfStock: true,
          relatedProducts: recommendations,
          stock: 0
        };
      }
      return item;
    });
    
    this.cartItems.set(updatedItems);
    this.toastService.warning(`¡Inventario agotado para ${productName}! Mira estas opciones similares.`);
  }

  getMyReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/my`);
  }

  getAllReservationsAdmin(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/admin`);
  }

  updateReservationStatus(id: number, status: ReservationStatus): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.apiUrl}/admin/${id}/status?status=${status}`, {});
  }


  updateReservation(id: number, reservation: Partial<Reservation>): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.apiUrl}/${id}`, reservation);
  }

  cancelReservation(id: number): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.apiUrl}/${id}/cancel`, {});
  }

  deleteAllCancelledReservations(): Observable<number> {
    return this.http.delete<number>(`${this.apiUrl}/admin/cancelled`);
  }

  downloadReservationPdf(id: number): Observable<Blob> {
    const currency = this.currencyService.currentCurrencyCode();
    return this.http.get(`${this.apiUrl}/${id}/pdf?currency=${currency}`, { responseType: 'blob' });
  }

  createPaymentPreference(reservationId: number): Observable<string> {
    return this.http.post(`${environment.apiUrl}/api/payments/create-preference?reservationId=${reservationId}`, {}, { responseType: 'text' });
  }

  checkUserPurchase(productId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/check-purchase/${productId}`);
  }

  getReservationItem(itemId: number): Observable<ReservationItem> {
    return this.http.get<ReservationItem>(`${this.apiUrl}/item/${itemId}`);
  }

  getAdminStats(year?: number): Observable<AdminStats> {
    const params = year ? `?year=${year}` : '';
    return this.http.get<AdminStats>(`${this.apiUrl}/admin/stats${params}`);
  }

  // Deliverer methods
  getAvailableDeliveryOrders(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/delivery/available`);
  }

  getAssignedDeliveryOrders(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/delivery/assigned`);
  }

  claimOrder(id: number): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.apiUrl}/delivery/${id}/claim`, {});
  }

  updateDeliveryStatus(id: number, status: string): Observable<Reservation> {
    return this.http.patch<Reservation>(`${this.apiUrl}/delivery/${id}/status?status=${status}`, {});
  }

  completeDeliveryOrder(id: number, code: string, image?: File): Observable<Reservation> {
    const formData = new FormData();
    formData.append('code', code);
    if (image) {
      formData.append('image', image);
    }
    return this.http.post<Reservation>(`${this.apiUrl}/delivery/${id}/complete`, formData);
  }
}
