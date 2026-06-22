import { Component, Input, Output, EventEmitter, ContentChild, TemplateRef, signal, computed, OnChanges, SimpleChanges, effect, untracked, inject, ViewChild, OnDestroy, HostListener, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableColumn, TableAction, TableBulkAction } from '../../models/table.model';
import { AppActionButtonComponent } from '../app-action-button/app-action-button.component';
import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../core/services/app-portal.service';
import { AppButtonComponent } from '../app-button/app-button.component';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';
import { AppPriceComponent } from '../app-price/app-price.component';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, FormsModule, AppActionButtonComponent, PortalModule, AppButtonComponent, AppCurrencyPipe, AppPriceComponent],
  template: `
    <ng-container *ngIf="!isFullscreen()">
      <ng-template [cdkPortalOutlet]="tablePortal"></ng-template>
    </ng-container>

    <ng-template cdkPortal #tablePortal="cdkPortal">
      <div class="overflow-hidden border border-gray-200/50 dark:border-gray-800/50 shadow-2xl transition-all duration-500 flex flex-col group/table-root"
           [ngClass]="isFullscreen() ? 'fixed inset-0 z-[120] w-screen h-screen rounded-none bg-gray-50 dark:bg-gray-950 backdrop-blur-3xl' : 'relative rounded-[2rem] bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl'">
        
        <!-- Premium Header Section (Masterpiece) -->
        <div *ngIf="title" class="px-8 py-6 bg-gradient-to-r from-primary-600 via-primary-500 to-primary-700 dark:from-black/60 dark:to-indigo-950/40 border-b border-white/10 flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <!-- Visual Accent -->
          <div class="absolute -right-20 -top-20 w-64 h-64 bg-white/10 dark:bg-primary-500/10 blur-[100px] rounded-full pointer-events-none"></div>
          
          <div class="flex items-center gap-4 relative z-10">
            <div *ngIf="icon" class="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shadow-inner group/icon transition-transform hover:scale-110">
              <span class="material-icons-outlined text-white text-2xl drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">{{ icon }}</span>
            </div>
            <div>
              <h2 class="text-sm font-black uppercase tracking-[0.3em] text-white flex items-center gap-2">
                {{ title }}
              </h2>
              <p class="text-[10px] font-bold text-white/70 uppercase tracking-widest mt-1">Panel de Control & Auditoría</p>
            </div>
          </div>
          
          <div class="flex flex-wrap items-center gap-3 w-full lg:w-auto relative z-10">
            <!-- Integrated Search (Premium) -->
            <div *ngIf="showSearch" class="relative group/search flex-1 lg:w-72">
              <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/60 text-sm group-focus-within/search:text-white transition-all duration-300">search</span>
              <input type="text" 
                     [ngModel]="searchTerm()" 
                     (ngModelChange)="onSearchChange($event)"
                     placeholder="Filtrar datos..."
                     class="w-full bg-black/20 border border-white/10 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-medium text-white placeholder-white/50 focus:outline-none focus:ring-4 focus:ring-white/20 focus:border-white/40 transition-all duration-300">
            </div>

            <!-- Action Buttons Group -->
            <div class="flex items-center gap-2">
              <!-- Manual Refresh -->
              <button (click)="onRefresh()" 
                      class="flex items-center justify-center w-10 h-10 rounded-2xl bg-white/10 border border-white/20 text-white hover:bg-white/20 active:scale-95 transition-all group/refresh"
                      title="Recargar datos">
                <span class="material-icons-outlined text-sm" [class.animate-spin]="isRefreshing()">refresh</span>
              </button>

              <!-- Reset Filter -->
              <button *ngIf="isFiltered()" 
                      (click)="resetFilters()"
                      class="flex items-center justify-center w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 active:scale-95 transition-all group/reset"
                      title="Limpiar filtros">
                <span class="material-icons-outlined text-sm">filter_list_off</span>
              </button>
  
              <!-- Export Masterpiece -->
              <button *ngIf="exportable" 
                      (click)="exportToCsv()"
                      class="flex items-center justify-center w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 active:scale-95 transition-all group/export"
                      title="Exportar a CSV">
                <span class="material-icons-outlined text-sm">file_download</span>
              </button>
  
              <!-- Full Screen Masterpiece -->
              <button (click)="toggleFullScreen()"
                      class="flex items-center justify-center w-10 h-10 rounded-2xl border active:scale-95 transition-all group"
                      [ngClass]="isFullscreen() ? 'bg-primary-500 text-white border-primary-400 hover:bg-primary-600' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'"
                      [title]="isFullscreen() ? 'Salir de pantalla completa' : 'Pantalla Completa'">
                <span class="material-icons-outlined text-sm">{{ isFullscreen() ? 'fullscreen_exit' : 'fullscreen' }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Table Area (Masterpiece) -->
        <div class="relative min-h-[400px] flex flex-col" [ngClass]="isFullscreen() ? 'flex-1 overflow-hidden' : ''">
          <!-- Premium Loading Overlay (Masterpiece Glass) -->
          <div *ngIf="loading" class="absolute inset-0 z-50 bg-white/5 dark:bg-black/20 backdrop-blur-[2px] flex flex-col items-center justify-center transition-all duration-700 animate-in fade-in">
            <div class="flex flex-col items-center p-8 rounded-[2.5rem] bg-white/90 dark:bg-gray-900/90 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.8)] border border-white dark:border-gray-800 backdrop-blur-2xl animate-in zoom-in-95 duration-500">
              <div class="relative">
                 <div class="w-16 h-16 border-[5px] border-primary-500/10 border-t-primary-500 rounded-full animate-spin"></div>
                 <div class="absolute inset-0 flex items-center justify-center">
                    <span class="material-icons-outlined text-primary-500 text-xl animate-pulse">sync</span>
                 </div>
              </div>
              <p class="text-[10px] font-black uppercase tracking-[0.3em] text-primary-500 mt-6 animate-pulse">Sincronizando...</p>
            </div>
          </div>

          <div #scrollContainer 
               class="overflow-x-auto select-none transition-all active:cursor-grabbing custom-scrollbar flex-1 bg-white/30 dark:bg-gray-900/10"
               [ngClass]="isDragging() ? 'cursor-grabbing' : 'cursor-grab'"
               (mousedown)="startDragging($event, scrollContainer)"
               (mouseleave)="stopDragging()"
               (mouseup)="stopDragging()"
               (mousemove)="moveTable($event, scrollContainer)">
        <table class="w-full text-left border-collapse min-w-[1000px] pointer-events-auto"
               [style.table-layout]="isResizing() ? 'fixed' : 'auto'">
          
          <!-- Premium Table Header -->
          <thead class="sticky top-0 z-20 bg-gray-50/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
            <tr>
              <!-- Master Selection Checkbox -->
              <th *ngIf="selectable" class="px-8 py-4 w-10">
                <div class="flex items-center justify-center">
                  <input type="checkbox" 
                         [checked]="isAllSelected()" 
                         [indeterminate]="isSomeSelected()"
                         (change)="toggleAll()"
                         class="w-5 h-5 rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-transparent text-primary-500 focus:ring-primary-500/20 transition-all cursor-pointer">
                </div>
              </th>

              <th *ngFor="let col of columns; let i = index" 
                  class="px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 group/th transition-all hover:text-primary-500 text-left relative min-w-[80px]"
                  [style.width]="col.width"
                  [class.cursor-pointer]="isSortable(col)"
                  (click)="isSortable(col) ? toggleSort(col) : null">
                <div class="flex items-center gap-2 relative pr-4 justify-start">
                  <span class="truncate block max-w-full">{{ col.label }}</span>
                  <!-- Sort Indicator -->
                  <div *ngIf="isSortable(col)" class="flex flex-col -space-y-1 ml-1 opacity-0 group-hover/th:opacity-100 transition-all duration-300"
                       [class.opacity-100]="sortKey() === col.key">
                    <span class="material-icons-outlined text-[10px]" [class.text-primary-500]="sortKey() === col.key && sortDirection() === 'asc'">arrow_drop_up</span>
                    <span class="material-icons-outlined text-[10px]" [class.text-primary-500]="sortKey() === col.key && sortDirection() === 'desc'">arrow_drop_down</span>
                  </div>
                </div>

                <!-- Excel-like Resize Handle -->
                <div class="absolute right-0 top-0 bottom-0 w-4 cursor-col-resize z-30 flex justify-end group/handle"
                     (mousedown)="onResizeStart($event, i)"
                     (click)="$event.stopPropagation()">
                   <div class="w-[2px] h-full bg-transparent group-hover/handle:bg-primary-500/30 transition-colors"
                        [class.!bg-primary-500]="activeResizeIndex === i"></div>
                </div>
              </th>
            </tr>
          </thead>

          <!-- Table Body -->
          <tbody class="divide-y divide-gray-100 dark:divide-gray-800/50">
            <!-- Loading Skeletons (10 Fixed) -->
            <ng-container *ngIf="loading && processedData().length === 0">
              <tr *ngFor="let s of [1,2,3,4,5,6,7,8,9,10]" class="animate-pulse">
                <td *ngFor="let col of columns" class="px-8 py-6">
                  <div class="h-3.5 bg-gray-100 dark:bg-gray-800 rounded-full w-full opacity-50"></div>
                </td>
              </tr>
            </ng-container>
            
            <!-- Data Rows -->
            <ng-container *ngIf="processedData().length > 0">
              <ng-container *ngFor="let item of processedData(); let i = index; trackBy: trackByFn">
                <tr class="hover:bg-primary-500/[0.03] dark:hover:bg-primary-400/[0.05] border-b border-gray-50 dark:border-gray-800/50 transition-all duration-300 group relative"
                    [class.cursor-pointer]="expandable"
                    [ngClass]="[
                       (item[rowIdKey] === highlightedId) || isSelected(item) ? 'bg-primary-50/40 dark:bg-primary-900/20' : '',
                       loading ? 'opacity-40 grayscale' : '',
                       rowClass ? rowClass(item) : ''
                    ]"
                    (click)="onRowClick($event, item)">
                  
                  <!-- Individual Selection Checkbox -->
                  <td *ngIf="selectable" class="px-8 py-6 w-10 relative" (click)="$event.stopPropagation()">
                    <!-- Highlight Vertical Indicator (if selectable) -->
                    <div *ngIf="item[rowIdKey] === highlightedId" 
                         class="absolute left-0 top-2 bottom-2 w-1 rounded-r-full z-10 shadow-[2px_0_12px_rgba(99,102,241,0.5)] bg-primary-500 animate-in slide-in-from-left duration-500">
                    </div>
                    <div class="flex items-center justify-center">
                      <input type="checkbox" 
                             [checked]="isSelected(item)"
                             (change)="toggleSelection(item)"
                             class="w-5 h-5 rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-transparent text-primary-500 focus:ring-primary-500/20 transition-all cursor-pointer">
                    </div>
                  </td>

                  <td *ngFor="let col of columns; let idx = index" 
                      class="px-8 py-6 relative text-left min-w-[80px]">
                    
                    <!-- Highlight Vertical Indicator (if NOT selectable) -->
                    <div *ngIf="!selectable && idx === 0 && item[rowIdKey] === highlightedId" 
                         class="absolute left-0 top-2 bottom-2 w-1 rounded-r-full z-10 shadow-[2px_0_12px_rgba(99,102,241,0.5)] bg-primary-500 animate-in slide-in-from-left duration-500">
                    </div>

                    <div class="flex items-center gap-4 transition-transform duration-300 group-hover:translate-x-1 justify-start">
                      
                      <div *ngIf="idx === 0 && item[rowIdKey] === highlightedId && highlightedLabel"
                           class="flex-shrink-0 px-2 py-0.5 rounded-lg bg-primary-500 text-white text-[7px] font-black uppercase tracking-tighter animate-in zoom-in duration-300">
                         {{ highlightedLabel }}
                      </div>

                      <ng-container [ngSwitch]="col.type">
                        <!-- Text / Advanced -->
                        <div *ngSwitchCase="'text'" class="flex items-center gap-3 w-full min-w-0" [class]="getTypedCustomCellClass(item, col)">
                          <div *ngIf="col.avatar" class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs text-white shadow-lg relative flex-shrink-0"
                               [style.background]="getAvatarBackground(item, col)">
                            <img *ngIf="col.avatar.image && col.avatar.image(item)" [src]="getBackendImageUrl(col.avatar.image(item))" class="w-full h-full object-cover rounded-xl" referrerpolicy="no-referrer">
                            <span *ngIf="(!col.avatar.image || !col.avatar.image(item)) && !col.avatar.icon">{{ col.avatar.label ? col.avatar.label(item) : '?' }}</span>
                            <span *ngIf="(!col.avatar.image || !col.avatar.image(item)) && col.avatar.icon" class="material-icons-outlined text-xl">{{ col.avatar.icon }}</span>
                            
                            <!-- Online/Offline Indicator Dot -->
                            <div *ngIf="col.avatar.online !== undefined" 
                                 class="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-gray-900 z-10 shadow-sm transition-colors duration-300"
                                 [ngClass]="col.avatar.online(item) ? 'bg-emerald-500' : 'bg-gray-400 dark:bg-gray-500'">
                            </div>
                          </div>
                          <div class="flex flex-col flex-1 min-w-0">
                             <div class="flex items-center gap-2 w-full">
                                <span *ngIf="col.icon" class="material-icons-outlined text-sm text-primary-500 flex-shrink-0">{{ col.icon }}</span>
                                <span class="font-black text-sm uppercase tracking-tight text-main dark:text-white truncate flex-1 block" [title]="getValue(item, col)">
                                  {{ getValue(item, col) }}
                                </span>
                             </div>
                            <span *ngIf="col.subValue" class="text-[9px] font-black uppercase tracking-tighter text-muted/60 mt-0.5 truncate block">
                              {{ col.subValue(item) }}
                            </span>
                          </div>
                        </div>

                        <!-- Link (NEW) -->
                        <div *ngSwitchCase="'link'" class="flex flex-col w-full min-w-0" [class.cursor-pointer]="col.onClick">
                           <div class="flex items-center gap-2 w-full">
                              <span *ngIf="col.icon" class="material-icons-outlined text-sm text-primary-500">{{ col.icon }}</span>
                              <button (click)="$event.stopPropagation(); col.onClick && col.onClick(item)" 
                                      class="font-black text-sm uppercase tracking-tight text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 hover:underline text-left truncate flex-1 transition-colors">
                                 {{ getValue(item, col) }}
                              </button>
                           </div>
                           <span *ngIf="col.subValue" class="text-[9px] font-black uppercase tracking-tighter text-muted/60 mt-0.5 truncate block">
                              {{ col.subValue(item) }}
                           </span>
                        </div>

                        <!-- Number / Currency / Date / Status / Actions -->
                        <div *ngSwitchCase="'number'" class="flex items-center gap-1"> {{ getValue(item, col) }} </div>
                        <div *ngSwitchCase="'currency'" class="flex flex-col min-w-0">
                           <app-price [value]="getValue(item, col) || 0" size="sm" align="start"></app-price>
                           <span *ngIf="col.subValue" class="text-[9px] font-black uppercase tracking-tighter text-muted/60 mt-0.5">
                             {{ col.subValue(item) }}
                           </span>
                        </div>
                        <div *ngSwitchCase="'date'" class="text-xs font-bold text-muted uppercase"> {{ getValue(item, col) | date:'dd MMM yyyy' }} </div>
                        <div *ngSwitchCase="'status'">
                          <span class="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm" [ngClass]="getStatusClasses(item, col)">
                            {{ getStatusLabel(item, col) }}
                          </span>
                        </div>
                        <div *ngSwitchCase="'multi-badge'" class="flex flex-wrap gap-1.5">
                          <span *ngFor="let badge of getMultiBadges(item, col)" 
                                class="inline-block text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full shadow-sm border"
                                [ngClass]="getMultiBadgeClass(badge.variant)">
                            {{ badge.label }}
                          </span>
                        </div>
                        <div *ngSwitchCase="'actions'" class="flex items-center flex-wrap gap-2 py-1 min-w-[180px] justify-end">
                           <ng-container *ngFor="let action of getActions(col)">
                             <app-action-button *ngIf="isActionVisible(action, item)" [item]="item" [action]="action" [disabled]="isActionDisabled(action, item)" [noScale]="true" (onClick)="action.onClick($event)"></app-action-button>
                           </ng-container>
                        </div>
                        <div *ngSwitchCase="'image'" class="w-14 h-14 rounded-xl flex-shrink-0 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700 overflow-hidden flex items-center justify-center">
                          <img [src]="getBackendImageUrl(getValue(item, col))" class="w-full h-full object-cover">
                        </div>
                      </ng-container>
                    </div>
                  </td>
                </tr>

                <!-- Expanded Row Content -->
                <tr *ngIf="expandable && expandedId === item[rowIdKey]" class="bg-gray-50/60 dark:bg-gray-900/10 border-t-0 shadow-inner">
                  <td [attr.colspan]="columns.length + (selectable ? 1 : 0)" class="px-8 py-6 border-t-0">
                     <ng-container [ngTemplateOutlet]="expandedTemplate" [ngTemplateOutletContext]="{ $implicit: item }"></ng-container>
                  </td>
                </tr>
              </ng-container>
            </ng-container>

            <!-- Masterpiece Empty State -->
            <tr *ngIf="!loading && processedData().length === 0" class="group/empty">
              <td [attr.colspan]="columns.length + (selectable ? 1 : 0)" class="py-32 text-center relative overflow-hidden">
                 <div class="flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div class="w-24 h-24 rounded-[2rem] bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 flex items-center justify-center text-gray-300 dark:text-gray-600 mb-6 group-hover:scale-110 transition-transform">
                       <span class="material-icons-outlined text-6xl">cloud_off</span>
                    </div>
                    <h4 class="text-xs font-black text-gray-900 dark:text-white uppercase tracking-[0.3em] mb-2">Sin registros detectados</h4>
                    <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest max-w-[200px] text-center opacity-60">Sincronice sus datos o ajuste los filtros de búsqueda</p>
                 </div>
              </td>
            </tr>
          </tbody>
        </table>
        </div>
        </div>

        <!-- Masterpiece Pagination Footer -->
        <div *ngIf="!loading && (hasData() || serverSide)" 
             class="px-8 py-5 bg-gray-50/80 dark:bg-gray-800/40 backdrop-blur-md border-t border-gray-200/50 dark:border-gray-700/50 flex flex-col xl:flex-row items-center justify-between gap-6">
          
          <div class="flex flex-wrap items-center gap-6 justify-center xl:justify-start">
            <!-- Navigation Info -->
            <div class="flex flex-col">
              <p class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Navegación</p>
              <div class="flex items-center gap-2">
                <span class="text-[11px] font-black text-primary-500 uppercase tracking-widest whitespace-nowrap">Página {{ serverSide ? currentPage() + 1 : currentPage() }}</span>
                <span class="text-[11px] font-black text-gray-300 dark:text-gray-600">/</span>
                <span class="text-[11px] font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">{{ totalPages() }} Total</span>
              </div>
            </div>
            
            <!-- Registry Count -->
            <div *ngIf="totalElements" class="hidden sm:flex flex-col border-l border-gray-200 dark:border-gray-700 pl-6">
              <p class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Registros</p>
              <span class="text-[11px] font-black text-gray-700 dark:text-gray-300 uppercase tracking-widest">{{ totalElements }} items</span>
            </div>

            <!-- Page Size Selector (Masterpiece) -->
            <div class="flex flex-col border-l border-gray-200 dark:border-gray-700 pl-6">
              <p class="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Ver por pág.</p>
              <div class="relative group/select">
                <select [ngModel]="pageSize" 
                        (change)="onPageSizeChange($event)"
                        class="appearance-none bg-black/10 dark:bg-black/40 border border-gray-200 dark:border-gray-700 rounded-xl pl-4 pr-10 py-1.5 text-[11px] font-black text-primary-500 uppercase tracking-widest outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500/40 transition-all cursor-pointer">
                  <option [value]="5">5 filas</option>
                  <option [value]="10">10 filas</option>
                  <option [value]="25">25 filas</option>
                  <option [value]="50">50 filas</option>
                  <option [value]="100">100 filas</option>
                </select>
                <span class="material-icons-outlined absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none transition-transform group-hover/select:translate-y-[-40%]">unfold_more</span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-3" *ngIf="totalPages() > 1">
            <button (click)="prevPage()" 
                    [disabled]="currentPage() === (serverSide ? 0 : 1)"
                    class="w-12 h-12 rounded-2xl flex items-center justify-center border border-gray-200/60 dark:border-gray-700/60 bg-white dark:bg-gray-950 text-gray-500 hover:border-primary-500 hover:text-primary-500 active:scale-90 disabled:opacity-30 disabled:pointer-events-none shadow-sm transition-all duration-300">
              <span class="material-icons-outlined">chevron_left</span>
            </button>
            
            <div class="flex items-center gap-2 px-3 py-2 bg-gray-200/30 dark:bg-black/20 rounded-[1.5rem] border border-gray-200/50 dark:border-gray-700/50">
              <button *ngFor="let page of visiblePages()" 
                      (click)="goToPage(page)"
                      [class]="'min-w-[40px] h-10 px-3 rounded-xl text-xs font-black transition-all duration-300 flex items-center justify-center active:scale-95 ' + 
                      (currentPage() === page 
                        ? 'bg-primary-600 text-white shadow-[0_8px_20px_-4px_rgba(79,70,229,0.5)] scale-110' 
                        : 'text-gray-500 hover:text-primary-500 hover:bg-white dark:hover:bg-gray-800')">
                {{ serverSide ? page + 1 : page }}
              </button>
            </div>

            <button (click)="nextPage()" 
                    [disabled]="currentPage() === (serverSide ? totalPages() - 1 : totalPages())"
                    class="w-12 h-12 rounded-2xl flex items-center justify-center border border-gray-200/60 dark:border-gray-700/60 bg-white dark:bg-gray-950 text-gray-500 hover:border-primary-500 hover:text-primary-500 active:scale-90 disabled:opacity-30 disabled:pointer-events-none shadow-sm transition-all duration-300">
              <span class="material-icons-outlined">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </ng-template>

    <!-- SELECTION BAR PORTAL: Teleported to root to escape clipping -->

    <!-- SELECTION BAR PORTAL: Teleported to root to escape clipping -->
    <ng-template cdkPortal #selectionBarPortal="cdkPortal">
      <div *ngIf="selectedItems().size > 0 && bulkActions.length > 0" 
           class="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-gray-900 dark:bg-gray-800 text-white px-8 py-4 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border border-white/10 flex items-center gap-8 animate-in slide-in-from-bottom-10 duration-500 max-w-[95vw] sm:max-w-fit">
        
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-2xl bg-primary-500 flex items-center justify-center font-black shadow-lg shadow-primary-500/20">
            {{ selectedItems().size }}
          </div>
          <div class="hidden sm:block">
            <p class="text-[10px] font-black uppercase tracking-widest text-primary-400">Seleccionados</p>
            <p class="text-[9px] font-bold text-gray-400 uppercase tracking-tight">Acciones en lote</p>
          </div>
        </div>
        
        <div class="w-px h-10 bg-white/10 hidden sm:block"></div>
        
        <div class="flex items-center gap-2 sm:gap-4">
          <ng-container *ngFor="let action of bulkActions">
            <app-button
              *ngIf="!action.visible || action.visible(selectedItemsList())"
              (click)="action.onClick(selectedItemsList())"
              [label]="action.label"
              [icon]="action.icon"
              variant="ghost"
              size="sm"
              [class]="getBulkActionClass(action)">
            </app-button>
          </ng-container>
          
          <div class="w-px h-10 bg-white/10 mx-2"></div>
          
          <button (click)="clearSelection()" 
                  class="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all active:scale-90"
                  title="Deseleccionar todo">
            <span class="material-icons-outlined">close</span>
          </button>
        </div>
      </div>
    </ng-template>
  `,
  styles: [`
    :host { display: block; }
    .custom-scrollbar::-webkit-scrollbar {
      height: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: rgba(0,0,0,0.02);
      border-radius: 10px;
    }
    :host-context(.dark) .custom-scrollbar::-webkit-scrollbar-track {
      background: rgba(255,255,255,0.02);
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(0,0,0,0.1);
      border-radius: 10px;
      transition: all 0.3s;
    }
    :host-context(.dark) .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(255,255,255,0.1);
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: rgba(99, 102, 241, 0.4);
    }
    @keyframes pulse-subtle {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.8; transform: scale(0.98); }
    }
    .animate-pulse-subtle {
      animation: pulse-subtle 3s infinite ease-in-out;
    }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

    @keyframes spin-once {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .animate-spin {
      animation: spin-once 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .cursor-col-resize { cursor: col-resize; }
    .resizing-active { cursor: col-resize !important; user-select: none !important; }
    .resizing-active * { pointer-events: none !important; }
  `]
})
export class AppTableComponent implements OnChanges, OnDestroy {
  private el = inject(ElementRef);
  private _columns = signal<TableColumn[]>([]);
  @Input({ required: true }) set columns(val: TableColumn[]) { this._columns.set(val); }
  get columns() { return this._columns(); }

