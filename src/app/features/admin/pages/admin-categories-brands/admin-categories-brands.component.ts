import { Component, OnInit, inject, signal, computed, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { CategoryService } from '../../../../core/services/category.service';
import { BrandService } from '../../../../core/services/brand.service';
import { Category, Brand } from '../../../../models/category.model';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { TableBulkAction } from '../../../../shared/models/table.model';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppTableComponent } from '../../../../shared/components/app-table/app-table.component';
import { TableColumn } from '../../../../shared/models/table.model';
import { ClassificationAdminModalComponent } from '../../components/classification-admin-modal/classification-admin-modal.component';

@Component({
  selector: 'app-admin-categories-brands',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppTableComponent, ClassificationAdminModalComponent],
  template: `
    <div class="space-y-10 animate-fade-in pb-0">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-6 px-2">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Clasificación</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Gestión Maestra de Categorías y Marcas</p>
        </div>
      </div>

      <!-- Quick Metrics -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-200 dark:border-gray-700 shadow-xl shadow-primary-500/5 flex flex-col items-center text-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400 flex-shrink-0 shadow-inner">
            <span class="material-icons-outlined text-4xl">category</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Categorías</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white leading-none tracking-tight">{{ categories().length }}</h3>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-200 dark:border-gray-700 shadow-xl shadow-emerald-500/5 flex flex-col items-center text-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0 shadow-inner">
            <span class="material-icons-outlined text-4xl">verified</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Marcas</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white leading-none tracking-tight">{{ brands().length }}</h3>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-200 dark:border-gray-700 shadow-xl shadow-amber-500/5 flex flex-col items-center text-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400 flex-shrink-0 shadow-inner">
            <span class="material-icons-outlined text-4xl">inventory_2</span>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Productos</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white leading-none tracking-tight">{{ totalProductCount() }}</h3>
          </div>
        </div>
      </div>

      <!-- Categories Section -->
      <div class="space-y-4">
        <div class="flex items-center justify-between px-4 py-2 bg-gray-50/50 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-gray-700">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400">
              <span class="material-icons-outlined">category</span>
            </div>
            <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">Gestión de Categorías</h3>
          </div>
          <app-button
            (click)="openCreateModal('category')"
            label="Añadir Categoría"
            icon="add_circle"
            variant="primary"
            size="xs">
          </app-button>
        </div>

        <app-table #categoryTable
          title="LISTADO DE CATEGORÍAS"
          icon="list_alt"
          [columns]="categoryColumns"
          [data]="filteredCategories()"
          [loading]="loading()"
          [selectable]="true"
          [bulkActions]="categoryBulkActions"
          [showSearch]="true"
          (search)="categorySearchTerm.set($event)">
        </app-table>
      </div>

      <div class="py-2"></div>

      <!-- Brands Section -->
      <div class="space-y-4">
        <div class="flex items-center justify-between px-4 py-2 bg-gray-50/50 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-gray-700">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <span class="material-icons-outlined">verified</span>
            </div>
            <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">Gestión de Marcas</h3>
          </div>
          <app-button
            (click)="openCreateModal('brand')"
            label="Añadir Marca"
            icon="add_circle"
            variant="success"
            size="xs">
          </app-button>
        </div>

        <app-table #brandTable
          title="LISTADO DE MARCAS"
          icon="verified"
          [columns]="brandColumns"
          [data]="filteredBrands()"
          [loading]="loading()"
          [selectable]="true"
          [bulkActions]="brandBulkActions"
          [showSearch]="true"
          (search)="brandSearchTerm.set($event)">
        </app-table>
      </div>
    </div>

    <!-- specialized Admin Classification Modal -->
    <app-classification-admin-modal
      [show]="showModal()"
      [item]="editingItem"
      [type]="classificationType()"
      [loading]="saving()"
      (close)="closeModal()"
      (save)="onSave($event)">
    </app-classification-admin-modal>
  `
})
export class AdminCategoriesBrandsComponent implements OnInit {
  @ViewChild('categoryTable') categoryTable!: AppTableComponent;
  @ViewChild('brandTable') brandTable!: AppTableComponent;
  private categoryService = inject(CategoryService);
  private brandService = inject(BrandService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);

  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);
  categorySearchTerm = signal('');
  brandSearchTerm = signal('');
  
  showModal = signal(false);
  editingItem: any = null;
  loading = signal(false);
  saving = signal(false);

  classificationType = signal<'category' | 'brand'>('category');

  categoryBulkActions: TableBulkAction[] = [
    {
      label: 'Eliminar Selección',
      icon: 'delete',
      variant: 'danger',
      onClick: (items) => this.bulkDelete(items, 'category'),
      visible: (items) => items.some(i => i.productCount === 0)
    }
  ];

  brandBulkActions: TableBulkAction[] = [
    {
      label: 'Eliminar Selección',
      icon: 'delete',
      variant: 'danger',
      onClick: (items) => this.bulkDelete(items, 'brand'),
      visible: (items) => items.some(i => i.productCount === 0)
    }
  ];

  categoryColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Nombre',
      type: 'text',
      avatar: {
        icon: 'folder',
        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
        color: '#ffffff'
      },
      cssClass: 'text-[13px] font-black uppercase tracking-tight',
      transform: (item: Category) => item.name
    },
    {
      key: 'productCount',
      label: 'Productos',
      type: 'text',
      align: 'center',
      badge: (item: Category) => ({
        label: `${item.productCount || 0} productos`,
        variant: 'indigo'
      })
    },
    {
      key: 'actions',
      label: 'Acciones',
      type: 'actions',
      align: 'right',
      config: {
        actions: [
          {
            type: 'edit',
            onClick: (item: Category) => this.openEditModal(item, 'category')
          },
          {
            type: 'delete',
            onClick: (item: Category) => this.onDelete(item, 'category')
          }
        ]
      }
    }
  ];

  brandColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Nombre',
      type: 'text',
      avatar: {
        icon: 'verified',
        background: 'linear-gradient(135deg, #f59e0b, #d97706)',
        color: '#ffffff'
      },
      cssClass: 'text-[13px] font-black uppercase tracking-tight',
      transform: (item: Brand) => item.name
    },
    {
      key: 'productCount',
      label: 'Productos',
      type: 'text',
      align: 'center',
      badge: (item: Brand) => ({
        label: `${item.productCount || 0} productos`,
        variant: 'warning'
      })
    },
    {
      key: 'actions',
      label: 'Acciones',
      type: 'actions',
      align: 'right',
      config: {
        actions: [
          {
            type: 'edit',
            onClick: (item: Brand) => this.openEditModal(item, 'brand')
          },
          {
            type: 'delete',
            onClick: (item: Brand) => this.onDelete(item, 'brand')
          }
        ]
      }
    }
  ];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    this.categoryService.getAll().subscribe(data => {
      this.categories.set(data);
      this.loading.set(false);
    });
    this.brandService.getAll().subscribe(data => {
      this.brands.set(data);
    });
  }

  totalProductCount = computed(() => {
    return this.categories().reduce((acc, curr) => acc + (curr.productCount || 0), 0) +
           this.brands().reduce((acc, curr) => acc + (curr.productCount || 0), 0);
  });

  filteredCategories = computed(() => {
    const list = this.categories();
    const q = this.categorySearchTerm().toLowerCase().trim();
    if (!q) return list;
    return list.filter(i => i.name.toLowerCase().includes(q));
  });

  filteredBrands = computed(() => {
    const list = this.brands();
    const q = this.brandSearchTerm().toLowerCase().trim();
    if (!q) return list;
    return list.filter(i => i.name.toLowerCase().includes(q));
  });

  openCreateModal(type: 'category' | 'brand') {
    this.classificationType.set(type);
    this.editingItem = null;
    this.showModal.set(true);
  }

  openEditModal(item: any, type: 'category' | 'brand') {
    this.classificationType.set(type);
    this.editingItem = item;
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.editingItem = null;
  }

  onSave(event: { name: string, type: 'category' | 'brand' }) {
    const { name, type } = event;
    this.saving.set(true);
    
    const service = type === 'category' ? this.categoryService : this.brandService;
    
    const obs = this.editingItem 
      ? service.update(this.editingItem.id, { name })
      : service.create({ name });

    obs.subscribe({
      next: () => {
        this.toastService.success('Cambios guardados correctamente');
        this.loadData();
        this.closeModal();
        this.saving.set(false);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Error al guardar');
        this.saving.set(false);
      }
    });
  }

  async onDelete(item: any, type: 'category' | 'brand') {
    if (item.productCount > 0) {
      this.toastService.error(`No puedes eliminar este elemento porque tiene ${item.productCount} productos asociados.`);
      return;
    }

    const typeLabel = type === 'category' ? 'categoría' : 'marca';
    const confirmed = await this.confirmService.confirm({
      title: `¿Eliminar ${typeLabel}?`,
      message: `¿Estás seguro de que deseas eliminar permanentemente la ${typeLabel} "${item.name}"?`,
      confirmText: 'Eliminar',
      isDanger: true
    });

    if (confirmed) {
      const service = type === 'category' ? this.categoryService : this.brandService;
      service.delete(item.id).subscribe({
        next: () => {
          this.toastService.success('Eliminado correctamente');
          this.loadData();
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Error al eliminar');
        }
      });
    }
  }

  async bulkDelete(items: any[], type: 'category' | 'brand') {
    const targetItems = items.filter(i => (i.productCount || 0) === 0);
    const hasSkipped = items.length > targetItems.length;

    if (targetItems.length === 0) {
      if (hasSkipped) {
        this.toastService.warning('No se pueden eliminar los elementos seleccionados porque todos tienen productos asociados.');
      }
      return;
    }

    const typeLabel = type === 'category' ? 'categorías' : 'marcas';
    const confirmed = await this.confirmService.confirm({
      title: `¿Eliminar ${typeLabel}?`,
      message: `¿Estás seguro de que deseas eliminar las ${targetItems.length} ${typeLabel} seleccionadas?${hasSkipped ? ' (Se omitirán los elementos con productos)' : ''}`,
      confirmText: 'Eliminar Lote',
      isDanger: true
    });

    if (confirmed) {
      this.loading.set(true);
      const service = type === 'category' ? this.categoryService : this.brandService;
      const obs = targetItems.map(i => service.delete(i.id));

      forkJoin(obs).subscribe({
        next: () => {
          this.toastService.success(`${targetItems.length} ${typeLabel} eliminadas correctamente`);
          if (hasSkipped) {
            this.toastService.info('Se conservaron algunos elementos por tener productos vinculados.');
          }
          this.loadData();
          if (type === 'category') this.categoryTable.clearSelection();
          else this.brandTable.clearSelection();
        },
        error: () => {
          this.toastService.error(`Error al eliminar algunas ${typeLabel}`);
          this.loadData();
          this.loading.set(false);
        }
      });
    }
  }
}
