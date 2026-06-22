import { Injectable, Inject, PLATFORM_ID, signal, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Product } from '../../models/product.model';
import { environment } from '../../../environments/environment';
import { catchError, of, map } from 'rxjs';

/**
 * Interface for the Backend Favorite DTO
 */
interface FavoriteDto {
  id: number;
  productId: number;
  product: Product;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
  private readonly STORAGE_KEY = 'belmarket_favorites';
  private apiUrl = `${environment.apiUrl}/api/favorites`;
  
  private isBrowser: boolean;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  // States
  public favorites = signal<Product[]>([]);
  public favoriteIds = signal<Set<number>>(new Set());
  public loading = signal<boolean>(false);

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    // Switch between local and remote storage based on Auth
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadRemoteFavorites();
      } else {
        this.loadLocalFavorites();
      }
    }, { allowSignalWrites: true });
  }

  /**
   * Toggles favorite state optimistically.
   * Handles both LocalStorage (guests) and API (users).
   */
  public toggleFavorite(product: Product) {
    const isFav = this.isFavorite(product.id);
    
    // 1. Optimistic Updates
    this.favoriteIds.update(ids => {
      const next = new Set(ids);
      if (isFav) next.delete(product.id);
      else next.add(product.id);
      return next;
    });

    this.favorites.update(list => {
      if (isFav) return list.filter(p => p.id !== product.id);
      return [product, ...list];
    });

    // 2. Persistent Save
    if (this.authService.isLoggedIn()) {
      this.http.post<FavoriteDto>(`${this.apiUrl}/toggle/${product.id}`, {}).pipe(
        catchError(() => {
          // Revert on error
          this.revertState(product, isFav);
          return of(null);
        })
      ).subscribe();
    } else {
      this.saveLocal();
    }
  }

  public isFavorite(productId: number): boolean {
    return this.favoriteIds().has(productId);
  }

  private loadLocalFavorites() {
    if (!this.isBrowser) return;
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const items = JSON.parse(stored) as Product[];
        this.favorites.set(items);
        this.favoriteIds.set(new Set(items.map(p => p.id)));
      }
    } catch (e) {
      console.warn('Could not load local favorites', e);
    }
  }

  private loadRemoteFavorites() {
    this.loading.set(true);
    this.http.get<any>(this.apiUrl).pipe(
      map(res => res.content as FavoriteDto[]),
      catchError(() => {
        this.loading.set(false);
        return of([]);
      })
    ).subscribe(favs => {
      const products = favs.map(f => f.product);
      
      // 🔄 Sync Logic: If we has local favorites, push them to backend
      const localStr = localStorage.getItem(this.STORAGE_KEY);
      if (localStr) {
        try {
          const localItems = JSON.parse(localStr) as Product[];
          const remoteIds = new Set(products.map(p => p.id));
          
          localItems.forEach(localProd => {
            if (!remoteIds.has(localProd.id)) {
              // Push to backend (Silent toggle)
              this.http.post(`${this.apiUrl}/toggle/${localProd.id}`, {}).subscribe();
              products.push(localProd);
            }
          });
          
          localStorage.removeItem(this.STORAGE_KEY);
        } catch (e) {
          console.error('Error syncing favorites', e);
        }
      }

      this.favorites.set(products);
      this.favoriteIds.set(new Set(products.map(p => p.id)));
      this.loading.set(false);
    });
  }

  private saveLocal() {
    if (!this.isBrowser) return;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.favorites()));
  }

  private revertState(product: Product, wasFavorite: boolean) {
     this.favoriteIds.update(ids => {
        const next = new Set(ids);
        if (wasFavorite) next.add(product.id);
        else next.delete(product.id);
        return next;
     });

     this.favorites.update(list => {
        if (wasFavorite) return [product, ...list];
        return list.filter(p => p.id !== product.id);
     });
  }

  /** Clears all favorites (local + remote if logged in). */
  public clearFavorites() {
    const ids = [...this.favoriteIds()];
    this.favorites.set([]);
    this.favoriteIds.set(new Set());

    if (this.isBrowser) {
      localStorage.removeItem(this.STORAGE_KEY);
    }

    if (this.authService.isLoggedIn()) {
      // Toggle off each one silently
      ids.forEach(id => {
        this.http.post(`${this.apiUrl}/toggle/${id}`, {}).pipe(catchError(() => of(null))).subscribe();
      });
    }
  }
}
