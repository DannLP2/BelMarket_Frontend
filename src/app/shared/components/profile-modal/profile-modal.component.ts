import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { effect } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { UtilsService } from '../../../core/services/utils.service';
import { ToastService } from '../../../core/services/toast.service';
import { AppButtonComponent } from '../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { AddressModalComponent } from '../../../shared/components/address-modal/address-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { ConfirmService } from '../../../core/services/confirm.service';

@Component({
  selector: 'app-profile-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AppButtonComponent, AppModalComponent, AppMobileModalComponent, AddressModalComponent],
  template: `
    <!-- DESKTOP MODAL (LG+) -->
    <app-modal 
      *ngIf="!isMobile()"
      [isOpen]="authService.showProfileModal()" 
      (close)="close()" 
      size="xl"
      layout="horizontal"
      variant="form"
      title="Mi Cuenta"
      subtitle="Personaliza tu información de perfil"
      [closable]="!isLoading()">
      
      <!-- Sidebar Slot for Desktop -->
      <div modal-sidebar class="flex flex-col h-full gap-8">
        <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
      </div>

      <div modal-body>
        <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>

      <div modal-footer class="flex items-center justify-between w-full">
         <button type="button" (click)="close()" class="text-xs font-black uppercase tracking-widest text-muted hover:text-rose-500 transition-colors hidden lg:block">Cancelar</button>
         <div class="flex-1 lg:flex-none flex justify-center lg:justify-end gap-3">
           <app-button (click)="saveProfile()" [disabled]="profileForm.invalid || isLoading() || (profileForm.pristine && !selectedFile())" [loading]="isLoading()" label="Actualizar Perfil" icon="auto_awesome" variant="primary" size="md" [fullWidth]="isMobile()" class="lg:min-w-[160px] shadow-xl shadow-primary-500/10"></app-button>
         </div>
      </div>
    </app-modal>

    <!-- MOBILE MODAL (< LG) -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="authService.showProfileModal()" 
      (close)="close()" 
      variant="form"
      title="Mi Cuenta"
      subtitle="Gestiona tu perfil"
      [closable]="!isLoading()">
      
      <div modal-body>
        <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>

      <div modal-footer class="flex items-center justify-between w-full">
         <button type="button" (click)="close()" class="text-xs font-black uppercase tracking-widest text-muted hover:text-rose-500 transition-colors">Cancelar</button>
         <div class="flex-1 flex justify-end gap-3">
           <app-button (click)="saveProfile()" [disabled]="profileForm.invalid || isLoading() || (profileForm.pristine && !selectedFile())" [loading]="isLoading()" label="Guardar" icon="check" variant="primary" size="md" [fullWidth]="false" class="shadow-xl shadow-primary-500/10"></app-button>
         </div>
      </div>
    </app-mobile-modal>

    <!-- ADDRESS MODAL (Stacked on top of profile modal) -->
    <app-address-modal
      [show]="showAddressModal()"
      (showChange)="showAddressModal.set($event)"
      initialView="list">
    </app-address-modal>

    <!-- REUSABLE TEMPLATES -->
    <ng-template #sidebarContent>
        <!-- Profile Header/Avatar -->
        <div class="flex flex-col items-center text-center gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div class="relative group cursor-pointer w-28 h-28 shrink-0 rounded-[2.5rem] bg-brand-gradient p-1 shadow-2xl shadow-primary-500/10 hover:shadow-primary-500/40 transition-all duration-500 hover:scale-[1.02] overflow-hidden" (click)="fileInput.click()">
            <div *ngIf="isUploadingPicture()" class="absolute inset-0 bg-black/60 z-30 flex items-center justify-center">
               <span class="material-icons-outlined animate-spin text-[32px] text-white">sync</span>
            </div>
            <div class="w-full h-full rounded-[2.2rem] overflow-hidden bg-white dark:bg-gray-900 duration-500 relative z-10 transition-colors">
               <ng-container *ngIf="!isUploadingPicture()">
                  <img *ngIf="imagePreview() || authService.currentUser()?.profilePictureUrl" 
                       [src]="imagePreview() || resolveUrl(authService.currentUser()?.profilePictureUrl)" 
                       class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                       referrerpolicy="no-referrer">
                  <div *ngIf="!authService.currentUser()?.profilePictureUrl && !imagePreview()" class="w-full h-full flex items-center justify-center text-5xl font-black text-primary-500/20">
                    {{ authService.currentUser()?.name?.charAt(0) || 'U' }}
                  </div>
               </ng-container>
            </div>
            <!-- Refined Hover Overlay -->
            <div class="absolute inset-0 rounded-[2.5rem] bg-primary-600/20 dark:bg-primary-900/40 opacity-0 group-hover:opacity-100 transition-all duration-500 z-20 flex items-center justify-center backdrop-blur-[3px]">
              <span class="material-icons-outlined text-white text-4xl drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">camera_alt</span>
            </div>
            <!-- Outer Ring Hover Effect -->
            <div class="absolute inset-x-0 inset-y-0 rounded-[2.5rem] ring-0 group-hover:ring-4 ring-primary-500/30 transition-all duration-500"></div>
          </div>
          <input type="file" #fileInput class="hidden" accept=".jpg,.jpeg,.png,.webp" (change)="onFileSelected($event)">
          
          <div class="space-y-1">
             <h3 class="text-2xl font-black brand-font text-main dark:text-white leading-tight tracking-tight px-2">{{ authService.currentUser()?.name }}</h3>
             <p class="text-[10px] font-black uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400 bg-primary-500/5 dark:bg-primary-500/10 px-3 py-1 rounded-full inline-block">
               {{ authService.currentUser()?.email }}
             </p>
          </div>
        </div>

        <!-- Desktop Navigation Info -->
        <div class="mt-12 space-y-4 pt-10 border-t border-gray-100 dark:border-white/5">
           <h4 class="text-[9px] font-black uppercase tracking-[0.3em] text-muted/40 px-2 mb-4">Métricas de Cuenta</h4>
           <div class="group p-4 rounded-3xl bg-white dark:bg-white/[0.03] border border-gray-50 dark:border-white/5 hover:border-primary-500/30 transition-all duration-300">
             <div class="flex items-center justify-between mb-1.5">
               <span class="material-icons-outlined text-primary-500 text-lg">verified</span>
               <span class="text-[9px] font-black uppercase tracking-widest text-primary-600 dark:text-primary-400">Verificada</span>
             </div>
             <p class="text-[10px] font-bold text-muted/60 tracking-tight leading-none px-0.5">ESTADO ACTUAL</p>
           </div>

           <div class="group p-4 rounded-3xl bg-white dark:bg-white/[0.03] border border-gray-50 dark:border-white/5 hover:border-emerald-500/30 transition-all duration-300">
             <div class="flex items-center justify-between mb-1.5">
               <span class="material-icons-outlined text-emerald-500 text-lg">history</span>
               <span class="text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">{{ (authService.currentUser()?.createdAt | date:'MMM yyyy') || 'Reciente' }}</span>
             </div>
             <p class="text-[10px] font-bold text-muted/60 tracking-tight leading-none px-0.5">FECHA DE INGRESO</p>
           </div>
        </div>
    </ng-template>

    <ng-template #mainContent>
        <!-- Mobile Header (Hidden on LG) -->
        <div class="lg:hidden">
          <div class="flex items-center gap-5 mb-8 animate-in fade-in slide-in-from-top-2 duration-500 text-left">
            <div class="relative group cursor-pointer w-20 h-20 flex-shrink-0 rounded-[1.75rem] bg-brand-gradient p-0.5 shadow-xl shadow-primary-500/10 hover:shadow-primary-500/30 transition-all duration-500 overflow-hidden" (click)="fileInputMobile.click()">
              <div *ngIf="isUploadingPicture()" class="absolute inset-0 bg-black/60 z-30 flex items-center justify-center">
                 <span class="material-icons-outlined animate-spin text-[20px] text-white">sync</span>
              </div>
              <div class="w-full h-full rounded-[1.5rem] overflow-hidden bg-white dark:bg-gray-900 border border-white/50 dark:border-white/5">
                <ng-container *ngIf="!isUploadingPicture()">
                   <img *ngIf="imagePreview() || authService.currentUser()?.profilePictureUrl" 
                        [src]="imagePreview() || resolveUrl(authService.currentUser()?.profilePictureUrl)" 
                        referrerpolicy="no-referrer" 
                        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700">
                   <div *ngIf="!authService.currentUser()?.profilePictureUrl && !imagePreview()" class="w-full h-full flex items-center justify-center text-2xl font-black text-primary-500/20">
                     {{ authService.currentUser()?.name?.charAt(0) || 'U' }}
                   </div>
                </ng-container>
              </div>
              <div class="absolute inset-0 rounded-[1.75rem] bg-primary-600/30 dark:bg-primary-900/50 opacity-0 group-hover:opacity-100 transition-all duration-500 z-20 flex items-center justify-center backdrop-blur-[2px]">
                <span class="material-icons-outlined text-white text-2xl drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]">camera_alt</span>
              </div>
            </div>
            <input type="file" #fileInputMobile class="hidden" accept=".jpg,.jpeg,.png,.webp" (change)="onFileSelected($event)">
            <div class="flex-1 min-w-0 pr-4">
               <div class="inline-flex items-center gap-2 px-2 py-0.5 rounded-lg bg-primary-500/5 border border-primary-500/10 mb-1">
                 <div class="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></div>
                 <span class="text-[8px] font-black uppercase tracking-widest text-primary-600 dark:text-primary-400">Estado Perfil</span>
               </div>
               <h3 class="text-lg font-black brand-font text-main dark:text-white truncate leading-tight">{{ authService.currentUser()?.name }}</h3>
               <p class="text-[10px] font-bold text-muted/60 truncate">{{ authService.currentUser()?.email }}</p>
            </div>
          </div>
        </div>

        <!-- Form Content -->
        <div class="py-2 lg:py-0 pb-10">
             <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
               
               <!-- Section: Personal Info -->
               <div class="space-y-8">
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-2xl bg-primary-500/10 flex items-center justify-center text-primary-500">
                       <span class="material-icons-outlined text-xl">person</span>
                    </div>
                    <div>
                      <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-main dark:text-white leading-none">Datos Personales</h4>
                      <p class="text-[9px] font-bold text-muted/50 mt-1 uppercase tracking-wider">Identidad y preferencias de usuario</p>
                    </div>
                    <div class="flex-1 h-px bg-gradient-to-r from-gray-100 dark:from-white/5 to-transparent ml-4"></div>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="space-y-2 lg:col-span-2">
                      <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Nombre Completo</label>
                      <div class="relative group transition-all">
                        <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors">badge</span>
                        <input type="text" formControlName="name" placeholder="Tu nombre completo" class="form-input-premium !pl-12 !py-4.5">
                      </div>
                    </div>

                    <div class="space-y-2">
                      <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Tipo de Documento</label>
                      <div class="relative group">
                         <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors z-10">description</span>
                         <select formControlName="documentType" class="form-input-premium !pl-12 !py-4.5 appearance-none relative z-0">
                           <option [ngValue]="null">Seleccionar...</option>
                           <option value="CC">Cédula de Ciuadadanía</option>
                           <option value="CE">Cédula de Extranjería</option>
                           <option value="TI">Tarjeta de Identidad</option>
                           <option value="PP">Pasaporte</option>
                         </select>
                         <span class="material-icons-outlined absolute right-4 top-1/2 -translate-y-1/2 text-muted/30 pointer-events-none">expand_more</span>
                      </div>
                    </div>
                    
                    <div class="space-y-2">
                      <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Nro de Documento</label>
                      <div class="relative group">
                        <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors">fingerprint</span>
                        <input type="text" formControlName="documentNumber" placeholder="Ej: 123456789" class="form-input-premium !pl-12 !py-4.5">
                      </div>
                    </div>

                    <div class="space-y-2">
                      <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Fecha de Nacimiento</label>
                      <div class="relative group">
                        <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors">calendar_today</span>
                        <input type="date" formControlName="birthDate" class="form-input-premium !pl-12 !py-4.5">
                      </div>
                    </div>

                    <div class="space-y-2">
                      <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Género</label>
                      <div class="grid grid-cols-3 gap-2">
                         <button *ngFor="let g of ['Masculino', 'Femenino', 'Otro']" type="button" 
                                 (click)="profileForm.get('gender')?.setValue(g)" 
                                 class="py-3.5 px-1 rounded-2xl border-2 text-[9px] font-black uppercase tracking-widest transition-all shadow-sm"
                                 [class]="profileForm.get('gender')?.value === g ? 'bg-primary-600 border-primary-600 text-white shadow-xl shadow-primary-500/20' : 'bg-white dark:bg-white/[0.02] border-gray-50 dark:border-white/5 text-muted/40 hover:border-primary-500/40'">
                           {{ g }}
                         </button>
                      </div>
                    </div>

                    <div class="space-y-2 lg:col-span-2" *ngIf="isAdmin() && settingsService.settings()?.smartCurrencyEnabled">
                       <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Preferencia de Moneda (Ubicación)</label>
                      <div class="relative group">
                        <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-primary-500 transition-colors z-10">payments</span>
                        <select formControlName="location" class="form-input-premium !pl-12 !py-4.5 appearance-none relative z-0 transition-all">
                          <option value="COL">🇨🇴 Pesos Colombianos (COP)</option>
                          <option value="US">🇺🇸 Dólar Estadounidense (USD)</option>
                          <option value="EU">🇪🇺 Euro (EUR)</option>
                          <option value="MX">🇲🇽 Peso Mexicano (MXN)</option>
                          <option value="AR">🇦🇷 Peso Argentino (ARS)</option>
                        </select>
                        <div class="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
                           <span class="material-icons-outlined text-muted/30">expand_more</span>
                        </div>
                      </div>
                      <p class="text-[9px] font-medium text-muted/40 ml-1">
                        Esta opción solo es visible para administradores para probar la conversión de precios.
                      </p>
                    </div>
                  </div>
               </div>

                <!-- Section: Security & Contact -->
                <div class="space-y-8">
                   <div class="flex items-center gap-4">
                     <div class="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        <span class="material-icons-outlined text-xl">shield</span>
                     </div>
                     <div>
                       <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-main dark:text-white leading-none">Seguridad & Contacto</h4>
                       <p class="text-[9px] font-bold text-muted/50 mt-1 uppercase tracking-wider">Acceso y vinculación externa</p>
                     </div>
                     <div class="flex-1 h-px bg-gradient-to-r from-gray-100 dark:from-white/5 to-transparent ml-4"></div>
                   </div>
 
                   <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <!-- WhatsApp -->
                     <div class="space-y-2">
                       <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">WhatsApp / Teléfono</label>
                       <div class="relative group transition-all">
                         <div class="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
                            <span class="material-icons-outlined text-muted/30 group-focus-within:text-emerald-500 transition-colors">phone_iphone</span>
                            <span class="text-[10px] font-black text-muted/20">+57</span>
                         </div>
                         <input type="text" formControlName="phone" placeholder="300 123 4567" class="form-input-premium !pl-20 !py-4.5">
                       </div>
                     </div>
 
                     <!-- Current Password -->
                     <div class="space-y-2">
                       <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Clave Actual</label>
                       <div class="relative group">
                         <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors">lock_open</span>
                         <input [type]="showCurrentPassword() ? 'text' : 'password'" formControlName="currentPassword" placeholder="Clave para autorizar cambios" class="form-input-premium !pl-12 !pr-14 !py-4.5">
                         <button type="button" (click)="showCurrentPassword.set(!showCurrentPassword())" 
                                 class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-black/20 text-muted/40 hover:text-primary-500 transition-all active:scale-90">
                           <span class="material-icons-outlined text-[18px]">{{ showCurrentPassword() ? 'visibility_off' : 'visibility' }}</span>
                         </button>
                       </div>
                     </div>
 
                     <!-- New Password -->
                     <div class="space-y-2">
                       <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Nueva Clave</label>
                       <div class="relative group">
                         <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors">lock_person</span>
                         <input [type]="showPassword() ? 'text' : 'password'" formControlName="password" placeholder="Mínimo 6 caracteres" class="form-input-premium !pl-12 !pr-14 !py-4.5">
                         <button type="button" (click)="showPassword.set(!showPassword())" 
                                 class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-black/20 text-muted/40 hover:text-primary-500 transition-all active:scale-90">
                           <span class="material-icons-outlined text-[18px]">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span>
                         </button>
                       </div>
                     </div>
 
                     <!-- Confirm Password -->
                     <div class="space-y-2">
                       <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted/80 ml-1">Confirmar Nueva Clave</label>
                       <div class="relative group">
                         <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-muted/30 group-focus-within:text-primary-500 transition-colors">verified_user</span>
                         <input [type]="showConfirmPassword() ? 'text' : 'password'" formControlName="confirmPassword" placeholder="Repite tu nueva clave" class="form-input-premium !pl-12 !pr-14 !py-4.5"
                                [class.!border-rose-500]="profileForm.hasError('mismatch') && profileForm.get('confirmPassword')?.touched">
                         <button type="button" (click)="showConfirmPassword.set(!showConfirmPassword())" 
                                 class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-black/20 text-muted/40 hover:text-primary-500 transition-all active:scale-90">
                           <span class="material-icons-outlined text-[18px]">{{ showConfirmPassword() ? 'visibility_off' : 'visibility' }}</span>
                         </button>
                       </div>
                     </div>
 
                     <!-- Error Feedback -->
                     <div *ngIf="profileForm.hasError('mismatch') && profileForm.get('confirmPassword')?.touched" class="md:col-span-2 animate-in fade-in slide-in-from-top-1">
                       <div class="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-black uppercase tracking-widest shadow-sm">
                         <span class="material-icons-outlined text-[16px]">error_outline</span>
                         Las contraseñas no coinciden
                       </div>
                     </div>
                   </div>
                </div>

                 <!-- Section: Default Dashboard (Staff only) -->
                 <div *ngIf="isStaff()" class="space-y-8">
                    <div class="flex items-center gap-4">
                      <div class="w-10 h-10 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-500">
                         <span class="material-icons-outlined text-xl">dynamic_feed</span>
                      </div>
                      <div>
                        <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-main dark:text-white leading-none">Panel de Inicio</h4>
                        <p class="text-[9px] font-bold text-muted/50 mt-1 uppercase tracking-wider">A dónde ir al iniciar sesión</p>
                      </div>
                      <div class="flex-1 h-px bg-gradient-to-r from-gray-100 dark:from-white/5 to-transparent ml-4"></div>
                    </div>
                    <div class="grid gap-3" [ngClass]="dashboardOptions.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'">
                      <button *ngFor="let opt of dashboardOptions" type="button"
                              (click)="profileForm.get('defaultDashboard')?.setValue(opt.value); profileForm.markAsDirty()"
                              class="relative flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 text-center transition-all duration-200"
                              [class]="profileForm.get('defaultDashboard')?.value === opt.value
                                ? 'border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-500/10'
                                : 'border-gray-100 dark:border-white/5 bg-white dark:bg-white/[0.02] hover:border-violet-500/40'">
                        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-white" [style.background]="opt.color">
                          <span class="material-icons-outlined text-base">{{ opt.icon }}</span>
                        </div>
                        <span class="text-[9px] font-black uppercase tracking-wider"
                              [class]="profileForm.get('defaultDashboard')?.value === opt.value ? 'text-violet-600 dark:text-violet-400' : 'text-muted/60'">
                          {{ opt.label }}
                        </span>
                        <div *ngIf="profileForm.get('defaultDashboard')?.value === opt.value"
                             class="absolute top-2 right-2 w-4 h-4 rounded-full bg-violet-500 flex items-center justify-center">
                          <span class="material-icons-outlined text-white text-[10px]">check</span>
                        </div>
                      </button>
                    </div>
                 </div>

                <!-- Section: Mis Favoritos -->
                <div class="mt-12 pt-8 border-t border-rose-100 dark:border-rose-900/20 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <div class="flex items-center gap-4 mb-6">
                    <div class="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
                      <span class="material-icons-outlined text-xl">favorite</span>
                    </div>
                    <div>
                      <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-main dark:text-white leading-none">Mi Lista de Deseos</h4>
                      <p class="text-[9px] font-bold text-muted/50 mt-1 uppercase tracking-wider">Productos que has guardado</p>
                    </div>
                    <div class="flex-1 h-px bg-gradient-to-r from-rose-100 dark:from-rose-900/20 to-transparent ml-4"></div>
                  </div>

                  <div class="rounded-[2rem] border border-rose-100/80 dark:border-rose-900/30 bg-gradient-to-br from-rose-50/40 via-white to-transparent dark:from-rose-950/20 dark:via-transparent overflow-hidden shadow-sm">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-5 p-6">
                      <div class="flex items-start gap-4">
                        <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-rose-500/20 flex-shrink-0">
                          <span class="material-icons-outlined text-xl">bookmark_heart</span>
                        </div>
                        <div class="space-y-1">
                          <h5 class="text-xs font-black text-rose-700 dark:text-rose-300 uppercase tracking-tight">Productos Guardados</h5>
                          <p class="text-[11px] text-rose-600/70 dark:text-rose-400/60 font-medium max-w-md leading-relaxed">
                            Encuentra rápidamente los productos que te gustaron y completa tu compra en cualquier momento.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        (click)="close(); router.navigate(['/favorites'])"
                        class="group flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-black uppercase tracking-widest transition-all duration-200 shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40 hover:scale-[1.02] active:scale-95 whitespace-nowrap flex-shrink-0">
                        <span class="material-icons-outlined text-lg group-hover:rotate-12 transition-transform duration-300">favorite</span>
                        Ver Favoritos
                        <span class="material-icons-outlined text-base opacity-70">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Section: Mis Direcciones de Entrega -->
                <div class="mt-12 pt-8 border-t border-sky-100 dark:border-sky-900/20 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <div class="flex items-center gap-4 mb-6">
                    <div class="w-10 h-10 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-500">
                      <span class="material-icons-outlined text-xl">location_on</span>
                    </div>
                    <div>
                      <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-main dark:text-white leading-none">Direcciones de Entrega</h4>
                      <p class="text-[9px] font-bold text-muted/50 mt-1 uppercase tracking-wider">Puntos de recepción de tus pedidos</p>
                    </div>
                    <div class="flex-1 h-px bg-gradient-to-r from-sky-100 dark:from-sky-900/20 to-transparent ml-4"></div>
                  </div>

                  <div class="rounded-[2rem] border border-sky-100/80 dark:border-sky-900/30 bg-gradient-to-br from-sky-50/40 via-white to-transparent dark:from-sky-950/20 dark:via-transparent overflow-hidden shadow-sm">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-5 p-6">
                      <div class="flex items-start gap-4">
                        <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#4facfe] to-[#00f2fe] flex items-center justify-center text-white shadow-lg shadow-sky-500/20 flex-shrink-0">
                          <span class="material-icons-outlined text-xl">map</span>
                        </div>
                        <div class="space-y-1">
                          <h5 class="text-xs font-black text-sky-700 dark:text-sky-300 uppercase tracking-tight">Libreta de direcciones</h5>
                          <p class="text-[11px] text-sky-600/70 dark:text-sky-400/60 font-medium max-w-md leading-relaxed">
                            Administra tus ubicaciones de envío, establece una dirección principal y organiza tus puntos de entrega favoritos.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        (click)="openAddressModal()"
                        class="group flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white text-[10px] font-black uppercase tracking-widest transition-all duration-200 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:scale-[1.02] active:scale-95 whitespace-nowrap flex-shrink-0">
                        <span class="material-icons-outlined text-lg group-hover:rotate-12 transition-transform duration-300">location_on</span>
                        Mis Direcciones
                        <span class="material-icons-outlined text-base opacity-70">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Section: Danger Zone -->
                <div class="mt-12 pt-8 border-t border-rose-100 dark:border-rose-900/20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                   <div class="flex items-center gap-4 mb-6">
                     <div class="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
                        <span class="material-icons-outlined text-xl">report_problem</span>
                     </div>
                     <div>
                       <h4 class="text-[11px] font-black uppercase tracking-[0.3em] text-rose-600 dark:text-rose-400 leading-none">Zona de Peligro</h4>
                       <p class="text-[9px] font-bold text-rose-500/50 mt-1 uppercase tracking-wider">Acciones irreversibles de cuenta</p>
                     </div>
                     <div class="flex-1 h-px bg-gradient-to-r from-rose-100 dark:from-rose-900/20 to-transparent ml-4"></div>
                   </div>

                   <div class="bg-rose-50/30 dark:bg-rose-900/5 rounded-[2rem] p-6 border border-rose-100/50 dark:border-rose-900/20">
                     <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
                       <div class="space-y-1">
                         <h5 class="text-xs font-black text-rose-700 dark:text-rose-400 uppercase tracking-tight">Desactivar mi cuenta</h5>
                         <p class="text-[11px] text-rose-600/60 dark:text-rose-500/40 font-medium max-w-md">
                           Esto ocultará tu perfil y cancelará cualquier reserva activa. Podrás reactivarla contactando a soporte técnico.
                         </p>
                       </div>
                       <app-button (click)="confirmAccountDeactivation()" 
                                   label="Desactivar Cuenta" 
                                   variant="ghost" 
                                   size="sm" 
                                   class="!text-rose-600 !bg-rose-500/10 hover:!bg-rose-500/20 !border !border-rose-500/10 font-black">
                       </app-button>
                     </div>
                   </div>
                </div>
             </form>
        </div>
    </ng-template>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar {
      width: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(0,0,0,0.1);
      border-radius: 10px;
    }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(255,255,255,0.1);
    }
  `]
})
export class ProfileModalComponent implements OnInit {
  authService = inject(AuthService);
  settingsService = inject(AppSettingsService);
  userService = inject(UserService);
  utilsService = inject(UtilsService);
  toastService = inject(ToastService);
  breakpointObserver = inject(BreakpointObserver);
  confirmService = inject(ConfirmService);
  router = inject(Router);
  fb = inject(FormBuilder);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  constructor() {
    effect(() => {
      const smartEnabled = this.settingsService.settings()?.smartCurrencyEnabled;
      if (smartEnabled) {
        this.profileForm.get('location')?.enable();
      } else {
        this.profileForm.get('location')?.disable();
      }
    });
  }

