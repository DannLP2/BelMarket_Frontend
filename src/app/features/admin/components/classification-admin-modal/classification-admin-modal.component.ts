import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { signal, computed, effect, untracked } from '@angular/core';
import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../../core/services/app-portal.service';
import { AppStickyActionBarComponent } from '../../../../shared/components/app-sticky-action-bar/app-sticky-action-bar.component';

@Component({
  selector: 'app-classification-admin-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, PortalModule, AppStickyActionBarComponent],
  template: `
    <!-- DESKTOP MODAL -->
    <app-modal 
      *ngIf="!isMobile()"
      [isOpen]="show" 
      (close)="onClose()" 
      size="lg" 
      layout="horizontal"
      variant="form"
      [title]="(isEditing ? 'Editar ' : 'Nueva ') + (type === 'category' ? 'Categoría' : 'Marca')"
      [subtitle]="'BelMarket Admin | Gestión de ' + (type === 'category' ? 'Categorías' : 'Marcas')"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!loading">
      
      <div modal-sidebar class="flex flex-col h-full bg-gray-50/50 dark:bg-black/20 backdrop-blur-sm p-4 lg:p-5 overflow-y-auto overflow-x-hidden custom-scrollbar">
         <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
      </div>
      <div modal-body class="h-full flex flex-col justify-center">
         <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>
      <div modal-footer class="flex items-center justify-between w-full px-1">
         <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-modal>

    <!-- MOBILE MODAL -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="show"
      (close)="onClose()"
      variant="form"
      [title]="(isEditing ? 'Editar ' : 'Nueva ') + (type === 'category' ? 'Categoría' : 'Marca')"
      [subtitle]="'Gestión de ' + (type === 'category' ? 'Categorías' : 'Marcas')"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!loading">
      
      <div modal-body class="flex flex-col gap-8 w-full pt-2">
         <div class="w-full">
            <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
         </div>
         <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent my-2"></div>
         <div class="w-full flex flex-col items-center">
            <ng-container *ngTemplateOutlet="mainContent"></ng-container>
         </div>
      </div>
      <div modal-footer class="flex items-center justify-between w-full">
         <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-mobile-modal>

    <!-- REUSABLE TEMPLATES -->
    <ng-template #sidebarContent>
        <div class="space-y-6 flex flex-col items-center pt-2">
          
          <!-- Large Identity Icon -->
          <div class="relative group">
            <div class="absolute -inset-4 bg-primary-500/20 rounded-[3rem] blur-2xl group-hover:bg-primary-500/30 transition-all duration-700 opacity-0 group-hover:opacity-100"></div>
            
            <div class="relative w-24 h-24 rounded-[2rem] bg-white dark:bg-gray-800 border-2 border-slate-200 shadow-xl flex items-center justify-center transition-all duration-500 group-hover:scale-105 group-hover:rotate-3">
              <div class="w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner" 
                   [ngClass]="type === 'category' ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-500' : 'bg-orange-50 dark:bg-orange-900/40 text-orange-500'">
                <span class="material-icons-outlined text-3xl">{{ type === 'category' ? 'folder' : 'verified' }}</span>
              </div>
              
              <!-- Badge Overlay -->
              <div class="absolute -top-1 -right-1 w-7 h-7 rounded-lg bg-white dark:bg-gray-700 shadow-lg border border-slate-200 flex items-center justify-center animate-bounce">
                 <span class="material-icons-outlined text-emerald-500 text-sm font-black">check_circle</span>
              </div>
            </div>
          </div>

          <!-- Metadata Dashboard -->
          <div class="w-full space-y-3.5">
             <div class="flex items-center gap-1.5 px-0.5">
                <div class="w-3.5 h-3.5 rounded-sm bg-primary-500/10 flex items-center justify-center">
                   <span class="material-icons-outlined text-primary-500 text-[6px] font-black">analytics</span>
                </div>
                <h4 class="text-[7px] font-black uppercase tracking-wider text-muted">Métricas</h4>
             </div>

             <div class="flex flex-col gap-2.5">
                <div class="bg-white dark:bg-gray-800/40 rounded-xl border border-slate-200 p-3.5 shadow-sm space-y-1 group/item hover:border-primary-500/30 transition-all">
                   <p class="text-[6px] font-black text-muted uppercase tracking-wider leading-none mb-0.5">Impacto en Catálogo</p>
                   <div class="flex items-end gap-1">
                      <span class="text-xl font-black text-main dark:text-white leading-none">{{ item?.productCount || 0 }}</span>
                      <span class="text-[7px] font-bold text-muted mb-0.5 uppercase tracking-tighter">productos</span>
                   </div>
                   <!-- Simple Progress Bar -->
                   <div class="mt-2 h-1 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div class="h-full bg-primary-500 rounded-full transition-all duration-1000" [style.width.%]="Math.min(100, (item?.productCount || 0) * 10)"></div>
                   </div>
                </div>

                <div class="bg-white dark:bg-gray-800/40 rounded-xl border border-slate-200 p-3.5 shadow-sm flex items-center gap-2.5 group/status hover:border-emerald-500/30 transition-all">
                   <div class="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                      <span class="material-icons-outlined text-base">visibility</span>
                   </div>
                   <div class="min-w-0">
                      <p class="text-[6px] font-black text-muted uppercase tracking-wider leading-none mb-0.5">Visibilidad</p>
                      <p class="text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter border-b border-emerald-500/20 pb-0.5 truncate">PÚBLICA</p>
                   </div>
                </div>
             </div>
          </div>

          <!-- Helper Note -->
          <div class="p-3.5 rounded-xl bg-primary-500/5 border border-primary-500/10 space-y-1">
             <div class="flex items-center gap-1">
                <span class="material-icons-outlined text-primary-500 text-[10px]">auto_fix_high</span>
                <p class="text-[6px] font-black uppercase tracking-wider text-primary-600">Sugerencia</p>
             </div>
             <p class="text-[7px] font-bold text-primary-900/40 dark:text-primary-200/20 leading-tight italic">
                Nombres únicos facilitan el filtrado.
             </p>
          </div>

        </div>
    </ng-template>

    <ng-template #mainContent>
        <form (ngSubmit)="onSave()" id="classForm" #classFormRef="ngForm" class="space-y-10 lg:space-y-12 p-2 max-w-md mx-auto w-full">
          
          <!-- New: Type Toggle (Only if NOT editing) -->
          <div *ngIf="!item?.id" class="space-y-4 animate-fade-in">
             <div class="flex items-center gap-3">
               <span class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-gray-800 text-muted flex items-center justify-center text-sm font-black">01</span>
               <h3 class="text-xs font-black uppercase tracking-[0.2em] text-main dark:text-white leading-none">Tipo de Clasificación</h3>
             </div>
             
             <div class="pl-11">
                <div class="flex p-1.5 bg-gray-100 dark:bg-white/[0.03] border border-slate-200 rounded-[2rem] w-full shadow-inner">
                   <button type="button" (click)="type = 'category'"
                           class="flex-1 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2"
                           [ngClass]="type === 'category' ? 'bg-primary-600 text-white shadow-xl transform scale-[1.02]' : 'text-gray-400 hover:text-main dark:hover:text-white'">
                      <span class="material-icons-outlined text-sm">category</span> Categoría
                   </button>
                   <button type="button" (click)="type = 'brand'"
                           class="flex-1 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2"
                           [ngClass]="type === 'brand' ? 'bg-orange-600 text-white shadow-xl transform scale-[1.02]' : 'text-gray-400 hover:text-main dark:hover:text-white'">
                      <span class="material-icons-outlined text-sm">verified</span> Marca
                   </button>
                </div>
             </div>
          </div>

          <div class="space-y-8">
            <div class="flex items-center gap-3">
              <span class="w-10 h-10 rounded-2xl bg-primary-500 text-white flex items-center justify-center text-base font-black shadow-lg shadow-primary-500/30">
                <span class="material-icons-outlined">{{ !item?.id ? 'add_box' : 'edit_note' }}</span>
              </span>
              <div>
                <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white leading-none">Identidad Principal</h3>
                <p class="text-[9px] text-muted font-bold uppercase tracking-widest mt-1.5 ml-0.5">Define cómo aparecerá en el menú</p>
              </div>
            </div>

            <div class="pl-14 space-y-6">
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">
                  Nombre Oficial <span class="text-rose-500">*</span>
                </label>
                <div class="relative group">
                   <input type="text" 
                          [placeholder]="'Ej: ' + (type === 'category' ? 'Perfumería Extra' : 'Givenchy')" 
                          name="name" 
                          [(ngModel)]="name" 
                          #nameModel="ngModel"
                          required
                          class="form-input-premium w-full text-lg !py-5 focus:scale-[1.02] origin-left"
                           (ngModelChange)="onFormValueChange()"
                           [class.border-rose-500]="nameModel.invalid && nameModel.touched">
                   
                   <!-- Interactive Indicator -->
                   <div class="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-focus-within:opacity-100 transition-all">
                      <div class="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800">
                         <div class="w-1 h-1 rounded-full bg-primary-500 animate-ping"></div>
                         <p class="text-[8px] font-black text-primary-500 uppercase tracking-widest">Editando...</p>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Action Preview -->
          <div *ngIf="name" class="pl-14 animate-fade-in">
             <div class="p-6 rounded-[2.5rem] bg-gray-50 dark:bg-white/[0.02] border border-slate-200 border-dashed flex items-center justify-between group/suggest">
                <div class="space-y-1">
                   <p class="text-[8px] font-black text-muted uppercase tracking-widest">Slug sugerido</p>
                   <p class="text-xs font-bold text-primary-500 tracking-tight">{{ name.toLowerCase().replace(' ', '-') }}</p>
                </div>
                <div class="w-8 h-8 rounded-xl bg-white dark:bg-gray-800 shadow-sm border border-slate-200 flex items-center justify-center opacity-40 group-hover/suggest:opacity-100 transition-all">
                   <span class="material-icons-outlined text-sm">auto_fix_high</span>
                </div>
             </div>
          </div>

        </form>
    </ng-template>

    <ng-template #footerContent>
       <div class="flex items-center justify-between w-full px-1">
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
                  form="classForm"
                  [disabled]="classFormRef?.invalid || !name.trim()"
                  [loading]="loading"
                  [label]="type === 'category' ? 'Crear Categoría' : 'Crear Marca'"
                  icon="add_circle"
                  [variant]="type === 'category' ? 'primary' : 'indigo'"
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
  `]
})
export class ClassificationAdminModalComponent implements OnChanges {
  @Input() show = false;
  @Input() item: any = null;
  @Input() type: 'category' | 'brand' = 'category';
  @Input() loading = false;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ name: string, type: 'category' | 'brand' }>();

  breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  @ViewChild('classFormRef') classFormRef?: NgForm;
  @ViewChild('actionBarPortal') actionBarPortal!: CdkPortal;
  private portalService = inject(AppPortalService);

  name = '';
  Math = Math;
  initialNameSnapshot = signal<string>('');
  currentNameSnapshot = signal<string>('');

  isEditing = false;

  hasChanges = computed(() => {
    return this.initialNameSnapshot() !== this.currentNameSnapshot();
  });


  onFormValueChange() {
    this.currentNameSnapshot.set(this.name);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['show'] || changes['item']) {
      if (this.show) {
        this.isEditing = !!this.item?.id;
        this.name = this.item?.name ?? '';
        this.initialNameSnapshot.set(this.name);
        this.currentNameSnapshot.set(this.name);
        if (this.item?.id && this.item?.type) {
          this.type = this.item.type;
        }
      }
    }
  }

  onClose() {
    this.close.emit();
    this.resetForm();
  }

  resetForm() {
    this.name = this.item?.name ?? '';
    this.initialNameSnapshot.set(this.name);
    this.currentNameSnapshot.set(this.name);
    if (this.classFormRef) {
      this.classFormRef.form.markAsPristine();
    }
  }

  onSave() {
    if (this.name.trim()) {
      this.save.emit({ name: this.name, type: this.type });
    }
  }
}
