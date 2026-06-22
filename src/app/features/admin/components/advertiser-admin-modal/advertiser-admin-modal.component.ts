import { Component, Input, Output, EventEmitter, inject, signal, computed, effect, untracked, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdvertiserDto } from '../../../../core/services/banner.service';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../core/services/toast.service';

import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../../core/services/app-portal.service';
import { AppStickyActionBarComponent } from '../../../../shared/components/app-sticky-action-bar/app-sticky-action-bar.component';

@Component({
  selector: 'app-advertiser-admin-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, PortalModule, AppStickyActionBarComponent, AppCurrencyPipe],
  template: `
    <!-- DESKTOP MODAL -->
    <app-modal
      *ngIf="!isMobile()"
      [isOpen]="show"
      (close)="onClose()"
      size="xl"
      layout="horizontal"
      variant="form"
      [title]="isEditing ? 'Editar Anunciante' : 'Nuevo Anunciante'"
      [subtitle]="isEditing ? 'Actualiza la información de la marca' : 'Registra una nueva empresa para pauta'"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!isSaving()">

      <div modal-sidebar class="flex flex-col h-full bg-gray-50/50 dark:bg-black/40 backdrop-blur-md p-5 overflow-y-auto custom-scrollbar border-r border-gray-100 dark:border-white/5">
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
      [title]="isEditing ? 'Editar Anunciante' : 'Nuevo Anunciante'"
      subtitle="Publicidad & Pauta"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!isSaving()">

      <div modal-body class="flex flex-col gap-6 w-full pt-2">
        <div class="w-full">
          <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
        </div>
        <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent"></div>
        <div class="w-full">
          <ng-container *ngTemplateOutlet="mainContent"></ng-container>
        </div>
      </div>
      <div modal-footer class="flex items-center justify-between w-full">
        <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-mobile-modal>

    <!-- ── REUSABLE TEMPLATES ── -->

    <ng-template #sidebarContent>
      <div class="space-y-6">
        <!-- Icon -->
        <div class="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center shadow-xl">
          <span class="material-icons-outlined text-white text-2xl">add_business</span>
        </div>

        <!-- Info -->
        <div>
          <h3 class="text-xl font-black text-main dark:text-white brand-font tracking-tight mb-2">
            {{ form.name || (isEditing ? 'Anunciante' : 'Nueva Marca') }}
          </h3>
          <p class="text-xs text-muted font-bold leading-relaxed">
            Los anunciantes son empresas o marcas que publicitan en BelMarket a través de banners y slots de afiliación.
          </p>
        </div>

        <div class="w-full aspect-square max-h-44 rounded-3xl bg-gray-50 dark:bg-gray-800 border-2 border-dashed border-subtle flex items-center justify-center overflow-hidden relative group/preview">
          <!-- Main Preview: Banner -->
          <img *ngIf="adPreview() || form.adImageUrl" [src]="adPreview() || form.adImageUrl" class="w-full h-full object-cover">
          <span *ngIf="!adPreview() && !form.adImageUrl" class="material-icons-outlined text-muted text-4xl">panorama</span>
          
          <!-- Floating Logo Overlay -->
          <div *ngIf="logoPreview() || form.logoUrl" 
               class="absolute bottom-3 right-3 w-12 h-12 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/10 shadow-xl p-1.5 animate-in zoom-in slide-in-from-bottom-2 duration-500 z-10">
            <img [src]="logoPreview() || form.logoUrl" class="w-full h-full object-contain">
          </div>

          <div *ngIf="isSaving()" class="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-40">
            <span class="material-icons-outlined text-white text-2xl animate-spin">autorenew</span>
          </div>
        </div>

        <!-- Benefits -->
        <ul class="space-y-3 mt-auto">
          <li class="flex items-start gap-3">
            <span class="material-icons-outlined text-primary-500 text-lg mt-0.5">check_circle</span>
            <div>
              <span class="text-[10px] font-black text-main dark:text-white uppercase tracking-widest">Branding Profesional</span>
              <p class="text-[10px] text-muted font-bold">Tu logo aparece en todos los banners activos.</p>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <span class="material-icons-outlined text-primary-500 text-lg mt-0.5">check_circle</span>
            <div>
              <span class="text-[10px] font-black text-main dark:text-white uppercase tracking-widest">Métricas en Tiempo Real</span>
              <p class="text-[10px] text-muted font-bold">Visualizaciones y clics registrados automáticamente.</p>
            </div>
          </li>
        </ul>
      </div>
    </ng-template>

    <ng-template #mainContent>
      <form class="space-y-8 lg:space-y-6 lg:p-2">

        <!-- Section 01: Identidad -->
        <section class="space-y-5">
          <div class="flex items-center gap-3">
            <span class="w-8 h-8 rounded-xl bg-primary-500 text-white flex items-center justify-center text-sm font-black">01</span>
            <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Identidad de la Marca</h3>
          </div>
          <div class="pl-11 space-y-4">
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Nombre de la Empresa <span class="text-rose-500">*</span></label>
              <input [(ngModel)]="form.name" name="name"
                     placeholder="Ej: Tech Corp S.A."
                     class="form-input-premium w-full font-bold"
                     (ngModelChange)="onFormValueChange()">
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Email de Contacto</label>
                <input [(ngModel)]="form.contactEmail" name="email" type="email"
                       placeholder="contacto@empresa.com"
                       class="form-input-premium w-full"
                       (ngModelChange)="onFormValueChange()">
              </div>
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Sitio Web</label>
                <input [(ngModel)]="form.websiteUrl" name="website"
                       placeholder="https://empresa.com"
                       class="form-input-premium w-full"
                       (ngModelChange)="onFormValueChange()">
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Persona de Contacto</label>
                <input [(ngModel)]="form.contactName" name="contactName"
                       placeholder="Nombre del responsable"
                       class="form-input-premium w-full"
                       (ngModelChange)="onFormValueChange()">
              </div>
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Teléfono</label>
                <input [(ngModel)]="form.phone" name="phone" type="tel"
                       placeholder="+57 300 000 0000"
                       class="form-input-premium w-full"
                       (ngModelChange)="onFormValueChange()">
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Descripción de la Empresa (Modal de Marca)</label>
              <textarea [(ngModel)]="form.companyDescription" name="companyDescription" rows="3"
                     placeholder="Breve descripción para el público..."
                     class="form-input-premium w-full text-sm"
                     (ngModelChange)="onFormValueChange()"></textarea>
            </div>
            
            <div class="space-y-2 mt-4">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Ubicación Estratégica (Posición en Web)</label>
              <select [(ngModel)]="form.placement" name="placement" class="form-input-premium w-full text-base"
                      (ngModelChange)="onFormValueChange()">
                <option value="PRODUCT_LIST">Inicio / Catálogo / Resultados</option>
                <option value="PRODUCT_DETAIL">Detalle de Producto</option>
                <option value="CHECKOUT">Carrito / Reserva</option>
              </select>
            </div>
            <div class="space-y-3 mt-6">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Plan Contratado (Meses)</label>
              
              <div class="grid grid-cols-3 gap-2.5">
                <button *ngFor="let p of plans" 
                        type="button"
                        (click)="form.durationMonths = p.months; onFormValueChange()"
                        class="relative group rounded-2xl border-2 p-3 transition-all duration-300 text-center flex flex-col items-center gap-1.5 overflow-hidden"
                        [ngClass]="{
                          'border-transparent bg-primary-500 dark:bg-primary-600 shadow-xl shadow-primary-500/20': form.durationMonths === p.months,
                          'border-subtle bg-surface dark:bg-gray-800/50 hover:border-primary-500/40 dark:hover:border-primary-400/40': form.durationMonths !== p.months
                        }">
                  
                  <!-- Icon & Badge -->
                  <div class="w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
                       [ngClass]="{
                         'bg-white/20 text-white': form.durationMonths === p.months,
                         'bg-primary-50 dark:bg-primary-900/40 text-primary-500 dark:text-primary-400': form.durationMonths !== p.months
                       }">
                    <span class="material-icons-outlined text-sm">{{p.icon}}</span>
                  </div>

                  <div class="flex flex-col">
                    <span class="text-[9px] font-black uppercase tracking-tighter"
                          [ngClass]="{
                            'text-white/90': form.durationMonths === p.months,
                            'text-muted dark:text-gray-400': form.durationMonths !== p.months
                          }">
                      {{p.months}} Meses
                    </span>
                    <span class="text-xs font-black"
                          [ngClass]="{
                            'text-white': form.durationMonths === p.months,
                            'text-gray-900 dark:text-white': form.durationMonths !== p.months
                          }">
                      {{ p.price | appCurrency }}
                    </span>
                  </div>

                  <!-- Active indicator dot -->
                  <div *ngIf="form.durationMonths === p.months" 
                       class="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-white shadow-sm"></div>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Section 02: Logo -->
        <section class="space-y-5">
          <div class="flex items-center gap-3">
            <span class="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center text-sm font-black">02</span>
            <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Logo de la Empresa</h3>
          </div>
          <div class="pl-11 space-y-4">
            <!-- Upload Drop Area -->
            <div class="relative group/logo-zone">
              <input type="file" (change)="onFileSelected($event)" accept="image/*"
                     class="absolute inset-0 opacity-0 cursor-pointer z-30 w-full h-full" [disabled]="isSaving()">
              
              <div class="border-2 border-dashed border-subtle rounded-3xl min-h-[140px] flex items-center justify-center gap-3 transition-all group-hover/logo-zone:border-primary-500 group-hover/logo-zone:bg-primary-50/10 dark:group-hover/logo-zone:bg-primary-500/5 relative overflow-hidden select-none">
                
                <!-- Preview Image -->
                <img *ngIf="logoPreview() || form.logoUrl" 
                     [src]="logoPreview() || form.logoUrl" 
                     class="absolute inset-0 w-full h-full object-contain p-4 z-10">
                
                <!-- Placeholder (Only visible if no preview) -->
                <div *ngIf="!logoPreview() && !form.logoUrl" class="flex items-center gap-3">
                  <span class="material-icons-outlined text-primary-500 text-3xl">cloud_upload</span>
                  <div>
                    <p class="text-sm font-bold text-main dark:text-white">Haz clic o arrastra el Logo</p>
                    <p class="text-[10px] text-muted font-bold">Respetará el color de fondo original</p>
                  </div>
                </div>

                <!-- Hover Overlay (Only visible if preview exists) -->
                <div *ngIf="logoPreview() || form.logoUrl" 
                     class="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center opacity-0 group-hover/logo-zone:opacity-100 transition-opacity z-20">
                  <span class="material-icons-outlined text-white text-2xl mb-1">style</span>
                  <span class="text-white text-[10px] font-black uppercase tracking-widest">Cambiar Logo</span>
                </div>
              </div>
            </div>
            <!-- URL input -->
            <div class="space-y-1">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">O pega una URL directa (Logo)</label>
              <input [(ngModel)]="form.logoUrl" name="logoUrl"
                     placeholder="https://cdn.empresa.com/logo.png"
                     class="w-full bg-transparent border-b-2 border-subtle px-1 py-2 text-[11px] outline-none focus:border-primary-500 transition-all font-mono">
            </div>
          </div>
        </section>

        <!-- Section 03: Anuncio (Pauta Externa) -->
        <section class="space-y-5 border-t border-subtle pt-6">
          <div class="flex items-center gap-3">
            <span class="w-8 h-8 rounded-xl bg-indigo-500 text-white flex items-center justify-center text-sm font-black">03</span>
            <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white">Creatividad Principal</h3>
          </div>
          <div class="pl-11 space-y-4">
            <!-- Upload Ad Image -->
            <div class="relative group/ad-zone select-none">
              <input type="file" (change)="onAdFileSelected($event)" accept="image/*"
                     class="absolute inset-0 opacity-0 cursor-pointer z-30 w-full h-full" [disabled]="isSaving()">
              
              <div class="border-2 border-dashed border-subtle rounded-3xl aspect-[21/9] w-full flex items-center justify-center gap-3 transition-all group-hover/ad-zone:border-indigo-500 group-hover/ad-zone:bg-indigo-50/10 dark:group-hover/ad-zone:bg-indigo-500/5 overflow-hidden relative">
                
                <!-- Preview Image -->
                <img *ngIf="adPreview() || form.adImageUrl" 
                     [src]="adPreview() || form.adImageUrl" 
                     class="absolute inset-0 w-full h-full object-cover rounded-[1.4rem]" 
                     [class.opacity-40]="!adPreview() && form.adImageUrl">
                
                <!-- Placeholder (Only visible if no preview) -->
                <div *ngIf="!adPreview() && !form.adImageUrl" class="flex flex-col items-center gap-2 relative z-20">
                  <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 mb-1">
                    <span class="material-icons-outlined text-2xl">panorama</span>
                  </div>
                  <div class="text-center">
                    <p class="text-sm font-bold text-main dark:text-white">Haz clic para cargar el Banner</p>
                    <p class="text-[10px] text-muted font-bold">Tamaño recomendado: 1920x820px (21:9)</p>
                  </div>
                </div>

                <!-- Hover Overlay (Visible on hover if image exists) -->
                <div *ngIf="adPreview() || form.adImageUrl" 
                     class="absolute inset-0 bg-indigo-900/40 backdrop-blur-[2px] flex flex-col items-center justify-center opacity-0 group-hover/ad-zone:opacity-100 transition-opacity z-20">
                  <span class="material-icons-outlined text-white text-3xl mb-1">add_photo_alternate</span>
                  <span class="text-white text-[10px] font-black uppercase tracking-widest">Cambiar Creatividad</span>
                </div>
              </div>
            </div>
            
            <div class="grid grid-cols-1 gap-4 mt-4">
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Título del Anuncio</label>
                <input [(ngModel)]="form.adTitle" name="adTitle" placeholder="Gran Descuento de Temporada" class="form-input-premium w-full text-base" (ngModelChange)="onFormValueChange()">
              </div>
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Descripción (Opcional)</label>
                <textarea [(ngModel)]="form.adDescription" name="adDescription" rows="2" placeholder="Detalles de la promo..." class="form-input-premium w-full text-sm" (ngModelChange)="onFormValueChange()"></textarea>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">Texto del Botón</label>
                    <input [(ngModel)]="form.buttonText" name="buttonText" placeholder="VER MÁS" class="form-input-premium w-full font-black uppercase tracking-widest" (ngModelChange)="onFormValueChange()">
                </div>
                <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-muted ml-0.5">URL de Destino</label>
                    <input [(ngModel)]="form.redirectUrl" name="redirectUrl" placeholder="https://..." class="form-input-premium w-full" (ngModelChange)="onFormValueChange()">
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
                label="Descartar" 
                (click)="onClose()" 
                class="font-black uppercase tracking-widest text-muted dark:text-gray-400 hover:text-rose-500 dark:hover:text-rose-400">
             </app-button>
             <div class="flex gap-4">
                <app-button
                  (click)="onSave()"
                  [loading]="isSaving()"
                  label="Crear Anunciante"
                  icon="add_business"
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
               [loading]="isSaving()"
               (save)="onSave()"
               (discard)="resetForm()">
             </app-sticky-action-bar>
          </ng-container>
       </div>
    </ng-template>

  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AdvertiserAdminModalComponent implements OnChanges {
  @Input() show = false;
  @Input() isEditing = false;
  @Input() advertiser: Partial<AdvertiserDto> = {};

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ advertiser: AdvertiserDto, logoFile: File | null, adFile: File | null }>();

  private toast = inject(ToastService);
  private portalService = inject(AppPortalService);
  private breakpointObserver = inject(BreakpointObserver);

  isSaving = signal(false);

  @ViewChild('actionBarPortal') actionBarPortal!: CdkPortal;
  
  plans = [
    { months: 1, price: 59900, label: 'Básico', icon: 'auto_awesome' },
    { months: 2, price: 109900, label: 'Boost', icon: 'rocket_launch' },
    { months: 3, price: 149900, label: 'Pro+', icon: 'workspace_premium' }
  ];

  selectedLogoFile: File | null = null;
  selectedAdFile: File | null = null;
  logoPreview = signal<string | null>(null);
  adPreview = signal<string | null>(null);

  initialFormSnapshot = signal<string>('');
  currentFormSnapshot = signal<string>('');

  hasChanges = computed(() => {
    const formChanged = this.initialFormSnapshot() !== this.currentFormSnapshot();
    return formChanged || this.selectedLogoFile !== null || this.selectedAdFile !== null;
  });


  onFormValueChange() {
    this.currentFormSnapshot.set(JSON.stringify(this.form));
  }

  form: Partial<AdvertiserDto> = {
    name: '',
    contactEmail: '',
    contactName: '',
    phone: '',
    logoUrl: '',
    websiteUrl: '',
    adImageUrl: '',
    adTitle: '',
    adDescription: '',
    companyDescription: '',
    redirectUrl: '',
    buttonText: 'VER MÁS',
    active: true,
    placement: 'PRODUCT_DETAIL',
    durationMonths: 1
  };

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  ngOnChanges(changes: SimpleChanges) {
    if (this.show) {
      const justOpened = changes['show']?.currentValue && !changes['show']?.previousValue;
      
      if (justOpened) {
        this.selectedLogoFile = null;
        this.selectedAdFile = null;
        this.logoPreview.set(null);
        this.adPreview.set(null);
      }

      this.form = this.advertiser?.name
        ? { ...this.advertiser }
        : { name: '', contactEmail: '', contactName: '', phone: '', logoUrl: '', websiteUrl: '', adImageUrl: '', adTitle: '', adDescription: '', companyDescription: '', redirectUrl: '', buttonText: 'VER MÁS', active: true, placement: 'PRODUCT_DETAIL', durationMonths: 1 };
        
      const snapshot = JSON.stringify(this.form);
      if (justOpened || !this.initialFormSnapshot()) {
        this.initialFormSnapshot.set(snapshot);
      }
      this.currentFormSnapshot.set(snapshot);
    }
  }

  resetForm() {
    if (this.show) {
      this.selectedLogoFile = null;
      this.selectedAdFile = null;
      this.logoPreview.set(null);
      this.adPreview.set(null);

      this.form = this.advertiser?.name
        ? { ...this.advertiser }
        : { name: '', contactEmail: '', contactName: '', phone: '', logoUrl: '', websiteUrl: '', adImageUrl: '', adTitle: '', adDescription: '', companyDescription: '', redirectUrl: '', buttonText: 'VER MÁS', active: true, placement: 'PRODUCT_DETAIL', durationMonths: 1 };

      this.initialFormSnapshot.set(JSON.stringify(this.form));
      this.currentFormSnapshot.set(JSON.stringify(this.form));
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    this.selectedLogoFile = file;
    const reader = new FileReader();
    reader.onload = (e: any) => this.logoPreview.set(e.target.result);
    reader.readAsDataURL(file);
  }

  onAdFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    this.selectedAdFile = file;
    const reader = new FileReader();
    reader.onload = (e: any) => this.adPreview.set(e.target.result);
    reader.readAsDataURL(file);
  }

  onSave() {
    if (!this.form.name?.trim()) {
      this.toast.error('El nombre de la empresa es obligatorio');
      return;
    }
    
    this.save.emit({
      advertiser: this.form as AdvertiserDto,
      logoFile: this.selectedLogoFile,
      adFile: this.selectedAdFile
    });
  }

  onClose() {
    this.close.emit();
  }
}
