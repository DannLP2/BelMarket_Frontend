import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdvertiserDto } from '../../../../core/services/banner.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AdvertiserAdminModalComponent } from '../../components/advertiser-admin-modal/advertiser-admin-modal.component';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { AdConversionService } from '../../../../core/services/ad-conversion.service';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-advertisers',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AdvertiserAdminModalComponent, DragDropModule],
  template: `
    <div class="max-w-7xl mx-auto animate-fade-in pb-0">

      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 class="text-3xl font-black text-main dark:text-white brand-font tracking-tight">Gestión de Anunciantes</h1>
          <p class="text-muted text-sm font-bold uppercase tracking-widest mt-1">Control de empresas y agencias que pautan en BelMarket</p>
        </div>
        <app-button
          (click)="openModal()"
          label="Nuevo Anunciante"
          icon="add_business"
          variant="primary">
        </app-button>
      </div>

      <!-- Filters Bar -->
      <div class="flex flex-col lg:flex-row items-center gap-4 bg-white dark:bg-gray-800 p-4 mb-8 rounded-[2rem] border border-slate-200 dark:border-gray-700 shadow-sm">
        <div class="flex-1 w-full max-w-md relative">
          <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm">search</span>
          <input type="text" 
                 [ngModel]="searchTerm()" 
                 (ngModelChange)="onSearchChange($event)"
                 placeholder="Buscar anunciante o contacto..."
                 class="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-primary-500/20">
        </div>

        <div class="flex items-center gap-2 p-1 bg-gray-50 dark:bg-gray-900 rounded-2xl">
          <button (click)="onStatusChange('ALL')"
                  [class]="statusFilter() === 'ALL' ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'"
                  class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
            Todos
          </button>
          <button (click)="onStatusChange('ACTIVE')"
                  [class]="statusFilter() === 'ACTIVE' ? 'bg-white dark:bg-gray-700 text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'"
                  class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
            Activos
          </button>
          <button (click)="onStatusChange('INACTIVE')"
                  [class]="statusFilter() === 'INACTIVE' ? 'bg-white dark:bg-gray-700 text-rose-600 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'"
                  class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
            Inactivos
          </button>
        </div>
      </div>

      <!-- Cards Grid (Drag & Drop) -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
           cdkDropList (cdkDropListDropped)="drop($event)">
        
        <div *ngFor="let adv of advertisers(); let i = index" cdkDrag
             class="bg-white dark:bg-gray-800 rounded-[2.5rem] overflow-hidden border border-slate-200 dark:border-gray-700 shadow-sm transition-shadow hover:shadow-2xl group flex flex-col relative focus:outline-none focus:ring-4 focus:ring-primary-500/20 active:ring-0">
             
          <!-- Drag Preview Placeholder -->
          <div class="cdk-drag-placeholder border-2 border-dashed border-primary-500/50 bg-primary-50/10 rounded-[2.5rem]" *cdkDragPlaceholder></div>
          
          <!-- Ad Creative Preview -->
          <div class="aspect-[21/9] bg-gray-50 dark:bg-gray-900 relative overflow-hidden shrink-0">
            <img *ngIf="adv.adImageUrl" [src]="adv.adImageUrl" class="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110">
            <div *ngIf="!adv.adImageUrl" class="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
               <span class="material-icons-outlined text-4xl mb-2 opacity-50">wallpaper</span>
               <span class="text-[9px] font-black uppercase tracking-widest opacity-60">Sin Ad Visual</span>
            </div>
            
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            
            <!-- Advertiser Logo Floating -->
            <div class="absolute top-4 left-4 w-10 h-10 rounded-xl bg-white dark:bg-gray-900 shadow-xl overflow-hidden flex items-center justify-center p-1 border border-white/20">
               <img *ngIf="adv.logoUrl" [src]="adv.logoUrl" class="w-full h-full object-contain">
               <span *ngIf="!adv.logoUrl" class="material-icons-outlined text-muted text-sm scale-75">business</span>
            </div>
            
            <!-- Track Info overlay -->
            <div class="absolute top-4 right-4 flex items-center gap-2">
               <div class="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                  <span class="material-icons-outlined text-emerald-400 text-xs text-shadow-sm">visibility</span>
                  <span class="text-[10px] font-black text-white/90 drop-shadow-md">{{ adv.viewsCount || 0 }}</span>
               </div>
               <div class="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                  <span class="material-icons-outlined text-sky-400 text-xs text-shadow-sm">ads_click</span>
                  <span class="text-[10px] font-black text-white/90 drop-shadow-md">{{ adv.clicksCount || 0 }}</span>
               </div>
            </div>

            <!-- Ad Copy Overlay -->
             <div class="absolute bottom-4 left-4 right-4 text-white">
                <span class="inline-block px-1.5 py-0.5 rounded bg-white/20 text-[8px] font-black uppercase tracking-widest mb-1 backdrop-blur-sm border border-white/20">Orden #{{ adv.adOrder }}</span>
                <h4 class="font-black text-base italic tracking-tighter drop-shadow-lg truncate leading-tight">{{ adv.adTitle || adv.name }}</h4>
             </div>
          </div>
          
          <!-- Metadata Section -->
          <div class="p-6 flex-1 flex flex-col justify-between space-y-6">
            <div class="flex flex-col space-y-6">
              
              <!-- First Row: Drag Handle + Status + CTR -->
              <div class="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-gray-800">
                <!-- Integrated Drag Handle -->
                <div cdkDragHandle 
                     style="touch-action: none;"
                     class="cursor-grab active:cursor-grabbing p-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-400 hover:text-primary-500 transition-all shadow-sm shrink-0">
                   <span class="material-icons-outlined text-sm">drag_indicator</span>
                </div>

                <!-- Status Info -->
                <div class="flex-1 min-w-0">
                   <p class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400/80 mb-1">Estado</p>
                   <div class="flex items-center gap-2">
                      <span class="w-1.5 h-1.5 rounded-full animate-pulse" [class]="adv.active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500'"></span>
                      <span class="text-[10px] font-black uppercase tracking-wider truncate"
                            [class]="adv.active ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'">
                        {{ adv.active ? 'Activo' : 'Pausado' }}
                      </span>
                   </div>
                </div>

                <!-- CTR Info -->
                <div class="flex-1 text-right border-l border-gray-100 dark:border-gray-800 pl-4">
                   <p class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400/80 mb-1">CTR</p>
                   <p class="text-sm font-black text-main dark:text-white tracking-tighter">{{ calculateCTR(adv) }}%</p>
                </div>
              </div>

              <!-- Second Row: Placement Info -->
              <div class="space-y-2">
                 <div class="flex items-center justify-between">
                    <p class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400/80">Ubicación Preferida</p>
                    <span class="material-icons-outlined text-[10px] text-primary-500">place</span>
                 </div>
                 <p class="text-[10px] font-black uppercase tracking-widest text-main dark:text-white truncate bg-gray-50 dark:bg-white/5 py-2 px-3 rounded-xl border border-gray-100 dark:border-white/5" [title]="adv.placement">
                   {{ adv.placement || 'GLOBAL BelMarket' }}
                 </p>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex items-center gap-2">
               <app-button 
                 (click)="openModal(adv)"
                 variant="secondary" 
                 size="xs" 
                 label="Ajustar" 
                 icon="settings"
                 class="flex-1">
               </app-button>
               <app-button 
                 (click)="toggleStatus(adv)"
                 [variant]="adv.active ? 'danger-outline' : 'primary'" 
                 size="xs" 
                 [label]="adv.active ? 'Pausar' : 'Activar'"
                 class="flex-1">
               </app-button>
               <button (click)="deleteAdv(adv)" tooltip="Eliminar"
                       class="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center shrink-0">
                 <span class="material-icons-outlined text-sm">delete</span>
               </button>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="advertisers().length === 0" class="col-span-full">
          <div class="py-24 text-center animate-fade-in bg-white dark:bg-gray-800 rounded-[3rem] border border-slate-200 dark:border-gray-700 shadow-sm">
            <div class="w-24 h-24 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto text-gray-300 mb-6 transition-transform">
              <span class="material-icons-outlined text-5xl">business</span>
            </div>
            <div class="max-w-xs mx-auto">
              <h4 class="text-base font-black text-gray-900 dark:text-white uppercase tracking-tight">Presencia Publicitaria</h4>
              <p class="text-xs text-gray-500 mt-2 font-medium">No se encontraron anunciantes registrados. ¡Añade tu primera campaña!</p>
              <app-button 
                  (click)="openModal()" 
                  variant="primary" 
                  size="sm" 
                  class="mt-6" 
                  label="Agregar Anunciante" 
                  icon="add_business">
              </app-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL — Refactored to handle delayed uploads -->
    <app-advertiser-admin-modal #modal
      [show]="showModal()"
      [isEditing]="!!editingAdv()?.id"
      [advertiser]="editingAdv() || {}"
      (close)="showModal.set(false)"
      (save)="onSaveAdvertiser($event)">
    </app-advertiser-admin-modal>
  `
})
export class AdminAdvertisersComponent implements OnInit {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private conversion = inject(AdConversionService);
  private apiUrl = `${environment.apiUrl}/api/advertisers`;