  private _data = signal<any[]>([]);
  @Input({ required: true }) set data(val: any[]) { 
    const wasEmpty = this._data().length === 0;
    this._data.set(val || []); 
    
    // CRITICAL: Reset to Page 1 only on the VERY FIRST data load (transition from 0 to N)
    // to prevent starting on Page 2 if totalPages was 0 initially.
    if (wasEmpty && (val?.length || 0) > 0 && !this._serverSide()) {
      this.currentPage.set(1);
    }
  }
  get data() { return this._data(); }

  private _loading = signal(false);
  @Input() set loading(val: boolean) { this._loading.set(val); }
  get loading() { return this._loading(); }

  @Input() title: string = '';
  @Input() icon: string = '';

  private _count = signal<number | string | null>(null);
  @Input() set count(val: number | string | null) { this._count.set(val); }
  get count() { return this._count(); }

  private _totalElements = signal<number | null>(null);
  @Input() set totalElements(val: number | null) { this._totalElements.set(val); }
  get totalElements() { return this._totalElements(); }

  @Input() showSearch: boolean = false;

  private _serverSide = signal(false);
  @Input() set serverSide(val: boolean) { 
    this._serverSide.set(val); 
    // If switching to serverSide and no page was explicitly set yet, default to 0
    if (val && this.currentPage() === 1 && untracked(() => this._pageInputSet()) === false) {
      this.currentPage.set(0);
    }
  }
  get serverSide() { return this._serverSide(); }

