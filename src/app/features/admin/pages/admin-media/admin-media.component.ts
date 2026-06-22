import { Component, inject, signal, computed, ViewChild, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MediaService, MediaItem } from '../../../../core/services/media.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';

import { RouterLink } from '@angular/router';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { ImgFallbackDirective } from '../../../../shared/directives/img-fallback.directive';
import { ImageViewerComponent } from '../../../../shared/components/image-viewer/image-viewer.component';
import { UtilsService } from '../../../../core/services/utils.service';

@Component({
  selector: 'app-admin-media',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ImgFallbackDirective, ImageViewerComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-8 animate-fade-in pb-0">
      
      <!-- Header & Stats -->
      <div class="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6">
        <div class="text-center sm:text-left flex-1 min-w-0">
          <h2 class="text-3xl font-black tracking-tight text-gray-900 dark:text-white truncate">Biblioteca Multimedia</h2>
          <p class="text-[10px] md:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Explora y gestiona todos los archivos en la nube</p>
        </div>
        
        <div class="flex gap-3 w-full sm:w-auto">
          <div class="flex-1 sm:flex-none px-4 py-3 bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 shadow-sm text-center sm:text-left">
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Total Archivos</p>
            <p class="text-xl font-black text-gray-900 dark:text-white leading-none">{{ media().length }}</p>
          </div>
          <div class="flex-1 sm:flex-none px-4 py-3 bg-orange-50 dark:bg-orange-900/10 rounded-3xl border border-orange-100 dark:border-orange-900/30 shadow-sm text-center sm:text-left">
            <p class="text-[9px] font-black uppercase tracking-widest text-orange-500 mb-0.5">Huérfanos (Ahorra {{ orphanSizeMB() | number:'1.1-1' }} MB)</p>
            <p class="text-xl font-black text-orange-600 dark:text-orange-400 leading-none">{{ orphanCount() }}</p>
          </div>
        </div>
      </div>

      <!-- Filters & Search Toolbar -->
      <!-- Filters & Search Toolbar -->
      <div class="space-y-4 md:space-y-6">
        <!-- Row 1: Global Filters (Status & Type) -->
        <div class="flex flex-col md:flex-row gap-3 md:gap-6 items-stretch md:items-center">
          <!-- Segmented Status Control -->
          <div class="flex-1 md:flex-none flex items-center h-[52px] bg-white dark:bg-gray-800/80 rounded-2xl p-1.5 border border-slate-200 dark:border-gray-700/50 shadow-sm relative shrink-0 gap-1">
            <button type="button" 
                    (click)="filter.set('all')" 
                    [ngClass]="filter() === 'all' ? 'bg-primary-50 text-primary-600 border-primary-200/50 shadow-sm dark:bg-primary-500/20 dark:text-primary-400 dark:border-primary-500/30 font-black' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border-transparent bg-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50 font-bold'"
                    class="flex-1 md:flex-none h-full px-5 flex items-center justify-center rounded-xl border text-[9px] sm:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap">
              Todos
            </button>
            <button type="button" 
                    (click)="filter.set('used')" 
                    [ngClass]="filter() === 'used' ? 'bg-emerald-50 text-emerald-600 border-emerald-200/50 shadow-sm dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30 font-black' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border-transparent bg-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50 font-bold'"
                    class="flex-1 md:flex-none h-full px-5 flex items-center justify-center rounded-xl border text-[9px] sm:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap">
              En Uso
            </button>
            <button type="button" 
                    (click)="filter.set('orphans')" 
                    [ngClass]="filter() === 'orphans' ? 'bg-orange-50 text-orange-600 border-orange-200/50 shadow-sm dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/30 font-black' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border-transparent bg-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50 font-bold'"
                    class="flex-1 md:flex-none h-full px-5 flex items-center justify-center rounded-xl border text-[9px] sm:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap">
              Huérfanos
            </button>
          </div>

          <!-- Segmented Type Control -->
          <div class="flex-1 md:flex-none flex items-center h-[52px] bg-white dark:bg-gray-800/80 rounded-2xl p-1.5 border border-slate-200 dark:border-gray-700/50 shadow-sm relative shrink-0 gap-1">
            <button type="button" 
                    (click)="typeFilter.set('all')" 
                    [ngClass]="typeFilter() === 'all' ? 'bg-indigo-50 text-indigo-600 border-indigo-200/50 shadow-sm dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/30 font-black' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border-transparent bg-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50 font-bold'"
                    class="flex-1 md:flex-none h-full px-5 flex items-center justify-center rounded-xl border text-[9px] sm:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap">
              Todo
            </button>
            <button type="button" 
                    (click)="typeFilter.set('image')" 
                    [ngClass]="typeFilter() === 'image' ? 'bg-primary-50 text-primary-600 border-primary-200/50 shadow-sm dark:bg-primary-500/20 dark:text-primary-400 dark:border-primary-500/30 font-black' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border-transparent bg-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50 font-bold'"
                    class="flex-1 md:flex-none h-full px-5 flex items-center justify-center rounded-xl border text-[9px] sm:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap">
              Imágenes
            </button>
            <button type="button" 
                    (click)="typeFilter.set('pdf')" 
                    [ngClass]="typeFilter() === 'pdf' ? 'bg-rose-50 text-rose-600 border-rose-200/50 shadow-sm dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30 font-black' : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border-transparent bg-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50 font-bold'"
                    class="flex-1 md:flex-none h-full px-5 flex items-center justify-center rounded-xl border text-[9px] sm:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap">
              PDFs
            </button>
          </div>
        </div>

        <!-- Row 2: Specific Refinement & Search -->
        <div class="flex flex-col lg:flex-row gap-3 md:gap-4 items-stretch lg:items-center">
          <!-- Quick Search -->
          <div class="flex-1 relative w-full group">
            <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm group-focus-within:text-primary-500 transition-colors">search</span>
            <input type="text" 
                   [ngModel]="searchQuery()"
                   (ngModelChange)="searchQuery.set($event)"
                   placeholder="Buscar archivo por public_id..."
                   class="w-full h-[52px] pl-11 pr-4 bg-white dark:bg-gray-800/80 border border-slate-200 dark:border-gray-700/50 focus:border-primary-500/30 rounded-2xl text-[11px] font-bold focus:ring-2 focus:ring-primary-500/20 outline-none transition-all placeholder-gray-400 text-gray-900 dark:text-white shadow-sm">
          </div>

          <!-- Sort & Secondary Filters -->
          <div class="flex flex-col sm:flex-row items-stretch gap-3 w-full lg:w-auto shrink-0">
             <!-- Formato Select -->
             <div class="relative flex-1 sm:w-40">
                <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">filter_alt</span>
                <select [ngModel]="formatFilter()" 
                        (ngModelChange)="formatFilter.set($event)"
                        class="w-full h-[52px] pl-11 pr-10 bg-white dark:bg-gray-800/80 border border-slate-200 dark:border-gray-700/50 focus:border-primary-500/30 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-white appearance-none cursor-pointer transition-all shadow-sm">
                  <option value="all">TODOS LOS FORMATOS</option>
                  <option *ngFor="let fmt of availableFormats()" [value]="fmt">{{ fmt }}</option>
                </select>
                <span class="material-icons-outlined absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[16px] pointer-events-none">expand_more</span>
             </div>
             
             <!-- Sort Select -->
             <div class="relative flex-1 sm:w-44">
                <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">sort</span>
                <select [ngModel]="sortBy()" 
                        (ngModelChange)="sortBy.set($event)"
                        class="w-full h-[52px] pl-11 pr-10 bg-white dark:bg-gray-800/80 border border-slate-200 dark:border-gray-700/50 focus:border-primary-500/30 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-white appearance-none cursor-pointer transition-all shadow-sm">
                  <option value="date-desc">MÁS RECIENTE</option>
                  <option value="date-asc">MÁS ANTIGUO</option>
                  <option value="size-desc">MÁS PESADO</option>
                  <option value="size-asc">MÁS LIGERO</option>
                </select>
                <span class="material-icons-outlined absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[16px] pointer-events-none">expand_more</span>
             </div>
             
             <!-- Botón Limpiar -->
             <button *ngIf="orphanCount() > 0"
                     (click)="confirmDeleteOrphans()"
                     title="Eliminar Huérfanos"
                     class="flex items-center justify-center gap-2 h-[52px] px-6 bg-rose-500/10 text-rose-500 dark:bg-rose-500/20 border border-rose-500/20 rounded-2xl text-[10px] sm:text-[11px] font-black tracking-widest hover:bg-rose-500 hover:text-white transition-all whitespace-nowrap shadow-sm group">
                <span class="material-icons-outlined text-[18px] group-hover:scale-110 transition-transform">delete_sweep</span>
                <div class="flex flex-col items-center justify-center leading-none mt-0.5">
                  <span class="uppercase">LIMPIAR</span>
                  <span class="text-[8px] font-bold opacity-80 uppercase tracking-tighter mt-0.5">{{ orphanSizeMB() | number:'1.0-1' }} MB</span>
                </div>
             </button>
          </div>
        </div>
      </div>

      <!-- Media Grid -->
      <div *ngIf="!loading() && paginatedMedia().length > 0" 
           class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-6">
        <div *ngFor="let item of paginatedMedia()" 
             class="group relative aspect-square bg-white dark:bg-gray-800 rounded-3xl border border-slate-200 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-primary-500/10 hover:border-primary-500/20 transition-all duration-500 isolate">
          
          <!-- Image Container (Clickable for Modal) -->
          <div class="aspect-square bg-gray-50 dark:bg-gray-900 overflow-hidden relative cursor-pointer rounded-3xl isolate"
               (click)="openInfoModal(item)">
            <!-- Grid Image/PDF -->
            <img *ngIf="item.format !== 'pdf'" [src]="utilsService.resolveThumbnailUrl(item.url, 300, 300)" appImgFallback class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
            
            <!-- PDF Icon Placeholder -->
            <div *ngIf="item.format === 'pdf'" class="w-full h-full relative isolate transition-colors group-hover:bg-rose-100 dark:group-hover:bg-rose-900/20">
               <img [src]="utilsService.resolvePdfThumbnail(item.url, 300)" 
                    class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
               <div class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-rose-500/10 opacity-60 group-hover:opacity-100 transition-opacity">
                  <span class="material-icons-outlined text-rose-500 text-3xl drop-shadow-sm group-hover:scale-110 transition-transform">picture_as_pdf</span>
               </div>
            </div>
            
            <!-- Gradient Overlay for Contrast (Always faint) -->
            <div class="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/20 to-transparent pointer-events-none z-0"></div>
            <div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/20 to-transparent pointer-events-none z-0"></div>

            <!-- Top Left: Badges -->
            <div class="absolute top-3 left-3 flex flex-col gap-2 z-10">
              <span [class]="item.inUse ? 'bg-emerald-500/95 text-white shadow-emerald-500/20' : 'bg-orange-500/95 text-white shadow-orange-500/20'"
                    class="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-lg backdrop-blur-sm border border-white/20">
                {{ item.inUse ? 'En Uso' : 'Huérfano' }}
              </span>
            </div>

            <!-- Top Right: Delete (Only if NOT in use) -->
            <button *ngIf="!item.inUse" 
                    (click)="deleteItem(item); $event.stopPropagation()" 
                    title="Eliminar"
                    class="absolute top-3 right-3 z-10 w-9 h-9 rounded-xl bg-white/90 dark:bg-slate-900/90 text-rose-500 dark:text-rose-400 border border-black/5 dark:border-white/10 shadow-lg flex items-center justify-center transition-all duration-300 transform hover:scale-110 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-500 hover:border-transparent">
               <span class="material-icons-outlined text-[16px]">delete</span>
            </button>

            <!-- Bottom Left: File Info -->
            <div class="absolute bottom-3 left-3 flex flex-col z-10">
               <span class="text-[10px] font-black uppercase tracking-widest text-white shadow-black drop-shadow-md">{{ item.format }}</span>
               <span class="text-[9px] font-bold text-white/80 drop-shadow-md">{{ (item.bytes / 1024).toFixed(0) }} KB</span>
            </div>

            <!-- Bottom Right: Action Button (Zoom for Img, Open for PDF) -->
            <button *ngIf="item.format !== 'pdf'"
                    (click)="openImageViewer(item.url); $event.stopPropagation()" 
                    title="Ampliar imagen"
                    class="absolute bottom-3 right-3 z-10 w-9 h-9 rounded-xl bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 border border-black/5 dark:border-white/10 shadow-lg flex items-center justify-center transition-all duration-300 transform hover:scale-110 hover:bg-primary-500 hover:text-white dark:hover:bg-primary-500 dark:hover:text-white hover:border-transparent">
               <span class="material-icons-outlined text-[18px]">zoom_in</span>
            </button>

            <button *ngIf="item.format === 'pdf'"
                    (click)="window.open(item.url, '_blank'); $event.stopPropagation()" 
                    title="Ver PDF"
                    class="absolute bottom-3 right-3 z-10 w-9 h-9 rounded-xl bg-rose-500/90 text-white border border-rose-400/20 shadow-lg flex items-center justify-center transition-all duration-300 transform hover:scale-110 hover:bg-rose-600 hover:shadow-rose-500/30">
               <span class="material-icons-outlined text-[18px]">visibility</span>
            </button>
            
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading() && paginatedMedia().length === 0" 
           class="flex flex-col items-center justify-center py-32 bg-white dark:bg-gray-800 rounded-[3rem] border border-dashed border-gray-200 dark:border-gray-700 shadow-inner">
        <div class="w-16 h-16 bg-gray-50 dark:bg-gray-900 rounded-3xl flex items-center justify-center mb-6">
          <span class="material-icons-outlined text-gray-400 text-3xl">cloud_off</span>
        </div>
        <h3 class="text-lg font-black text-gray-900 dark:text-white mb-2">No se encontraron archivos</h3>
        <p class="text-[10px] font-bold uppercase tracking-widest text-gray-500">Prueba ajustando los filtros o la búsqueda</p>
      </div>

      <!-- Pagination Controls (Catalog Style) -->
      <div *ngIf="!loading() && totalElements() > 0" 
           class="mt-12 flex flex-col items-center gap-8 pt-8 pb-0 border-t border-slate-200 dark:border-gray-800">
        <div class="flex flex-col md:flex-row items-center justify-between w-full gap-6">
          
          <!-- Page Size Selector -->
          <div class="flex items-center gap-4 px-6 py-2.5 rounded-full bg-gray-50 dark:bg-gray-900/50 border border-slate-200 dark:border-gray-700 shadow-sm order-2 md:order-1">
            <span class="text-[9px] font-black uppercase tracking-widest text-gray-400 whitespace-nowrap">Ver</span>
            <div class="flex gap-1">
              <button *ngFor="let size of pageSizes" 
                      type="button"
                      (click)="onPageSizeChange(size)" 
                      class="w-8 h-8 flex items-center justify-center rounded-xl text-[10px] font-black transition-all"
                      [class.bg-primary-600]="pageSize() === size"
                      [class.text-white]="pageSize() === size"
                      [class.shadow-lg]="pageSize() === size"
                      [class.text-gray-400]="pageSize() !== size"
                      [class.hover:bg-gray-100]="pageSize() !== size"
                      [class.dark:hover:bg-gray-800]="pageSize() !== size">
                {{ size }}
              </button>
            </div>
            <span class="text-[9px] font-black uppercase tracking-widest text-gray-400 whitespace-nowrap">archivos</span>
          </div>

          <!-- Page Numbers -->
          <div *ngIf="totalPages() > 1" class="flex items-center gap-2 order-1 md:order-2">
            <button (click)="changePage(currentPage() - 1)" 
                    [disabled]="currentPage() === 0"
                    class="w-10 h-10 flex items-center justify-center rounded-2xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-400 hover:text-primary-600 hover:border-primary-500/30 disabled:opacity-20 disabled:pointer-events-none transition-all shadow-sm">
              <span class="material-icons-outlined">chevron_left</span>
            </button>
            
            <div class="flex items-center gap-1 px-1">
              <button *ngFor="let p of getPageArray()" 
                      type="button"
                      (click)="changePage(p)"
                      class="min-w-[40px] h-10 px-3 flex items-center justify-center rounded-2xl text-[11px] font-black transition-all"
                      [class.bg-primary-600]="currentPage() === p"
                      [class.text-white]="currentPage() === p"
                      [class.shadow-xl]="currentPage() === p"
                      [class.scale-110]="currentPage() === p"
                      [class.text-gray-400]="currentPage() !== p"
                      [class.hover:bg-gray-100]="currentPage() !== p"
                      [class.dark:hover:bg-gray-800]="currentPage() !== p">
                {{ p + 1 }}
              </button>
            </div>

            <button (click)="changePage(currentPage() + 1)" 
                    [disabled]="currentPage() === totalPages() - 1"
                    class="w-10 h-10 flex items-center justify-center rounded-2xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-400 hover:text-primary-600 hover:border-primary-500/30 disabled:opacity-20 disabled:pointer-events-none transition-all shadow-sm">
              <span class="material-icons-outlined">chevron_right</span>
            </button>
          </div>

          <!-- Summary -->
          <div class="px-6 py-2.5 rounded-full bg-gray-50 dark:bg-gray-900/50 border border-slate-200 dark:border-gray-700 shadow-sm order-3">
            <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 whitespace-nowrap">
              Mostrando <span class="text-primary-600 px-1">{{ paginatedMedia().length }}</span> de <span class="text-primary-600 px-1">{{ totalElements() }}</span> archivos
            </p>
          </div>
        </div>
      </div>

        <!-- Loading State -->
      <div *ngIf="loading()" class="py-20 text-center">
        <span class="material-icons-outlined text-4xl animate-spin text-primary-500">sync</span>
        <p class="text-xs font-black uppercase tracking-widest text-gray-400 mt-4">Escaneando nube...</p>
      </div>
  </div>

  <app-image-viewer #imageViewer></app-image-viewer>

  <!-- Info Modal Glassmorphism -->
  <div *ngIf="selectedMedia() as media" 
       class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-fade-in"
       (click)="closeInfoModal()">
    
    <!-- Backdrop Blur -->
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]"></div>
    
    <!-- Modal Content -->
    <div class="relative w-full max-w-md bg-white/95 dark:bg-[#0B1121]/95 backdrop-blur-xl rounded-[2rem] shadow-2xl overflow-hidden border border-white/20 dark:border-white/10"
         (click)="$event.stopPropagation()">
      
      <!-- Blurred Image Background Wrapper for aesthetics -->
      <div class="absolute inset-0 z-0 opacity-20 dark:opacity-30">
         <img [src]="media.url" class="w-full h-full object-cover blur-2xl transform scale-110">
      </div>
      <div class="absolute inset-0 z-0 bg-gradient-to-b from-transparent to-white/90 dark:to-[#0B1121]/90"></div>

      <div class="relative z-10">
        <!-- Header -->
        <div class="flex justify-between items-center p-6 pb-4 border-b border-slate-200 dark:border-white/5">
          <h3 class="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span class="material-icons-outlined text-primary-500">info</span>
            Detalles del Archivo
          </h3>
          <button (click)="closeInfoModal()" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
            <span class="material-icons-outlined text-sm">close</span>
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 space-y-6">
          
          <!-- Image Preview & Status -->
          <div class="flex gap-4">
            <div class="w-24 h-24 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-white/10 flex-shrink-0 bg-gray-50 dark:bg-gray-900 relative group">
               <!-- Modal Preview (Image or PDF Icon) -->
               <img *ngIf="media.format !== 'pdf'" [src]="utilsService.resolveThumbnailUrl(media.url, 400, 400)" class="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform" (click)="openImageViewer(media.url)">
               
               <div *ngIf="media.format === 'pdf'" class="w-full h-full relative isolate group/modal-pdf cursor-pointer" (click)="window.open(media.url, '_blank')">
                  <img [src]="utilsService.resolvePdfThumbnail(media.url, 400)" 
                       class="w-full h-full object-cover group-hover/modal-pdf:scale-110 transition-transform duration-500">
                  <div class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-rose-500/10 opacity-60 group-hover/modal-pdf:opacity-100 transition-opacity">
                     <span class="material-icons-outlined text-rose-500 text-3xl mb-1">picture_as_pdf</span>
                     <span class="text-[8px] font-black uppercase tracking-widest text-white drop-shadow-md">Abrir PDF</span>
                  </div>
               </div>

               <div *ngIf="media.format !== 'pdf'" class="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                 <span class="material-icons-outlined text-white">zoom_in</span>
               </div>
            </div>
            <div class="flex flex-col justify-center gap-1.5 overflow-hidden">
               <p class="text-[10px] font-black tracking-widest text-slate-400 uppercase">Estado Actual</p>
               <div>
                 <span [class]="media.inUse ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' : 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/20'"
                       class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border shadow-sm backdrop-blur-sm">
                   <span class="w-1.5 h-1.5 rounded-full shadow-sm" [class]="media.inUse ? 'bg-emerald-500 animate-pulse' : 'bg-orange-500'"></span>
                   {{ media.inUse ? 'En Uso' : 'Huérfano' }}
                 </span>
               </div>
               <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono mt-1" [title]="media.publicId">{{ media.publicId }}</p>
            </div>
          </div>

          <!-- Technical Specs Grid -->
          <div class="grid grid-cols-2 gap-3">
             <div class="bg-slate-50/80 dark:bg-[#060913]/50 p-3 rounded-2xl border border-slate-200 dark:border-white/5 shadow-inner">
                <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Formato</p>
                <p class="text-sm font-black text-slate-800 dark:text-white uppercase">{{ media.format }}</p>
             </div>
             <div class="bg-slate-50/80 dark:bg-[#060913]/50 p-3 rounded-2xl border border-slate-200 dark:border-white/5 shadow-inner">
                <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Peso</p>
                <p class="text-sm font-black text-slate-800 dark:text-white">{{ (media.bytes / 1024).toFixed(1) }} KB</p>
             </div>
             <div class="bg-slate-50/80 dark:bg-[#060913]/50 p-3 rounded-2xl border border-slate-200 dark:border-white/5 shadow-inner col-span-2">
                <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Fecha de Subida</p>
                <p class="text-sm font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                  <span class="material-icons-outlined text-[14px] text-slate-400">calendar_today</span>
                  {{ media.createdAt | date:'medium' }}
                </p>
             </div>
          </div>

          <!-- Usage Links (Placeholder for Backend) -->
          <div class="space-y-3 pt-2 border-t border-slate-200 dark:border-white/5">
            <h4 class="text-[11px] font-black uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-2">
              <span class="material-icons-outlined text-sm text-primary-500">link</span>
              Lugares Vinculados
            </h4>
            
            <ng-container *ngIf="media.inUse">
              <div *ngIf="media.usedIn && media.usedIn.length > 0 && media.usedIn[0].type; else fallbackUsage" class="max-h-32 overflow-y-auto custom-scrollbar flex flex-col gap-1.5 pr-1">
                <a *ngFor="let usage of media.usedIn" 
                   [routerLink]="usage.url"
                   (click)="closeInfoModal()"
                   class="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50/80 dark:bg-[#060913]/50 border border-slate-200 dark:border-white/5 shadow-inner hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer group">
                  <span class="material-icons-outlined text-[14px] text-primary-500 shrink-0 group-hover:scale-110 transition-transform">
                    {{ usage.type === 'Producto' ? 'inventory_2' : (usage.type === 'Banner' ? 'view_carousel' : (usage.type === 'Usuario' ? 'person' : (usage.type === 'Ubicación' ? 'home' : (usage.type === 'Reserva' ? 'local_shipping' : 'settings')))) }}
                  </span>
                  <div class="flex-1 min-w-0">
                    <p class="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-0.5">{{ usage.type }} • {{ usage.detail }}</p>
                    <p class="text-[11px] font-bold text-slate-700 dark:text-slate-300 truncate leading-none" [title]="usage.name">{{ usage.name }}</p>
                  </div>
                  <span class="material-icons-outlined text-[14px] text-slate-400 group-hover:text-primary-500 transition-colors">chevron_right</span>
                </a>
              </div>
              <ng-template #fallbackUsage>
                <div class="bg-primary-50/80 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 rounded-2xl p-4 text-center">
                  <span class="material-icons-outlined text-primary-500 text-2xl mb-1.5 opacity-80">extension</span>
                  <p class="text-xs font-bold text-primary-800 dark:text-primary-300">
                    Esta imagen se encuentra en uso
                  </p>
                  <p class="text-[10px] text-primary-600/80 dark:text-primary-400/80 mt-1 leading-relaxed">
                    Si actualizaste el backend, asegúrate de reiniciar el servidor para ver los detalles exactos.
                  </p>
                </div>
              </ng-template>
            </ng-container>

            <div *ngIf="!media.inUse" class="bg-orange-50/80 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20 rounded-2xl p-4 text-center">
               <p class="text-xs font-bold text-orange-800 dark:text-orange-300">Ningún recurso configurado.</p>
               <p class="text-[10px] text-orange-600/80 dark:text-orange-400/80 mt-1">Puedes eliminarla para liberar espacio en la nube.</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AdminMediaComponent {
  protected window = window;
  private mediaService = inject(MediaService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  public utilsService = inject(UtilsService);

  @ViewChild('imageViewer') imageViewer!: ImageViewerComponent;

  media = signal<MediaItem[]>([]);
  loading = signal(true);
  filter = signal<'all' | 'used' | 'orphans'>('all');
  typeFilter = signal<'all' | 'image' | 'pdf'>('all');
  searchQuery = signal('');
  formatFilter = signal('all');
  sortBy = signal<'date-desc' | 'date-asc' | 'size-desc' | 'size-asc'>('date-desc');
  selectedMedia = signal<MediaItem | null>(null);

  // Pagination
  currentPage = signal(0);
  pageSize = signal(12);
  pageSizes = [12, 24, 48, 96];

  orphanCount = computed(() => this.media().filter(m => !m.inUse).length);
  orphanSizeMB = computed(() => {
    const bytes = this.media().filter(m => !m.inUse).reduce((acc, m) => acc + m.bytes, 0);
    return bytes / (1024 * 1024);
  });

  availableFormats = computed(() => {
    const formats = new Set(this.media().map(m => m.format.toLowerCase()));
    return Array.from(formats).sort();
  });

  filteredMedia = computed(() => {
    let result = [...this.media()];

    // 1. Status Filter
    switch (this.filter()) {
      case 'used': result = result.filter(m => m.inUse); break;
      case 'orphans': result = result.filter(m => !m.inUse); break;
    }

    // 2. Type Filter (Image vs PDF)
    switch (this.typeFilter()) {
      case 'image': result = result.filter(m => m.format.toLowerCase() !== 'pdf'); break;
      case 'pdf': result = result.filter(m => m.format.toLowerCase() === 'pdf'); break;
    }

    // 2. Search Query
    const query = this.searchQuery().toLowerCase().trim();
    if (query) {
      result = result.filter(m => m.publicId.toLowerCase().includes(query));
    }

    // 3. Format Filter
    const format = this.formatFilter();
    if (format !== 'all') {
      result = result.filter(m => m.format.toLowerCase() === format.toLowerCase());
    }

    // 4. Sorting
    result.sort((a, b) => {
      switch (this.sortBy()) {
        case 'date-desc': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'date-asc': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'size-desc': return b.bytes - a.bytes;
        case 'size-asc': return a.bytes - b.bytes;
        default: return 0;
      }
    });

    return result;
  });

  totalElements = computed(() => this.filteredMedia().length);
  totalPages = computed(() => Math.ceil(this.totalElements() / this.pageSize()));

  paginatedMedia = computed(() => {
    const start = this.currentPage() * this.pageSize();
    return this.filteredMedia().slice(start, start + this.pageSize());
  });

  constructor() {
    this.loadMedia();

    // Reset to first page when filters change
    effect(() => {
      this.filter();
      this.typeFilter();
      this.searchQuery();
      this.formatFilter();
      this.sortBy();
      this.currentPage.set(0); 
    }, { allowSignalWrites: true });
  }

  loadMedia() {
    this.loading.set(true);
    this.mediaService.getAllMedia().subscribe({
      next: (data) => {
        this.media.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toastService.error('Error al cargar la biblioteca de medios');
      }
    });
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onPageSizeChange(size: number) {
    this.pageSize.set(size);
    this.currentPage.set(0);
  }

  getPageArray(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const maxPages = 5;
    
    if (total <= maxPages) {
      return Array.from({ length: total }, (_, i) => i);
    }

    let start = Math.max(0, current - Math.floor(maxPages / 2));
    let end = start + maxPages;

    if (end > total) {
      end = total;
      start = Math.max(0, end - maxPages);
    }

    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  async deleteItem(item: MediaItem) {
    const confirmed = await this.confirmService.confirm({
      title: '¿Eliminar Imagen?',
      message: '¿Estás seguro de que deseas eliminar permanentemente esta imagen de la nube? Esta acción no se puede deshacer.',
      confirmText: 'Eliminar',
      isDanger: true
    });

    if (confirmed) {
      this.mediaService.deleteMedia(item.publicId).subscribe({
        next: () => {
          this.media.update(all => all.filter(m => m.publicId !== item.publicId));
          this.toastService.success('Imagen eliminada definitivamente');
        },
        error: () => this.toastService.error('Error al eliminar la imagen')
      });
    }
  }

  async confirmDeleteOrphans() {
    const count = this.orphanCount();
    const confirmed = await this.confirmService.confirm({
      title: '¿Limpiar Multimedia?',
      message: `Vas a eliminar permanentemente ${count} imágenes que no se están usando en ningún producto. ¿Deseas continuar?`,
      confirmText: 'Sí, Limpiar Todo',
      isDanger: true
    });

    if (confirmed) {
      const orphans = this.media().filter(m => !m.inUse);
      const publicIds = orphans.map(m => m.publicId);
      
      this.loading.set(true);
      this.toastService.warning(`Eliminando ${publicIds.length} archivos...`);
      
      this.mediaService.deleteMediaBulk(publicIds).subscribe({
        next: () => {
          this.media.update(all => all.filter(m => !publicIds.includes(m.publicId)));
          this.loading.set(false);
          this.toastService.success('Limpieza completada con éxito');
        },
        error: () => {
          this.loading.set(false);
          this.toastService.error('Error durante la limpieza masiva');
        }
      });
    }
  }

  openImageViewer(url: string) {
    this.imageViewer.open(url);
  }

  openInfoModal(item: MediaItem) {
    this.selectedMedia.set(item);
  }

  closeInfoModal() {
    this.selectedMedia.set(null);
  }
}
