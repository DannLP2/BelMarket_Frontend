import { Component, EventEmitter, Input, Output, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { MecatronicService } from '../../services/mecatronic.service';
import { ProductService } from '../../../../core/services/product.service';
import { Product } from '../../../../models/product.model';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-external-device-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppModalComponent, AppMobileModalComponent, AppButtonComponent],
  template: `
    <!-- DESKTOP MODAL (LG+) -->
    <app-modal 
      *ngIf="!isMobile()"
      [isOpen]="isVisible" 
      (close)="closeModal()" 
      size="xl"
      layout="horizontal"
      variant="form"
      title="Vincular Hardware"
      subtitle="Conecta tu dispositivo externo"
      [closable]="!isSubmitting()">
      
      <!-- Desktop Sidebar Slot -->
      <div modal-sidebar class="flex flex-col h-full gap-8 p-1">
        <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
      </div>

      <div modal-body class="p-2 py-4">
        <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>

      <div modal-footer class="flex items-center justify-between w-full">
         <button type="button" (click)="closeModal()" class="text-xs font-black uppercase tracking-widest text-muted hover:text-rose-500 transition-colors hidden lg:block">Cancelar</button>
         <div class="flex-1 lg:flex-none flex justify-center lg:justify-end gap-3">
           <app-button (click)="submitBind()" [disabled]="isSubmitting() || !selectedProductId || !serialText || !pinText" [loading]="isSubmitting()" label="Vincular Hardware" icon="cable" variant="primary" size="md" [fullWidth]="isMobile()" class="lg:min-w-[160px] shadow-xl shadow-primary-500/10"></app-button>
         </div>
      </div>
    </app-modal>

    <!-- MOBILE MODAL (< LG) -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="isVisible" 
      (close)="closeModal()" 
      variant="form"
      title="Vincular Hardware"
      subtitle="Conecta tu dispositivo externo"
      [closable]="!isSubmitting()">
      
      <div modal-body class="px-4 py-8">
        <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>

      <div modal-footer class="flex items-center justify-between w-full">
         <button type="button" (click)="closeModal()" class="text-xs font-black uppercase tracking-widest text-muted hover:text-rose-500 transition-colors">Cancelar</button>
         <div class="flex-1 flex justify-end gap-3">
           <app-button (click)="submitBind()" [disabled]="isSubmitting() || !selectedProductId || !serialText || !pinText" [loading]="isSubmitting()" label="Vincular" icon="plugs_connected" variant="primary" size="md" [fullWidth]="false" class="shadow-xl shadow-primary-500/10"></app-button>
         </div>
      </div>
    </app-mobile-modal>


    <ng-template #mainContent>
      <div class="space-y-6">
        <!-- Info Alert -->
        <div class="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-500/5 flex items-start gap-4 border border-indigo-100/50 dark:border-indigo-500/10 mb-6">
           <div class="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
               <span class="material-icons-outlined text-xl">info</span>
           </div>
           <p class="text-[11px] font-medium text-indigo-900/80 dark:text-indigo-200/70 leading-relaxed my-auto">
             Si compraste un producto inteligente de BelMarket en otra tienda, puedes añadirlo a tu Hub seleccionando "Modelo" y "Credenciales".
           </p>
        </div>

        <form class="space-y-5" (ngSubmit)="submitBind()">
          <!-- Product Selector -->
          <div>
            <label class="block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-2 ml-1">
               Modelo del Producto
            </label>
            <div class="relative">
               <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 pointer-events-none group-focus-within:text-primary-500 transition-colors z-10">memory</span>
               <select [(ngModel)]="selectedProductId" name="productId" required
                       class="w-full bg-gray-50 dark:bg-slate-900 border border-subtle rounded-2xl pl-12 pr-5 py-4 text-sm font-bold text-slate-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all appearance-none cursor-pointer group hover:border-primary-500/40">
                   <option [ngValue]="null" disabled selected>-- Selecciona un Modelo IoT --</option>
                   <option *ngFor="let p of availableProducts()" [ngValue]="p.id">
                      {{ p.name }}
                   </option>
               </select>
               <div class="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                  <span class="material-icons-outlined text-xl">expand_more</span>
               </div>
            </div>
            <p *ngIf="availableProducts().length === 0" class="text-xs text-orange-500 mt-2 font-medium ml-1">Cargando catálogo...</p>
          </div>

          <!-- Serial Key -->
          <div>
            <label class="block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-2 ml-1">
               UID Hardware (S/N)
            </label>
            <div class="relative">
               <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors">qr_code_scanner</span>
               <input type="text" [(ngModel)]="serialText" name="serial" placeholder="Ej: BM-IoT-X8T2" required
                      class="w-full bg-gray-50 dark:bg-slate-900 border border-subtle rounded-2xl pl-12 pr-5 py-4 text-sm font-bold text-slate-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all">
            </div>
          </div>

          <!-- PIN Code -->
          <div>
            <label class="block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-2 ml-1">
               PIN Secreto (4 dígitos)
            </label>
            <div class="relative">
               <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors">password</span>
               <input type="password" [(ngModel)]="pinText" name="pin" placeholder="••••" required minlength="4"
                      class="w-full bg-gray-50 dark:bg-slate-900 border border-subtle rounded-2xl pl-12 pr-5 py-4 text-[16px] font-bold text-slate-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-mono tracking-widest leading-none">
            </div>
            <p class="text-[10px] text-gray-500 dark:text-gray-500 font-bold ml-1 mt-2">Dígitos localizados en el manual.</p>
          </div>

          <!-- Error message if fail -->
          <div *ngIf="errorMsg()" class="p-3 mt-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex items-center gap-3">
             <span class="material-icons-outlined text-red-500 text-[18px]">error_outline</span>
             <p class="text-[10px] text-red-600 dark:text-red-400 font-bold uppercase tracking-widest m-0 leading-none">{{ errorMsg() }}</p>
          </div>
        </form>
      </div>
    </ng-template>

    <!-- Sidebar content specifically for Desktop layout -->
    <ng-template #sidebarContent>
      <div class="flex flex-col text-center gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pt-6">
        
        <!-- Hardware Graphic -->
        <div class="relative w-32 h-32 mx-auto shrink-0 rounded-[2.5rem] bg-indigo-600/10 dark:bg-indigo-500/10 p-1 shadow-2xl shadow-indigo-500/10 overflow-hidden group">
          <div class="w-full h-full rounded-[2.2rem] overflow-hidden bg-white dark:bg-[#0B1121] flex items-center justify-center relative z-10 border border-indigo-100 dark:border-indigo-500/20">
             <i class="ph-duotone ph-cpu text-[50px] text-indigo-500 group-hover:scale-110 group-hover:text-indigo-400 transition-all duration-500"></i>
          </div>
          <!-- Outer Ring Hover Effect -->
          <div class="absolute inset-x-0 inset-y-0 rounded-[2.5rem] ring-0 group-hover:ring-4 ring-indigo-500/30 transition-all duration-500"></div>
        </div>
        
        <div class="space-y-2">
           <h3 class="text-xl font-black brand-font text-main dark:text-white leading-tight tracking-tight px-2">Integración Segura</h3>
           <p class="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400 bg-indigo-500/5 dark:bg-indigo-500/10 px-3 py-1.5 rounded-full inline-block">
             BelMarket IoT Hub
           </p>
        </div>
      </div>

      <!-- Feature List -->
      <div class="mt-8 space-y-4 pt-8 border-t border-gray-100 dark:border-white/5">
         <h4 class="text-[9px] font-black uppercase tracking-[0.3em] text-muted/40 px-2 mb-4">Garantías de Vinculación</h4>
         
         <div class="group p-4 rounded-3xl bg-white dark:bg-white/[0.03] border border-gray-50 dark:border-white/5 hover:border-emerald-500/30 transition-all duration-300">
           <div class="flex items-center justify-between mb-1.5">
             <i class="ph-fill ph-shield-check text-emerald-500 text-lg"></i>
             <span class="text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Certificado</span>
           </div>
           <p class="text-[10px] font-bold text-muted/60 tracking-tight leading-relaxed px-0.5 mt-2">Tu hardware operará bajo túneles TLS cifrados directamente con nuestros servidores.</p>
         </div>
      </div>
    </ng-template>
  `
})
export class ExternalDeviceModalComponent implements OnInit {
  @Input() isVisible: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() bindSuccess = new EventEmitter<void>();

