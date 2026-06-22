import { Component, Input, Output, EventEmitter, inject, signal, computed, effect, OnChanges, SimpleChanges, ViewChild, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { BannerDto, AdvertiserDto } from '../../../../core/services/banner.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { UtilsService } from '../../../../core/services/utils.service';

import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../../core/services/app-portal.service';
import { AppStickyActionBarComponent } from '../../../../shared/components/app-sticky-action-bar/app-sticky-action-bar.component';

@Component({
  selector: 'app-banner-admin-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, PortalModule, AppStickyActionBarComponent],
  template: `
    <!-- DESKTOP MODAL -->
    <app-modal 
      *ngIf="!isMobile()"
      [isOpen]="show" 
      (close)="onClose()" 
      size="xl" 
      layout="horizontal"
      variant="form"
      [title]="isEditing ? 'Refinar Banner' : 'Diseñar Nuevo Banner'"
      subtitle="BelMarket Admin | Creative Studio"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!loading">
      
      <div modal-sidebar class="flex flex-col h-full bg-slate-950 overflow-y-auto overflow-x-hidden custom-scrollbar relative">
         <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
      </div>
      <div modal-body class="h-full">
         <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>
      <div modal-footer class="flex items-center justify-between w-full">
         <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-modal>

    <!-- MOBILE MODAL -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="show"
      (close)="onClose()"
      variant="form"
      [title]="isEditing ? 'Refinar Banner' : 'Diseñar Nuevo Banner'"
      subtitle="Creative Studio"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!loading">
      
      <div modal-body class="flex flex-col gap-6 w-full pt-2">
         <div class="w-full relative bg-slate-950 rounded-[2rem] overflow-hidden">
            <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
         </div>
         <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent my-1"></div>
         <div class="w-full">
            <ng-container *ngTemplateOutlet="mainContent"></ng-container>
         </div>
      </div>
      <div modal-footer class="flex items-center justify-between w-full">
         <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-mobile-modal>

    <!-- REUSABLE TEMPLATES -->
    <ng-template #sidebarContent>
        <!-- Studio Label -->
        <div class="absolute top-3 left-3 z-20 flex items-center gap-1.5">
           <div class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shadow-[0_0_4px_rgba(244,63,94,0.8)]"></div>
           <span class="text-[6px] font-black uppercase tracking-widest text-white/30">Studio Preview</span>
        </div>

        <div class="flex-1 flex flex-col items-center justify-start p-4 lg:p-5 space-y-5 pt-12">
          
          <!-- The 21:9 Master Artboard -->
          <div class="w-full space-y-2">
            <div class="flex items-center gap-1.5 px-0.5">
               <span class="text-[6px] font-black uppercase tracking-widest text-white/25">Storefront Composition</span>
               <span class="text-[5px] font-bold text-white/15 uppercase">· 21:9</span>
            </div>

            <div class="relative w-full aspect-[21/9] rounded-xl overflow-hidden bg-slate-800 border border-slate-700/50 shadow-2xl group/preview shadow-black/60">
              <!-- Banner Image -->
              <img *ngIf="previewUrl()" 
                   [src]="previewUrl()" 
                   class="w-full h-full object-cover transition-transform duration-[2s] group-hover/preview:scale-110">
              
              <div *ngIf="!previewUrl()" class="absolute inset-0 flex flex-col items-center justify-center text-slate-600 gap-1.5">
                 <span class="material-icons-outlined text-2xl">landscape</span>
                 <p class="text-[7px] font-black uppercase tracking-widest">Sin imagen</p>
              </div>

              <!-- Gradient Overlay -->
              <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent"></div>

              <!-- Text Overlays -->
              <div class="absolute bottom-3 left-4 right-4 text-white space-y-0">
                 <span *ngIf="activeSignal()" class="inline-block px-1 py-0.5 rounded-sm bg-white/10 text-[6px] font-black uppercase tracking-widest mb-1 backdrop-blur-sm border border-white/10">Banner #{{ banner.bannerOrder || '?' }}</span>
                 <h4 class="font-black text-base italic tracking-tighter drop-shadow-lg truncate leading-tight">
                    {{ titleSignal() || 'TITULAR' }}
                  </h4>
                 <p *ngIf="descriptionSignal()" class="text-[6px] font-medium text-white/70 line-clamp-1 mb-2 leading-tight">
                    {{ descriptionSignal() }}
                 </p>
                 
                 <!-- Realistic Button Preview -->
                 <div class="pt-1.5">
                    <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-slate-900 text-[8px] font-black uppercase tracking-widest shadow-lg">
                       {{ buttonTextSignal() || 'Ver Más' }}
                       <span class="material-icons-outlined text-[9px]">arrow_forward</span>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          <!-- Gradient Divider -->
          <div class="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

          <!-- Configuration Cards -->
          <div class="w-full space-y-2.5">

             <!-- Banner Order Card -->
             <div class="relative overflow-hidden rounded-2xl border border-white/8 bg-white/5 p-3.5 flex items-center gap-3 hover:border-white/15 transition-all">
               <div class="w-9 h-9 rounded-xl bg-slate-700 flex items-center justify-center shrink-0 shadow-md">
                 <span class="material-icons-outlined text-white/80 text-base">layers</span>
               </div>
               <div class="min-w-0">
                 <p class="text-[8px] font-bold text-white/40 uppercase tracking-wider leading-none mb-0.5">Posición</p>
                 <p class="text-[11px] font-black text-white/80 leading-none"># {{ banner.bannerOrder || '—' }}</p>
               </div>
             </div>

             <!-- Destination Card -->
             <div class="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-3.5 flex items-center gap-3 hover:border-emerald-500/30 transition-all">
               <div class="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20">
                 <span class="material-icons-outlined text-white text-base">link</span>
               </div>
               <div class="min-w-0">
                 <p class="text-[8px] font-bold text-emerald-400/80 uppercase tracking-wider leading-none mb-0.5">Destino</p>
                 <p class="text-[10px] font-black text-white/80 truncate leading-none">{{ banner.linkUrl || 'Directo / Manual' }}</p>
               </div>
             </div>

             <!-- Status Card -->
             <div class="relative overflow-hidden rounded-2xl border p-3.5 flex items-center gap-3 transition-all"
                  [ngClass]="activeSignal() 
                    ? 'border-emerald-500/20 bg-emerald-500/8 hover:border-emerald-500/30' 
                    : 'border-rose-500/20 bg-rose-500/8 hover:border-rose-500/30'">
               <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                    [ngClass]="activeSignal() ? 'bg-emerald-600 shadow-emerald-500/20' : 'bg-rose-600 shadow-rose-500/20'">
                 <span class="material-icons-outlined text-white text-base">{{ activeSignal() ? 'public' : 'visibility_off' }}</span>
               </div>
               <div>
                 <p class="text-[8px] font-bold uppercase tracking-wider leading-none mb-0.5"
                    [ngClass]="activeSignal() ? 'text-emerald-400/80' : 'text-rose-400/80'">Estado en Web</p>
                 <div class="flex items-center gap-2">
                   <div class="w-1.5 h-1.5 rounded-full"
                        [ngClass]="activeSignal() ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'"></div>
                   <p class="text-[11px] font-black text-white/80 uppercase tracking-wider leading-none">{{ activeSignal() ? 'Activo' : 'Pausado' }}</p>
                 </div>
               </div>
             </div>

             <!-- Removing advertiser info from sidebar -> banner is purely internal -->
             <div class="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-indigo-500/8 p-3.5 flex items-center gap-3">
               <div class="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 shadow-md">
                 <span class="material-icons-outlined text-white text-base">grid_view</span>
               </div>
               <div class="min-w-0">
                 <p class="text-[8px] font-bold text-indigo-400/80 uppercase tracking-wider leading-none mb-0.5">Ubicación</p>
                 <p class="text-[11px] font-black text-white/80 leading-none">{{ banner.placement || 'Home Carousel' }}</p>
               </div>
             </div>

          </div>
        </div>

    </ng-template>

    <ng-template #mainContent>
        <form (ngSubmit)="onSave()" id="bannerForm" #bForm="ngForm" class="space-y-8 lg:space-y-10 lg:p-2">
          
          <!-- Composition Section -->
          <section class="space-y-6">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-black shadow-lg shadow-slate-500/20">01</span>
              <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Composición Visual</h3>
            </div>

            <div class="pl-11 space-y-8">
              <!-- Upload Area -->
              <div class="space-y-3">
                 <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-1">Fondo del Banner (21:9)</label>
                 <div (click)="fileInput.click()" 
                      class="w-full h-48 border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-gray-50/50 dark:bg-white/[0.02] hover:bg-primary-50/5 hover:border-primary-500/40 transition-all cursor-pointer flex flex-col items-center justify-center relative overflow-hidden group/upload">
                    
                    <div *ngIf="uploading" class="absolute inset-0 z-20 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md flex flex-col items-center justify-center">
                       <div class="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                       <p class="text-[9px] font-black uppercase tracking-widest text-primary-600 mt-4 animate-pulse">Procesando Arte...</p>
                    </div>

                    <ng-container *ngIf="!previewUrl() && !uploading">
                       <div class="w-14 h-14 rounded-2xl bg-white dark:bg-gray-800 shadow-xl border border-slate-200 flex items-center justify-center text-gray-300 group-hover/upload:text-primary-500 group-hover/upload:scale-110 transition-all">
                          <span class="material-icons-outlined text-3xl">add_photo_alternate</span>
                       </div>
                       <p class="text-[10px] font-black uppercase tracking-widest text-muted mt-5 group-hover/upload:text-primary-500">Cargar Recurso de Imagen</p>
                    </ng-container>

                    <img *ngIf="previewUrl() && !uploading" [src]="previewUrl()" class="absolute inset-0 w-full h-full object-cover z-0 group-hover/upload:scale-105 transition-transform duration-700">
                    <div *ngIf="previewUrl() && !uploading" class="absolute inset-0 bg-black/40 opacity-0 group-hover/upload:opacity-100 transition-all flex items-center justify-center text-white text-[10px] font-black uppercase tracking-widest gap-2">
                       <span class="material-icons-outlined">sync</span> Cambiar Fondo
                    </div>
                 </div>
                 <input type="file" #fileInput (change)="onFileChanged($event)" accept="image/*" class="hidden">
                 <p class="text-[9px] text-muted font-bold uppercase tracking-widest text-center">Recomendado: 1920x820px para mejor nitidez en PC</p>
              </div>

              <div class="grid grid-cols-1 gap-6">
                <div class="space-y-1.5">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Título del Anuncio</label>
                  <input type="text" placeholder="Ej: Nueva Colección de Verano" name="title" [(ngModel)]="banner.title" (ngModelChange)="titleSignal.set($event); onFormValueChange()" required
                         class="form-input-premium w-full text-base">
                </div>
                <div class="space-y-1.5">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Descripción (Opcional)</label>
                  <textarea placeholder="Explica brevemente la promoción..." name="description" [(ngModel)]="banner.description" (ngModelChange)="descriptionSignal.set($event); onFormValueChange()" rows="2"
                         class="form-input-premium w-full text-sm"></textarea>
                </div>
                <div class="space-y-1.5">
                  <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Texto del Botón</label>
                  <input type="text" placeholder="Ej: VER MÁS, COMPRAR YA" name="buttonText" [(ngModel)]="banner.buttonText" (ngModelChange)="buttonTextSignal.set($event); onFormValueChange()"
                         class="form-input-premium w-full text-xs font-black uppercase tracking-widest">
                </div>
              </div>
            </div>
          </section>

          <!-- Integration Section -->
          <section class="space-y-6">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-xl bg-primary-500 text-white flex items-center justify-center text-sm font-black text-shadow-sm shadow-primary-500/40">02</span>
              <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Smart Integration</h3>
            </div>

            <div class="pl-11 space-y-8">
              <!-- Deep Link Shortcuts -->
              <div class="space-y-4">
                 <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Destino de Redirección rápida</label>
                 <div class="grid grid-cols-3 gap-3">
                    <button type="button" (click)="setLink('/')" [class.bg-primary-600]="banner.linkUrl === '/'" [class.text-white]="banner.linkUrl === '/'"
                            class="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-slate-200 bg-white dark:bg-gray-900 transition-all hover:border-primary-400">
                       <span class="material-icons-outlined text-sm">home</span>
                       <span class="text-[8px] font-black uppercase tracking-widest">Home</span>
                    </button>
                    <button type="button" (click)="setLink('/?onlyOffers=true')" [class.bg-rose-600]="banner.linkUrl === '/?onlyOffers=true'" [class.text-white]="banner.linkUrl === '/?onlyOffers=true'"
                            class="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-slate-200 bg-white dark:bg-gray-900 transition-all hover:border-rose-400">
                       <span class="material-icons-outlined text-sm">local_offer</span>
                       <span class="text-[8px] font-black uppercase tracking-widest">Ofertas</span>
                    </button>
                    <button type="button" (click)="setLink('https://wa.me/3186283576')" [class.bg-emerald-600]="banner.linkUrl?.includes('wa.me')" [class.text-white]="banner.linkUrl?.includes('wa.me')"
                            class="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border border-slate-200 bg-white dark:bg-gray-900 transition-all hover:border-emerald-400">
                       <span class="material-icons-outlined text-sm">chat</span>
                       <span class="text-[8px] font-black uppercase tracking-widest">WhatsApp</span>
                    </button>
                 </div>
              </div>

              <!-- Catalog Linking -->
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Vincular Categoría</label>
                    <div class="relative group">
                       <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm group-focus-within:text-primary-500">category</span>
                       <select [(ngModel)]="selectedCategory" name="categorySelect" (ngModelChange)="onFormValueChange()"
                               class="form-input-premium w-full !pl-9 appearance-none">
                          <option value="">Seleccionar...</option>
                          <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
                       </select>
                    </div>
                 </div>
                 <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Vincular Marca</label>
                    <div class="relative group">
                       <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm group-focus-within:text-primary-500">label</span>
                       <select [(ngModel)]="selectedBrand" name="brandSelect" (ngModelChange)="onFormValueChange()"
                               class="form-input-premium w-full !pl-9 appearance-none">
                          <option value="">Seleccionar...</option>
                          <option *ngFor="let b of brands" [value]="b">{{ b }}</option>
                       </select>
                    </div>
                 </div>
              </div>

              <!-- Placement Selection -->
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-subtle">
                 <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Ubicación del Anuncio</label>
                    <div class="relative group">
                       <span class="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm group-focus-within:text-primary-500">grid_view</span>
                       <select [(ngModel)]="banner.placement" name="placementSelect" (ngModelChange)="onFormValueChange()"
                               class="form-input-premium w-full !pl-9 appearance-none">
                          <option value="HOME_CAROUSEL">Home Carousel (Principal)</option>
                          <option value="SIDEBAR">Barra Lateral (Catálogo)</option>
                          <option value="PRODUCT_DETAIL">Detalle de Producto</option>
                          <option value="CHECKOUT">Finalización de Compra</option>
                       </select>
                    </div>
                 </div>
              </div>

              <!-- New: Scheduling -->
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                 <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Fecha Inicio (Opcional)</label>
                    <input type="datetime-local" [(ngModel)]="banner.startDate" name="startDate" (ngModelChange)="onFormValueChange()"
                           class="form-input-premium w-full !text-xs">
                 </div>
                 <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Fecha Fin (Expiración)</label>
                    <input type="datetime-local" [(ngModel)]="banner.endDate" name="endDate" (ngModelChange)="onFormValueChange()"
                           class="form-input-premium w-full !text-xs">
                 </div>
              </div>

              <!-- Manual Link & Active Toggle -->
              <div class="grid grid-cols-1 lg:grid-cols-[1fr_150px] gap-6">
                 <div class="space-y-1.5">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">URL de Enlace (Manual)</label>
                    <input type="text" [(ngModel)]="banner.linkUrl" name="linkUrl" placeholder="/" (ngModelChange)="onFormValueChange()" class="form-input-premium w-full !text-xs">
                 </div>
                 <div class="space-y-1.5">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Visibilidad</label>
                    <div class="flex items-center gap-3 h-[46px] px-4 rounded-2xl border border-slate-200 bg-white dark:bg-gray-900">
                       <span class="text-[10px] font-black uppercase tracking-widest" [class]="activeSignal() ? 'text-emerald-500' : 'text-rose-500'">
                         {{ activeSignal() ? 'Activo' : 'Pausado' }}
                       </span>
                       <button type="button" (click)="toggleActive()" 
                               class="relative w-10 h-5 rounded-full transition-colors duration-300"
                               [ngClass]="activeSignal() ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-700'">
                          <div class="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 shadow-sm"
                               [ngStyle]="{'transform': activeSignal() ? 'translateX(20px)' : 'translateX(0)'}"></div>
                       </button>
                    </div>
                 </div>
              </div>
            </div>
          </section>

        </form>
    </ng-template>

    <ng-template #footerContent>
       <div class="flex items-center justify-between w-full">
          <!-- Create Mode (Standard Buttons) -->
          <ng-container *ngIf="!isEditing">
             <app-button 
                variant="ghost" 
                size="md" 
                label="Cancelar" 
                (click)="onClose()" 
                class="font-black uppercase tracking-widest text-muted hover:text-rose-500">
             </app-button>
             <div class="flex gap-4">
                <app-button
                  type="submit"
                  form="bannerForm"
                  [disabled]="bForm?.invalid || (!banner.imageUrl && !selectedFile)"
                  [loading]="loading && !uploading"
                  label="Publicar Banner"
                  icon="rocket_launch"
                  variant="primary"
                  size="md">
                </app-button>
             </div>
          </ng-container>

          <!-- Edit Mode (Integrated Action Bar) -->
          <ng-container *ngIf="isEditing">
             <div *ngIf="!hasChanges()" class="flex justify-end items-center w-full animate-in fade-in duration-500">
                <app-button 
                   variant="ghost" 
                   size="md" 
                   label="Cerrar Sesión de Edición" 
                   (click)="onClose()" 
                   class="font-black uppercase tracking-widest text-muted hover:text-rose-500">
                </app-button>
             </div>
             <app-sticky-action-bar
               *ngIf="hasChanges()"
               mode="inline"
               [show]="hasChanges()"
               [loading]="loading"
               (save)="onSave()"
               (discard)="resetForm()">
             </app-sticky-action-bar>
          </ng-container>
       </div>
    </ng-template>

  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 5px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
    .text-shadow-sm { text-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  `]
})
export class BannerAdminModalComponent {
  @Input() show = false;
  @Input() banner: BannerDto = { imageUrl: '', active: true, bannerOrder: 0, placement: 'HOME_CAROUSEL' };
  @Input() loading = false;
  @Input() uploading = false;
  @Input() categories: string[] = [];
  @Input() brands: string[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ banner: BannerDto, file: File | null }>();

