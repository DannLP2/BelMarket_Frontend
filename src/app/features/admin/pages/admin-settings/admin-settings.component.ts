import { Component, OnInit, inject, signal, computed, effect, untracked, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AppSettingsService } from '../../../../core/services/app-settings.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { AppSettings } from '../../../../models/app-settings.model';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppStickyActionBarComponent } from '../../../../shared/components/app-sticky-action-bar/app-sticky-action-bar.component';
import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../../core/services/app-portal.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppStickyActionBarComponent, PortalModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-8 animate-fade-in pb-32 pt-10">
      <!-- NOTE: Title and top save button removed to rely on dynamic bottom action bar -->

      <div *ngIf="loading()" class="py-20 flex flex-col items-center justify-center space-y-4">
        <div class="w-10 h-10 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
        <p class="text-[10px] font-black uppercase tracking-widest text-gray-400">Cargando configuración...</p>
      </div>

      <div *ngIf="!loading() && settings()" class="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <!-- Sidebar Navigation -->
        <div class="md:h-full">
           <div class="p-2 bg-white dark:bg-gray-800/80 backdrop-blur-xl rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-gray-700/50 md:sticky md:top-1/2 md:-translate-y-1/2">
              <nav class="space-y-4 p-2">
                 
                 <!-- IDENTIDAD Y CORE -->
                 <div>
                    <h4 class="text-[8px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500 mb-2 px-3">Identidad y Core</h4>
                    <div class="space-y-1">
                       <button (click)="scrollToSection('general')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'general' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400 shadow-sm ring-1 ring-primary-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">storefront</span> General
                       </button>
                       <button (click)="scrollToSection('currency')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'currency' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400 shadow-sm ring-1 ring-emerald-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">currency_exchange</span> Moneda
                       </button>
                       <button (click)="scrollToSection('estilo')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'estilo' ? 'bg-purple-50 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400 shadow-sm ring-1 ring-purple-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">palette</span> Estilo
                       </button>
                    </div>
                 </div>

                 <!-- OPERACIONES -->
                 <div>
                    <h4 class="text-[8px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500 mb-2 px-3">Operaciones</h4>
                    <div class="space-y-1">
                       <button (click)="scrollToSection('envios')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'envios' ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400 shadow-sm ring-1 ring-amber-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">local_shipping</span> Envíos
                       </button>
                       <button (click)="scrollToSection('impuestos')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'impuestos' ? 'bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400 shadow-sm ring-1 ring-rose-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">request_quote</span> Impuestos
                       </button>
                    </div>
                 </div>

                 <!-- CANALES -->
                 <div>
                    <h4 class="text-[8px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500 mb-2 px-3">Canales</h4>
                    <div class="space-y-1">
                       <button (click)="scrollToSection('contacto')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'contacto' ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400 shadow-sm ring-1 ring-sky-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">contact_support</span> Contacto
                       </button>
                       <button (click)="scrollToSection('social')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'social' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 shadow-sm ring-1 ring-blue-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">share</span> Redes Sociales
                       </button>
                    </div>
                 </div>

                 <!-- OPTIMIZACIÓN -->
                 <div>
                    <h4 class="text-[8px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500 mb-2 px-3">Optimización</h4>
                    <div class="space-y-1">
                       <button (click)="scrollToSection('seo')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'seo' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400 shadow-sm ring-1 ring-indigo-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">search</span> SEO
                       </button>
                       <button (click)="scrollToSection('ai')" 
                               [class]="'w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ' + 
                               (activeSection() === 'ai' ? 'bg-purple-50 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400 shadow-sm ring-1 ring-purple-500/10' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50')">
                          <span class="material-icons-outlined text-sm">smart_toy</span> IA
                       </button>
                    </div>
                 </div>

              </nav>
           </div>
        </div>

        <!-- Forms Content -->
        <form #settingsForm="ngForm" class="md:col-span-2 space-y-6 relative">
          
          <!-- General Section -->
          <section id="general" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden">
            <div class="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-b border-slate-200 dark:border-gray-700">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-primary-500">storefront</span>
                <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Información General</h3>
              </div>
              <p class="text-[10px] font-bold text-gray-500 dark:text-gray-400 mt-1 pl-9 uppercase tracking-widest">Configura la identidad principal y el logotipo de tu marca en la plataforma.</p>
            </div>
            <div class="p-6 space-y-4">
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Nombre de la Tienda</label>
                <input type="text" [(ngModel)]="settings()!.storeName" name="storeName" (ngModelChange)="onFormValueChange()" 
                       class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold placeholder-gray-400 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
              </div>
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Lema o Slogan (Aparece en Nav y Footer)</label>
                <input type="text" [(ngModel)]="settings()!.tagline" name="tagline" (ngModelChange)="onFormValueChange()" 
                       placeholder="Ej: Tu tienda de confianza"
                       class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold placeholder-gray-400 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
              </div>
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Logo de la Tienda</label>
                <div class="flex flex-col sm:flex-row items-center gap-6 p-6 bg-gray-50 dark:bg-gray-900/50 rounded-[2rem] border border-slate-200 dark:border-gray-700">
                  <!-- Logo Preview -->
                  <div (click)="logoInput.click()" 
                       class="w-32 h-32 rounded-2xl bg-white dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center cursor-pointer overflow-hidden group hover:border-primary-500 transition-all relative">
                    <img *ngIf="logoPreview()" [src]="logoPreview()" class="w-full h-full object-contain p-2">
                    <div *ngIf="!logoPreview()" class="flex flex-col items-center text-gray-400 group-hover:text-primary-500 transition-colors">
                      <span class="material-icons-outlined text-2xl">add_photo_alternate</span>
                      <span class="text-[8px] font-bold uppercase mt-1">Subir Logo</span>
                    </div>
                    <!-- Uploading Overlay -->
                    <div *ngIf="uploadingLogo()" class="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center">
                      <div class="w-6 h-6 border-3 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  </div>
                  
                  <div class="flex-1 space-y-2">
                    <p class="text-xs font-bold text-gray-700 dark:text-gray-200">Personaliza la identidad de tu marca</p>
                    <p class="text-[10px] text-gray-500 leading-relaxed">Se recomienda un archivo PNG transparente de al menos 400x400px. Esta imagen se usará también como favicon de la pestaña.</p>
                    <app-button
                      (click)="logoInput.click()"
                      label="Cambiar Imagen"
                      variant="white"
                      size="xs">
                    </app-button>
                    <input #logoInput type="file" (change)="onLogoSelected($event)" class="hidden" accept=".jpg,.jpeg,.png,.webp">
                  </div>
                </div>
              </div>

              <div class="hidden">
                 <input #faviconInput type="file" (change)="onFaviconSelected($event)" class="hidden" accept=".jpg,.jpeg,.png,.webp">
              </div>

              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Texto del Footer</label>
                <textarea [(ngModel)]="settings()!.footerText" name="footerText" (ngModelChange)="onFormValueChange()" rows="2"
                          class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold placeholder-gray-400 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all"></textarea>
              </div>
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Texto de Copyright (Slogan del Footer)</label>
                <input type="text" [(ngModel)]="settings()!.copyrightText" name="copyrightText" (ngModelChange)="onFormValueChange()" 
                       placeholder="Ej: Tu mercado en línea"
                       class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold placeholder-gray-400 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
              </div>

            </div>
          </section>

          <!-- Store Currency Section -->
          <section id="currency" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden">
            <div class="px-6 py-4 bg-emerald-50 dark:bg-emerald-900/20 border-b border-emerald-100 dark:border-emerald-800/30">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-emerald-500">currency_exchange</span>
                <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Configuración de Moneda</h3>
              </div>
              <p class="text-[10px] font-bold text-emerald-600/70 dark:text-emerald-400/60 mt-1 pl-9 uppercase tracking-widest">Administra cómo se visualizan los precios y la conversión de divisa.</p>
            </div>
            <div class="p-6 space-y-6">
              <div class="flex items-center justify-between p-4 bg-emerald-50/30 dark:bg-emerald-500/5 rounded-2xl border border-emerald-100 dark:border-emerald-500/10">
                <div>
                   <label class="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white">
                     Cambio de Moneda Automático
                   </label>
                   <p class="text-[9px] font-bold text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-widest leading-relaxed max-w-xs">
                     Detecta el país del comprador por IP y convierte precios a su moneda local usando tasas en vivo.
                   </p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer ml-4">
                  <input type="checkbox" [(ngModel)]="settings()!.smartCurrencyEnabled" name="smartCurrencyEnabled" (ngModelChange)="onFormValueChange()" class="sr-only peer">
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-500"></div>
                </label>
              </div>
              
              <div class="space-y-1.5 p-4 bg-gray-50 dark:bg-gray-900/40 rounded-2xl border border-slate-200 dark:border-gray-700/50" 
                   [class.opacity-40]="settings()!.smartCurrencyEnabled" 
                   [class.pointer-events-none]="settings()!.smartCurrencyEnabled">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Moneda Base (Principal del inventario)</label>
                <div class="flex gap-2">
                   <select [(ngModel)]="settings()!.storeCurrency" (change)="onCurrencyChange()" name="storeCurrency"
                           class="flex-1 px-4 py-3 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 outline-none transition-all appearance-none cursor-pointer relative">
                      <option value="COP">Peso Colombiano (COP)</option>
                      <option value="USD">Dólar Estadounidense (USD)</option>
                      <option value="EUR">Euro (EUR)</option>
                      <option value="MXN">Peso Mexicano (MXN)</option>
                   </select>
                   <div class="flex items-center justify-center w-14 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-gray-700 shadow-sm">
                      <span class="font-black text-lg text-emerald-500">{{ settings()!.storeCurrencySymbol || '$' }}</span>
                   </div>
                </div>
                <p *ngIf="settings()!.smartCurrencyEnabled" class="text-[9px] font-bold text-emerald-600 truncate px-1 mt-2">
                  <span class="material-icons-outlined text-[10px] align-middle mr-1">info</span>
                  Los clientes verán su propia moneda. La conversión se hará desde esta base.
                </p>
              </div>
            </div>
          </section>

          <!-- Style Section -->
          <section id="estilo" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden mt-8">
            <div class="px-6 py-4 bg-purple-50 dark:bg-purple-900/20 border-b border-purple-100 dark:border-purple-800/30">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-purple-500">palette</span>
                <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Estilo Visual</h3>
              </div>
              <p class="text-[10px] font-bold text-purple-600/70 dark:text-purple-400/60 mt-1 pl-9 uppercase tracking-widest">Sube fondos premium para iluminar los modos claro y oscuro de la aplicación.</p>
            </div>
            <div class="p-6 space-y-6">
              
              <div class="space-y-4">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Fondos de Pantalla Globales</label>
                
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <!-- Light Mode BG -->
                  <div class="space-y-3">
                    <p class="text-[10px] font-black text-orange-500 uppercase tracking-tighter">Fondo Modo Claro</p>
                    <div (click)="bgLightInput.click()" 
                         class="aspect-video rounded-2xl bg-gray-100 dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center cursor-pointer overflow-hidden group hover:border-orange-500 transition-all relative z-0">
                      <img [src]="bgLightPreview() || '/recursos/Dia.webp'" class="w-full h-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105">
                      <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm rounded-2xl">
                        <span class="text-[10px] font-black uppercase tracking-widest text-white">Cambiar Imagen</span>
                      </div>
                      <div *ngIf="uploadingBgLight()" class="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                        <div class="w-6 h-6 border-3 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    </div>
                    <input #bgLightInput type="file" (change)="onBgSelected($event, 'light')" class="hidden" accept=".jpg,.jpeg,.png,.webp">
                  </div>

                  <!-- Dark Mode BG -->
                  <div class="space-y-3">
                    <p class="text-[10px] font-black text-primary-400 uppercase tracking-tighter">Fondo Modo Oscuro</p>
                    <div (click)="bgDarkInput.click()" 
                         class="aspect-video rounded-2xl bg-gray-100 dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center cursor-pointer overflow-hidden group hover:border-primary-500 transition-all relative z-0">
                      <img [src]="bgDarkPreview() || '/recursos/Noche.webp'" class="w-full h-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105">
                      <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm rounded-2xl">
                        <span class="text-[10px] font-black uppercase tracking-widest text-white">Cambiar Imagen</span>
                      </div>
                      <div *ngIf="uploadingBgDark()" class="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                        <div class="w-6 h-6 border-3 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    </div>
                    <input #bgDarkInput type="file" (change)="onBgSelected($event, 'dark')" class="hidden" accept=".jpg,.jpeg,.png,.webp">
                  </div>
                </div>
                
                <div class="p-4 bg-purple-50 dark:bg-purple-900/10 rounded-2xl border border-purple-100/50 dark:border-purple-500/20 flex gap-3">
                  <span class="material-icons-outlined text-purple-500 text-lg flex-shrink-0">tips_and_updates</span>
                  <p class="text-[10px] font-bold text-gray-500 dark:text-gray-400 italic leading-relaxed">
                    Tip Pro: Usa imágenes de paisajes minimalistas o texturas abstractas de alta resolución para lograr un efecto visual más inmersivo ("Glassmorphism").
                  </p>
                </div>
              </div>

            </div>
          </section>

          <!-- Shipping Section -->
          <section id="envios" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden mt-8">
            <div class="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-b border-slate-200 dark:border-gray-700">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-500">
                   <span class="material-icons-outlined text-[18px]">local_shipping</span>
                </div>
                <div>
                   <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Costos de Envío & Rutas</h3>
                   <p class="text-[9px] font-bold text-gray-400 mt-0.5 uppercase tracking-widest">Calculo automatizado y parámetros de cobertura</p>
                </div>
              </div>
            </div>
            
            <div class="p-6 space-y-6">
              <!-- Shipping Mode Selection -->
              <div class="space-y-4">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Modalidad de Cobro</label>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <!-- Fixed Mode Card -->
                  <div (click)="settings()!.distanceShippingEnabled = false"
                       [class]="'cursor-pointer p-5 rounded-3xl border-2 transition-all group ' + 
                       (!settings()!.distanceShippingEnabled ? 'bg-primary-50 dark:bg-primary-500/10 border-primary-500 shadow-md ring-4 ring-primary-500/10' : 'bg-white dark:bg-gray-800/40 border-slate-200 dark:border-gray-700 hover:border-gray-200')">
                    <div class="flex items-center justify-between mb-3">
                      <div [class]="'w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ' + (!settings()!.distanceShippingEnabled ? 'bg-primary-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400')">
                        <span class="material-icons-outlined text-xl">payments</span>
                      </div>
                      <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all"
                           [class]="!settings()!.distanceShippingEnabled ? 'border-primary-500 bg-primary-500' : 'border-gray-200 dark:border-gray-600'">
                        <span *ngIf="!settings()!.distanceShippingEnabled" class="material-icons-outlined text-white text-[14px]">check</span>
                      </div>
                    </div>
                    <h4 class="text-sm font-black uppercase tracking-tight" [class]="!settings()!.distanceShippingEnabled ? 'text-primary-900 dark:text-primary-400' : 'text-gray-900 dark:text-white'">Tarifa Única Fija</h4>
                    <p class="text-[10px] font-bold uppercase mt-1 leading-tight" [class]="!settings()!.distanceShippingEnabled ? 'text-primary-700/60 dark:text-primary-400/60' : 'text-gray-500'">Cobro parejo sin importar la distancia</p>
                  </div>

                  <!-- Dynamic Mode Card -->
                  <div (click)="enableDynamicShipping()"
                       [class]="'cursor-pointer p-5 rounded-3xl border-2 transition-all group ' + 
                       (settings()!.distanceShippingEnabled ? 'bg-primary-50 dark:bg-primary-500/10 border-primary-500 shadow-md ring-4 ring-primary-500/10' : 'bg-white dark:bg-gray-800/40 border-slate-200 dark:border-gray-700 hover:border-gray-200')">
                    <div class="flex items-center justify-between mb-3">
                      <div [class]="'w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ' + (settings()!.distanceShippingEnabled ? 'bg-primary-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400')">
                        <span class="material-icons-outlined text-xl">map</span>
                      </div>
                      <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all"
                           [class]="settings()!.distanceShippingEnabled ? 'border-primary-500 bg-primary-500' : 'border-gray-200 dark:border-gray-600'">
                        <span *ngIf="settings()!.distanceShippingEnabled" class="material-icons-outlined text-white text-[14px]">check</span>
                      </div>
                    </div>
                    <h4 class="text-sm font-black uppercase tracking-tight" [class]="settings()!.distanceShippingEnabled ? 'text-primary-900 dark:text-primary-400' : 'text-gray-900 dark:text-white'">Cálculo Dinámico</h4>
                    <p class="text-[10px] font-bold uppercase mt-1 leading-tight" [class]="settings()!.distanceShippingEnabled ? 'text-primary-700/60 dark:text-primary-400/60' : 'text-gray-500'">Precio inteligente basado en KM reales</p>
                  </div>
                </div>
              </div>

              <!-- Shared: Free Shipping Threshold -->
              <div class="space-y-1.5 p-4 bg-gray-50/50 dark:bg-gray-900/40 rounded-2xl border border-slate-200 dark:border-gray-700/50">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Monto para Envío Gratis (Min. Compra)</label>
                <div class="relative">
                   <span class="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500 font-black text-sm">$</span>
                   <input type="number" [(ngModel)]="settings()!.freeShippingThreshold" name="freeShippingThreshold" (ngModelChange)="onFormValueChange()" 
                          class="w-full pl-8 pr-4 py-3 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                </div>
              </div>

              <!-- MODE-SPECIFIC FORMS -->
              <div class="animate-fade-in">
                
                <!-- 1. FIXED MODE FORM -->
                <div *ngIf="!settings()!.distanceShippingEnabled" class="space-y-4 animate-scale-in">
                  <div class="p-6 bg-white dark:bg-gray-800 rounded-[2rem] border-2 border-primary-500/20 shadow-sm space-y-4">
                    <div class="flex items-center gap-3 mb-2">
                       <span class="material-icons-outlined text-primary-500">payments</span>
                       <h4 class="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white">Configuración Tarifa Fija</h4>
                    </div>
                    <div class="space-y-1.5">
                      <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 px-1">Costo de Envío Único</label>
                      <div class="relative">
                         <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">$</span>
                         <input type="number" [(ngModel)]="settings()!.defaultShippingCost" name="defaultShippingCost" (ngModelChange)="onFormValueChange()" 
                                class="w-full pl-8 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                      </div>
                      <p class="text-[9px] font-bold text-gray-400 uppercase tracking-tight mt-1 px-1">Este valor se aplicará a todas las entregas sin excepción.</p>
                    </div>
                  </div>
                </div>

                <!-- 2. DYNAMIC MODE FORM -->
                <div *ngIf="settings()!.distanceShippingEnabled" class="space-y-6 animate-scale-in">
                  <div class="p-6 bg-white dark:bg-gray-800 rounded-[2rem] border-2 border-primary-500/20 shadow-sm space-y-6">
                    
                    <div class="flex items-center gap-3 mb-2">
                       <span class="material-icons-outlined text-primary-500">rocket_launch</span>
                       <h4 class="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white">Configuración Inteligente por KM</h4>
                    </div>

                    <!-- Base Cost for Dynamic -->
                    <div class="space-y-1.5">
                      <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 px-1">Tarifa Base (Incluida en el radio)</label>
                      <div class="relative">
                         <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">$</span>
                         <input type="number" [(ngModel)]="settings()!.defaultShippingCost" name="defaultShippingCost" (ngModelChange)="onFormValueChange()" 
                                class="w-full pl-8 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                      </div>
                    </div>

                     <!-- Coords -->
                    <div class="space-y-4 pt-2 border-t border-slate-200 dark:border-gray-700">
                       <h5 class="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
                         <span class="material-icons-outlined text-xs">place</span> Coordenadas Origen (Tienda)
                       </h5>
                       <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div class="space-y-1">
                             <label class="text-[8px] font-black uppercase tracking-widest text-gray-400 px-1">Latitud</label>
                             <input type="number" [(ngModel)]="settings()!.storeLatitude" name="storeLatitude" (ngModelChange)="onFormValueChange()" (ngModelChange)="onCoordChange()" placeholder="Ej: 4.60971"
                                  class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold font-mono focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                          </div>
                          <div class="space-y-1">
                             <label class="text-[8px] font-black uppercase tracking-widest text-gray-400 px-1">Longitud</label>
                             <input type="number" [(ngModel)]="settings()!.storeLongitude" name="storeLongitude" (ngModelChange)="onFormValueChange()" (ngModelChange)="onCoordChange()" placeholder="Ej: -74.08175"
                                  class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold font-mono focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                          </div>
                       </div>
                       <!-- Minimap -->
                       <div class="relative w-full h-48 rounded-2xl overflow-hidden border border-slate-200 dark:border-gray-700 shadow-inner mt-2" 
                            title="Haz clic en el mapa para ajustar la ubicación exacta.">
                          <div id="leaflet-admin-map-container" class="absolute inset-0 z-0"></div>
                          
                          <!-- Map placeholder / cover -->
                          <div *ngIf="!adminMap" class="absolute inset-0 bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center z-10">
                            <div class="flex flex-col items-center opacity-40">
                              <span class="material-icons-outlined text-3xl mb-1">map</span>
                              <span class="text-[9px] font-black uppercase tracking-widest">Cargando mapa...</span>
                            </div>
                          </div>
                       </div>
                       <p class="text-[9px] font-bold text-gray-400 italic px-1 flex items-center gap-1">
                         <span class="material-icons-outlined text-[10px]">touch_app</span> 
                         Puedes tocar el mapa para ajustar pin o modificar los valores manuales arriba.
                       </p>
                    </div>

                    <!-- Pricing Math -->
                    <div class="space-y-4 pt-2 border-t border-slate-200 dark:border-gray-700">
                       <h5 class="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
                         <span class="material-icons-outlined text-xs">functions</span> Parámetros de Recargo
                       </h5>
                       <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div class="space-y-1">
                             <label class="text-[8px] font-black uppercase tracking-widest text-gray-400 px-1">Radio Base Incluido (KM)</label>
                             <div class="relative">
                               <input type="number" [(ngModel)]="settings()!.baseDistanceKm" name="baseDistanceKm" (ngModelChange)="onFormValueChange()" placeholder="Ej: 5"
                                     class="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                               <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black font-mono text-slate-400">KM</span>
                             </div>
                          </div>
                          <div class="space-y-1">
                             <label class="text-[8px] font-black uppercase tracking-widest text-gray-400 px-1">Costo por KM extra</label>
                             <div class="relative">
                               <input type="number" [(ngModel)]="settings()!.costPerKm" name="costPerKm" (ngModelChange)="onFormValueChange()" placeholder="Ej: 3000"
                                     class="w-full pl-7 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                               <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-emerald-500">$</span>
                             </div>
                          </div>
                       </div>
                    </div>
                    
                    <p class="text-[9px] font-bold text-primary-700/70 dark:text-primary-400/70 bg-primary-50/50 dark:bg-primary-900/10 p-4 rounded-2xl italic border border-primary-100/50 dark:border-primary-500/20">
                       Resumen Dinámico: Si el cliente vive a {{ (settings()?.baseDistanceKm || 0) + 1 }}KM, pagará <strong class="uppercase text-primary-600 dark:text-primary-400">&#36;{{ settings()?.defaultShippingCost | number:'1.0-0' }} base</strong> + <strong class="uppercase text-primary-600 dark:text-primary-400">&#36;{{ settings()?.costPerKm | number:'1.0-0' }} de recargo</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- Taxes Section -->
          <section id="impuestos" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden mt-8">
            <div class="px-6 py-4 bg-rose-50 dark:bg-rose-900/20 border-b border-rose-100 dark:border-rose-800/30">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-rose-500">request_quote</span>
                <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Impuestos e IVA</h3>
              </div>
              <p class="text-[10px] font-bold text-rose-600/70 dark:text-rose-400/60 mt-1 pl-9 uppercase tracking-widest">Configura la tasa de impuesto aplicable a los pedidos de forma global o regional.</p>
            </div>
            
            <div class="p-6 space-y-6">
              <!-- Header Toggle Card -->
              <div class="flex items-center justify-between p-4 bg-rose-50/30 dark:bg-rose-500/5 rounded-2xl border border-rose-100 dark:border-rose-500/10">
                <div>
                  <label class="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white">
                    Activar Cálculo de IVA
                  </label>
                  <p class="text-[9px] font-bold text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-widest max-w-sm">
                    Habilita el desglose de impuestos en el carrito y la confirmación del pedido.
                  </p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" [(ngModel)]="settings()!.taxEnabled" name="taxEnabled" (ngModelChange)="onFormValueChange()" class="sr-only peer">
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-rose-600"></div>
                </label>
              </div>

              <div class="p-4 bg-gray-50 dark:bg-gray-900/40 rounded-2xl border border-slate-200 dark:border-gray-700/50 flex gap-3">
                <span class="material-icons-outlined text-rose-500 text-lg flex-shrink-0">info</span>
                <p class="text-[10px] font-bold text-gray-500 dark:text-gray-400 italic leading-relaxed">
                  Si está activado, el IVA se sumará automáticamente sobre el precio base de los productos durante el proceso de pago. Asegúrate de configurar las tasas regionales si vendes en múltiples países.
                </p>
              </div>

              <!-- Regional Taxes Table -->
              <div class="space-y-4 pt-2">
                <div class="flex items-center justify-between px-1">
                  <div>
                    <h4 class="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white">Tasas Regionales Personalizadas</h4>
                    <p class="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1">Configura impuestos específicos por país.</p>
                  </div>
                  <app-button
                    (click)="addTaxRateRow()"
                    label="Agregar Tasa"
                    icon="add"
                    variant="white"
                    size="xs">
                  </app-button>
                </div>

                <div class="overflow-hidden rounded-[2rem] border border-slate-200 dark:border-gray-700 shadow-sm bg-gray-50/30 dark:bg-gray-900/20">
                  <table class="w-full text-left border-collapse">
                    <thead>
                      <tr class="bg-gray-100/50 dark:bg-gray-800/40 border-b border-slate-200 dark:border-gray-700">
                        <th class="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-400">País / Moneda</th>
                        <th class="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-gray-400">Impuesto (%)</th>
                        <th class="px-6 py-4 w-12"></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let entry of regionalTaxList(); let i = index" class="group hover:bg-white dark:hover:bg-gray-800 transition-colors border-b border-slate-100 dark:border-gray-800 last:border-none">
                        <td class="px-4 py-3">
                          <div class="relative group/select">
                            <select [(ngModel)]="entry.code" [name]="'taxCode_' + i" (ngModelChange)="updateRegionalTaxMap()"
                                    class="w-full bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl px-3 py-2 text-[11px] font-black text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all appearance-none cursor-pointer">
                              <ng-container *ngFor="let opt of SUPPORTED_TAX_CURRENCIES">
                                <option *ngIf="!isCurrencyUsed(opt.code, i)" [value]="opt.code">
                                  {{ opt.label }}
                                </option>
                              </ng-container>
                            </select>
                            <span class="material-icons-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">expand_more</span>
                          </div>
                        </td>
                        <td class="px-4 py-3">
                          <div class="flex items-center gap-1 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl px-3 py-2">
                            <input type="number" step="0.01" [(ngModel)]="entry.rate" [name]="'taxRate_' + i" (ngModelChange)="updateRegionalTaxMap()"
                                   class="w-full bg-transparent border-none text-[11px] font-black text-gray-900 dark:text-white focus:ring-0 outline-none p-0">
                            <span class="text-gray-400 text-[10px] font-black">%</span>
                          </div>
                        </td>
                        <td class="px-4 py-3 text-right">
                          <button (click)="removeTaxRateRow(i)" class="text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <span class="material-icons-outlined text-sm">delete</span>
                          </button>
                        </td>
                      </tr>
                      <tr *ngIf="regionalTaxList().length === 0">
                        <td colspan="3" class="px-4 py-8 text-center">
                          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">No hay tasas personalizadas definidas.</p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          <!-- Contact Section -->
          <section id="contacto" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden mt-8">
            <div class="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-b border-slate-200 dark:border-gray-700">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-rose-500">contact_support</span>
                <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Contacto y Ubicación</h3>
              </div>
              <p class="text-[10px] font-bold text-gray-500 dark:text-gray-400 mt-1 pl-9 uppercase tracking-widest">Define los canales por los cuales tus clientes podrán comunicarse contigo.</p>
            </div>
            <div class="p-6 space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-1.5">
                  <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Email Público</label>
                  <input type="email" [(ngModel)]="settings()!.contactEmail" name="contactEmail" (ngModelChange)="onFormValueChange()" 
                         class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                </div>
                <div class="space-y-1.5">
                  <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Teléfono</label>
                  <input type="text" [(ngModel)]="settings()!.contactPhone" name="contactPhone" (ngModelChange)="onFormValueChange()" 
                         class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
                </div>
              </div>
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">WhatsApp (Número sin espacios)</label>
                <div class="relative">
                   <span class="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 font-bold text-sm">+</span>
                   <input type="text" [(ngModel)]="settings()!.whatsappNumber" name="whatsappNumber" (ngModelChange)="onFormValueChange()" 
                          class="w-full pl-8 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 outline-none focus:outline-none transition-all">
                </div>
              </div>
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Dirección Física</label>
                <input type="text" [(ngModel)]="settings()!.address" name="address" (ngModelChange)="onFormValueChange()" 
                       class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
              </div>
            </div>
          </section>

          <!-- Social Media -->
          <section id="social" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden mt-8">
            <div class="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-b border-slate-200 dark:border-gray-700">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-primary-500">share</span>
                <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Redes Sociales</h3>
              </div>
              <p class="text-[10px] font-bold text-gray-500 dark:text-gray-400 mt-1 pl-9 uppercase tracking-widest">Vincula tus perfiles sociales para dirigir tráfico y crear comunidad.</p>
            </div>
            <div class="p-6 space-y-4">
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Instagram URL</label>
                <input type="text" [(ngModel)]="settings()!.instagramUrl" name="instagramUrl" (ngModelChange)="onFormValueChange()" 
                       placeholder="https://instagram.com/tu_tienda"
                       class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-pink-500 focus:ring-4 focus:ring-pink-500/20 outline-none focus:outline-none transition-all">
              </div>
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Facebook URL</label>
                <input type="text" [(ngModel)]="settings()!.facebookUrl" name="facebookUrl" (ngModelChange)="onFormValueChange()" 
                       placeholder="https://facebook.com/tu_tienda"
                       class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 outline-none focus:outline-none transition-all">
              </div>
            </div>
          </section>

          <!-- SEO Section -->
          <section id="seo" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden mt-8">
            <div class="px-6 py-4 bg-indigo-50 dark:bg-indigo-900/20 border-b border-indigo-100 dark:border-indigo-800/30">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-indigo-500">search</span>
                <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Posicionamiento (SEO)</h3>
              </div>
              <p class="text-[10px] font-bold text-indigo-600/70 dark:text-indigo-400/60 mt-1 pl-9 uppercase tracking-widest">Optimiza la visibilidad de tu tienda en buscadores y redes sociales.</p>
            </div>
            
            <div class="p-6 space-y-6">
              <div class="grid grid-cols-1 gap-6 p-6 bg-indigo-50/20 dark:bg-indigo-500/5 rounded-[2rem] border border-indigo-100/50 dark:border-indigo-500/10">
                <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Título de la Página (Meta Title)</label>
                  <input type="text" [(ngModel)]="settings()!.metaTitle" name="metaTitle" (ngModelChange)="onFormValueChange()" 
                         placeholder="Ej: BelMarket | Tu Tienda de Belleza Favorita"
                         class="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all">
                </div>
                <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Descripción (Meta Description)</label>
                  <textarea [(ngModel)]="settings()!.metaDescription" name="metaDescription" (ngModelChange)="onFormValueChange()" rows="3"
                            placeholder="Describe brevemente tu tienda para Google..."
                            class="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"></textarea>
                </div>
                <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 px-1">Palabras Clave (SEO Keywords)</label>
                  <input type="text" [(ngModel)]="settings()!.metaKeywords" name="metaKeywords" (ngModelChange)="onFormValueChange()" 
                         placeholder="maquillaje, skin care, belleza, colombia"
                         class="w-full px-4 py-3 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all">
                </div>
              </div>

              <div class="flex items-center gap-3 px-1">
                <div class="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-500">
                  <span class="material-icons-outlined">trending_up</span>
                </div>
                <p class="text-[10px] font-bold text-gray-400 italic">
                  Un buen SEO ayuda a posicionar tu marca orgánicamente, reduciendo costos de publicidad.
                </p>
              </div>
            </div>
          </section>

          <!-- AI Chatbot Section -->
          <section id="ai" class="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-200 dark:border-gray-700 overflow-hidden mt-8">
            <div class="px-6 py-4 bg-purple-50 dark:bg-purple-900/20 border-b border-purple-100 dark:border-purple-800/30">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-purple-500">smart_toy</span>
                <h3 class="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">Inteligencia Artificial</h3>
              </div>
              <p class="text-[10px] font-bold text-purple-600/70 dark:text-purple-400/60 mt-1 pl-9 uppercase tracking-widest">Potencia tu tienda con la asistencia automatizada de última generación.</p>
            </div>
            <div class="p-6">
              <div class="flex items-center justify-between p-4 bg-purple-50/30 dark:bg-purple-500/5 rounded-2xl border border-purple-100 dark:border-purple-500/10">
                <div>
                  <label class="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white flex items-center gap-2">
                    Activar Asistente Virtual
                  </label>
                  <p class="text-[9px] font-bold text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-widest max-w-sm">
                    El chatbot responderá preguntas sobre productos basándose en la información del catálogo.
                  </p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" [(ngModel)]="settings()!.chatbotEnabled" name="chatbotEnabled" (ngModelChange)="onFormValueChange()" class="sr-only peer">
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-purple-600"></div>
                </label>
              </div>
            </div>
          </section>
        </form>
      </div>

      <!-- Action Bar Portal template -->
      <ng-template cdkPortal #actionBarPortal="cdkPortal">
        <app-sticky-action-bar
          [show]="hasChanges()"
          [loading]="saving()"
          (save)="saveSettings()"
          (discard)="discardChanges()">
        </app-sticky-action-bar>
      </ng-template>
    </div>
  `,
  styles: [`
    :host { display: block; }
    section { scroll-margin-top: 6rem; }
    /* Dark mode select options fix */
    select option {
      background-color: white;
      color: #111827;
    }
    .dark select option {
      background-color: #0f172a;
      color: white;
    }
    /* Premium Admin Marker */
    .premium-admin-marker { display: flex; align-items: center; justify-content: center; width: 40px !important; height: 40px !important; pointer-events: none; }
    .admin-marker-pin { width: 30px; height: 30px; border-radius: 50% 50% 50% 0; background: #ef4444; position: absolute; transform: translate(0, -20px) rotate(-45deg); box-shadow: 0 5px 15px rgba(239, 68, 68, 0.4); border: 2.5px solid white; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); z-index: 10; }
    .admin-marker-pin::after { content: ''; width: 8px; height: 8px; border-radius: 50%; background: white; position: absolute; top: 9px; left: 9px; }
    .admin-marker-pulse { position: absolute; width: 14px; height: 14px; background: rgba(239, 68, 68, 0.5); border-radius: 50%; animation: admin-pulse-radar 1.5s infinite ease-out; bottom: 0; left: 50%; margin-left: -7px; margin-bottom: -3px; z-index: 5; }
    @keyframes admin-pulse-radar { 0% { transform: scale(0.5); opacity: 1; } 100% { transform: scale(4); opacity: 0; } }
  `]
})
export class AdminSettingsComponent implements OnInit, AfterViewInit, OnDestroy {
  public settingsService = inject(AppSettingsService);
  private toastService = inject(ToastService);
  private confirmService = inject(ConfirmService);
  private portalService = inject(AppPortalService);
  
  @ViewChild('settingsForm') settingsForm!: NgForm;
  @ViewChild('actionBarPortal') actionBarPortal!: CdkPortal;

  settings = signal<AppSettings | null>(null);
  loading = signal(true);
  saving = signal(false);
  uploadingLogo = signal(false);
  uploadingFavicon = signal(false);
  uploadingBgLight = signal(false);
  uploadingBgDark = signal(false);
  activeSection = signal('general');
  
  // Supported currencies for taxes with labels and flags
  readonly SUPPORTED_TAX_CURRENCIES = [
    { code: 'COP', label: '🇨🇴 Colombia (COP)' },
    { code: 'MXN', label: '🇲🇽 México (MXN)' },
    { code: 'USD', label: '🇺🇸 USA (USD)' },
    { code: 'EUR', label: '🇪🇺 Europa (EUR)' },
    { code: 'ARS', label: '🇦🇷 Argentina (ARS)' },
    { code: 'CLP', label: '🇨🇱 Chile (CLP)' },
    { code: 'BRL', label: '🇧🇷 Brasil (BRL)' }
  ];

  // Local list for easier UI management of the regional taxes map
  regionalTaxList = signal<{code: string, rate: number}[]>([]);
  
  logoPreview = signal<string | null>(null);
  selectedLogoFile = signal<File | null>(null);
  
  faviconPreview = signal<string | null>(null);
  selectedFaviconFile = signal<File | null>(null);

  bgLightPreview = signal<string | null>(null);
  selectedBgLightFile = signal<File | null>(null);
  
  bgDarkPreview = signal<string | null>(null);
  selectedBgDarkFile = signal<File | null>(null);

  /**
   * Manual signal to track form dirty state since NgForm doesn't provide it as a signal.
   * Updated via (ngModelChange) or manual triggers.
   */
  initialSettingsSnapshot = signal<string>('');
  currentSettingsSnapshot = signal<string>('');

  hasChanges = computed(() => {
    // Check files
    const hasFiles = !!this.selectedLogoFile() || !!this.selectedFaviconFile() || !!this.selectedBgLightFile() || !!this.selectedBgDarkFile();
    // Check for data changes via snapshot comparison
    const dataChanged = this.initialSettingsSnapshot() !== this.currentSettingsSnapshot();
    return hasFiles || dataChanged;
  });

  /**
   * Effect to attach/detach the action bar from the global portal outlet.
   */
  private portalEffect = effect(() => {
    const show = this.hasChanges();
    const portal = this.actionBarPortal;
    
    // We use untracked just in case, and wrap in a tick to ensure view is ready
    untracked(() => {
      setTimeout(() => {
        if (show && portal) {
          this.portalService.setOverlayPortal(portal);
        } else {
          this.portalService.clearOverlayPortal();
        }
      });
    });
  }, { allowSignalWrites: true });

  onFormValueChange() {
    this.currentSettingsSnapshot.set(JSON.stringify(this.settings()));
  }

  isCurrencyUsed(code: string, currentIndex: number): boolean {
    return this.regionalTaxList().some((item, i) => item.code === code && i !== currentIndex);
  }

  addTaxRateRow() {
    // Find first available currency
    const usedCodes = this.regionalTaxList().map(t => t.code);
    const available = this.SUPPORTED_TAX_CURRENCIES.find(c => !usedCodes.includes(c.code));
    
    if (!available) {
      this.toastService.info('Todas las monedas soportadas ya han sido configuradas.');
      return;
    }

    this.regionalTaxList.update(list => [...list, { code: available.code, rate: 0 }]);
    this.updateRegionalTaxMap();
    this.onFormValueChange();
  }

  removeTaxRateRow(index: number) {
    this.regionalTaxList.update(list => list.filter((_, i) => i !== index));
    this.updateRegionalTaxMap();
    this.onFormValueChange();
  }

  updateRegionalTaxMap() {
    const s = this.settings();
    if (!s) return;
    
    const newMap: Record<string, number> = {};
    this.regionalTaxList().forEach(item => {
      newMap[item.code] = item.rate;
    });
    
    s.regionalTaxRates = newMap;
    this.onFormValueChange();
  }

  onCurrencyChange() {
    const s = this.settings();
    if (!s) return;
    if (s.storeCurrency === 'COP') s.storeCurrencySymbol = '$';
    if (s.storeCurrency === 'USD') s.storeCurrencySymbol = '$';
    if (s.storeCurrency === 'EUR') s.storeCurrencySymbol = '€';
    if (s.storeCurrency === 'MXN') s.storeCurrencySymbol = '$';
    this.onFormValueChange();
  }

  discardChanges() {
    if (this.initialSettingsSnapshot()) {
      const original = JSON.parse(this.initialSettingsSnapshot());
      this.settings.set(original);
      
      // Restore previews
      this.logoPreview.set(original.logoUrl || original.faviconUrl || null);
      this.faviconPreview.set(original.faviconUrl || null);
      this.bgLightPreview.set(original.bgLightUrl || null);
      this.bgDarkPreview.set(original.bgDarkUrl || null);
      
      // Restore tax list
      const taxEntries = Object.entries(original.regionalTaxRates || {}).map(([code, rate]) => ({ 
        code, 
        rate: rate as number 
      }));
      this.regionalTaxList.set(taxEntries);

      // Reset snapshot
      this.currentSettingsSnapshot.set(this.initialSettingsSnapshot());
    }

    if (this.settingsForm) {
      this.settingsForm.form.markAsPristine();
    }
    
    this.selectedLogoFile.set(null);
    this.selectedFaviconFile.set(null);
    this.selectedBgLightFile.set(null);
    this.selectedBgDarkFile.set(null);
  }

  private observer: IntersectionObserver | null = null;

  ngOnInit() {
    this.loadSettings();
  }

  loadSettings() {
    this.loading.set(true);
    this.settingsService.getSettings().subscribe({
      next: (res) => {
        this.settings.set(res);
        this.logoPreview.set(res.logoUrl || res.faviconUrl || null);
        this.faviconPreview.set(res.faviconUrl || null);
        this.bgLightPreview.set(res.bgLightUrl || null);
        this.bgDarkPreview.set(res.bgDarkUrl || null);
        
        // Initialize regional tax list from map
        const taxEntries = Object.entries(res.regionalTaxRates || {}).map(([code, rate]) => ({ code, rate }));
        this.regionalTaxList.set(taxEntries);

        // Capture baseline snapshots
        const snapshot = JSON.stringify(res);
        this.initialSettingsSnapshot.set(snapshot);
        this.currentSettingsSnapshot.set(snapshot);

        this.loading.set(false);
        
        // Si la carga inicial tiene envíos dinámicos activos, se prepara el mapa en diferido
        if (res.distanceShippingEnabled) {
          setTimeout(() => this.initOrUpdateAdminMap(), 300);
        }
      },
      error: () => {
        this.loading.set(false);
        this.toastService.error('Error al cargar la configuración');
      }
    });
  }

  onLogoSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;

    // Type validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      this.toastService.error('Tipo de imagen no permitido. Solo se aceptan JPG, PNG y WEBP.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      this.toastService.error('El logo no debe pesar más de 2MB.');
      return;
    }

    this.selectedLogoFile.set(file);
    this.selectedFaviconFile.set(file); // Sync logo with favicon
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      this.logoPreview.set(result);
      this.faviconPreview.set(result); // Sync previews
    };
    reader.readAsDataURL(file);
  }

  onFaviconSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;

    // Type validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      this.toastService.error('Tipo de imagen no permitido. Solo se aceptan JPG, PNG y WEBP.');
      return;
    }

    if (file.size > 1 * 1024 * 1024) {
      this.toastService.error('El favicon no debe pesar más de 1MB.');
      return;
    }

    this.selectedFaviconFile.set(file);
    const reader = new FileReader();
    reader.onload = () => {
      this.faviconPreview.set(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  onBgSelected(event: any, mode: 'light' | 'dark') {
    const file: File = event.target.files[0];
    if (!file) return;

    // Type validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      this.toastService.error('Tipo de imagen no permitido. Solo se aceptan JPG, PNG y WEBP.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.toastService.error('El fondo no debe pesar más de 5MB.');
      return;
    }

    if (mode === 'light') {
       this.selectedBgLightFile.set(file);
       const reader = new FileReader();
       reader.onload = () => this.bgLightPreview.set(reader.result as string);
       reader.readAsDataURL(file);
    } else {
       this.selectedBgDarkFile.set(file);
       const reader = new FileReader();
       reader.onload = () => this.bgDarkPreview.set(reader.result as string);
       reader.readAsDataURL(file);
    }
  }

  async saveSettings() {
    const data = this.settings();
    if (!data) return;

    const confirmed = await this.confirmService.confirm({
      title: '¿Guardar Cambios?',
      message: 'Los ajustes se aplicarán globalmente a toda la tienda de inmediato.',
      confirmText: 'Aplicar Cambios',
      isDanger: false
    });

    if (!confirmed) return;

    this.saving.set(true);
    this.processUploads(data);
  }

  private processUploads(data: AppSettings) {
    const logoFile = this.selectedLogoFile();
    const faviconFile = this.selectedFaviconFile();
    const bgLightFile = this.selectedBgLightFile();
    const bgDarkFile = this.selectedBgDarkFile();

    if (logoFile) {
      this.uploadingLogo.set(true);
      this.settingsService.uploadLogo(logoFile).subscribe({
        next: (res) => {
          data.logoUrl = res.url + (res.url.includes('?') ? '&' : '?') + 'v=' + Date.now();
          this.uploadingLogo.set(false);
          this.selectedLogoFile.set(null);
          this.processUploads(data);
        },
        error: () => {
          this.uploadingLogo.set(false);
          this.saving.set(false);
          this.toastService.error('Error al subir el logo');
        }
      });
    } else if (faviconFile) {
      this.uploadingFavicon.set(true);
      this.settingsService.uploadFavicon(faviconFile).subscribe({
        next: (res) => {
          data.faviconUrl = res.url + (res.url.includes('?') ? '&' : '?') + 'v=' + Date.now();
          this.uploadingFavicon.set(false);
          this.selectedFaviconFile.set(null);
          this.processUploads(data);
        },
        error: () => {
          this.uploadingFavicon.set(false);
          this.saving.set(false);
          this.toastService.error('Error al subir el favicon');
        }
      });
    } else if (bgLightFile) {
      this.uploadingBgLight.set(true);
      this.settingsService.uploadBackground('light', bgLightFile).subscribe({
        next: (res) => {
          data.bgLightUrl = res.url + (res.url.includes('?') ? '&' : '?') + 'v=' + Date.now();
          this.uploadingBgLight.set(false);
          this.selectedBgLightFile.set(null);
          this.processUploads(data); // Recursion to handle next file or final save
        },
        error: () => {
          this.uploadingBgLight.set(false);
          this.saving.set(false);
          this.toastService.error('Error al subir el fondo claro');
        }
      });
    } else if (bgDarkFile) {
      this.uploadingBgDark.set(true);
      this.settingsService.uploadBackground('dark', bgDarkFile).subscribe({
        next: (res) => {
          data.bgDarkUrl = res.url + (res.url.includes('?') ? '&' : '?') + 'v=' + Date.now();
          this.uploadingBgDark.set(false);
          this.selectedBgDarkFile.set(null);
          this.processUploads(data);
        },
        error: () => {
          this.uploadingBgDark.set(false);
          this.saving.set(false);
          this.toastService.error('Error al subir el fondo oscuro');
        }
      });
    } else {
      this.performSave(data);
    }
  }

  private performSave(data: AppSettings) {
    this.settingsService.updateSettings(data).subscribe({
      next: (res) => {
        this.settings.set(res);
        this.logoPreview.set(res.logoUrl || res.faviconUrl || null);
        this.faviconPreview.set(res.faviconUrl || null);
        this.bgLightPreview.set(res.bgLightUrl || null);
        this.bgDarkPreview.set(res.bgDarkUrl || null);
        this.selectedLogoFile.set(null);
        this.selectedFaviconFile.set(null);
        this.selectedBgLightFile.set(null);
        this.selectedBgDarkFile.set(null);
        
        // Reset snapshots
        const snapshot = JSON.stringify(res);
        this.initialSettingsSnapshot.set(snapshot);
        this.currentSettingsSnapshot.set(snapshot);

        if (this.settingsForm) {
           this.settingsForm.form.markAsPristine();
        }
        this.saving.set(false);
        this.toastService.success('Configuración actualizada correctamente');
      },
      error: (err) => {
        this.saving.set(false);
        this.toastService.error(err.error?.message || 'Error al guardar los ajustes');
      }
    });
  }

  ngAfterViewInit() {
    this.setupIntersectionObserver();
  }

  ngOnDestroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private setupIntersectionObserver() {
    const options = {
      root: document.querySelector('main'), // El contenedor que scrollea
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.activeSection.set(entry.target.id);
        }
      });
    }, options);

    // Esperar a que el DOM esté listo (especialmente si hay un ngIf)
    setTimeout(() => {
      document.querySelectorAll('section[id]').forEach((section) => {
        this.observer?.observe(section);
      });
    }, 1000);
  }

  scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.activeSection.set(sectionId);
    }
  }

  // --- Map Integration ---
  adminMap: L.Map | null = null;
  adminMapMarker: L.Marker | null = null;

  enableDynamicShipping() {
    if (this.settings()) {
       this.settings()!.distanceShippingEnabled = true;
       this.onFormValueChange();
       // Initial rendering of the dom map-container takes a tick
       setTimeout(() => this.initOrUpdateAdminMap(), 200);
    }
  }

  onCoordChange() {
    this.onFormValueChange();
    this.initOrUpdateAdminMap();
  }

  initOrUpdateAdminMap() {
    const lat = this.settings()?.storeLatitude;
    const lng = this.settings()?.storeLongitude;
    
    // Default coords (Bogota) if none provided
    const displayLat = typeof lat === 'number' && !isNaN(lat) ? lat : 4.60971;
    const displayLng = typeof lng === 'number' && !isNaN(lng) ? lng : -74.08175;

    const container = document.getElementById('leaflet-admin-map-container');
    if (!container) return; // Component might not be in DOM yet or tab is closed

    if (!this.adminMap) {
      this.adminMap = L.map('leaflet-admin-map-container', { 
        center: [displayLat, displayLng], 
        zoom: 14,
        zoomControl: true,
        scrollWheelZoom: false // Para no interrumpir el scroll general por accidente
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.adminMap);

      // On-map click handling to update coordinates natively
      this.adminMap.on('click', (e: L.LeafletMouseEvent) => {
        if (this.settings()) {
          this.settings()!.storeLatitude = parseFloat(e.latlng.lat.toFixed(6));
          this.settings()!.storeLongitude = parseFloat(e.latlng.lng.toFixed(6));
          this.initOrUpdateAdminMap();
        }
      });
    }

    // Update marker pos
    if (this.adminMapMarker) {
      this.adminMapMarker.setLatLng([displayLat, displayLng]);
    } else {
      const customIcon = L.divIcon({
        className: 'premium-admin-marker',
        html: '<div class="admin-marker-pulse"></div><div class="admin-marker-pin"></div>',
        iconSize: [40, 40],
        iconAnchor: [20, 40]
      });
      this.adminMapMarker = L.marker([displayLat, displayLng], { icon: customIcon, zIndexOffset: 1000 }).addTo(this.adminMap);
    }

    // Always pan to the newest location smoothly
    this.adminMap.setView([displayLat, displayLng], this.adminMap.getZoom() || 14, {
      animate: true,
      duration: 0.8
    });
    
    // Invalidate size to ensure it fills up its grid properly if the div size changed
    // We execute this asynchronously to guarantee the container has finished rendering
    setTimeout(() => {
      if (this.adminMap) {
        this.adminMap.invalidateSize();
        // Give it another slight center after resizing just in case the size affected it
        this.adminMap.setView([displayLat, displayLng], this.adminMap.getZoom() || 14);
      }
    }, 400);
  }
}