  isLoading = signal(false);
  isUploadingPicture = signal(false);
  showPassword = signal(false);
  showCurrentPassword = signal(false);
  showConfirmPassword = signal(false);
  showAddressModal = signal(false);

  openAddressModal() {
    this.showAddressModal.set(true);
  }

  isStaff(): boolean {
    const roles = this.authService.currentUser()?.roles || [];
    return roles.includes('ADMIN') || roles.includes('DELIVERER');
  }

  isAdmin(): boolean {
    return this.authService.currentUser()?.roles?.includes('ADMIN') ?? false;
  }

  isDeliverer(): boolean {
    return this.authService.currentUser()?.roles?.includes('DELIVERER') ?? false;
  }

  get dashboardOptions() {
    const roles = this.authService.currentUser()?.roles || [];
    const isAdmin = roles.includes('ADMIN');
    const isDeliv = roles.includes('DELIVERER');
    const opts: { value: string; label: string; icon: string; color: string }[] = [];
    if (isAdmin)  opts.push({ value: 'ADMIN',    label: 'Admin',    icon: 'admin_panel_settings', color: 'linear-gradient(135deg,#6366f1,#8b5cf6)' });
    if (isDeliv)  opts.push({ value: 'DELIVERY', label: 'Entregas', icon: 'electric_scooter',     color: 'linear-gradient(135deg,#f59e0b,#d97706)' });
    opts.push(               { value: 'CLIENT',   label: 'Tienda',   icon: 'storefront',           color: 'linear-gradient(135deg,#10b981,#059669)' });
    return opts;
  }