  private utilsService = inject(UtilsService);
  private portalService = inject(AppPortalService);
  breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  @ViewChild('bForm') bForm?: NgForm;
  @ViewChild('actionBarPortal') actionBarPortal!: CdkPortal;

  selectedFile: File | null = null;
  previewUrl = signal<string | null>(null);

  // Reactive State for Sidebar
  titleSignal = signal('');
  descriptionSignal = signal('');
  buttonTextSignal = signal('');
  activeSignal = signal(true);

  initialBannerSnapshot = signal<string>('');
  currentBannerSnapshot = signal<string>('');
  isEditing = false;

  hasChanges = computed(() => {
    const bannerChanged = this.initialBannerSnapshot() !== this.currentBannerSnapshot();
    return bannerChanged || this.selectedFile !== null;
  });


  onFormValueChange() {
    this.currentBannerSnapshot.set(JSON.stringify(this.banner));
  }

  private syncData() {
    this.isEditing = !!this.banner.id;
    this.titleSignal.set(this.banner.title || '');
    this.descriptionSignal.set(this.banner.description || '');
    this.buttonTextSignal.set(this.banner.buttonText || '');
    this.activeSignal.set(this.banner.active);
    this.previewUrl.set(this.banner.imageUrl ? this.getBackendImageUrl(this.banner.imageUrl) : null);
    this.selectedFile = null;
    this.initialBannerSnapshot.set(JSON.stringify(this.banner));
    this.currentBannerSnapshot.set(JSON.stringify(this.banner));
  }

