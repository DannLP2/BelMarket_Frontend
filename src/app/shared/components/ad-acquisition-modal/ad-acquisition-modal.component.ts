import { Component, inject, signal, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { AppButtonComponent } from '../app-button/app-button.component';
import { AppModalComponent } from '../app-modal/app-modal.component';
import { AppMobileModalComponent } from '../app-mobile-modal/app-mobile-modal.component';
import { ToastService } from '../../../core/services/toast.service';
import { lastValueFrom, map } from 'rxjs';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';
import { CurrencyService } from '../../../core/services/currency.service';

@Component({
  selector: 'app-ad-acquisition-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, AppCurrencyPipe],
  template: `
    <!-- SHARED AD ACQUISITION MODAL -->
    
    <!-- DESKTOP VIEW -->
    <app-modal
      *ngIf="!isMobile()"
      [isOpen]="show()"
      (close)="close()"
      size="xl"
      layout="horizontal"
      variant="form"
      title="Potencia tu Marca"
      subtitle="Publicidad Estratégica en BelMarket">

      <!-- SIDEBAR Slot (Desktop) -->
      <div modal-sidebar class="flex flex-col justify-between h-full py-4">
         <div class="space-y-12">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white shadow-2xl shadow-primary-500/20 shrink-0">
                <span class="material-icons-outlined text-xl">rocket_launch</span>
              </div>
              <h2 class="text-xl font-black text-main dark:text-white brand-font tracking-tight leading-tight uppercase">
                Impulsa <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-indigo-500">tu Marca</span>
              </h2>
            </div>
            
            <div class="space-y-6 mt-12 pr-4">
              <div class="flex items-center gap-4 transition-all duration-300" [class.opacity-100]="step() === 1" [class.opacity-30]="step() !== 1">
                <span class="w-9 h-9 rounded-xl border-2 border-primary-500 flex items-center justify-center text-xs font-black" [class.bg-primary-500]="step() >= 1" [class.text-white]="step() >= 1" [class.text-primary-500]="step() < 1">1</span>
                <div class="flex flex-col">
                   <span class="text-[10px] font-black uppercase text-main dark:text-white tracking-widest">Contacto</span>
                </div>
              </div>
              <div class="flex items-center gap-4 transition-all duration-300" [class.opacity-100]="step() === 2" [class.opacity-30]="step() !== 2">
                <span class="w-9 h-9 rounded-xl border-2 border-primary-500 flex items-center justify-center text-xs font-black" [class.bg-primary-500]="step() >= 2" [class.text-white]="step() >= 2" [class.text-primary-500]="step() < 2">2</span>
                <div class="flex flex-col">
                   <span class="text-[10px] font-black uppercase text-main dark:text-white tracking-widest">Identidad</span>
                </div>
              </div>
              <div class="flex items-center gap-4 transition-all duration-300" [class.opacity-100]="step() === 3" [class.opacity-30]="step() !== 3">
                <span class="w-9 h-9 rounded-xl border-2 border-primary-500 flex items-center justify-center text-xs font-black" [class.bg-primary-500]="step() >= 3" [class.text-white]="step() >= 3" [class.text-primary-500]="step() < 3">3</span>
                <div class="flex flex-col">
                   <span class="text-[10px] font-black uppercase text-main dark:text-white tracking-widest">Anuncio</span>
                </div>
              </div>
            </div>
         </div>

         <div class="pt-8 mt-12 border-t border-gray-100 dark:border-white/5 space-y-2">
            <span class="text-[9px] font-black text-primary-500 uppercase tracking-[0.2em] block mb-2 px-1">Inversión Estimada</span>
            <div class="flex items-baseline gap-2 text-main dark:text-white bg-white/50 dark:bg-white/5 p-4 rounded-2xl border border-gray-100 dark:border-white/5 shadow-inner">
              <span class="text-3xl font-black tracking-tighter">{{ getSelectedPriceLabel() }}</span>
              <span class="text-[10px] font-bold opacity-40 uppercase">/ {{ form.durationMonths === 1 ? 'mes' : form.durationMonths + ' meses' }}</span>
            </div>
         </div>
      </div>

      <!-- BODY Slot (Steps Content) -->
      <div modal-body class="py-4 md:py-6">
         <ng-container *ngTemplateOutlet="formSteps"></ng-container>
      </div>

      <!-- FOOTER Slot (Desktop Buttons) -->
      <div modal-footer class="w-full">
         <ng-container *ngTemplateOutlet="modalButtons"></ng-container>
      </div>

    </app-modal>

    <!-- MOBILE VIEW -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="show()"
      (close)="close()"
      variant="form"
      title="Nuevos Anuncios"
      subtitle="BelMarket Strategic Ads">
      
      <div modal-body class="py-6">
         <div class="flex items-center gap-2 mb-8 bg-primary-500/5 p-4 rounded-2xl border border-primary-500/10 shadow-inner">
            <span class="text-xs font-black uppercase tracking-widest text-primary-600 dark:text-primary-400">Inversión:</span>
            <span class="text-lg font-black text-main dark:text-white">{{ getSelectedPriceLabel() }}</span>
            <span class="text-[10px] font-bold text-muted uppercase">/ {{ form.durationMonths === 1 ? 'Mes' : form.durationMonths + ' Meses' }}</span>
         </div>

         <ng-container *ngTemplateOutlet="formSteps"></ng-container>
      </div>

      <!-- FOOTER Slot (Mobile Buttons) -->
      <div modal-footer class="w-full">
         <ng-container *ngTemplateOutlet="modalButtons"></ng-container>
      </div>
    </app-mobile-modal>

    <!-- STEP CONTENT REUSABLE TEMPLATE -->
    <ng-template #formSteps>
       <!-- STEP 1: CONTACT INFO -->
       <div *ngIf="step() === 1" class="animate-fade-in space-y-8">
         <div class="mb-4">
            <h3 class="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Datos de Contacto</h3>
            <p class="text-xs text-muted font-bold mt-1 uppercase tracking-widest italic opacity-60">Paso 1 de 3: ¿Con quién hablamos?</p>
         </div>

         <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Tu Nombre</label>
              <input [(ngModel)]="form.contactName" placeholder="Ej: Juan Pérez" class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
            </div>
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Empresa / Marca</label>
              <input [(ngModel)]="form.companyName" placeholder="Ej: Tech Corp" class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
            </div>
         </div>

         <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Email Corporativo</label>
              <input [(ngModel)]="form.email" type="email" placeholder="hola@tuempresa.com" class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
            </div>
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">WhatsApp / Teléfono</label>
              <input [(ngModel)]="form.phone" placeholder="+57 3..." class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
            </div>
         </div>

         <div class="space-y-4">
            <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Paquete de Duración</label>
            <div class="grid grid-cols-3 gap-3">
              <button *ngFor="let p of packages" (click)="form.durationMonths = p.months" 
                      class="flex flex-col items-center justify-center p-5 rounded-3xl border-2 transition-all duration-300 gap-1 relative overflow-hidden group/pkg shadow-lg shadow-black/5"
                      [ngClass]="form.durationMonths === p.months ? 'border-primary-500 bg-primary-500/10' : 'border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/[0.03]'">
                <div *ngIf="p.tag" class="absolute -top-1 bg-primary-500 text-white text-[7px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">{{ p.tag }}</div>
                <span class="text-xs font-black uppercase tracking-tight" [class.text-primary-600]="form.durationMonths === p.months" [class.dark:text-primary-400]="form.durationMonths === p.months">{{ p.label }}</span>
                <span class="text-[10px] font-bold opacity-60">{{ p.price | appCurrency }}</span>
              </button>
            </div>
         </div>

         <div class="space-y-2">
            <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Mensaje (Opcional)</label>
            <textarea [(ngModel)]="form.message" rows="3" placeholder="Comentarios adicionales..." 
                      class="w-full h-auto rounded-3xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 p-5 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none resize-none shadow-sm"></textarea>
         </div>

         </div>

       <!-- STEP 2: BRAND IDENTITY -->
       <div *ngIf="step() === 2" class="animate-fade-in space-y-8">
         <div class="mb-4">
            <h3 class="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Identidad de Marca</h3>
            <p class="text-xs text-muted font-bold mt-1 uppercase tracking-widest italic opacity-60">Paso 2 de 3: ¿Cómo te verá el público?</p>
         </div>

         <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div class="space-y-3">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Logo de la Marca</label>
              <div class="relative w-full aspect-square max-w-[220px] mx-auto group">
                 <div class="w-full h-full rounded-[2.5rem] bg-gray-50 dark:bg-white/[0.03] border-2 border-dashed border-gray-200 dark:border-white/10 flex flex-col items-center justify-center overflow-hidden transition-all group-hover:border-primary-500 group-hover:bg-primary-500/5 shadow-inner">
                    <img *ngIf="logoPreview()" [src]="logoPreview()" class="w-full h-full object-contain p-8 relative z-10 animate-fade-in">
                    <div *ngIf="!logoPreview()" class="flex flex-col items-center gap-3 text-gray-400 group-hover:text-primary-500 transition-colors">
                       <span class="material-icons-outlined text-5xl">add_photo_alternate</span>
                       <span class="text-[9px] font-black uppercase tracking-widest">Subir Imagen</span>
                    </div>
                    <input type="file" (change)="onLogoSelected($event)" accept="image/*" class="absolute inset-0 opacity-0 cursor-pointer z-20">
                 </div>
                 <div *ngIf="uploadingLogo()" class="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-[2.5rem] flex items-center justify-center z-30">
                    <span class="material-icons-outlined text-white animate-spin">sync</span>
                 </div>
              </div>
            </div>

            <div class="flex flex-col gap-6">
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Sitio Web / Perfil RRSS</label>
                <input [(ngModel)]="form.websiteUrl" placeholder="https://..." 
                       class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
              </div>
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Descripción de la Empresa</label>
                <textarea [(ngModel)]="form.companyDescription" rows="5" placeholder="Cuéntanos un poco sobre tu historia o servicios..." 
                          class="w-full h-auto rounded-3xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 p-5 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none resize-none shadow-sm"></textarea>
              </div>
            </div>
         </div>

         </div>

       <!-- STEP 3: AD CREATIVE -->
       <div *ngIf="step() === 3" class="animate-fade-in space-y-8">
         <div class="mb-4">
            <h3 class="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Pieza Publicitaria</h3>
            <p class="text-xs text-muted font-bold mt-1 uppercase tracking-widest italic opacity-60">Paso 3 de 3: Personaliza tu aparición</p>
         </div>

         <!-- Banner Upload -->
         <div class="space-y-3">
           <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Banner Principal (Proporción 21:9)</label>
           <div class="relative w-full aspect-[21/9] group">
              <div class="w-full h-full rounded-[2.5rem] bg-gray-50 dark:bg-white/[0.03] border-2 border-dashed border-gray-200 dark:border-white/10 flex flex-col items-center justify-center overflow-hidden transition-all group-hover:border-primary-500 group-hover:bg-primary-500/5 shadow-inner">
                 <img *ngIf="bannerPreview()" [src]="bannerPreview()" class="w-full h-full object-cover animate-fade-in">
                 <div *ngIf="!bannerPreview()" class="flex flex-col items-center gap-3 text-gray-400 group-hover:text-primary-500 transition-colors">
                    <span class="material-icons-outlined text-5xl">panorama</span>
                    <span class="text-[9px] font-black uppercase tracking-widest">Sube la Imagen de tu Anuncio</span>
                 </div>
                 <input type="file" (change)="onBannerSelected($event)" accept="image/*" class="absolute inset-0 opacity-0 cursor-pointer z-20">
              </div>
              <div *ngIf="uploadingBanner()" class="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-[2.5rem] flex items-center justify-center z-30">
                 <span class="material-icons-outlined text-white animate-spin">sync</span>
              </div>
           </div>
         </div>

         <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Título del Anuncio</label>
              <input [(ngModel)]="form.adTitle" placeholder="Ej: 30% OFF en tecnología" 
                     class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-black italic text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
            </div>
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Ubicación Preferida</label>
              <div class="relative">
                <select [(ngModel)]="form.placement" 
                        class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-bold text-gray-900 dark:text-white appearance-none focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
                  <option value="PRODUCT_LIST" class="bg-white dark:bg-gray-900">Catálogo Principal e Inicio</option>
                  <option value="PRODUCT_DETAIL" class="bg-white dark:bg-gray-900">Páginas de Producto</option>
                  <option value="CHECKOUT" class="bg-white dark:bg-gray-900">Pasarela de Pago / Carrito</option>
                </select>
                <span class="absolute right-5 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 pointer-events-none">expand_more</span>
              </div>
            </div>
         </div>

         <div class="space-y-2">
            <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Cuerpo del Mensaje (Copy)</label>
            <textarea [(ngModel)]="form.adDescription" rows="2" placeholder="Detalla los beneficios de tu oferta..." 
                      class="w-full h-auto rounded-3xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 p-5 text-sm font-bold text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none resize-none shadow-sm"></textarea>
         </div>

         <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Página de Destino (Link)</label>
              <input [(ngModel)]="form.redirectUrl" placeholder="https://tuweb.com/oferta" 
                     class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
            </div>
            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em] px-1">Llamado a la Acción (Botón)</label>
              <input [(ngModel)]="form.buttonText" placeholder="PIDE EL TUYO AHORA" 
                     class="w-full h-14 rounded-2xl bg-gray-50 dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 px-5 text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-white/10 focus:border-primary-500 transition-all outline-none shadow-sm">
            </div>
         </div>
       </div>
    </ng-template>

    <!-- NAVIGATION BUTTONS TEMPLATE -->
    <ng-template #modalButtons>
       <div class="flex items-center justify-between w-full gap-4">
          <!-- Back button (only shown after step 1) -->
          <div class="flex-1">
             <app-button *ngIf="step() > 1" (click)="step.set(step() - 1)" label="Atrás" variant="outline" icon="arrow_back" size="md" [fullWidth]="true"></app-button>
          </div>
          
          <!-- Next/Submit button -->
          <div class="flex-[2]">
             <app-button *ngIf="step() < 3" (click)="nextStep()" [disabled]="!isCurrentStepValid()" label="Siguiente Paso" icon="arrow_forward" variant="primary" size="md" [fullWidth]="true"></app-button>
             <app-button *ngIf="step() === 3" (click)="submit()" [loading]="submitting()" [disabled]="!isStep3Valid() || submitting()" label="Enviar Propuesta" icon="mark_email_read" variant="primary" size="md" [fullWidth]="true"></app-button>
          </div>
       </div>
    </ng-template>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #6366f1; border-radius: 10px; }
    
    /* Input select styling fixes for Firefox/Chrome dark */
    select option {
      background-color: white;
      color: black;
    }
    :host-context(.dark) select option {
      background-color: #0f172a;
      color: white;
    }
  `]
})
export class AdAcquisitionModalComponent {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private currencyService = inject(CurrencyService);
  private breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  @Input() show = signal(false);
  @Output() closed = new EventEmitter<void>();

