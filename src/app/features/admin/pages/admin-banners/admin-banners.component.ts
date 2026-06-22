import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { BannerService, BannerDto } from '../../../../core/services/banner.service';
import { ProductService } from '../../../../core/services/product.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { ImgFallbackDirective } from '../../../../shared/directives/img-fallback.directive';
import { BannerAdminModalComponent } from '../../components/banner-admin-modal/banner-admin-modal.component';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';


@Component({
  selector: 'app-admin-banners',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, ImgFallbackDirective, DragDropModule, BannerAdminModalComponent],
  template: `
    <div class="max-w-6xl mx-auto space-y-6 animate-fade-in pb-0">
      
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Gestión de Banners</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Personaliza el carrusel principal de la tienda</p>
        </div>
        
        <div class="w-full sm:w-auto flex-shrink-0">
          <app-button
            (click)="openAddModal()"
            label="Nuevo Banner"
            icon="add_photo_alternate"
            variant="primary"
            [fullWidth]="true"
            class="sm:w-fit">
          </app-button>
        </div>
      </div>

      <!-- Filters Bar -->
      <div class="flex flex-col lg:flex-row items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-[2rem] border border-slate-200 dark:border-gray-700 shadow-sm">
        <div class="flex-1 w-full max-w-md relative">
          <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm">search</span>
          <input type="text" 
                 [ngModel]="searchTerm()" 
                 (ngModelChange)="searchTerm.set($event)"
                 placeholder="Buscar por título..."
                 class="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-[10px] font-black uppercase tracking-widest focus:ring-2 focus:ring-primary-500/20">
        </div>

        <div class="flex items-center gap-2 p-1 bg-gray-50 dark:bg-gray-900 rounded-2xl">
          <button (click)="statusFilter.set('ALL')"
                  [class]="statusFilter() === 'ALL' ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'"
                  class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
            Todos
          </button>
          <button (click)="statusFilter.set('ACTIVE')"
                  [class]="statusFilter() === 'ACTIVE' ? 'bg-white dark:bg-gray-700 text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'"
                  class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
            Activos
          </button>
          <button (click)="statusFilter.set('INACTIVE')"
                  [class]="statusFilter() === 'INACTIVE' ? 'bg-white dark:bg-gray-700 text-rose-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'"
                  class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
            Inactivos
          </button>
        </div>
      </div>

      <!-- Banners List -->
      <div *ngIf="filteredBanners().length > 0; else emptyState" 
           class="grid grid-cols-1 md:grid-cols-2 gap-6"
           cdkDropList
           [cdkDropListData]="banners()"
           cdkDropListOrientation="mixed"
           (cdkDropListDropped)="drop($event)">
        
        <div *ngFor="let banner of filteredBanners(); let i = index; trackBy: trackByBannerId" 
             cdkDrag
             class="group relative bg-white dark:bg-gray-800 rounded-[2.5rem] overflow-hidden border border-slate-200 dark:border-gray-700 shadow-sm transition-shadow hover:shadow-2xl">
          
          <!-- Drag Preview Placeholder -->
          <div class="cdk-drag-placeholder border-2 border-dashed border-primary-500/50 bg-primary-50/10 rounded-[2.5rem]" *cdkDragPlaceholder></div>
          
          <!-- Image Preview -->
          <div class="aspect-[21/9] bg-gray-50 dark:bg-gray-900 relative overflow-hidden">
            <img [src]="banner.imageUrl" appImgFallback class="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110">
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            
            <!-- Controls Overlay -->
            <div class="absolute top-4 right-4 flex items-center gap-2 transition-all opacity-0 group-hover:opacity-100 translate-y-[-10px] group-hover:translate-y-0">
              <app-button
                (click)="deleteBanner(banner.id!)"
                label=""
                icon="delete"
                variant="danger"
                size="xs">
              </app-button>
            </div>

            <!-- Top Metadata Badges -->
            <div class="absolute top-4 left-4 flex items-center gap-2 z-10">
              <!-- Clickable Status -->
              <div (click)="toggleStatus(banner)" 
                   class="cursor-pointer flex items-center gap-1.5 px-3 h-7 rounded-xl backdrop-blur-md transition-all active:scale-95 border border-white/20 hover:bg-white/20"
                   [ngClass]="banner.active ? 'bg-emerald-400 text-white shadow-lg shadow-emerald-400/20 border-transparent' : 'bg-rose-500 text-white shadow-lg shadow-rose-500/20 border-transparent'">
                <span class="material-icons-outlined text-[10px]">{{ banner.active ? 'check_circle' : 'pause_circle' }}</span>
                <span class="text-[9px] font-black uppercase tracking-wider">{{ banner.active ? 'Activo' : 'Inactivo' }}</span>
              </div>

              <!-- Placement Badge -->
              <div class="flex items-center px-3 h-7 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 text-white shadow-lg">
                 <span class="text-[9px] font-black uppercase tracking-wider opacity-60">{{ banner.placement }}</span>
              </div>
            </div>

            <!-- Text Overlays -->
            <div class="absolute bottom-6 left-8 right-8 text-white">
              <h4 class="font-black text-xl italic tracking-tight drop-shadow-md truncate">{{ banner.title || 'Contenido Proyectado' }}</h4>
              <p *ngIf="banner.description" class="text-[9px] font-medium text-white/60 line-clamp-1 mt-1 mb-2 italic">{{ banner.description }}</p>
              
              <!-- Performance Mini Dashboard -->
              <div class="flex items-center gap-3 mt-4 pt-4 border-t border-white/10">
                 <!-- Views Capsule -->
                 <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 group/stat">
                    <span class="material-icons-outlined text-[10px] text-emerald-400">visibility</span>
                    <div class="flex flex-col leading-none">
                       <span class="text-[6px] font-black uppercase tracking-[0.2em] text-white/40 mb-0.5">Vistas</span>
                       <span class="text-[10px] font-black text-white/90">{{ banner.viewsCount || 0 | number }}</span>
                    </div>
                 </div>

                 <!-- Clicks Capsule -->
                 <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-md border border-white/10">
                    <span class="material-icons-outlined text-[10px] text-sky-400">ads_click</span>
                    <div class="flex flex-col leading-none">
                       <span class="text-[6px] font-black uppercase tracking-[0.2em] text-white/40 mb-0.5">Clics</span>
                       <span class="text-[10px] font-black text-white/90">{{ banner.clicksCount || 0 | number }}</span>
                    </div>
                 </div>

                 <!-- CTR Highlight -->
                 <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary-500/20 backdrop-blur-md border border-primary-500/30 ml-auto">
                    <span class="material-icons-outlined text-[10px] text-primary-400">analytics</span>
                    <div class="flex flex-col leading-none">
                       <span class="text-[6px] font-black uppercase tracking-[0.2em] text-primary-400/60 mb-0.5">CTR</span>
                       <span class="text-xs font-black" [ngClass]="getCTRColor(banner)">{{ calculateCTR(banner) }}%</span>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          <!-- Interaction Footer -->
          <div class="px-8 py-5 flex items-center justify-between border-t border-gray-50 dark:border-gray-700/50">
            <!-- Desktop Drag Handle -->
            <div cdkDragHandle 
                 style="touch-action: none;"
                 class="hidden md:flex items-center gap-3 cursor-grab active:cursor-grabbing group/handle px-3 py-2 -ml-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors select-none">
               <div class="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 group-hover/handle:bg-primary-100 transition-colors">
                  <span class="material-icons-outlined text-sm">reorder</span>
               </div>
               <div class="leading-none">
                 <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1 group-hover/handle:text-primary-500 transition-colors">Arrastrar para ordenar</p>
                 <p class="text-xs font-black text-gray-900 dark:text-white">Posición {{ banner.bannerOrder }}</p>
               </div>
            </div>

            <!-- Mobile Position Info -->
            <div class="flex flex-col md:hidden">
              <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Prioridad Visual</p>
              <p class="text-xs font-black text-gray-900 dark:text-white">Posición {{ banner.bannerOrder }}</p>
            </div>

            <div class="flex items-center gap-2">
              <!-- Mobile-only quick move buttons -->
              <div class="flex md:hidden mr-2 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 gap-1">
                <button (click)="moveManual(i, -1)" 
                        [disabled]="i === 0"
                        class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-30 transition-all">
                  <span class="material-icons-outlined text-sm">expand_less</span>
                </button>
                <button (click)="moveManual(i, 1)" 
                        [disabled]="i === filteredBanners().length - 1"
                        class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-30 transition-all">
                  <span class="material-icons-outlined text-sm">expand_more</span>
                </button>
              </div>

              <app-button 
                   (click)="openEditModal(banner)"
                   variant="ghost" 
                   size="xs" 
                   label="Ajustar" 
                   icon="settings">
              </app-button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <ng-template #emptyState>
        <div class="py-24 text-center animate-fade-in bg-white dark:bg-gray-800 rounded-[3rem] border border-slate-200 dark:border-gray-700 shadow-sm">
          <div class="w-24 h-24 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto text-gray-300 mb-6 group-hover:scale-110 transition-transform">
            <span class="material-icons-outlined text-5xl">auto_awesome_motion</span>
          </div>
          <div class="max-w-xs mx-auto">
            <h4 class="text-base font-black text-gray-900 dark:text-white uppercase tracking-tight">Perfección Visual Requerida</h4>
            <p class="text-xs text-gray-500 mt-2 font-medium">No se encontraron banners que coincidan con tus criterios actuales. ¡Crea algo asombroso!</p>
            <app-button 
                (click)="openAddModal()" 
                variant="primary" 
                size="sm" 
                class="mt-6" 
                label="Crear Primer Banner" 
                icon="add">
            </app-button>
          </div>
        </div>
      </ng-template>

    </div>

    <!-- specialized Admin Banner Modal -->
    <app-banner-admin-modal
      [show]="showModal()"
      [banner]="currentBanner"
      [categories]="categories()"
      [brands]="brands()"
      [loading]="loading()"
      [uploading]="uploading()"
      (close)="showModal.set(false)"
      (save)="onSaveBanner($event)">
    </app-banner-admin-modal>

  `,
  styles: [`
    :host { display: block; }
    
    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 2.5rem;
      transform: scale(1.05);
      box-shadow: 0 5px 15px -3px rgba(0, 0, 0, 0.4),
                  0 8px 30px 1px rgba(0, 0, 0, 0.2);
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drag-dragging {
      transition: none !important;
      cursor: grabbing;
      z-index: 9999;
      touch-action: none;
    }

    .cdk-drop-list-dragging .cdk-drag {
      transition: transform 200ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drag-placeholder {
      opacity: 0.1;
      background: rgba(var(--primary-500-rgb), 0.1);
      border: 3px dashed rgba(var(--primary-500-rgb), 0.3);
      border-radius: 2.5rem;
      transition: none !important;
      visibility: visible !important;
    }
  `]
})
export class AdminBannersComponent {
  private bannerService = inject(BannerService);
  private productService = inject(ProductService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private http = inject(HttpClient);

  banners = signal<BannerDto[]>([]);
  categories = signal<string[]>([]);
  brands = signal<string[]>([]);
  searchTerm = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  
  loading = signal(true);
  uploading = signal(false);
  showModal = signal(false);

  filteredBanners = computed(() => {
    let result = this.banners();
    
    if (this.searchTerm().trim()) {
      const q = this.searchTerm().toLowerCase();
      result = result.filter(b => 
        (b.title?.toLowerCase().includes(q) || false) ||
        (b.linkUrl?.toLowerCase().includes(q) || false)
      );
    }

    if (this.statusFilter() === 'ACTIVE') {
      result = result.filter(b => b.active);
    } else if (this.statusFilter() === 'INACTIVE') {
      result = result.filter(b => !b.active);
    }

    return result.sort((a, b) => a.bannerOrder - b.bannerOrder);
  });

  currentBanner: BannerDto = { imageUrl: '', active: true, bannerOrder: 0, placement: 'HOME_CAROUSEL' };

  constructor() {
    this.loadBanners();
    this.loadMetadata();
  }

  loadMetadata() {
    this.productService.getCategories().subscribe(data => this.categories.set(data));
    this.productService.getBrands().subscribe(data => this.brands.set(data));
  }

  loadBanners() {
    this.loading.set(true);
    this.bannerService.getAllBanners().subscribe({
      next: (data) => {
        this.banners.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openAddModal() {
    this.currentBanner = { 
      imageUrl: '', 
      active: true, 
      bannerOrder: this.banners().length + 1,
      placement: 'HOME_CAROUSEL'
    };
    this.showModal.set(true);
  }

  openEditModal(banner: BannerDto) {
    this.currentBanner = { ...banner };
    this.showModal.set(true);
  }

  onSaveBanner(event: { banner: BannerDto, file: File | null }) {
    const { banner, file } = event;
    this.loading.set(true);

    if (file) {
      this.uploading.set(true);
      this.bannerService.uploadImage(file).subscribe({
        next: (res) => {
          banner.imageUrl = res.url;
          this.uploading.set(false);
          this.performSave(banner);
        },
        error: () => {
          this.uploading.set(false);
          this.loading.set(false);
          this.toastService.error('Error al subir la imagen');
        }
      });
    } else {
      this.performSave(banner);
    }
  }

  private performSave(banner: BannerDto) {
    const obs = banner.id 
      ? this.bannerService.updateBanner(banner.id, banner)
      : this.bannerService.createBanner(banner);

    obs.subscribe({
      next: () => {
        this.toastService.success('Banner guardado con éxito');
        this.loadBanners();
        this.showModal.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toastService.error('Error al guardar el banner');
      }
    });
  }

  async deleteBanner(id: number) {
    const confirmed = await this.confirmService.confirm({
      title: '¿Eliminar Banner?',
      message: 'Esta acción eliminará el anuncio del carrusel principal permanentemente.',
      confirmText: 'Eliminar',
      isDanger: true
    });

    if (confirmed) {
      this.bannerService.deleteBanner(id).subscribe({
        next: () => {
          this.toastService.success('Banner eliminado');
          this.loadBanners();
        }
      });
    }
  }

  toggleStatus(banner: BannerDto) {
    this.bannerService.toggleBannerStatus(banner.id!).subscribe({
      next: () => {
        this.toastService.success('Estado actualizado');
        this.loadBanners();
      }
    });
  }

  trackByBannerId(index: number, banner: BannerDto) {
    return banner.id;
  }

  moveManual(index: number, offset: number) {
    const banners = [...this.banners()];
    const newIndex = index + offset;
    
    if (newIndex < 0 || newIndex >= banners.length) return;
    
    moveItemInArray(banners, index, newIndex);
    
    const updatedBanners = banners.map((b, i) => ({
      ...b,
      bannerOrder: i + 1
    }));
    
    this.banners.set(updatedBanners);
    this.saveNewOrderSilently(updatedBanners);
  }

  drop(event: CdkDragDrop<BannerDto[]>) {
    const banners = [...this.filteredBanners()];
    moveItemInArray(banners, event.previousIndex, event.currentIndex);
    
    const updatedBanners = banners.map((b, i) => ({
      ...b,
      bannerOrder: i + 1
    }));

    this.banners.set(updatedBanners);
    this.saveNewOrderSilently(updatedBanners);
  }

  private saveNewOrderSilently(updatedBanners: BannerDto[]) {
    let completed = 0;
    const toUpdate = updatedBanners.length;

    updatedBanners.forEach(banner => {
      this.bannerService.updateBanner(banner.id!, banner).subscribe({
        next: () => {
          completed++;
          if (completed === toUpdate) {
            this.toastService.success('Orden actualizado');
          }
        },
        error: () => this.toastService.error(`Error al sincronizar banner ${banner.id}`)
      });
    });
  }

  calculateCTR(banner: BannerDto): string {
    if (!banner.viewsCount || banner.viewsCount === 0) return '0.00';
    const ctr = (banner.clicksCount || 0) * 100 / banner.viewsCount;
    return ctr.toFixed(2);
  }

  getCTRColor(banner: BannerDto): string {
    const ctr = parseFloat(this.calculateCTR(banner));
    if (ctr >= 5) return 'text-emerald-400';
    if (ctr >= 2) return 'text-amber-400';
    return 'text-white/60';
  }
}