  @ViewChild('modal') modal?: AdvertiserAdminModalComponent;

  advertisers = signal<AdvertiserDto[]>([]);
  showModal = signal(false);
  editingAdv = signal<Partial<AdvertiserDto> | null>(null);

  searchTerm = signal('');
  statusFilter = signal('ALL');
  private searchTimeout: any;

  ngOnInit() {
    this.load();

    // Check if we were navigated here from a lead conversion
    const pending = this.conversion.getPendingConversion();
    if (pending) {
      this.conversion.clearPendingConversion();
      // Open modal after list is loaded (small delay to let data settle)
      setTimeout(() => this.openModal(pending as AdvertiserDto), 300);
    }
  }

  onSearchChange(term: string) {
    this.searchTerm.set(term);
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.load(), 350);
  }

  onStatusChange(status: string) {
    this.statusFilter.set(status);
    this.load();
  }

  load() {
    let url = `${this.apiUrl}/admin`;
    const params = new URLSearchParams();
    if (this.searchTerm().trim()) params.set('search', this.searchTerm().trim());
    if (this.statusFilter() !== 'ALL') params.set('status', this.statusFilter());
    const qString = params.toString();
    if (qString) url += `?${qString}`;

    this.http.get<AdvertiserDto[]>(url).subscribe(data => this.advertisers.set(data));
  }

  openModal(adv?: AdvertiserDto) {
    this.editingAdv.set(adv ?? null);
    this.showModal.set(true);
  }

  async onSaveAdvertiser(event: { advertiser: AdvertiserDto, logoFile: File | null, adFile: File | null }) {
    const { advertiser, logoFile, adFile } = event;
    
    if (this.modal) this.modal.isSaving.set(true);
    
    try {
      // 1. Upload Logo if changed
      if (logoFile) {
        const logoUrl = await this.uploadFile(logoFile);
        advertiser.logoUrl = logoUrl;
      }

      // 2. Upload Ad Image if changed
      if (adFile) {
        const adUrl = await this.uploadFile(adFile);
        advertiser.adImageUrl = adUrl;
      }

      // 3. Save Advertiser (POST/PUT)
      const isEditing = !!this.editingAdv()?.id;
      const obs = isEditing 
        ? this.http.put<AdvertiserDto>(`${this.apiUrl}/admin/${this.editingAdv()!.id}`, advertiser)
        : this.http.post<AdvertiserDto>(`${this.apiUrl}/admin`, advertiser);
      
      await lastValueFrom(obs);

      this.toast.success(isEditing ? '¡Anunciante actualizado!' : '¡Anunciante creado!');
      this.load();
      this.showModal.set(false);

    } catch (error: any) {
      this.toast.error(error.error?.message || 'Error al guardar el anunciante');
    } finally {
      if (this.modal) this.modal.isSaving.set(false);
    }
  }

  private async uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await lastValueFrom(this.http.post<{url: string}>(`${this.apiUrl}/admin/upload`, formData));
    return res.url;
  }

  toggleStatus(adv: AdvertiserDto) {
    this.http.patch(`${this.apiUrl}/admin/${adv.id}/toggle`, {}).subscribe(() => {
      this.toast.success(adv.active ? 'Anunciante pausado' : 'Anunciante activado');
      this.load();
    });
  }

  deleteAdv(adv: AdvertiserDto) {
    this.confirm.confirm({
      title: 'Eliminar Anuncio',
      message: `¿Eliminar campaña de "${adv.name}"? Se perderán las estadísticas.`,
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      isDanger: true
    }).then((yes: boolean) => {
      if (yes) {
        this.http.delete(`${this.apiUrl}/admin/${adv.id}`).subscribe(() => {
          this.toast.success('Anuncio eliminado');
          this.load();
        });
      }
    });
  }

  drop(event: CdkDragDrop<AdvertiserDto[]>) {
    const list = [...this.advertisers()];
    moveItemInArray(list, event.previousIndex, event.currentIndex);
    
    const updated = list.map((a, i) => ({
      ...a,
      adOrder: i
    }));
    
    this.advertisers.set(updated);
    
    const ids = updated.map(a => a.id!);
    this.http.put(`${this.apiUrl}/admin/reorder`, ids).subscribe({
      next: () => this.toast.success('Orden de anuncios actualizado'),
      error: () => this.toast.error('Error sincronizando el orden')
    });
  }

  calculateCTR(adv: AdvertiserDto): string {
    if (!adv.viewsCount || adv.viewsCount === 0) return '0.00';
    const ctr = (adv.clicksCount || 0) * 100 / adv.viewsCount;
    return ctr.toFixed(2);
  }
}