  private _pageInputSet = signal(false);
  @Input() set page(val: number | undefined | null) {
    if (val !== undefined && val !== null) {
      this.currentPage.set(Number(val));
      this._pageInputSet.set(true);
    }
  }

  @Input() highlightedId: any = null;
  @Input() highlightedLabel: string = '';
  @Input() highlightedColor: string = '#6366f1';
  @Input() backendUrl: string = ''; 
  @Input() expandable: boolean = false;
  @Input() expandedId: any = null;
  @Input() rowIdKey: string = 'id';
  @Input() expandedTemplate: TemplateRef<any> | null = null;
  
  private _pageSize = signal(10);
  @Input() set pageSize(val: number) { this._pageSize.set(val); }
  get pageSize() { return this._pageSize(); }
  
  @Input() exportable: boolean = true;
  @Input() selectable: boolean = false;
  @Input() bulkActions: TableBulkAction[] = [];
  @Input() rowClass: ((item: any) => string) | null = null;
  
  @Output() rowClick = new EventEmitter<any>();
  @Output() expandedIdChange = new EventEmitter<any>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() search = new EventEmitter<string>();
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() refresh = new EventEmitter<void>();

  @ViewChild('selectionBarPortal') selectionBarPortal!: CdkPortal;
  @ViewChild('tablePortal') tablePortal!: CdkPortal;
  private portalService = inject(AppPortalService);

