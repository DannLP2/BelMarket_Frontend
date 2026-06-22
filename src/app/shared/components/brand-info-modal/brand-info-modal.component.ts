import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarketingService } from '../../../core/services/marketing.service';
import { AppModalComponent } from '../app-modal/app-modal.component';
import { AppMobileModalComponent } from '../app-mobile-modal/app-mobile-modal.component';
import { AppButtonComponent } from '../app-button/app-button.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-brand-info-modal',
  standalone: true,
  imports: [CommonModule, AppModalComponent, AppMobileModalComponent, AppButtonComponent],
  template: `
    <!-- DESKTOP MODAL -->
    <app-modal
      *ngIf="!isMobile()"
      [isOpen]="marketingService.showBrandModal()"
      (close)="marketingService.closeBrandInfo()"
      size="xl"
      layout="horizontal"
      variant="form"
      [title]="marketingService.selectedAdvertiser()?.name || ''"
      subtitle="Información de Marca">

      <div modal-sidebar class="flex flex-col items-center justify-center h-full text-center">
         <div class="inline-flex w-24 h-24 items-center justify-center rounded-3xl bg-white shadow-2xl p-4 mb-8 mx-auto border border-gray-100 dark:border-white/5 overflow-hidden">
            <img *ngIf="marketingService.selectedAdvertiser()?.logoUrl" [src]="marketingService.selectedAdvertiser()?.logoUrl" class="w-full h-full object-contain">
            <span *ngIf="!marketingService.selectedAdvertiser()?.logoUrl" class="material-icons-outlined text-muted text-5xl">business</span>
         </div>
         <h2 class="text-3xl font-black text-main dark:text-white brand-font tracking-tight mb-2 uppercase">{{ marketingService.selectedAdvertiser()?.name }}</h2>
         <p class="text-muted text-[11px] font-bold tracking-[0.2em] uppercase mb-10">Partner Verificado</p>
         
         <div class="opacity-80">
           <div class="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/10">
               <span class="material-icons-outlined text-3xl">verified_user</span>
           </div>
           <p class="text-[9px] font-black uppercase tracking-widest mb-1">Negocio 100% Protegido</p>
           <p *ngIf="marketingService.selectedAdvertiser()?.startDate" class="text-[8px] font-medium text-muted uppercase tracking-tighter">
             Partner desde {{ getYear() }}
           </p>
         </div>
      </div>

      <div modal-body class="animate-form-transition py-8">
         <div class="space-y-10 pr-2">
            <!-- Company History / About -->
            <div *ngIf="marketingService.selectedAdvertiser()?.companyDescription">
               <div class="flex items-center gap-2 mb-4">
                 <span class="material-icons-outlined text-primary-500 text-lg">business</span>
                 <h4 class="text-[10px] font-black uppercase tracking-[0.2em] text-primary-500">Perfil de la Empresa</h4>
               </div>
               <p class="text-sm text-balance text-main/80 dark:text-white/80 font-medium leading-relaxed bg-gray-50/50 dark:bg-white/[0.02] p-6 rounded-[2rem] border border-subtle">
                  {{ marketingService.selectedAdvertiser()?.companyDescription }}
               </p>
            </div>

            <!-- Ad / Campaign Description (If different from company description) -->
            <div *ngIf="marketingService.selectedAdvertiser()?.adDescription && marketingService.selectedAdvertiser()?.adDescription !== marketingService.selectedAdvertiser()?.companyDescription">
               <div class="flex items-center gap-2 mb-4 text-amber-500">
                 <span class="material-icons-outlined text-lg">campaign</span>
                 <h4 class="text-[10px] font-black uppercase tracking-[0.2em]">Propuesta Actual</h4>
               </div>
               <p class="text-sm text-balance text-muted font-bold leading-relaxed italic border-l-4 border-amber-500/30 pl-6 py-2">
                  "{{ marketingService.selectedAdvertiser()?.adDescription }}"
               </p>
            </div>

            <!-- Contact Information Grid -->
            <div>
              <div class="flex items-center gap-2 mb-6 text-gray-400">
                 <span class="material-icons-outlined text-lg">contact_support</span>
                 <h4 class="text-[10px] font-black uppercase tracking-[0.2em]">Contacto Directo</h4>
               </div>
               <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div *ngIf="marketingService.selectedAdvertiser()?.contactName" class="p-5 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border-2 border-gray-100 dark:border-gray-800 transition-colors hover:border-primary-500/30">
                     <span class="text-[8px] font-black uppercase tracking-widest text-muted block mb-2">Representante</span>
                     <span class="text-sm font-bold text-main dark:text-white capitalize">{{ marketingService.selectedAdvertiser()?.contactName }}</span>
                  </div>
                  <div *ngIf="marketingService.selectedAdvertiser()?.contactEmail" class="p-5 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border-2 border-gray-100 dark:border-gray-800 transition-colors hover:border-primary-500/30">
                     <span class="text-[8px] font-black uppercase tracking-widest text-muted block mb-2">Email Corporativo</span>
                     <span class="text-sm font-bold text-main dark:text-white break-all">{{ marketingService.selectedAdvertiser()?.contactEmail }}</span>
                  </div>
                  <div *ngIf="marketingService.selectedAdvertiser()?.phone" class="p-5 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border-2 border-gray-100 dark:border-gray-800 transition-colors hover:border-primary-500/30">
                     <span class="text-[8px] font-black uppercase tracking-widest text-muted block mb-2">Línea Telefónica</span>
                     <span class="text-sm font-bold text-main dark:text-white">{{ marketingService.selectedAdvertiser()?.phone }}</span>
                  </div>
               </div>
            </div>
         </div>
      </div>

      <div modal-footer class="w-full flex items-center justify-between gap-6 animate-form-transition">
         <app-button *ngIf="marketingService.selectedAdvertiser()?.phone" 
                     [href]="'https://wa.me/' + marketingService.selectedAdvertiser()?.phone" 
                     [external]="true"
                     label="Contactar por WhatsApp" 
                     variant="outline" 
                     icon="chat" 
                     size="md"
                     class="flex-1">
         </app-button>
         <app-button *ngIf="marketingService.selectedAdvertiser()?.websiteUrl" 
                     [href]="marketingService.selectedAdvertiser()?.websiteUrl || ''" 
                     [external]="true"
                     label="Visitar Sitio Web" 
                     variant="primary" 
                     icon="open_in_new" 
                     size="md"
                     class="flex-1">
         </app-button>
      </div>
    </app-modal>

    <!-- MOBILE MODAL -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="marketingService.showBrandModal()"
      (close)="marketingService.closeBrandInfo()"
      variant="form"
      [title]="marketingService.selectedAdvertiser()?.name || ''"
      subtitle="Información de Marca">
      
      <div modal-body class="animate-form-transition py-4">
         <div class="flex flex-col items-center text-center mb-8">
            <div class="inline-flex w-24 h-24 items-center justify-center rounded-3xl bg-white shadow-2xl p-4 mb-4 mx-auto border border-gray-100 dark:border-white/5 overflow-hidden">
               <img *ngIf="marketingService.selectedAdvertiser()?.logoUrl" [src]="marketingService.selectedAdvertiser()?.logoUrl" class="w-full h-full object-contain">
               <span *ngIf="!marketingService.selectedAdvertiser()?.logoUrl" class="material-icons-outlined text-muted text-5xl">business</span>
            </div>
            <h2 class="text-2xl font-black text-main dark:text-white brand-font tracking-tight uppercase">{{ marketingService.selectedAdvertiser()?.name }}</h2>
            <p class="text-[9px] font-black text-primary-500 uppercase tracking-widest">Partner Verificado</p>
         </div>
         
         <div class="space-y-8">
            <!-- Company History Mobile -->
            <div *ngIf="marketingService.selectedAdvertiser()?.companyDescription">
               <h4 class="text-[10px] font-black uppercase tracking-widest text-primary-500 mb-3">Perfil de la Empresa</h4>
               <p class="text-sm text-muted font-medium leading-relaxed bg-gray-50/50 dark:bg-white/[0.02] p-5 rounded-2xl">
                  {{ marketingService.selectedAdvertiser()?.companyDescription }}
               </p>
            </div>

            <!-- Ad Description Mobile -->
            <div *ngIf="marketingService.selectedAdvertiser()?.adDescription && marketingService.selectedAdvertiser()?.adDescription !== marketingService.selectedAdvertiser()?.companyDescription">
               <h4 class="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-3">Propuesta</h4>
               <p class="text-sm text-muted font-bold italic border-l-4 border-amber-500/30 pl-4 py-1">
                  "{{ marketingService.selectedAdvertiser()?.adDescription }}"
               </p>
            </div>

             <div class="grid grid-cols-1 gap-4 pt-4 border-t border-subtle">
                <div *ngIf="marketingService.selectedAdvertiser()?.contactName" class="p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/8">
                   <span class="text-[8px] font-black uppercase tracking-widest text-muted block mb-1">Responsable</span>
                   <span class="text-xs font-bold text-main dark:text-white capitalize">{{ marketingService.selectedAdvertiser()?.contactName }}</span>
                </div>
                <div *ngIf="marketingService.selectedAdvertiser()?.contactEmail" class="p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/8">
                   <span class="text-[8px] font-black uppercase tracking-widest text-muted block mb-1">Email Corporativo</span>
                   <span class="text-xs font-bold text-main dark:text-white break-all">{{ marketingService.selectedAdvertiser()?.contactEmail }}</span>
                </div>
                <div *ngIf="marketingService.selectedAdvertiser()?.phone" class="p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/8">
                   <span class="text-[8px] font-black uppercase tracking-widest text-muted block mb-1">Línea de Atención</span>
                   <span class="text-xs font-bold text-main dark:text-white">{{ marketingService.selectedAdvertiser()?.phone }}</span>
                </div>
             </div>
         </div>
      </div>

      <div modal-footer class="w-full grid grid-cols-1 gap-3">
         <app-button *ngIf="marketingService.selectedAdvertiser()?.websiteUrl" 
                     [href]="marketingService.selectedAdvertiser()?.websiteUrl || ''" 
                     [external]="true"
                     label="Visitar Sitio Web" 
                     variant="primary" 
                     size="md"
                     [fullWidth]="true">
         </app-button>
         <app-button *ngIf="marketingService.selectedAdvertiser()?.phone" 
                     [href]="'https://wa.me/' + marketingService.selectedAdvertiser()?.phone" 
                     [external]="true"
                     label="WhatsApp" 
                     variant="outline" 
                     size="md"
                     [fullWidth]="true">
         </app-button>
      </div>
    </app-mobile-modal>
  `,
  styles: [`
    .animate-form-transition { animation: formTransition 0.3s ease-out forwards; }
    @keyframes formTransition {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class BrandInfoModalComponent {
  marketingService = inject(MarketingService);
  private breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  getYear(): string {
    const date = this.marketingService.selectedAdvertiser()?.startDate;
    if (!date) return '';
    return new Date(date).getFullYear().toString();
  }
}