  // Defer Upload Signals
  selectedFile = signal<File | null>(null);
  imagePreview = signal<string | null>(null);

  profileForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    phone: [''],
    currentPassword: [''],
    password: ['', [Validators.minLength(6)]],
    confirmPassword: [''],
    documentType: [null],
    documentNumber: [''],
    birthDate: [''],
    gender: [''],
    location: [''],
    defaultDashboard: [null]
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(g: FormGroup) {
    const password = g.get('password')?.value;
    const confirmPassword = g.get('confirmPassword')?.value;
    // Only validate if password is not empty
    if (!password) return null;
    return password === confirmPassword ? null : { mismatch: true };
  }

  ngOnInit() {
    this.refreshForm();
  }

  refreshForm() {
    const user = this.authService.currentUser();
    if (user) {
      this.profileForm.patchValue({
        name: user.name,
        phone: user.phone || '',
        currentPassword: '',
        password: '',
        confirmPassword: '',
        documentType: user.documentType || null,
        documentNumber: user.documentNumber || '',
        birthDate: user.birthDate || '',
        gender: user.gender || '',
        location: user.location || 'COP',
        defaultDashboard: user.defaultDashboard || null
      });
      this.profileForm.markAsPristine();
    }
  }

  close() {
    this.authService.closeProfileModal();
    this.selectedFile.set(null);
    this.imagePreview.set(null);
    this.refreshForm();
  }

