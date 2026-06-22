import { Component, OnInit, inject, signal, computed, HostListener, ViewChild, effect } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Product } from '../../../../models/product.model';
import { HttpErrorResponse } from '@angular/common/http';
import { UtilsService } from '../../../../core/services/utils.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { NotificationService } from '../../../../core/services/notification.service';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn, TableBulkAction } from '../../../../shared/models/table.model';
import { ProductAdminModalComponent } from '../../components/product-admin-modal/product-admin-modal.component';
import { OmniboxNavigationService } from '../../../../core/services/omnibox-navigation.service';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, delay } from 'rxjs';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppTableComponent, ProductAdminModalComponent],
  template: `
    <div class="space-y-6 animate-fade-in pb-0">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Gestión de Inventario</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Catálogo completo de productos</p>
        </div>
        <div class="w-full sm:w-auto flex-shrink-0">
          <app-button
            (click)="openDrawer()"
            label="Añadir Producto"
            icon="add"
            variant="primary"
            [fullWidth]="true"
            class="sm:w-fit">
          </app-button>
        </div>
      </div>

      <!-- Quick Metrics -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
            <span class="material-icons-outlined text-primary-500 text-2xl">inventory_2</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Total Productos</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ totalElements() }}</h3>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
            <span class="material-icons-outlined text-primary-500 text-2xl">category</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Categorías</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ categories().length }}</h3>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center flex-shrink-0">
            <span class="material-icons-outlined text-emerald-500 text-2xl">label</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Marcas</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ brands().length }}</h3>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center flex-shrink-0">
            <span class="material-icons-outlined text-rose-500 text-2xl">visibility</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Mostrando</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white leading-none">{{ products().length }} uds</h3>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-rose-200 dark:border-rose-900/30 bg-rose-50/50 dark:bg-rose-900/10 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center flex-shrink-0 relative">
            <span class="material-icons-outlined text-rose-500 text-2xl">inventory</span>
            <span *ngIf="outOfStockCount() > 0" class="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full animate-ping opacity-75"></span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-rose-400 mb-0.5">Sin Stock</p>
            <h3 class="text-2xl font-black leading-none" [ngClass]="outOfStockCount() > 0 ? 'text-rose-500' : 'text-gray-900 dark:text-white'">{{ outOfStockCount() }}</h3>
          </div>
        </div>
      </div>

      <!-- Filters Bar -->
      <div class="flex flex-wrap items-center gap-4 bg-white/50 dark:bg-gray-800/50 p-4 rounded-2xl border border-slate-200 dark:border-gray-700 backdrop-blur-sm">
        <select [ngModel]="selectedCategory()" (ngModelChange)="selectedCategory.set($event); onFilterChange()"
                class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 outline-none focus:ring-2 focus:ring-primary-500 transition-all text-sm font-bold min-w-[150px] dark:text-white">
          <option value="">Todas las categorías</option>
          <option *ngFor="let cat of categories()" [value]="cat">{{ cat }}</option>
        </select>

        <select [ngModel]="selectedBrand()" (ngModelChange)="selectedBrand.set($event); onFilterChange()"
                class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 outline-none focus:ring-2 focus:ring-primary-500 transition-all text-sm font-bold min-w-[150px] dark:text-white">
          <option value="">Todas las marcas</option>
          <option *ngFor="let b of brands()" [value]="b">{{ b }}</option>
        </select>

        <app-button
          *ngIf="searchQuery() || selectedCategory() || selectedBrand()"
          (click)="resetFilters()"
          label="Limpiar Todo"
          icon="filter_alt_off"
          variant="danger-outline"
          size="xs">
        </app-button>
      </div>


      <!-- Bulk Price Update Modal (Simple Inline) -->
      <div *ngIf="showBulkModal()" class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
        <div class="bg-white dark:bg-gray-800 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-gray-700 animate-in zoom-in-95 duration-300">
          <h3 class="text-xl font-black text-gray-900 dark:text-white uppercase mb-2">Ajuste Masivo de Precios</h3>
          <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Afectará a {{ selectedItems().length }} productos seleccionados</p>
          
          <div class="space-y-6">
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Tipo de Ajuste</label>
              <div class="grid grid-cols-2 gap-2 p-1 bg-gray-50 dark:bg-gray-900 rounded-2xl">
                <button (click)="bulkPriceType.set('percent')" 
                        [class]="'py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ' + (bulkPriceType() === 'percent' ? 'bg-white dark:bg-gray-700 text-primary-500 shadow-sm' : 'text-gray-400')">
                  Porcentual (%)
                </button>
                <button (click)="bulkPriceType.set('fixed')" 
                        [class]="'py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ' + (bulkPriceType() === 'fixed' ? 'bg-white dark:bg-gray-700 text-primary-500 shadow-sm' : 'text-gray-400')">
                  Monto Fijo ($)
                </button>
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Valor del Ajuste</label>
              <div class="relative">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-black">{{ bulkPriceType() === 'percent' ? '%' : '$' }}</span>
                <input type="number" [(ngModel)]="bulkPriceValue"
                       placeholder="Ej: 10 o -5"
                       class="w-full pl-10 pr-4 py-4 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-lg font-black focus:ring-2 focus:ring-primary-500 transition-all dark:text-white">
              </div>
              <p class="text-[9px] font-bold text-gray-400 px-2 italic">Usa valores negativos para descuentos (Ej: -10 para bajar 10%)</p>
            </div>

            <div class="flex gap-3 pt-4">
              <app-button
                (click)="showBulkModal.set(false)"
                label="Cancelar"
                variant="white"
                [fullWidth]="true">
              </app-button>
              <app-button
                (click)="applyBulkPrice()"
                [loading]="modalLoading()"
                label="Aplicar Cambios"
                variant="primary"
                [fullWidth]="true">
              </app-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Inventory Table -->
      <div>
        <app-table #table
              [columns]="productColumns"
              [data]="products()"
              [loading]="loading()"
              [rowClass]="getRowClass"
              title="LISTADO DE PRODUCTOS"
              icon="inventory_2"
              [showSearch]="true"
              [serverSide]="true"
              [selectable]="true"
              [bulkActions]="bulkActions"
              (selectionChange)="selectedItems.set($event)"
              [totalElements]="totalElements()"
              [pageSize]="pageSize()"
              [page]="currentPage()"
              (pageChange)="onPageChange($event)"
              (pageSizeChange)="onPageSizeChange($event)"
              (search)="onTableSearch($event)">
        </app-table>
      </div>

      <!-- Specialized Admin Modal -->
      <app-product-admin-modal
        [show]="showDrawer()"
        [product]="currentProduct()"
        [isEditing]="isEditing"
        [loading]="modalLoading()"
        [brands]="brands()"
        [categories]="categories()"
        (close)="closeDrawer()"
        (save)="onSaveProduct($event)"
        (deleteGalleryImage)="removeExistingGalleryImage($event)"
        (deleteManual)="removeExistingManual($event)">
      </app-product-admin-modal>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AdminProductsComponent implements OnInit {
  @ViewChild('table') table!: AppTableComponent;

  private productService = inject(ProductService);
  private toastService = inject(ToastService);
  private utilsService = inject(UtilsService);
  private confirmService = inject(ConfirmService);
  private omniboxNav = inject(OmniboxNavigationService);
  private router = inject(Router);
  private notificationService = inject(NotificationService);

  products = signal<Product[]>([]);
  loading = signal(true);
  modalLoading = signal(false);
  showDrawer = signal(false);
  isEditing = false;
  currentProduct = signal<Partial<Product>>({ categories: [], detailLists: [] });
  
  // Filters
  searchQuery = signal('');
  selectedCategory = signal('');
  selectedBrand = signal('');
  isFiltered = () => !!(this.searchQuery() || this.selectedCategory() || this.selectedBrand());

  // Pagination
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);

  categories = signal<string[]>([]);
  brands = signal<string[]>([]);

  // Selection
  selectedItems = signal<Product[]>([]);
  showBulkModal = signal(false);
  bulkPriceType = signal<'percent' | 'fixed'>('percent');
  bulkPriceValue = 0;

  outOfStockCount = computed(() => this.products().filter(p => (p.stock ?? 0) === 0).length);

  getRowClass = (item: Product): string => {
    if ((item.stock ?? 0) === 0) {
      return 'opacity-50 grayscale-[0.6] bg-rose-50/30 dark:bg-rose-900/5';
    }
    if ((item.stock ?? 0) <= 5) {
      return 'bg-amber-50/20 dark:bg-amber-900/5';
    }
    return '';
  };

  productColumns: TableColumn[] = [
    { key: 'imageUrl', label: 'Producto', type: 'image' },
    { 
      key: 'name', 
      label: 'Detalle', 
      type: 'text', 
      transform: (p: Product) => p.name, 
      subValue: (p: Product) => {
        const cats = p.categories?.join(', ') || 'Sin categoría';
        return p.isMecatronic ? `[MECATRÓNICO] • ${cats}` : cats;
      }
    },
    { key: 'brand', label: 'Marca', type: 'text' },
    { key: 'price', label: 'Precio', type: 'currency' },
    { key: 'purchasePrice', label: 'Costo', type: 'currency' },
    { 
      key: 'profit', 
      label: 'Ganancia', 
      type: 'currency',
      cssClass: () => 'text-emerald-600 dark:text-emerald-400',
      transform: (p: Product) => p.price - (p.purchasePrice || 0),
      subValue: (p: Product) => p.purchasePrice ? `${Math.round((p.price - p.purchasePrice) / p.price * 100)}% Margen` : ''
    },
    { key: 'stock', 
      label: 'Stock', 
      type: 'text', 
      align: 'center',
      transform: (p: Product) => p.stock === 0 ? '🔴 AGOTADO' : p.stock <= 5 ? `⚠️ ${p.stock}` : `${p.stock} uds`,
      cssClass: (p: Product) => p.stock === 0
        ? 'text-rose-500 font-black text-xs'
        : p.stock <= 5 ? 'text-amber-500 font-black text-xs' : 'text-emerald-600 dark:text-emerald-400 font-black text-xs'
    },
    {
      key: 'stock_actions',
      label: 'Ajuste Stock',
      type: 'actions',
      align: 'center',
      config: {
        actions: [
          { 
            type: 'remove', 
            icon: 'remove_circle_outline',
            onClick: (p: Product) => this.quickStockAdjust(p, -1),
            title: 'Restar 1'
          },
          { 
            type: 'add', 
            icon: 'add_circle_outline',
            onClick: (p: Product) => this.quickStockAdjust(p, 1),
            title: 'Sumar 1'
          }
        ]
      }
    },
    { 
      key: 'isMecatronic', 
      label: 'Tipo', 
      type: 'status', 
      align: 'center',
      config: {
        translateStatus: (val: boolean) => val ? 'Mecatrónico' : 'Estándar',
        getStatusClass: (val: boolean) => val 
          ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20' 
          : 'bg-gray-100 text-gray-500 dark:bg-gray-800/50 dark:text-gray-500 border border-gray-200 dark:border-gray-700'
      }
    },
    { 
      key: 'actions', 
      label: 'Acciones', 
      type: 'actions', 
      align: 'right', 
      config: {
        actions: [
          { type: 'view', onClick: (p: Product) => window.open(`/product/${p.slug}`, '_blank') },
          { type: 'mecatronic', icon: 'settings_input_component', variant: 'warning-outline', onClick: (p: Product) => this.router.navigate(['/admin/mecatronic', p.id]), title: 'Configuración Mecatrónica', visible: (p: Product) => !!p.isMecatronic },
          { type: 'edit', onClick: (p: Product) => this.editProduct(p) },
          { type: 'delete', onClick: (p: Product) => this.deleteProduct(p) }
        ]
      }
    }
  ];

  bulkActions: TableBulkAction[] = [
    { 
      label: 'Ajustar Precio', 
      icon: 'payments', 
      variant: 'emerald', 
      onClick: () => this.openBulkPriceModal() 
    },
    { 
      label: 'Archivar Todo', 
      icon: 'archive', 
      variant: 'danger', 
      onClick: () => this.bulkArchive() 
    }
  ];

  constructor() {
    // Handle same-route re-selections (user already on this page)
    toObservable(this.omniboxNav.selection).pipe(
      filter(sel => sel?.entityType === 'product'),
      takeUntilDestroyed()
    ).subscribe(sel => {
      this.productService.getProductById(sel!.id).subscribe({
        next: (p) => { if (p) this.editProduct(p); }
      });
    });

    // Real-Time ⚡: Silent sync from SSE signals
    effect(() => {
      const update = this.notificationService.lastCatalogUpdate();
      if (update && !this.showDrawer()) {
        console.log('⚡ AdminProducts: Silent sync (Catalog)', update.reason);
        this.loadProducts();
        this.loadMetadata();
      }
    });
  }

  ngOnInit() {
    this.loadProducts();
    this.loadMetadata();

    // Handle selection from navigation (user came from another page via Omnibox)
    const sel = this.omniboxNav.selection();
    if (sel?.entityType === 'product') {
      this.omniboxNav.clearSelection();
      this.productService.getProductById(sel.id).subscribe({
        next: (p) => { if (p) this.editProduct(p); }
      });
    }
  }

  loadMetadata() {
    this.productService.getCategories().subscribe(res => this.categories.set(res));
    this.productService.getBrands().subscribe(res => this.brands.set(res));
  }

  loadProducts() {
    this.loading.set(true);
    this.productService.searchProducts(
      this.searchQuery(), this.selectedCategory(), this.selectedBrand(),
      undefined, undefined, this.currentPage(), this.pageSize()
    ).subscribe({
      next: (res) => {
        this.products.set(res.content);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onTableSearch(term: string) {
    this.searchQuery.set(term);
    this.currentPage.set(0);
    this.loadProducts();
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.loadProducts();
  }

  onPageSizeChange(size: number) {
    this.pageSize.set(size);
    this.currentPage.set(0);
    this.loadProducts();
  }

  onFilterChange() { this.currentPage.set(0); this.loadProducts(); }
  resetFilters() { this.searchQuery.set(''); this.selectedCategory.set(''); this.selectedBrand.set(''); this.onFilterChange(); }

  openDrawer() {
    this.isEditing = false;
    this.currentProduct.set({ categories: [], detailLists: [], stock: 0 });
    this.showDrawer.set(true);
  }

  editProduct(product: Product) {
    this.isEditing = true;
    this.currentProduct.set({ 
      ...product,
      categories: [...(product.categories || [])],
      detailLists: product.detailLists ? JSON.parse(JSON.stringify(product.detailLists)) : []
    });
    this.showDrawer.set(true);
  }

  closeDrawer() { this.showDrawer.set(false); }

  onSaveProduct(event: { product: any, mainImage: File | null, gallery: File[], technicalManuals: File[] }) {
    this.modalLoading.set(true);
    const apiCall = this.isEditing && event.product.id
      ? this.productService.updateProduct(event.product.id, event.product, event.mainImage || undefined, event.gallery, event.technicalManuals)
      : this.productService.createProduct(event.product, event.mainImage!, event.technicalManuals);

    apiCall.subscribe({
      next: () => {
        this.modalLoading.set(false);
        this.loadProducts();
        this.loadMetadata();
        this.closeDrawer();
        this.toastService.success(`Producto ${this.isEditing ? 'actualizado' : 'creado'} correctamente`);
      },
      error: () => this.modalLoading.set(false)
    });
  }

  removeExistingManual(index: number) {
    const product = this.currentProduct();
    if (product.manuals) {
      product.manuals.splice(index, 1);
      this.currentProduct.set({ ...product });
    }
  }

  removeExistingGalleryImage(index: number) {
    const product = this.currentProduct();
    if (product.galleryImageUrls) {
      product.galleryImageUrls.splice(index, 1);
      this.currentProduct.set({ ...product });
    }
  }

  async deleteProduct(product: Product) {
    if (!product.id) return;
    const confirmed = await this.confirmService.confirm({
      title: '¿Archivar producto?',
      message: `El producto "${product.name}" dejará de estar visible en la tienda. No será borrado permanentemente por integridad histórica.`,
      confirmText: 'Archivar Producto',
      isDanger: true
    });

    if (confirmed) {
      this.productService.deleteProduct(product.id).subscribe({
        next: () => { this.loadProducts(); this.toastService.success('Producto archivado correctamente'); },
        error: () => this.toastService.error('Error al archivar el producto')
      });
    }
  }

  quickStockAdjust(product: Product, amount: number) {
    const newStock = Math.max(0, (product.stock || 0) + amount);
    if (newStock === product.stock) return;

    this.productService.updateProduct(product.id, { stock: newStock }).subscribe({
      next: () => {
        product.stock = newStock;
        this.toastService.success(`Stock actualizado: ${newStock} uds`);
      },
      error: () => this.toastService.error('Error al actualizar stock')
    });
  }

  openBulkPriceModal() {
    this.bulkPriceValue = 0;
    this.showBulkModal.set(true);
  }

  applyBulkPrice() {
    if (this.bulkPriceValue === 0) return;
    this.modalLoading.set(true);
    
    const productsToUpdate = this.selectedItems();
    const type = this.bulkPriceType();
    const value = this.bulkPriceValue;

    // Use a recursive function to update one by one as we lack a bulk endpoint
    let completed = 0;
    const updateNext = () => {
      if (completed >= productsToUpdate.length) {
        this.modalLoading.set(false);
        this.showBulkModal.set(false);
        this.selectedItems.set([]);
        this.loadProducts();
        this.toastService.success(`Actualizados ${completed} productos con éxito`);
        return;
      }

      const p = productsToUpdate[completed];
      let newPrice = p.price;
      if (type === 'percent') {
        newPrice = Math.round(p.price * (1 + (value / 100)));
      } else {
        newPrice = p.price + value;
      }

      this.productService.updateProduct(p.id, { price: newPrice }).subscribe({
        next: () => {
          completed++;
          updateNext();
        },
        error: () => {
          this.toastService.error(`Error al actualizar ${p.name}`);
          completed++;
          updateNext();
        }
      });
    };

    updateNext();
  }

  async bulkArchive() {
    const items = this.selectedItems();
    const confirmed = await this.confirmService.confirm({
      title: '¿Archivar selección?',
      message: `Estás a punto de archivar ${items.length} productos. Dejarán de estar visibles en la tienda.`,
      confirmText: 'Sí, Archivar Todo',
      isDanger: true
    });

    if (confirmed) {
      this.modalLoading.set(true);
      let archived = 0;
      const archiveNext = () => {
        if (archived >= items.length) {
          this.modalLoading.set(false);
          this.selectedItems.set([]);
          this.loadProducts();
          this.toastService.success(`${archived} productos archivados`);
          return;
        }

        const p = items[archived];
        this.productService.deleteProduct(p.id).subscribe({
          next: () => { archived++; archiveNext(); },
          error: () => { archived++; archiveNext(); }
        });
      };
      archiveNext();
    }
  }
}