  searchTerm = signal('');
  selectedItems = signal<Set<any>>(new Set());
  selectedItemsList = computed(() => Array.from(this.selectedItems()));
  isFullscreen = signal(false);
  isRefreshing = signal(false);

  onRefresh() {
    this.refresh.emit();
    this.isRefreshing.set(true);
    setTimeout(() => this.isRefreshing.set(false), 1000);
  }

  toggleFullScreen() {
    this.isFullscreen.update(v => !v);
    // Disparar resize window trigger por si hay gráficos de chart.js u otros dependientes (opcional)
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
  }

  isAllSelected = computed(() => {
    const data = this.processedData();
    if (data.length === 0) return false;
    return data.every(item => this.isSelected(item));
  });

  isSomeSelected = computed(() => {
    const data = this.processedData();
    const selectedCount = data.filter(item => this.isSelected(item)).length;
    return selectedCount > 0 && selectedCount < data.length;
  });

  ngOnChanges(changes: SimpleChanges) {
    if (changes['columns'] && !changes['columns'].firstChange) {
      this.resetSort();
    }
  }

  private snapshotAllColumnWidths() {
    const tableEl = this.el.nativeElement.querySelector('table');
    if (!tableEl) return;

    const ths = tableEl.querySelectorAll('thead th');
    if (ths.length === 0) return;

    const currentCols = [...this.columns];
    const offset = this.selectable ? 1 : 0;

    ths.forEach((th: any, idx: number) => {
      const colIdx = idx - offset;
      if (colIdx >= 0 && colIdx < currentCols.length) {
        const width = th.getBoundingClientRect().width;
        currentCols[colIdx] = { ...currentCols[colIdx], width: `${width}px` };
      }
    });

    this._columns.set(currentCols);
  }