  ngOnChanges(changes: SimpleChanges) {
    if ((changes['show'] && this.show) || (changes['banner'] && this.show)) {
      this.syncData();
    }
  }

  onFileChanged(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.previewUrl.set(e.target.result);
      reader.readAsDataURL(file);
    }
  }

  setLink(url: string) {
    this.banner.linkUrl = url;
    this.onFormValueChange();
  }

  toggleActive() {
    this.banner.active = !this.banner.active;
    this.activeSignal.set(this.banner.active);
    this.onFormValueChange();
  }

  get selectedCategory(): string {
    const prefix = '/?category=';
    return this.banner.linkUrl?.startsWith(prefix) ? this.banner.linkUrl.substring(prefix.length) : '';
  }

  set selectedCategory(val: string) {
    if (val) this.setLink(`/?category=${val}`);
    else this.setLink('');
  }

  get selectedBrand(): string {
    const prefix = '/?brand=';
    return this.banner.linkUrl?.startsWith(prefix) ? this.banner.linkUrl.substring(prefix.length) : '';
  }

  set selectedBrand(val: string) {
    if (val) this.setLink(`/?brand=${val}`);
    else this.setLink('');
  }

  onClose() {
    this.close.emit();
    this.resetForm();
  }

  resetForm() {
    this.syncData();
    if (this.bForm) {
      this.bForm.form.markAsPristine();
    }
  }

  onSave() {
    this.save.emit({ banner: this.banner, file: this.selectedFile });
  }

  compareId(c1: any, c2: any): boolean {
    return c1 && c2 ? c1.id === c2.id : c1 === c2;
  }

  getBackendImageUrl(url?: string) {
    return this.utilsService.resolveImageUrl(url);
  }
}
