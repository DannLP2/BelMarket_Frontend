import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppPriceComponent } from '../../../../shared/components/app-price/app-price.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AdminStatsService } from '../../../../core/services/admin-stats.service';

@Component({
  selector: 'app-admin-infrastructure',
  standalone: true,
  imports: [CommonModule, AppButtonComponent, AppPriceComponent, AppCurrencyPipe],
  template: `
    <div class="space-y-8 animate-fade-in pb-10">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-tight">
            Infraestructura & <span class="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600 dark:from-primary-400 dark:to-indigo-400">Pagos</span>
          </h2>
          <p class="text-slate-500 dark:text-gray-400 text-sm font-bold uppercase tracking-widest mt-1">
            Gestión de suscripciones, cuotas de APIs de nube
          </p>
        </div>
      </div>

      <!-- Ledger / Sumario Financiero -->
      <div class="bg-white dark:bg-gray-800 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div class="absolute -right-16 -top-16 w-48 h-48 bg-primary-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -left-16 -bottom-16 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div class="flex items-center gap-4 relative z-10">
            <div class="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center shrink-0">
                <span class="material-icons-outlined text-2xl font-black">receipt_long</span>
            </div>
            <div>
                <h3 class="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">Costo Operativo Mensual (Est.)</h3>
                <div class="flex items-end gap-2 mt-1">
                    <app-price [value]="baseOperatingCostCop" size="xl" customClass="text-gray-900 dark:text-white"></app-price>
                    <span class="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Mantenimiento</span>
                </div>
            </div>
        </div>

        <div class="flex items-center gap-4 relative z-10 w-full md:w-auto">
            <div class="w-full md:w-px h-px md:h-12 bg-gray-200 dark:bg-gray-700 hidden md:block"></div>
            <div class="text-center w-full md:w-auto px-2">
                <p class="text-[9px] font-black uppercase tracking-[0.2em] text-blue-500 mb-1">Nube & Hosting</p>
                <p class="text-[13px] font-black text-gray-700 dark:text-gray-300">{{ baseHostingCop | appCurrency }} <span class="text-[10px] font-bold">(VPS/Domain)</span></p>
            </div>
            <div class="w-full md:w-px h-px md:h-12 bg-gray-200 dark:bg-gray-700 hidden md:block"></div>
            <div class="text-center w-full md:w-auto px-2">
                <p class="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-500 mb-1">APIs Transaccionales</p>
                <p class="text-[13px] font-black text-gray-700 dark:text-gray-300">~{{ baseApiCop | appCurrency }} <span class="text-[10px] font-bold">(Email/Maps)</span></p>
            </div>
            <div class="w-full md:w-px h-px md:h-12 bg-gray-200 dark:bg-gray-700 hidden md:block"></div>
            <div class="text-center w-full md:w-auto px-2">
                <p class="text-[9px] font-black uppercase tracking-[0.2em] text-rose-500 mb-1">Comisiones Pasarela</p>
                <p class="text-[13px] font-black text-gray-700 dark:text-gray-300">3.5% <span class="text-[10px] font-bold">(MercadoPago)</span></p>
            </div>
        </div>
      </div>

      <!-- Services Grid -->
      <h3 class="text-sm font-black text-slate-800 dark:text-white uppercase tracking-[0.1em] border-b border-gray-200 dark:border-gray-800 pb-2 mt-8">Proveedores de Servicios & Facturación</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        <!-- MercadoPago Card -->
        <div class="bg-white dark:bg-gray-800/60 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col justify-between group transition-all hover:border-blue-600/50 hover:shadow-xl">
           <div class="flex justify-between items-start mb-6">
              <div class="flex items-center gap-3">
                 <div class="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-800/50">
                    <span class="material-icons-outlined text-2xl font-bold">payments</span>
                 </div>
                 <div>
                    <h4 class="text-sm font-black text-gray-900 dark:text-white">MercadoPago</h4>
                    <p class="text-[9px] font-bold uppercase tracking-widest text-gray-400">Pasarela de Pagos & Webhooks</p>
                 </div>
              </div>
              <span class="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest">Activo</span>
           </div>
           
           <div class="space-y-4 mb-6">
              <div class="flex items-center justify-between text-xs">
                 <span class="font-black text-gray-500 uppercase tracking-wider text-[9px]">Comisión por Venta</span>
                 <span class="font-black text-blue-600 dark:text-blue-400 text-[10px]">3.49% + {{ baseMercadoPagoFixedCop | appCurrency }}</span>
              </div>
              <div class="flex items-center gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                 <span class="material-icons-outlined text-blue-500 text-sm">wifi_protected_setup</span>
                 <p class="text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-tighter">Webhook registrado correctamente</p>
              </div>
           </div>

           <a href="https://www.mercadopago.com.co/developers/panel" target="_blank" class="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 dark:bg-gray-900 hover:bg-blue-600 text-gray-600 dark:text-gray-300 hover:text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all border border-transparent">
              <span class="material-icons-outlined text-[14px]">open_in_new</span> Ir a Consola MercadoPago
           </a>
        </div>

        <!-- SMTP Cloud Card -->
        <div class="bg-white dark:bg-gray-800/60 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col justify-between group transition-all hover:border-orange-500/50 hover:shadow-xl">
           <div class="flex justify-between items-start mb-6">
              <div class="flex items-center gap-3">
                 <div class="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center shrink-0 border border-orange-100 dark:border-orange-800/50">
                    <span class="material-icons-outlined text-2xl font-bold">alternate_email</span>
                 </div>
                 <div>
                    <h4 class="text-sm font-black text-gray-900 dark:text-white">Servicio Email</h4>
                    <p class="text-[9px] font-bold uppercase tracking-widest text-gray-400">Notificaciones SMTP</p>
                 </div>
              </div>
              <span class="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest">Activo</span>
           </div>
           
           <div class="space-y-4 mb-6">
              <div class="flex items-center justify-between text-xs">
                 <span class="font-black text-gray-500 uppercase tracking-wider text-[9px]">Cuota Diaria (Free)</span>
                 <span class="font-black text-orange-600 dark:text-orange-400 text-[10px]">~ 2,000 Correos</span>
              </div>
              <div class="h-2 w-full bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
                 <div class="h-full bg-orange-500 rounded-full" style="width: 15%"></div>
              </div>
           </div>

           <a href="https://myaccount.google.com/apppasswords" target="_blank" class="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 dark:bg-gray-900 hover:bg-orange-600 text-gray-600 dark:text-gray-300 hover:text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all border border-transparent">
              <span class="material-icons-outlined text-[14px]">key</span> Gestionar Credenciales
           </a>
        </div>

        <!-- Cloudinary Card -->
        <div class="bg-white dark:bg-gray-800/60 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col justify-between group transition-all hover:border-blue-500/50 hover:shadow-xl">
           <div class="flex justify-between items-start mb-6">
              <div class="flex items-center gap-3">
                 <div class="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-500 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-800/50">
                    <span class="material-icons-outlined text-2xl">cloud</span>
                 </div>
                 <div>
                    <h4 class="text-sm font-black text-gray-900 dark:text-white">Cloudinary</h4>
                    <p class="text-[9px] font-bold uppercase tracking-widest text-gray-400">Multimedia & Assets</p>
                 </div>
              </div>
              <span class="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest">Activo</span>
           </div>
           
           <div class="space-y-4 mb-6">
              <div class="flex items-center justify-between text-xs">
                 <span class="font-black text-gray-500 uppercase tracking-wider text-[9px]">Uso Almacenamiento</span>
                 <span class="font-black text-blue-600 dark:text-blue-400 text-[10px]">
                   {{ formatBytes(storageUsed()) }} / 25 GB
                 </span>
              </div>
              <div class="h-2 w-full bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
                 <div class="h-full bg-blue-500 rounded-full transition-all duration-1000" [style.width.%]="storagePercent()"></div>
              </div>
           </div>

           <a href="https://cloudinary.com/console" target="_blank" class="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 dark:bg-gray-900 hover:bg-blue-500 text-gray-600 dark:text-gray-300 hover:text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all border border-transparent">
              <span class="material-icons-outlined text-[14px]">open_in_new</span> Consola Multimedia
           </a>
        </div>

        <!-- Google Maps & Auth -->
        <div class="bg-white dark:bg-gray-800/60 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col justify-between group transition-all hover:border-amber-500/50 hover:shadow-xl">
           <div class="flex justify-between items-start mb-6">
              <div class="flex items-center gap-3">
                 <div class="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-500 flex items-center justify-center shrink-0 border border-amber-100 dark:border-amber-800/50">
                    <span class="material-icons-outlined text-2xl">pin_drop</span>
                 </div>
                 <div>
                    <h4 class="text-sm font-black text-gray-900 dark:text-white">Google APIs</h4>
                    <p class="text-[9px] font-bold uppercase tracking-widest text-gray-400">Maps & OAuth Security</p>
                 </div>
              </div>
              <span class="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest">Activo</span>
           </div>
           
           <div class="space-y-4 mb-6">
              <div class="flex items-center justify-between text-xs">
                 <span class="font-black text-gray-500 uppercase tracking-wider text-[9px]">Peticiones (Crédito {{ baseGoogleCreditsCop | appCurrency }})</span>
                 <span class="font-black text-amber-600 dark:text-amber-400 text-[10px]">12% Consumido</span>
              </div>
              <div class="h-2 w-full bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
                 <div class="h-full bg-amber-500 rounded-full" style="width: 12%"></div>
              </div>
           </div>

           <a href="https://console.cloud.google.com/billing" target="_blank" class="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 dark:bg-gray-900 hover:bg-amber-500 text-gray-600 dark:text-gray-300 hover:text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all border border-transparent">
              <span class="material-icons-outlined text-[14px]">monetization_on</span> Ir a Google Billing
           </a>
        </div>

        <!-- Google Gemini AI -->
        <div class="bg-white dark:bg-gray-800/60 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col justify-between group transition-all hover:border-purple-500/50 hover:shadow-xl">
           <div class="flex justify-between items-start mb-6">
              <div class="flex items-center gap-3">
                 <div class="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-500 flex items-center justify-center shrink-0 border border-purple-100 dark:border-purple-800/50">
                    <span class="material-icons-outlined text-2xl">auto_awesome</span>
                 </div>
                 <div>
                    <h4 class="text-sm font-black text-gray-900 dark:text-white">Google Gemini</h4>
                    <p class="text-[9px] font-bold uppercase tracking-widest text-gray-400">Inteligencia Artificial</p>
                 </div>
              </div>
              <span class="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest">Activo</span>
           </div>
           
           <div class="space-y-4 mb-6">
              <div class="flex items-center justify-between text-xs">
                 <span class="font-black text-gray-500 uppercase tracking-wider text-[9px]">Uso de Tokens (API)</span>
                 <span class="font-black text-purple-600 dark:text-purple-400 text-[10px]">Tier Gratuito</span>
              </div>
              <div class="h-2 w-full bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
                 <div class="h-full bg-purple-500 rounded-full" style="width: 25%"></div>
              </div>
           </div>

           <a href="https://aistudio.google.com/" target="_blank" class="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 dark:bg-gray-900 hover:bg-purple-500 text-gray-600 dark:text-gray-300 hover:text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all border border-transparent">
              <span class="material-icons-outlined text-[14px]">api</span> Consola AI Studio
           </a>
        </div>

        <!-- VPS / Hosting -->
        <div class="bg-white dark:bg-gray-800/60 rounded-[2rem] p-6 border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col justify-between group transition-all hover:border-slate-800/50 hover:shadow-xl">
           <div class="flex justify-between items-start mb-6">
              <div class="flex items-center gap-3">
                 <div class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-900/80 text-slate-700 dark:text-white flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700/50">
                    <span class="material-icons-outlined text-2xl">dns</span>
                 </div>
                 <div>
                    <h4 class="text-sm font-black text-gray-900 dark:text-white">Prod. Server & Domain</h4>
                    <p class="text-[9px] font-bold uppercase tracking-widest text-gray-400">Alojamiento del Proyecto</p>
                 </div>
              </div>
              <span class="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest">Operativo</span>
           </div>
           
           <div class="space-y-4 mb-6">
              <div class="flex items-center justify-between text-xs">
                 <span class="font-black text-gray-500 uppercase tracking-wider text-[9px]">Siguiente Pago Dominio</span>
                 <span class="font-black text-slate-600 dark:text-slate-400 text-[10px]">15 Mayo, 2026</span>
              </div>
              <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-500/5 border border-slate-500/10">
                 <span class="material-icons-outlined text-slate-500 text-sm">security</span>
                 <p class="text-[9px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-tighter">Certificado SSL Activo (Let's Encrypt)</p>
              </div>
           </div>

           <a href="#" target="_blank" class="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 dark:bg-gray-900 hover:bg-slate-800 text-gray-600 dark:text-gray-300 hover:text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all border border-transparent">
              <span class="material-icons-outlined text-[14px]">payment</span> Facturación Hosting
           </a>
        </div>

      </div>

    </div>
  `
})
export class AdminInfrastructureComponent implements OnInit {
  private reservationService = inject(ReservationService);
  
  storageUsed = signal(0);
  storagePercent = signal(0);

  // Valores base simulados en COP para demostrar la conversión de moneda dinámica
  baseOperatingCostCop = 220000; // ~USD $55
  baseHostingCop = 140000; // ~USD $35
  baseApiCop = 48000; // ~USD $12
  baseMercadoPagoFixedCop = 900;
  baseGoogleCreditsCop = 800000; // ~USD $200

  ngOnInit() {
    this.reservationService.getAdminStats().subscribe(stats => {
      const bytes = stats.totalStorageUsedBytes || 0;
      this.storageUsed.set(bytes);
      
      const limit = 25 * 1024 * 1024 * 1024; // 25 GB
      this.storagePercent.set(Math.min(Math.round((bytes / limit) * 100), 100));
    });
  }

  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