  ngOnDestroy() {
    if (this.isFullscreen()) {
      this.portalService.clearPortal();
    }
  }

  isDragging = signal(false);
  isResizing = signal(false);
  activeResizeIndex: number | null = null;
  private resizeStartX = 0;
  private resizeStartWidth = 0;
  private resizeAnimationFrame: number | null = null;

  sortKey = signal<string | null>(null);
  sortDirection = signal<'asc' | 'desc' | null>(null);
  isFiltered = computed(() => !!this.searchTerm() || !!this.sortKey());
  currentPage = signal(1); // 1-indexed for local, 0-indexed for server-side is handled in logic

  // Synchronize currentPage when totalPages changes or filters are reset
  private pageSyncEffect = effect(() => {
    const total = this.totalPages();
    const isServer = this._serverSide();
    const minPage = isServer ? 0 : 1;
    const maxPage = isServer ? Math.max(0, total - 1) : Math.max(minPage, total);
    
    untracked(() => {
      const current = this.currentPage();
      // Only reset if current page is out of bounds
      if (total > 0 && current > maxPage) {
        this.currentPage.set(minPage);
      } else if (total === 0 && current !== minPage) {
        this.currentPage.set(minPage);
      }
    });
  }, { allowSignalWrites: true });

  /**
   * Effect to manage the global attachment of the bulk actions bar portal.
   */
  private selectionPortalEffect = effect(() => {
    const count = this.selectedItems().size;
    const hasActions = this.bulkActions.length > 0;
    
    untracked(() => {
      if (count > 0 && hasActions && this.selectionBarPortal) {
        this.portalService.setOverlayPortal(this.selectionBarPortal);
      } else {
        this.portalService.clearOverlayPortal();
      }
    });
  }, { allowSignalWrites: true });

