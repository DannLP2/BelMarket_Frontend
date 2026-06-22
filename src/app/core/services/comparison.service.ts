import { Injectable, signal, computed } from '@angular/core';
import { Product } from '../../models/product.model';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root'
})
export class ComparisonService {
  private readonly STORAGE_KEY = 'belmarket_comparison_list';
  private readonly MAX_PRODUCTS = 3;

  // Signal for the list of products
  private comparisonList = signal<Product[]>([]);

  // Computed signals
  public products = computed(() => this.comparisonList());
  public count = computed(() => this.comparisonList().length);
  public isEmpty = computed(() => this.comparisonList().length === 0);
  public isFull = computed(() => this.comparisonList().length >= this.MAX_PRODUCTS);

  constructor(private toastService: ToastService) {
    this.loadFromStorage();
  }

  addProduct(product: Product) {
    const currentList = this.comparisonList();
    
    // Check if already in list
    if (currentList.some(p => p.id === product.id)) {
      this.removeProduct(product.id);
      return;
    }

    // Check if full
    if (currentList.length >= this.MAX_PRODUCTS) {
      this.toastService.warning('Solo puedes comparar hasta 3 productos.');
      return;
    }

    const newList = [...currentList, product];
    this.comparisonList.set(newList);
    this.saveToStorage(newList);
    
    this.toastService.success(`${product.name} añadido a la lista.`);
  }

  removeProduct(productId: number) {
    const newList = this.comparisonList().filter(p => p.id !== productId);
    this.comparisonList.set(newList);
    this.saveToStorage(newList);
  }

  clear() {
    this.comparisonList.set([]);
    localStorage.removeItem(this.STORAGE_KEY);
  }

  isComparing(productId: number): boolean {
    return this.comparisonList().some(p => p.id === productId);
  }

  private saveToStorage(list: Product[]) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
  }

  private loadFromStorage() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        this.comparisonList.set(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading comparison list', e);
        this.clear();
      }
    }
  }
}