  private mecatronicService = inject(MecatronicService);
  private productService = inject(ProductService);
  private breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  availableProducts = signal<Product[]>([]);
  selectedProductId: number | null = null;
  serialText = '';
  pinText = '';

  isSubmitting = signal(false);
  errorMsg = signal<string | null>(null);

  ngOnInit() {
    this.fetchProducts();
  }

  fetchProducts() {
    this.productService.searchProducts(undefined, undefined, undefined, undefined, undefined, 0, 100, undefined, undefined, true).subscribe({
      next: (res: any) => {
        this.availableProducts.set(res.content);
      },
      error: () => {
        this.errorMsg.set("No se ha podido cargar el catálogo de Mecatrónica.");
      }
    });
  }

  closeModal() {
    this.serialText = '';
    this.pinText = '';
    this.selectedProductId = null;
    this.errorMsg.set(null);
    this.close.emit();
  }

  submitBind() {
    if (!this.selectedProductId || !this.serialText || !this.pinText) return;

    this.isSubmitting.set(true);
    this.errorMsg.set(null);

    this.mecatronicService.bindExternalDevice(this.selectedProductId, this.serialText, this.pinText).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.bindSuccess.emit();
        this.closeModal();
      },
      error: (err: any) => {
        this.isSubmitting.set(false);
        this.errorMsg.set(err.error?.message || "Ocurrió un error al vincular el dispositivo. Revisa el número serial y PIN e inténtalo de nuevo.");
      }
    });
  }
}
