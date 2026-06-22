import { Injectable, Inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Product } from '../../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class RecentlyViewedService {
  private readonly STORAGE_KEY = 'belmarket_recently_viewed';
  private readonly MAX_ITEMS = 5;
  private isBrowser: boolean;

  // Signal for reactive UI updates
  public recentlyViewed = signal<Product[]>([]);

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.loadFromStorage();
  }

  private loadFromStorage() {
    if (!this.isBrowser) return;
    
    try {
      const storedStr = localStorage.getItem(this.STORAGE_KEY);
      if (storedStr) {
        const items = JSON.parse(storedStr) as Product[];
        this.recentlyViewed.set(items);
      }
    } catch (e) {
      console.warn('Could not load recently viewed products', e);
    }
  }

  /**
   * Adds a product to the recently viewed list.
   * If it already exists, moves it to the front.
   */
  public addProduct(product: Product) {
    if (!this.isBrowser || !product.id) return;

    const currentItems = this.recentlyViewed();
    
    // Remove if already exists to push it to top
    const filteredItems = currentItems.filter(item => item.id !== product.id);
    
    // Add to front
    const newItems = [product, ...filteredItems].slice(0, this.MAX_ITEMS);

    this.recentlyViewed.set(newItems);
    
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(newItems));
    } catch (e) {
      console.warn('Could not save recently viewed products', e);
    }
  }

  /**
   * Clears the recently viewed history.
   */
  public clear() {
    this.recentlyViewed.set([]);
    if (this.isBrowser) {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }
}