  /**
   * Effect to manage the global attachment of the table portal when in fullscreen.
   */
  private fullscreenPortalEffect = effect(() => {
    const isFull = this.isFullscreen();
    
    untracked(() => {
      if (isFull && this.tablePortal) {
        this.portalService.setPortal(this.tablePortal);
      } else {
        this.portalService.clearPortal();
      }
    });
  }, { allowSignalWrites: true });

  onSearchChange(term: string) {
    this.searchTerm.set(term);
    this.currentPage.set(this._serverSide() ? 0 : 1);
    this.search.emit(term);
  }

  onPageSizeChange(event: any) {
    const size = Number(event.target.value);
    this._pageSize.set(size);
    this.currentPage.set(this._serverSide() ? 0 : 1);
    this.pageSizeChange.emit(size);
  }

  resetFilters() {
    this.searchTerm.set('');
    this.resetSort();
    this.clearSelection();
    this.search.emit('');
  }

  toggleSelection(item: any) {
    const set = new Set(this.selectedItems());
    const id = item[this.rowIdKey];
    
    // Check by ID if possible
    let itemInSet = Array.from(set).find(i => i[this.rowIdKey] === id);
    
    if (itemInSet) {
      set.delete(itemInSet);
    } else {
      set.add(item);
    }
    
    this.selectedItems.set(set);
    this.selectionChange.emit(Array.from(set));
  }

  isSelected(item: any): boolean {
    const id = item[this.rowIdKey];
    return Array.from(this.selectedItems()).some(i => i[this.rowIdKey] === id);
  }

  toggleAll() {
    const data = this.processedData();
    const set = new Set(this.selectedItems());
    
    if (this.isAllSelected()) {
      // Unselect all in current page
      data.forEach(item => {
        const id = item[this.rowIdKey];
        const itemInSet = Array.from(set).find(i => i[this.rowIdKey] === id);
        if (itemInSet) set.delete(itemInSet);
      });
    } else {
      // Select all in current page
      data.forEach(item => {
        const id = item[this.rowIdKey];
        const itemInSet = Array.from(set).find(i => i[this.rowIdKey] === id);
        if (!itemInSet) set.add(item);
      });
    }
    
    this.selectedItems.set(set);
    this.selectionChange.emit(Array.from(set));
  }

  clearSelection() {
    this.selectedItems.set(new Set());
    this.selectionChange.emit([]);
    // Clear portal as well to be safe
    this.portalService.clearOverlayPortal();
  }

