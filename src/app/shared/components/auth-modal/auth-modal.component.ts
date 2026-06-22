import { Component, inject, signal, computed, effect, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppButtonComponent } from '../../../shared/components/app-button/app-button.component';
import { AppInputComponent } from '../../../shared/components/app-input/app-input.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Router } from '@angular/router';
import { AppModalComponent } from '../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { CurrencyService } from '../../../core/services/currency.service';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AppButtonComponent, AppInputComponent, AppModalComponent, AppMobileModalComponent],
  template: `
    <!-- DESKTOP MODAL (LG+) -->
    <app-modal 
      *ngIf="!isMobile()"
      [isOpen]="authService.showAuthModal()" 
      (close)="close()" 
      size="xl"
      layout="horizontal"
      variant="form"
      [title]="modalTitle()"
      [subtitle]="modalSubtitle()"
      [showModeBadge]="false" [closable]="!loading()">
      
      <!-- Sidebar Slot for Desktop -->
      <div modal-sidebar class="flex flex-col items-center justify-center h-full text-center">
        <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
      </div>

      <div modal-body>
        <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>

      <div modal-footer class="flex items-center justify-between w-full animate-form-transition">
        <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-modal>

    <!-- MOBILE MODAL (< LG) -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="authService.showAuthModal()" 
      (close)="close()" 
      variant="form"
      [title]="modalTitle()"
      [subtitle]="modalSubtitle()"
      [showModeBadge]="false" [closable]="!loading()">
      
      <div modal-body>
        <ng-container *ngTemplateOutlet="mainContent"></ng-container>
      </div>

      <div modal-footer class="flex items-center justify-between w-full">
        <ng-container *ngTemplateOutlet="footerContent"></ng-container>
      </div>
    </app-mobile-modal>

    <!-- REUSABLE TEMPLATES -->
    <ng-template #sidebarContent>
         <!-- Login Branding -->
         <ng-container *ngIf="isLogin()">
           <div class="inline-flex w-20 h-20 items-center justify-center rounded-3xl bg-brand-gradient shadow-xl shadow-primary-500/20 mb-8 mx-auto">
             <span class="material-icons-outlined text-white text-4xl">lock</span>
           </div>
           <h2 class="text-3xl font-black brand-font tracking-tight text-main dark:text-white mb-2">¡Hola de nuevo!</h2>
           <p class="text-muted text-[11px] font-bold tracking-[0.2em] uppercase mb-10">Nos alegra verte por aquí</p>
         </ng-container>

         <!-- Register Branding -->
         <ng-container *ngIf="isRegister()">
           <div class="inline-flex w-20 h-20 items-center justify-center rounded-3xl bg-brand-gradient shadow-xl shadow-primary-500/20 mb-8 mx-auto">
             <span class="material-icons-outlined text-white text-4xl">person_add</span>
           </div>
           <h2 class="text-3xl font-black brand-font tracking-tight text-main dark:text-white mb-2">¡Bienvenido!</h2>
           <p class="text-muted text-[11px] font-bold tracking-[0.2em] uppercase mb-10">Crea tu cuenta en segundos</p>
         </ng-container>

         <!-- Registration/Login Profile Picture (Optional context) -->
         <div *ngIf="isRegister()" class="relative group scale-110">
          <div class="relative w-24 h-24 lg:w-32 lg:h-32 rounded-[2.5rem] border-4 border-gray-100 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-800/40 flex items-center justify-center shadow-xl transition-all group-hover:shadow-primary-500/10 border-subtle">
            <img *ngIf="imagePreview()" [src]="imagePreview()" class="w-full h-full object-cover">
            <span *ngIf="!imagePreview()" class="material-icons-outlined text-6xl text-gray-200 dark:text-gray-700 transition-colors group-hover:text-primary-500/40">person</span>
            <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-[2px]" (click)="fileInput.click()">
              <span class="material-icons-outlined text-white text-3xl">add_a_photo</span>
            </div>
          </div>
          <button *ngIf="imagePreview()" type="button" (click)="removeImage()" class="absolute -top-2 -right-2 w-9 h-9 bg-rose-500 text-white rounded-2xl flex items-center justify-center shadow-lg border-4 border-white dark:border-gray-900 hover:scale-110 transition-transform z-10">
            <span class="material-icons-outlined text-lg">close</span>
          </button>
        </div>
        <p *ngIf="isRegister()" class="text-[9px] font-black uppercase tracking-[0.25em] text-stone-500 dark:text-muted mt-8">Foto de perfil (Opcional)</p>
        <input #fileInput type="file" (change)="onFileSelected($event)" accept=".jpg,.jpeg,.png,.webp" class="hidden">
        
        <!-- Login Info icon for sidebar if needed -->
        <div *ngIf="isLogin()" class="opacity-80">
           <div class="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/10">
              <span class="material-icons-outlined text-4xl">security</span>
           </div>
           <p class="text-[9px] font-black uppercase tracking-widest">Conexión 100% segura</p>
        </div>

        <!-- Forgot Password Sidebar -->
        <ng-container *ngIf="isForgot()">
          <div class="animate-form-transition flex flex-col items-center text-center">
            <div class="relative mb-8">
              <div class="w-24 h-24 rounded-3xl bg-brand-gradient shadow-2xl shadow-primary-500/30 flex items-center justify-center mx-auto">
                <span class="material-icons-outlined text-white text-5xl">lock_reset</span>
              </div>
              <div class="absolute -bottom-2 -right-2 w-8 h-8 bg-amber-400 rounded-xl flex items-center justify-center shadow-lg">
                <span class="material-icons-outlined text-white text-base">key</span>
              </div>
            </div>
            <h2 class="text-2xl font-black brand-font tracking-tight text-main dark:text-white mb-2">¿Olvidaste tu clave?</h2>
            <p class="text-muted text-[10px] font-bold tracking-[0.2em] uppercase mb-8">Sin problema, te ayudamos</p>
            <div class="space-y-3 w-full max-w-[180px]">
              <div class="flex items-center gap-3 text-left">
                <div class="flex-shrink-0 w-7 h-7 rounded-xl bg-primary-500/15 border border-primary-500/30 flex items-center justify-center">
                  <span class="text-[10px] font-black text-primary-500">1</span>
                </div>
                <p class="text-[10px] font-bold text-muted leading-tight">Ingresa tu correo registrado</p>
              </div>
              <div class="flex items-center gap-3 text-left">
                <div class="flex-shrink-0 w-7 h-7 rounded-xl bg-primary-500/15 border border-primary-500/30 flex items-center justify-center">
                  <span class="text-[10px] font-black text-primary-500">2</span>
                </div>
                <p class="text-[10px] font-bold text-muted leading-tight">Recibirás un PIN de 6 dígitos</p>
              </div>
              <div class="flex items-center gap-3 text-left">
                <div class="flex-shrink-0 w-7 h-7 rounded-xl bg-primary-500/15 border border-primary-500/30 flex items-center justify-center">
                  <span class="text-[10px] font-black text-primary-500">3</span>
                </div>
                <p class="text-[10px] font-bold text-muted leading-tight">Crea tu nueva contraseña</p>
              </div>
            </div>
          </div>
        </ng-container>

        <!-- Reset Password Sidebar -->
        <ng-container *ngIf="isReset()">
          <div class="animate-form-transition flex flex-col items-center text-center">
            <div class="relative mb-8">
              <div class="w-24 h-24 rounded-3xl bg-brand-gradient shadow-2xl shadow-primary-500/30 flex items-center justify-center mx-auto">
                <span class="material-icons-outlined text-white text-5xl">shield</span>
              </div>
              <div class="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-400 rounded-xl flex items-center justify-center shadow-lg">
                <span class="material-icons-outlined text-white text-base">check</span>
              </div>
            </div>
            <h2 class="text-2xl font-black brand-font tracking-tight text-main dark:text-white mb-2">Nueva Contraseña</h2>
            <p class="text-muted text-[10px] font-bold tracking-[0.2em] uppercase mb-8">PIN enviado a tu correo</p>
            <div class="w-full max-w-[180px] p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <span class="material-icons-outlined text-emerald-400 text-3xl mb-2 block">mark_email_read</span>
              <p class="text-[10px] font-bold text-muted leading-relaxed">Revisa tu bandeja de entrada y usa el PIN de 6 dígitos que recibiste</p>
            </div>
          </div>
        </ng-container>

        <!-- Verify Email Sidebar -->
        <ng-container *ngIf="isVerify()">
          <div class="animate-form-transition flex flex-col items-center text-center">
            <div class="relative mb-8">
              <div class="w-24 h-24 rounded-3xl bg-brand-gradient shadow-2xl shadow-primary-500/30 flex items-center justify-center mx-auto">
                <span class="material-icons-outlined text-white text-5xl">verified</span>
              </div>
              <div class="absolute -bottom-2 -right-2 w-8 h-8 bg-sky-400 rounded-xl flex items-center justify-center shadow-lg">
                <span class="material-icons-outlined text-white text-base">email</span>
              </div>
            </div>
            <h2 class="text-2xl font-black brand-font tracking-tight text-main dark:text-white mb-2">Verifica tu cuenta</h2>
            <p class="text-muted text-[10px] font-bold tracking-[0.2em] uppercase mb-8">Casi listo para entrar</p>
            <div class="w-full max-w-[180px] p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20">
              <span class="material-icons-outlined text-sky-400 text-3xl mb-2 block">inbox</span>
              <p class="text-[10px] font-bold text-muted leading-relaxed">Ingresa el código de 6 dígitos enviado a tu correo electrónico</p>
            </div>
          </div>
        </ng-container>
    </ng-template>

    <ng-template #mainContent>
          <!-- Login View -->
          <div *ngIf="isLogin()" class="animate-form-transition lg:py-8">
            <!-- Mobile Branding (Hidden on LG) -->
            <div class="lg:hidden text-center mb-6">
              <div class="inline-flex w-16 h-16 items-center justify-center rounded-2xl bg-brand-gradient shadow-lg shadow-primary-500/40 mb-5">
                <span class="material-icons-outlined text-white text-3xl">lock</span>
              </div>
              <p class="text-muted text-[10px] font-black tracking-[0.2em] uppercase">Identifícate en {{ appSettingsService.settings()?.storeName || 'BelMarket' }}</p>
            </div>

            <form (ngSubmit)="onLogin()" #loginForm="ngForm" class="space-y-7 pr-2">
              <app-input label="Correo Electrónico" type="email" icon="email" name="email" [(ngModel)]="loginData.email" [required]="true" placeholder="usuario@ejemplo.com"></app-input>
              <app-input label="Contraseña" type="password" icon="key" name="password" [(ngModel)]="loginData.password" [required]="true" placeholder="••••••••"></app-input>

              <div class="flex justify-between items-center pt-2">
                <button type="button" (click)="setView('forgot-password')" class="text-[11px] text-muted font-black uppercase tracking-widest hover:text-primary-500 transition-colors">¿Olvidaste tu clave?</button>
                <div class="lg:hidden">
                  <button type="button" (click)="setView('register')" class="text-[11px] text-primary-600 font-black uppercase tracking-widest hover:underline">Regístrate</button>
                </div>
              </div>
            </form>

            <!-- Social Login Separator -->
            <div class="relative py-8">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-gray-100 dark:border-gray-800/50"></div>
              </div>
              <div class="relative flex justify-center">
                <span class="px-4 text-[9px] font-black uppercase tracking-[0.2em] text-muted bg-white dark:bg-gray-900">O continúa con</span>
              </div>
            </div>

            <!-- Google Login Button (Visual Only) -->
            <button type="button" 
                    (click)="loginWithGoogle()"
                    class="w-full h-12 flex items-center justify-center gap-3 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/50 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-primary-500/30 transition-all group shadow-sm active:scale-[0.98]">
              <svg class="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <span class="text-xs font-black uppercase tracking-widest text-main dark:text-gray-200 group-hover:text-primary-500 transition-colors">Iniciar con Google</span>
            </button>
          </div>

          <!-- Register Form Fields -->
          <form *ngIf="isRegister()" (ngSubmit)="onRegister()" #registerForm="ngForm" class="space-y-6 lg:space-y-7 animate-form-transition lg:py-4">
            <!-- Mobile Welcome (Visible only on small screens) -->
            <div class="lg:hidden text-center mb-8">
               <h3 class="text-xl font-black text-main dark:text-white uppercase tracking-tight">Crear Cuenta</h3>
               <p class="text-[10px] text-muted font-bold uppercase tracking-widest mt-1 mb-6">Únete a la familia {{ appSettingsService.settings()?.storeName || 'BelMarket' }}</p>

               <!-- Mobile Profile Picture Picker -->
               <div class="relative inline-block group mb-4">
                  <div class="relative w-24 h-24 rounded-[2rem] border-4 border-gray-100 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-800/40 flex items-center justify-center shadow-lg transition-all">
                    <img *ngIf="imagePreview()" [src]="imagePreview()" class="w-full h-full object-cover">
                    <span *ngIf="!imagePreview()" class="material-icons-outlined text-5xl text-gray-200 dark:text-gray-700">person</span>
                    <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-[2px]" (click)="fileInputMobile.click()">
                      <span class="material-icons-outlined text-white text-2xl">add_a_photo</span>
                    </div>
                  </div>
                  <button *ngIf="imagePreview()" type="button" (click)="removeImage()" class="absolute -top-1 -right-1 w-8 h-8 bg-rose-500 text-white rounded-xl flex items-center justify-center shadow-lg border-2 border-white dark:border-gray-900 transition-transform z-10">
                    <span class="material-icons-outlined text-base">close</span>
                  </button>
                  <input #fileInputMobile type="file" (change)="onFileSelected($event)" accept=".jpg,.jpeg,.png,.webp" class="hidden">
                  <p class="text-[8px] font-black uppercase tracking-widest text-stone-500 dark:text-muted mt-3">Foto (Opcional)</p>
               </div>
            </div>

            <div class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <app-input label="Nombre completo" type="text" icon="badge" name="name" [(ngModel)]="regData.name" [required]="true" placeholder="Juan Pérez"></app-input>
                <app-input label="Email" type="email" icon="email" name="email" [(ngModel)]="regData.email" [required]="true" placeholder="usuario@ejemplo.com"></app-input>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <app-input label="Teléfono" type="tel" icon="phone" name="phone" inputmode="numeric" [(ngModel)]="regData.phone" (input)="onPhoneInput($event)" [required]="true" placeholder="300 123 4567"></app-input>
                <div class="space-y-2.5">
                  <label class="block text-[10px] font-black uppercase tracking-widest text-gray-900 dark:text-gray-100 ml-1 mb-0.5">Tipo de Documento <span class="text-muted/40 font-bold lowercase">(Opcional)</span></label>
                  <select name="documentType" [(ngModel)]="regData.documentType" class="w-full py-4 px-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 outline-none transition-all text-sm font-bold text-gray-900 dark:text-white focus:border-primary-500 focus:bg-white dark:focus:bg-gray-800 appearance-none">
                    <option [ngValue]="undefined">Seleccionar...</option>
                    <option value="CC">Cédula de Ciuadadanía</option>
                    <option value="CE">Cédula de Extranjería</option>
                    <option value="TI">Tarjeta de Identidad</option>
                    <option value="PP">Pasaporte</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <app-input label="Nro de Documento" type="text" icon="pin" name="documentNumber" [(ngModel)]="regData.documentNumber" placeholder="123456789 (Opcional)"></app-input>
                <app-input label="Fecha de Nacimiento" type="date" icon="calendar_today" name="birthDate" [(ngModel)]="regData.birthDate" placeholder="Opcional"></app-input>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div class="space-y-2.5">
                  <label class="block text-[10px] font-black uppercase tracking-widest text-gray-900 dark:text-gray-100 ml-1 mb-0.5">Género <span class="text-muted/40 font-bold lowercase">(Opcional)</span></label>
                  <div class="flex gap-2">
                    <button *ngFor="let g of ['Masculino', 'Femenino', 'Otro']" type="button" 
                            (click)="regData.gender = g" 
                            class="flex-1 py-3 px-2 rounded-xl border-2 text-[10px] font-black uppercase tracking-widest transition-all"
                            [ngClass]="regData.gender === g ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/20' : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-muted hover:border-primary-500/30'">
                      {{ g }}
                    </button>
                  </div>
                </div>
              </div>
              <div class="space-y-3">
                <app-input label="Contraseña" type="password" icon="key" name="password" [(ngModel)]="regData.password" (ngModelChange)="passwordSignal.set($event)" [required]="true" pattern="^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z]).{8,}$" placeholder="Contraseña segura"></app-input>
                <!-- Strength Meter (Simplified) -->
                <div *ngIf="regData.password" class="flex flex-wrap gap-x-4 gap-y-2 pt-1 transition-all">
                  <div class="flex items-center gap-1.5 text-[9px] font-black tracking-widest uppercase" [ngClass]="hasLength() ? 'text-emerald-500' : 'text-muted/40'"><span class="material-icons-outlined text-[11px]">{{ hasLength() ? 'check_circle' : 'circle' }}</span> 8+ Carac.</div>
                  <div class="flex items-center gap-1.5 text-[9px] font-black tracking-widest uppercase" [ngClass]="hasUpper() ? 'text-emerald-500' : 'text-muted/40'"><span class="material-icons-outlined text-[11px]">{{ hasUpper() ? 'check_circle' : 'circle' }}</span> Mayúscula</div>
                  <div class="flex items-center gap-1.5 text-[9px] font-black tracking-widest uppercase" [ngClass]="hasLower() ? 'text-emerald-500' : 'text-muted/40'"><span class="material-icons-outlined text-[11px]">{{ hasLower() ? 'check_circle' : 'circle' }}</span> Minúscula</div>
                  <div class="flex items-center gap-1.5 text-[9px] font-black tracking-widest uppercase" [ngClass]="hasNumber() ? 'text-emerald-500' : 'text-muted/40'"><span class="material-icons-outlined text-[11px]">{{ hasNumber() ? 'check_circle' : 'circle' }}</span> Número</div>
                </div>
              </div>
            </div>

            <!-- Terms & Privacy Unified Checkbox -->
            <div class="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800/50">
              <div class="flex items-start gap-3 group cursor-pointer" (click)="regData.legalAccepted = !regData.legalAccepted">
                <div class="mt-0.5 flex-shrink-0 w-5 h-5 rounded-lg border-2 transition-all duration-300 flex items-center justify-center"
                     [ngClass]="regData.legalAccepted ? 'bg-primary-500 border-primary-500 shadow-lg shadow-primary-500/20 animate-checkbox-pop' : 'bg-transparent border-gray-300 dark:border-gray-600 hover:border-primary-500/50'">
                  <span *ngIf="regData.legalAccepted" class="material-icons-outlined text-white text-[14px] font-black">check</span>
                </div>
                <div class="flex-1">
                  <p class="text-[11px] font-bold text-muted leading-relaxed">
                    Acepto los <button type="button" (click)="authService.showTermsModal.set(true); $event.stopPropagation()" class="text-primary-500 hover:underline font-black uppercase tracking-widest text-[10px]">términos y condiciones</button>
                    y la <button type="button" (click)="authService.showPrivacyModal.set(false); authService.showPrivacyModal.set(true); $event.stopPropagation()" class="text-primary-500 hover:underline font-black uppercase tracking-widest text-[10px]">política de privacidad</button>
                  </p>
                </div>
              </div>
            </div>

            <!-- Mobile-only footer link -->
            <div class="text-center pt-6 lg:hidden border-t border-subtle">
               <span class="text-[11px] text-muted font-bold">¿Ya tienes cuenta?</span>
               <button type="button" (click)="setView('login')" class="ml-2 text-[11px] text-primary-500 font-black uppercase tracking-widest hover:underline">Inicia Sesión</button>
            </div>
          </form>

          <!-- Other Simple Views -->
          <div *ngIf="isVerify() || isForgot() || isReset()" class="animate-form-transition py-4">
             <!-- Verify -->
             <form *ngIf="isVerify()" #verifyForm="ngForm" class="space-y-8">
               <div class="space-y-4">
                 <label class="block text-[11px] font-black uppercase tracking-[0.2em] text-muted text-center">Código de Verificación</label>
                 <div class="flex justify-center gap-3 py-2" (paste)="onPaste($event, 'verify')">
                   <input *ngFor="let digit of [0,1,2,3,4,5]; let i = index" #verifyInput type="text" inputmode="numeric" maxlength="1" [value]="verifyDigits()[i]" (input)="onDigitInput($event, i, 'verify')" (keydown)="onKeyDown($event, i, 'verify')"
                          class="w-12 h-16 md:w-14 md:h-18 text-center text-3xl font-black rounded-2xl border-2 border-subtle bg-gray-50 dark:bg-gray-800 focus:border-primary-500 transition-all outline-none" [class.border-rose-500]="verifyError()">
                 </div>
                 <p *ngIf="verifyError()" class="text-[11px] text-rose-500 text-center font-bold animate-pulse">{{ verifyError() }}</p>
               </div>
             </form>

             <!-- Forgot -->
             <form *ngIf="isForgot()" #forgotForm="ngForm" class="space-y-8">
               <app-input label="Tu Correo Electrónico" type="email" icon="email" name="email" [(ngModel)]="forgotData.email" [required]="true" placeholder="usuario@ejemplo.com"></app-input>
             </form>

             <!-- Reset -->
             <form *ngIf="isReset()" #resetForm="ngForm" class="space-y-7">
                <div class="flex justify-center gap-2 py-4" (paste)="onPaste($event, 'reset')">
                   <input *ngFor="let digit of [0,1,2,3,4,5]; let i = index" type="text" inputmode="numeric" maxlength="1" [value]="resetDigits()[i]" (input)="onDigitInput($event, i, 'reset')" (keydown)="onKeyDown($event, i, 'reset')"
                          class="w-12 h-16 text-center text-2xl font-black rounded-2xl border-2 border-subtle bg-gray-50 dark:bg-gray-800 focus:border-primary-500 transition-all outline-none" [class.border-rose-500]="resetError()">
                </div>
                <app-input label="Nueva Contraseña" type="password" icon="key" name="password" [(ngModel)]="resetData.newPassword" [required]="true" minlength="6" placeholder="Mínimo 6 caracteres"></app-input>
             </form>
          </div>
    </ng-template>

    <ng-template #footerContent>
         <ng-container *ngIf="isLogin()">
           <button type="button" (click)="setView('register')" class="text-[11px] font-black uppercase tracking-widest text-muted hover:text-primary-500 transition-colors hidden lg:block">¿No tienes cuenta? Regístrate</button>
           <div class="flex-1 lg:flex-none flex justify-center lg:justify-end">
             <app-button (click)="onLogin()" [loading]="loading()" [disabled]="!canLogin" label="Entrar Ahora" icon="login" variant="primary" size="md" [fullWidth]="isMobile()" class="lg:min-w-[180px]"></app-button>
           </div>
         </ng-container>

         <ng-container *ngIf="isRegister()">
           <div class="flex items-center justify-between w-full">
             <button type="button" (click)="setView('login')" class="text-[11px] font-black uppercase tracking-widest text-muted hover:text-primary-500 transition-colors">Ya tengo cuenta</button>
             <app-button (click)="onRegister()" [loading]="loading()" [disabled]="!canRegister" label="Regístrate Ahora" icon="auto_awesome" variant="primary" size="md" class="min-w-[180px] shadow-xl shadow-primary-500/10"></app-button>
           </div>
         </ng-container>

         <ng-container *ngIf="isForgot()">
           <div class="flex items-center justify-between w-full">
             <button type="button" (click)="setView('login')" class="text-[11px] font-black uppercase tracking-widest text-muted hover:text-primary-500 transition-colors">Cancelar</button>
             <app-button (click)="onForgot()" [loading]="loading()" label="Enviar PIN" icon="send" variant="primary" size="md" class="min-w-[160px]"></app-button>
           </div>
         </ng-container>

         <ng-container *ngIf="isVerify()">
           <div class="flex items-center justify-between w-full">
             <button type="button" (click)="setView('login')" class="text-[11px] font-black uppercase tracking-widest text-muted hover:text-primary-500 transition-colors">Volver</button>
             <app-button (click)="onVerify()" [loading]="loading()" [disabled]="verifyData.code.length < 6" label="Verificar y Entrar" icon="verified" variant="primary" size="md" class="min-w-[180px]"></app-button>
           </div>
         </ng-container>

         <ng-container *ngIf="isReset()">
           <div class="flex items-center justify-between w-full">
             <button type="button" (click)="setView('login')" class="text-[11px] font-black uppercase tracking-widest text-muted hover:text-primary-500 transition-colors">Cancelar</button>
             <app-button (click)="onReset()" [loading]="loading()" [disabled]="resetData.code.length < 6 || !resetData.newPassword" label="Cambiar Clave" icon="lock_reset" variant="primary" size="md" class="min-w-[160px]"></app-button>
           </div>
         </ng-container>
    </ng-template>

    <!-- ── LEGAL OVERLAY: Términos y Condiciones ──────────────────── -->
    <div *ngIf="authService.showTermsModal()"
         class="fixed inset-0 z-[2000] flex items-center justify-center p-4"
         (click)="authService.showTermsModal.set(false)">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/70 backdrop-blur-sm animate-[fadeIn_0.25s_ease-out]"></div>

      <!-- Panel -->
      <div class="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-white/10 flex flex-col max-h-[85vh] animate-[modalIn_0.35s_cubic-bezier(0.16,1,0.3,1)]"
           (click)="$event.stopPropagation()">

        <!-- Header -->
        <div class="flex items-start justify-between px-8 py-6 border-b border-gray-100 dark:border-white/5 shrink-0">
          <div>
            <h2 class="text-2xl font-black brand-font tracking-tight text-main dark:text-white">Términos y Condiciones</h2>
            <p class="text-muted text-[10px] font-black tracking-[0.2em] uppercase mt-1">Contrato de uso y políticas de {{ appSettingsService.settings()?.storeName || 'BelMarket' }}</p>
          </div>
          <button (click)="authService.showTermsModal.set(false)"
                  class="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 hover:bg-rose-500 hover:text-white transition-all ml-4">
            <span class="material-icons-outlined text-lg">close</span>
          </button>
        </div>

        <!-- Body -->
        <div class="overflow-y-auto px-8 py-6 flex-1 custom-scrollbar">
          <div class="space-y-8 text-[15px] text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-primary-500"></span>
                1. Elegibilidad y Uso del Sitio
              </h4>
              <p>Al acceder a {{ appSettingsService.settings()?.storeName || 'BelMarket' }}, declaras ser mayor de edad o contar con autorización legal. Te comprometes a usar la plataforma únicamente para fines lícitos y a no realizar actividades que comprometan la seguridad del sistema, como intentos de intrusión o crawleo masivo no autorizado.</p>
            </section>
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-primary-500"></span>
                2. Productos, Precios y Stock
              </h4>
              <p>{{ appSettingsService.settings()?.storeName || 'BelMarket' }} se reserva el derecho de modificar precios, descripciones y disponibilidad de productos sin previo aviso. En caso de error tipográfico o falta de stock confirmada tras la compra, se procederá a la cancelación y reembolso total al usuario.</p>
            </section>
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-primary-500"></span>
                3. Propiedad Intelectual
              </h4>
              <p>Todo el contenido visual, logotipos, códigos y bases de datos son propiedad exclusiva de {{ appSettingsService.settings()?.storeName || 'BelMarket' }}. Queda terminantemente prohibida la reproducción, copia o distribución comercial de cualquier elemento de la plataforma sin permiso explícito por escrito.</p>
            </section>
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-primary-500"></span>
                4. Acceso de Soporte Técnico
              </h4>
              <p>Para garantizar la mejor experiencia y resolver incidencias rápidamente, el personal administrativo autorizado de {{ appSettingsService.settings()?.storeName || 'BelMarket' }} puede acceder a tu cuenta en "Modo Soporte". Este acceso se realiza bajo estrictas medidas de seguridad y auditoría, únicamente con el fin de asistirte en problemas técnicos o de pedidos.</p>
            </section>
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-primary-500"></span>
                5. Limitación de Responsabilidad
              </h4>
              <p>{{ appSettingsService.settings()?.storeName || 'BelMarket' }} no garantiza que el servicio sea ininterrumpido o libre de errores. No nos hacemos responsables por daños derivados de caídas del servidor o el uso indebido de la cuenta por negligencia del usuario.</p>
            </section>
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-primary-500"></span>
                6. Modificaciones y Jurisdicción
              </h4>
              <p>Estos términos pueden ser actualizados en cualquier momento. El uso continuado de la plataforma implica la aceptación de los nuevos términos.</p>
            </section>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-8 py-5 border-t border-gray-100 dark:border-white/5 flex justify-end shrink-0">
          <app-button (click)="authService.showTermsModal.set(false)" label="He leído y acepto" variant="primary"></app-button>
        </div>
      </div>
    </div>

    <!-- ── LEGAL OVERLAY: Política de Privacidad ───────────────────── -->
    <div *ngIf="authService.showPrivacyModal()"
         class="fixed inset-0 z-[2000] flex items-center justify-center p-4"
         (click)="authService.showPrivacyModal.set(false)">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/70 backdrop-blur-sm animate-[fadeIn_0.25s_ease-out]"></div>

      <!-- Panel -->
      <div class="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-white/10 flex flex-col max-h-[85vh] animate-[modalIn_0.35s_cubic-bezier(0.16,1,0.3,1)]"
           (click)="$event.stopPropagation()">

        <!-- Header -->
        <div class="flex items-start justify-between px-8 py-6 border-b border-gray-100 dark:border-white/5 shrink-0">
          <div>
            <h2 class="text-2xl font-black brand-font tracking-tight text-main dark:text-white">Política de Privacidad</h2>
            <p class="text-muted text-[10px] font-black tracking-[0.2em] uppercase mt-1">Tratamiento y protección de datos personales</p>
          </div>
          <button (click)="authService.showPrivacyModal.set(false)"
                  class="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 hover:bg-rose-500 hover:text-white transition-all ml-4">
            <span class="material-icons-outlined text-lg">close</span>
          </button>
        </div>

        <!-- Body -->
        <div class="overflow-y-auto px-8 py-6 flex-1 custom-scrollbar">
          <div class="space-y-8 text-[15px] text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                Recopilación de Información
              </h4>
              <p>Al registrarte, recolectamos datos como nombre, email, teléfono y dirección. Esta información es esencial para procesar tus pedidos, realizar entregas y enviarte actualizaciones críticas sobre tu cuenta y el estado de tus compras.</p>
            </section>
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                Uso de Datos y Soporte
              </h4>
              <p>Tus datos no serán vendidos a terceros. Solo compartimos información necesaria con transportistas y pasarelas de pago. Adicionalmente, nuestros administradores pueden visualizar tu perfil para brindarte soporte técnico personalizado y resolver dudas sobre tus reservas de manera eficiente.</p>
            </section>
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                Seguridad y Cifrado
              </h4>
              <p>Implementamos certificados SSL/TLS y firewalls para proteger tu información. Sin embargo, el usuario reconoce que ninguna transmisión por internet es 100% segura y asume el riesgo inherente al compartir datos en línea.</p>
            </section>
            <section>
              <h4 class="text-gray-900 dark:text-white font-black uppercase tracking-widest text-[11.5px] mb-3 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                Tus Derechos (ARCO)
              </h4>
              <p>Tienes total control sobre tus datos. Puedes solicitar el <b>Acceso, Rectificación, Cancelación u Oposición</b> (Derechos ARCO) escribiéndonos a nuestro soporte técnico o gestionando tu perfil directamente. Respetamos tu privacidad por encima de todo.</p>
            </section>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-8 py-5 border-t border-gray-100 dark:border-white/5 flex justify-end shrink-0">
          <app-button (click)="authService.showPrivacyModal.set(false)" label="Entendido" variant="primary"></app-button>
        </div>
      </div>
    </div>
  `,

  styles: [`
    .animate-form-transition {
      animation: formTransition 0.3s ease-out forwards;
    }
    @keyframes formTransition {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes checkboxPop {
      0% { transform: scale(0.8); }
      50% { transform: scale(1.1); }
      100% { transform: scale(1); }
    }
    .animate-checkbox-pop {
      animation: checkboxPop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes modalIn {
      from { opacity: 0; transform: scale(0.93) translateY(16px); }
      to   { opacity: 1; transform: scale(1) translateY(0); }
    }
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 10px; }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
  `]
})
export class AuthModalComponent {
  @ViewChild('registerForm') registerForm?: NgForm;
  @ViewChild('loginForm') loginForm?: NgForm;
  authService = inject(AuthService);
  toastService = inject(ToastService);
  router = inject(Router);
  breakpointObserver = inject(BreakpointObserver);
  appSettingsService = inject(AppSettingsService);
  currencyService = inject(CurrencyService);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  isLogin = computed(() => this.authService.authModalView() === 'login');
  isRegister = computed(() => this.authService.authModalView() === 'register');
  isVerify = computed(() => this.authService.authModalView() === 'verify');
  isForgot = computed(() => this.authService.authModalView() === 'forgot-password');
  isReset = computed(() => this.authService.authModalView() === 'reset-password');