  step = signal(1);
  submitting = signal(false);
  
  uploadingLogo = signal(false);
  uploadingBanner = signal(false);
  
  logoFile = signal<File | null>(null);
  bannerFile = signal<File | null>(null);
  
  logoPreview = signal<string | null>(null);
  bannerPreview = signal<string | null>(null);

  packages = [
    { months: 1, label: '1 Mes', price: 59900, tag: '' },
    { months: 2, label: '2 Meses', price: 109900, tag: 'Ahorro' },
    { months: 3, label: '3 Meses', price: 149900, tag: 'Popular' }
  ];

  form = {
    contactName: '',
    companyName: '',
    email: '',
    phone: '',
    message: '',
    durationMonths: 1,
    websiteUrl: '',
    logoUrl: '',
    adImageUrl: '',
    adTitle: '',
    adDescription: '',
    companyDescription: '',
    buttonText: 'VER MÁS',
    redirectUrl: '',
    placement: 'PRODUCT_DETAIL' as const
  };

  getSelectedPriceLabel() {
    const pkg = this.packages.find(p => p.months === this.form.durationMonths);
    return pkg ? this.currencyService.convertAndFormat(pkg.price) : this.currencyService.convertAndFormat(59900);
  }

  nextStep() {
    this.step.update(s => s + 1);
  }