  resolveUrl(url: string | undefined): string {
    return this.utilsService.resolveImageUrl(url);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Type validation
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.error('Tipo de imagen no permitido. Solo se aceptan JPG, PNG y WEBP.');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        this.toastService.error('La imagen no debe pesar más de 5MB.');
        return;
      }

      this.selectedFile.set(file);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview.set(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  async saveProfile() {
    if (this.profileForm.invalid) return;

    // Smart Confirmation for Password Changes
    if (this.profileForm.get('password')?.value) {
      const confirmed = await this.confirmService.confirm({
        title: '¿Confirmar Cambio de Clave?',
        subtitle: 'Acción de Seguridad',
        message: 'Estás a punto de actualizar tu contraseña de acceso. ¿Deseas continuar?',
        confirmText: 'Sí, cambiar clave',
        cancelText: 'Mejor no',
        isDanger: true
      });
      if (!confirmed) return;
    }

    this.isLoading.set(true);

    const performUpdate = () => {
      const updateData = { ...this.profileForm.value };
      
      // Handle password logic
      if (!updateData.password) {
        delete updateData.password;
        delete updateData.currentPassword;
        delete updateData.confirmPassword;
      } else {
        // If changing password, currentPassword is required on backend side usually,
        // but we'll send it regardless if it's there.
        delete updateData.confirmPassword;
      }

      this.userService.updateProfile(updateData).subscribe({
        next: (updatedUser) => {
          this.authService.updateUserState({ 
            name: updatedUser.name,
            phone: updatedUser.phone,
            documentType: updatedUser.documentType,
            documentNumber: updatedUser.documentNumber,
            birthDate: updatedUser.birthDate,
            gender: updatedUser.gender,
            location: updatedUser.location,
            defaultDashboard: updatedUser.defaultDashboard
          });
          this.isLoading.set(false);
          this.selectedFile.set(null);
          this.imagePreview.set(null);
          this.toastService.success('¡Perfil actualizado! Se ha enviado un correo de seguridad si cambiaste tu clave.');
          this.profileForm.markAsPristine();
        },
        error: (err: any) => {
          this.isLoading.set(false);
          this.toastService.error(err.error?.message || 'Error al actualizar datos del perfil.');
        }
      });
    };

    if (this.selectedFile()) {
      this.isUploadingPicture.set(true);
      this.userService.uploadProfilePicture(this.authService.currentUser()?.id!, this.selectedFile()!).subscribe({
        next: (updatedUser) => {
          this.authService.updateUserState({ profilePictureUrl: updatedUser.profilePictureUrl });
          this.isUploadingPicture.set(false);
          performUpdate();
        },
        error: () => {
          this.isUploadingPicture.set(false);
          this.isLoading.set(false);
          this.toastService.error('Error al subir imagen.');
        }
      });
    } else {
      performUpdate();
    }
  }

  async confirmAccountDeactivation() {
    const confirmed = await this.confirmService.confirm({
      title: '¿Desactivar Cuenta?',
      subtitle: 'Acción de Seguridad',
      message: 'Tu perfil será ocultado y las reservas canceladas. Se requiere tu contraseña para proceder.',
      confirmText: 'Desactivar',
      cancelText: 'Mejor no',
      isDanger: true,
      requirePassword: true
    });

    if (confirmed) {
      const password = this.confirmService.passwordValue();
      this.isLoading.set(true);
      
      this.userService.updateProfile({ status: 'inactive', currentPassword: password }).subscribe({
        next: () => {
          this.toastService.success('Cuenta desactivada. Revisa tu correo para más detalles. Hasta pronto.');
          setTimeout(() => {
            this.authService.logout();
            this.close();
            this.isLoading.set(false);
          }, 2000);
        },
        error: (err: any) => {
          this.isLoading.set(false);
          this.toastService.error(err.error?.message || 'Error al desactivar la cuenta. Verifica tu clave.');
        }
      });
    }
  }
}