  modalTitle = computed(() => {
    switch (this.authService.authModalView()) {
      case 'login': return 'Bienvenido';
      case 'verify': return 'Verificación';
      case 'forgot-password': return 'Recuperación';
      case 'reset-password': return 'Nueva Clave';
      default: return 'Crear Cuenta';
    }
  });

  modalSubtitle = computed(() => {
    if (this.isRegister()) return `Únete a ${this.appSettingsService.settings()?.storeName || 'BelMarket'}`;
    if (this.isLogin()) return 'Identifícate';
    return '';
  });
  
  showPassword = signal(false);
  loading = signal(false);
  loginData = { email: '', password: '' };
  regData = { 
    name: '', 
    email: '', 
    phone: '', 
    password: '', 
    roles: ['CLIENT'] as string[],
    documentType: undefined,
    documentNumber: '',
    birthDate: '',
    gender: '',
    location: '',
    legalAccepted: false
  };
  passwordSignal = signal('');
  verifyDigits = signal(['', '', '', '', '', '']);
  resetDigits = signal(['', '', '', '', '', '']);
 
  verifyData = { email: '', code: '' };
  forgotData = { email: '' };
  resetData = { email: '', code: '', newPassword: '' };
 
  verifyError = signal<string | null>(null);
  resetError = signal<string | null>(null);
  showSupportLink = signal(false);
 