  isCurrentStepValid() {
    if (this.step() === 1) return this.isStep1Valid();
    if (this.step() === 2) return this.isStep2Valid();
    return this.isStep3Valid();
  }

  isStep1Valid() {
    return this.form.contactName && this.form.companyName && this.form.email;
  }

  isStep2Valid() {
    return (this.logoFile() || this.form.logoUrl) && this.form.companyDescription;
  }

  isStep3Valid() {
    return (this.bannerFile() || this.form.adImageUrl) && this.form.adTitle && this.form.redirectUrl;
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.logoFile.set(file);
    const reader = new FileReader();
    reader.onload = (e: any) => this.logoPreview.set(e.target.result);
    reader.readAsDataURL(file);
  }

  onBannerSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.bannerFile.set(file);
    const reader = new FileReader();
    reader.onload = (e: any) => this.bannerPreview.set(e.target.result);
    reader.readAsDataURL(file);
  }

  close() {
    this.show.set(false);
    this.closed.emit();
    this.resetForm();
  }

  async submit() {
    this.submitting.set(true);

    try {
      // 1. Upload Logo if selected
      if (this.logoFile()) {
        this.uploadingLogo.set(true);
        const formData = new FormData();
        formData.append('file', this.logoFile()!);
        const res = await lastValueFrom(this.http.post<{url: string}>(`${environment.apiUrl}/api/ad-requests/public/upload`, formData));
        this.form.logoUrl = res.url;
        this.uploadingLogo.set(false);
      }

      // 2. Upload Banner if selected
      if (this.bannerFile()) {
        this.uploadingBanner.set(true);
        const formData = new FormData();
        formData.append('file', this.bannerFile()!);
        const res = await lastValueFrom(this.http.post<{url: string}>(`${environment.apiUrl}/api/ad-requests/public/upload`, formData));
        this.form.adImageUrl = res.url;
        this.uploadingBanner.set(false);
      }

      // 3. Submit proposal
      await lastValueFrom(this.http.post(`${environment.apiUrl}/api/ad-requests/public`, this.form));
      
      this.toast.success('¡Propuesta enviada con éxito!');
      this.submitting.set(false);
      this.close();
    } catch (e) {
      console.error(e);
      this.toast.error('Error al procesar la solicitud');
      this.submitting.set(false);
      this.uploadingLogo.set(false);
      this.uploadingBanner.set(false);
    }
  }

  resetForm() {
    this.step.set(1);
    this.form = {
      contactName: '',
      companyName: '',
      email: '',
      phone: '',
      message: '',
      durationMonths: 1,
      websiteUrl: '',
      logoUrl: '',
      adImageUrl: '',
      adTitle: '',
      adDescription: '',
      companyDescription: '',
      buttonText: 'VER MÁS',
      redirectUrl: '',
      placement: 'PRODUCT_DETAIL'
    };
    this.logoPreview.set(null);
    this.bannerPreview.set(null);
    this.logoFile.set(null);
    this.bannerFile.set(null);
  }
}