  getBulkActionClass(action: TableBulkAction): string {
    switch (action.variant) {
      case 'danger': return '!text-rose-400 hover:!bg-rose-500/10';
      case 'warning': return '!text-amber-400 hover:!bg-amber-500/10';
      case 'emerald': return '!text-emerald-400 hover:!bg-emerald-500/10';
      case 'success': return '!text-emerald-400 hover:!bg-emerald-500/10';
      case 'primary': return '!text-primary-400 hover:!bg-primary-500/10';
      default: return '!text-gray-300 hover:!bg-white/10';
    }
  }

  exportToCsv() {
    const dataToExport = this._data();
    if (!dataToExport || dataToExport.length === 0) return;

    const exportableCols = this.columns.filter(col => col.type !== 'actions' && col.type !== 'image' && col.key);
    const headers = exportableCols.map(col => col.label).join(',');

    const rows = dataToExport.map(item => {
      return exportableCols.map(col => {
        let val = this.getValue(item, col);
        if (val === null || val === undefined) val = '';
        const stringVal = String(val).replace(/"/g, '""');
        return `"${stringVal}"`;
      }).join(',');
    });

    // Added UTF-8 BOM (\uFEFF) for Excel compatibility
    const BOM = '\uFEFF';
    const csvContent = BOM + [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${this.title || 'export'}_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  getHighlightColor() {
    return this.highlightedColor;
  }

  getDisplayCount() {
    if (this.totalElements !== null) return this.totalElements;
    return this.count;
  }

  getTotalCount() {
    const totalEl = this._totalElements();
    if (totalEl !== null) return totalEl;
    const c = this._count();
    if (c !== null) return Number(c);
    return this._data().length;
  }

  hasData() {
    return this._data().length > 0;
  }

  processedData = computed(() => {
    let list = [...this._data()];

    if (this._serverSide()) return list;

    // 1. Filter locally if showSearch and not serverSide
    const search = this.searchTerm().toLowerCase();
    if (search) {
      list = list.filter(item => {
        return this.columns.some(col => {
          if (!col.key) return false;
          const val = String(this.getValue(item, col)).toLowerCase();
          return val.includes(search);
        });
      });
    }
    
    // 2. Sort
    const key = this.sortKey();
    const dir = this.sortDirection();
    if (key && dir) {
      list.sort((a, b) => {
        const valA = this.getSortValue(a, key);
        const valB = this.getSortValue(b, key);
        
        if (valA === valB) return 0;
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        
        const comparison = valA < valB ? -1 : 1;
        return dir === 'asc' ? comparison : -comparison;
      });
    }

    // 3. Paginate
    const size = this.pageSize;
    const page = this.currentPage();
    const start = (page - 1) * size;
    return list.slice(start, start + size);
  });

  totalPages = computed(() => {
    const total = this.getTotalCount();
    return Math.ceil(total / this.pageSize);
  });

  startIndex = computed(() => {
    const page = this.currentPage();
    const size = this.pageSize;
    return this._serverSide() ? (page * size) : ((page - 1) * size);
  });

  endIndex = computed(() => {
    const total = this.getTotalCount();
    if (this._serverSide()) {
      return Math.min((this.currentPage() + 1) * this.pageSize, total);
    }
    return Math.min(this.startIndex() + this.pageSize, total);
  });

  visiblePages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    const maxVisible = 5;

    let start = Math.max(this._serverSide() ? 0 : 1, current - 2);
    let end = Math.min(this._serverSide() ? total - 1 : total, start + (maxVisible - 1));
    
    if (end - start < (maxVisible - 1)) {
      start = Math.max(this._serverSide() ? 0 : 1, end - (maxVisible - 1));
    }
    
    for (let i = start; i <= end; i++) {
        pages.push(i);
    }
    return pages;
  });

  goToPage(page: number) {
    this.currentPage.set(page);
    this.pageChange.emit(page);
  }

  nextPage() {
    const limit = this._serverSide() ? this.totalPages() - 1 : this.totalPages();
    if (this.currentPage() < limit) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  prevPage() {
    const limit = this._serverSide() ? 0 : 1;
    if (this.currentPage() > limit) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  toggleSort(col: TableColumn) {
    if (this.sortKey() === col.key) {
      if (this.sortDirection() === 'asc') {
        this.sortDirection.set('desc');
      } else {
        this.sortKey.set(null);
        this.sortDirection.set(null);
      }
    } else {
      this.sortKey.set(col.key);
      this.sortDirection.set('asc');
    }
    this.currentPage.set(this._serverSide() ? 0 : 1);
  }

  isSortable(col: TableColumn): boolean {
    if (!col.key || col.sortable === false) return false;
    if (col.type === 'actions' || col.type === 'image') return false;
    return true;
  }

  resetSort() {
    this.sortKey.set(null);
    this.sortDirection.set(null);
    this.currentPage.set(this._serverSide() ? 0 : 1);
  }

  getSortValue(item: any, key: string): any {
    const col = this.columns.find(c => c.key === key);
    if (col?.transform) {
      return col.transform(item);
    }
    return key.split('.').reduce((obj, k) => obj && obj[k], item);
  }

  private startX = 0;
  private scrollLeft = 0;
  private moved = false;

  startDragging(e: MouseEvent, el: HTMLDivElement) {
    this.isDragging.set(true);
    this.startX = e.pageX - el.offsetLeft;
    this.scrollLeft = el.scrollLeft;
    this.moved = false;
  }

  stopDragging() {
    this.isDragging.set(false);
  }

  moveTable(e: MouseEvent, el: HTMLDivElement) {
    if (this.isResizing()) return;
    if (!this.isDragging()) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - this.startX) * 2; 
    
    if (Math.abs(x - (this.startX + el.offsetLeft)) > 5) {
      this.moved = true;
    }

    el.scrollLeft = this.scrollLeft - walk;
  }

  // --- Column Resizing Logic ---
  onResizeStart(event: MouseEvent, index: number) {
    event.preventDefault();
    event.stopPropagation();
    
    // Capture ALL current widths before switching to fixed layout
    // This allows the table to remain "auto" until the user decides to resize something
    this.snapshotAllColumnWidths();

    this.isResizing.set(true);
    this.activeResizeIndex = index;
    this.resizeStartX = event.clientX;
    
    // Get current width of the target column from our newly captured state
    const th = (event.target as HTMLElement).closest('th');
    if (th) {
      this.resizeStartWidth = th.getBoundingClientRect().width;
    }

    document.body.classList.add('resizing-active');
  }

  @HostListener('window:mousemove', ['$event'])
  onResizeMove(event: MouseEvent) {
    if (!this.isResizing() || this.activeResizeIndex === null) return;

    if (this.resizeAnimationFrame) {
      cancelAnimationFrame(this.resizeAnimationFrame);
    }

    const index = this.activeResizeIndex;
    if (index === null) return;

    this.resizeAnimationFrame = requestAnimationFrame(() => {
      const deltaX = event.clientX - this.resizeStartX;
      const newWidth = Math.max(60, this.resizeStartWidth + deltaX);
      
      const upCols = [...this.columns];
      upCols[index] = {
        ...upCols[index],
        width: `${newWidth}px`
      };
      
      this._columns.set(upCols);
    });
  }

  @HostListener('window:mouseup')
  onResizeEnd() {
    if (this.isResizing()) {
      this.isResizing.set(false);
      this.activeResizeIndex = null;
      document.body.classList.remove('resizing-active');
      if (this.resizeAnimationFrame) {
        cancelAnimationFrame(this.resizeAnimationFrame);
      }
    }
  }

  onRowClick(event: MouseEvent, item: any) {
    if (this.moved) {
      this.moved = false;
      return;
    }

    // Default behavior for expanding
    if (this.expandable) {
      const newId = this.expandedId === item[this.rowIdKey] ? null : item[this.rowIdKey];
      this.expandedId = newId;
      this.expandedIdChange.emit(newId);
    }

    // If selectable, row click toggles selection UNLESS it's an action button or link
    const target = event.target as HTMLElement;
    const isInteractive = target.closest('button') || target.closest('a') || target.closest('input');
    
    if (this.selectable && !isInteractive && !this.expandable) {
       this.toggleSelection(item);
    }

    this.rowClick.emit(item);
  }

  getValue(item: any, col: TableColumn): any {
    if (col.transform) return col.transform(item);
    const key = col.key;
    if (!key) return '';
    return key.split('.').reduce((obj, k) => obj && obj[k], item);
  }

  getTypedCustomCellClass(item: any, col: TableColumn): string {
    const css = col.cssClass;
    if (!css) return '';
    return typeof css === 'function' ? css(item) : css;
  }

  getMultiBadges(item: any, col: TableColumn): { label: string; variant: string }[] {
    if (col.multiBadge) return col.multiBadge(item);
    return [];
  }
 
  getMultiBadgeClass(variant: string): string {
    switch(variant) {
      case 'primary': return 'bg-primary-50 text-primary-600 border-primary-100 dark:bg-primary-900/30 dark:text-primary-400 dark:border-primary-800';
      case 'success': return 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800';
      case 'warning': return 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800';
      case 'danger': return 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800';
      case 'info': return 'bg-primary-50 text-primary-600 border-primary-100 dark:bg-primary-900/30 dark:text-primary-400 dark:border-primary-800';
      default: return 'bg-gray-50 text-gray-600 border-gray-100 dark:bg-gray-800/50 dark:text-gray-400 dark:border-gray-700';
    }
  }
 
  getAvatarBackground(item: any, col: TableColumn): string {
    const bg = col.avatar?.background;
    if (!bg) return 'linear-gradient(135deg, #6366f1, #8b5cf6)';
    return typeof bg === 'function' ? bg(item) : bg;
  }

  getBadgeClasses(badge: { label: string; variant: string }): string {
    switch (badge.variant) {
      case 'indigo': return 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 border-primary-200 dark:border-primary-800';
      case 'danger': return 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800';
      case 'success': return 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'warning': return 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600';
    }
  }

  getIndicatorColorClass(indicator: { color: string; pulse: boolean }): string {
    switch (indicator.color) {
      case 'emerald': return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]';
      case 'indigo':  return 'bg-primary-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]';
      case 'rose':    return 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]';
      default:        return 'bg-gray-300 dark:bg-gray-600';
    }
  }

  getBackendImageUrl(path: string | null | undefined): string {
    if (!path) return 'assets/no-img.png';
    if (path.startsWith('http')) return path;
    return `${this.backendUrl}${path}`;
  }

  getActions(col: TableColumn): TableAction[] {
    return col.config?.actions || [];
  }

  isActionVisible(action: TableAction, item: any): boolean {
    return action.visible ? action.visible(item) : true;
  }

  isActionDisabled(action: TableAction, item: any): boolean {
    return action.disabled ? action.disabled(item) : false;
  }

  getStatusClasses(item: any, col: TableColumn): string {
    const value = this.getValue(item, col);
    if (col.config?.getStatusClass) {
      return col.config.getStatusClass(value, item);
    }
    return 'bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300';
  }

  getStatusLabel(item: any, col: TableColumn): string {
    const value = this.getValue(item, col);
    if (col.config?.translateStatus) {
      return col.config.translateStatus(value, item);
    }
    return value;
  }

  trackByFn(index: number, item: any) {
    return item[this.rowIdKey] || index;
  }
}