  get canRegister() {
    return this.regData.legalAccepted && 
           !!this.regData.name &&
           !!this.regData.email &&
           !!this.regData.phone &&
           !!this.regData.password;
  }
 
  get canLogin() {
    return !!this.loginData.email && !!this.loginData.password;
  }
 
  // Profile Image Support
  selectedFile = signal<File | null>(null);
  imagePreview = signal<string | null>(null);
 
  onPhoneInput(event: any) {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/\D/g, '');
    input.value = sanitized;
    this.regData.phone = sanitized;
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

      const limit = 2; // 2MB for profile pictures
      if (file.size > limit * 1024 * 1024) {
        this.toastService.error(`La imagen no debe pesar más de ${limit}MB.`);
        return;
      }

      this.selectedFile.set(file);
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }
 
  removeImage() {
    this.selectedFile.set(null);
    this.imagePreview.set(null);
  }
 
  loginWithGoogle() {
    // Redirect to backend OAuth2 endpoint
    window.location.href = 'http://localhost:8080/oauth2/authorization/google';
  }
 
  // Password Strength Checkers
  hasLength = computed(() => this.passwordSignal().length >= 8);
  hasUpper = computed(() => /[A-Z]/.test(this.passwordSignal()));
  hasLower = computed(() => /[a-z]/.test(this.passwordSignal()));
  hasNumber = computed(() => /[0-9]/.test(this.passwordSignal()));
 
  whatsappUrl = computed(() => {
    const number = this.appSettingsService.settings()?.whatsappNumber;
    if (!number) return null;
    const cleanNumber = number.replace(/\D/g, '');
    const fullNumber = cleanNumber.length === 10 ? `57${cleanNumber}` : cleanNumber;
    return `https://wa.me/${fullNumber}?text=Hola,%20tengo%20problemas%20para%20acceder%20a%20mi%20cuenta.`;
  });
 
  setView(view: 'login' | 'register' | 'verify' | 'forgot-password' | 'reset-password') {
    this.authService.authModalView.set(view);
    this.verifyError.set(null);
    this.resetError.set(null);
    this.passwordSignal.set('');
    this.verifyDigits.set(['', '', '', '', '', '']);
    this.resetDigits.set(['', '', '', '', '', '']);
    this.verifyData.code = '';
    this.resetData.code = '';
    this.removeImage();
    this.regData.legalAccepted = false;
    this.authService.showTermsModal.set(false);
    this.authService.showPrivacyModal.set(false);
  }
 
  onDigitInput(event: any, index: number, type: 'verify' | 'reset') {
    const input = event.target;
    let val = input.value;
    if (val.length > 1) val = val.charAt(val.length - 1);
    if (val && !/^\d$/.test(val)) {
      input.value = '';
      val = '';
    }
    const currentDigits = [...(type === 'verify' ? this.verifyDigits() : this.resetDigits())];
    currentDigits[index] = val;
    if (type === 'verify') {
      this.verifyDigits.set(currentDigits);
      this.verifyData.code = currentDigits.join('');
      this.verifyError.set(null);
    } else {
      this.resetDigits.set(currentDigits);
      this.resetData.code = currentDigits.join('');
      this.resetError.set(null);
    }
    if (val && index < 5) (input.nextElementSibling as HTMLInputElement)?.focus();
  }
 
  onKeyDown(event: KeyboardEvent, index: number, type: 'verify' | 'reset') {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace' && !input.value && index > 0) (input.previousElementSibling as HTMLInputElement)?.focus();
    if (event.key === 'ArrowLeft' && index > 0) (input.previousElementSibling as HTMLInputElement)?.focus();
    if (event.key === 'ArrowRight' && index < 5) (input.nextElementSibling as HTMLInputElement)?.focus();
  }
 
  onPaste(event: ClipboardEvent, type: 'verify' | 'reset') {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text') || '';
    const digits = pasted.replace(/\D/g, '').substring(0, 6).split('');
    const newDigits = ['', '', '', '', '', ''];
    digits.forEach((d, i) => newDigits[i] = d);
    if (type === 'verify') {
      this.verifyDigits.set(newDigits);
      this.verifyData.code = newDigits.join('');
    } else {
      this.resetDigits.set(newDigits);
      this.resetData.code = newDigits.join('');
    }
    const focusIdx = Math.min(digits.length, 5);
    const inputs = document.querySelectorAll(type === 'verify' ? '.verify-pin-input' : '.reset-pin-input');
    (inputs[focusIdx] as HTMLInputElement)?.focus();
  }
 
  close() {
    this.authService.closeAuthModal();
    this.loading.set(false);
    this.resetForms();
  }
 
  resetForms() {
    this.loginData = { email: '', password: '' };
    this.regData = { 
      name: '', 
      email: '', 
      phone: '', 
      password: '', 
      roles: ['CLIENT'] as string[],
      documentType: undefined,
      documentNumber: '',
      birthDate: '',
      gender: '',
      location: '',
      legalAccepted: false
    };
    this.passwordSignal.set('');
    this.verifyData = { email: '', code: '' };
    this.forgotData = { email: '' };
    this.resetData = { email: '', code: '', newPassword: '' };
    this.verifyDigits.set(['', '', '', '', '', '']);
    this.resetDigits.set(['', '', '', '', '', '']);
    this.verifyError.set(null);
    this.resetError.set(null);
    this.removeImage();
    this.regData.legalAccepted = false;
    setTimeout(() => {
      this.authService.authModalView.set('login');
    }, 100);
  }

  onLogin() {
    if (!this.loginData.email || !this.loginData.password) {
      this.toastService.warning('Por favor ingresa tu correo y contraseña.');
      return;
    }
    this.loading.set(true);
    this.authService.login(this.loginData).subscribe({
      next: (res) => {
        if (res.needsVerification) {
          this.toastService.info(res.message || 'Verifica tu correo.');
          this.verifyData.email = this.loginData.email;
          this.setView('verify');
          this.loading.set(false);
          return;
        }
        this.loading.set(false);
      },
      error: (err) => {
        if (err.error?.message?.includes('verificada')) {
          this.toastService.error(err.error.message);
          this.verifyData.email = this.loginData.email;
          this.setView('verify');
        } else {
          const msg = err.error?.message || 'Error en credenciales.';
          this.toastService.error(msg);
          // Show support link if account is suspended or inactive
          if (msg.toLowerCase().includes('soporte') || msg.toLowerCase().includes('desactivada') || msg.toLowerCase().includes('suspendida')) {
            this.showSupportLink.set(true);
          }
        }
        this.loading.set(false);
      }
    });
  }

  onRegister() {
    if (!this.canRegister) {
      this.toastService.warning('Por favor completa todos los campos requeridos y acepta los términos.');
      return;
    }
    this.loading.set(true);
    
    // Auto-detect and set location if not already set
    if (!this.regData.location) {
      this.regData.location = this.currencyService.currentCurrencyCode();
    }

    this.authService.register(this.regData as any, this.selectedFile() || undefined).subscribe({
      next: (res) => {
        if (res.needsVerification) {
          this.toastService.success('Código enviado.');
          this.verifyData.email = this.regData.email;
          this.setView('verify');
        } else {
          this.close();
          this.toastService.success('¡Éxito!');
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Error en registro.');
        this.loading.set(false);
      }
    });
  }

  onVerify() {
    this.loading.set(true);
    this.verifyError.set(null);
    this.authService.verifyEmail(this.verifyData.email, this.verifyData.code).subscribe({
      next: (res) => {
        this.close();
        this.toastService.success('¡Verificado!');
      },
      error: (err) => {
        const msg = err.error?.message || 'Código inválido.';
        this.verifyError.set(msg);
        this.toastService.error(msg);
        this.verifyDigits.set(['', '', '', '', '', '']);
        this.loading.set(false);
      }
    });
  }

  onForgot() {
    this.loading.set(true);
    const genericMessage = 'Si el correo ingresado coincide con una cuenta activa, recibirás un PIN de recuperación en unos momentos.';
    
    this.authService.forgotPassword(this.forgotData.email).subscribe({
      next: () => {
        this.toastService.success(genericMessage);
        this.resetData.email = this.forgotData.email;
        this.setView('reset-password');
        this.loading.set(false);
      },
      error: () => {
        // Obfuscate for security: Treat error (user not found) exactly like success
        this.toastService.success(genericMessage);
        this.resetData.email = this.forgotData.email;
        this.setView('reset-password');
        this.loading.set(false);
      }
    });
  }

  onReset() {
    this.loading.set(true);
    this.resetError.set(null);
    this.authService.resetPassword(this.resetData.email, this.resetData.code, this.resetData.newPassword).subscribe({
      next: (res) => {
        this.toastService.success('Contraseña actualizada.');
        this.loginData.email = this.resetData.email;
        this.setView('login');
        this.loading.set(false);
      },
      error: (err) => {
        this.resetError.set(err.error?.message || 'Error al resetear.');
        this.loading.set(false);
      }
    });
  }
}
