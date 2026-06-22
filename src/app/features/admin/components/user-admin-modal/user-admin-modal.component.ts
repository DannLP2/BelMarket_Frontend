import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject, ViewChild, signal, computed, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { User } from '../../../../models/user.model';
import { UserService } from '../../../../core/services/user.service';
import { UserProfile } from '../../../../models/user-profile.model';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from '../../../../core/services/auth.service';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { PortalModule, CdkPortal } from '@angular/cdk/portal';
import { AppPortalService } from '../../../../core/services/app-portal.service';
import { AppStickyActionBarComponent } from '../../../../shared/components/app-sticky-action-bar/app-sticky-action-bar.component';
import { AppCurrencyPipe } from '../../../../shared/pipes/app-currency.pipe';


@Component({
  selector: 'app-user-admin-modal',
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
      [title]="'Gestionar Usuario'"
      [subtitle]="'BelMarket Admin | Centro de Control de Cuenta'"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!loading">
      
      <div modal-sidebar class="flex flex-col h-full bg-gray-50/50 dark:bg-black/20 backdrop-blur-sm p-4 lg:p-5 overflow-y-auto overflow-x-hidden custom-scrollbar">
         <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
      </div>
      <div modal-body class="h-full flex flex-col py-4">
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
      [title]="'Gestionar Usuario'"
      [subtitle]="'Centro de Control de Cuenta'"
      [isEditing]="isEditing"
      [hasFooter]="true"
      [hasChanges]="hasChanges()"
      [closable]="!loading">
      
      <div modal-body class="flex flex-col gap-8 w-full pt-2">
         <div class="w-full">
            <ng-container *ngTemplateOutlet="sidebarContent"></ng-container>
         </div>
         <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent my-1"></div>
         <div class="w-full h-full flex flex-col">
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
          
          <!-- Clickable Avatar with Upload -->
          <div class="relative group cursor-pointer" (click)="avatarInput.click()">
            <div class="absolute -inset-4 bg-primary-500/20 rounded-[3.5rem] blur-2xl group-hover:bg-primary-500/30 transition-all duration-700 opacity-0 group-hover:opacity-100"></div>
            
            <div class="relative w-28 h-28 rounded-[2.5rem] bg-white dark:bg-gray-800 border-2 border-slate-200 shadow-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-105 overflow-hidden">
               <img *ngIf="avatarPreview || user?.profilePictureUrl" 
                    [src]="avatarPreview || user?.profilePictureUrl" 
                    referrerpolicy="no-referrer"
                    class="w-full h-full object-cover">
               <div *ngIf="!avatarPreview && !user?.profilePictureUrl" 
                    class="w-20 h-20 rounded-2xl bg-primary-50 dark:bg-primary-900/40 text-primary-500 flex items-center justify-center text-4xl font-black shadow-inner">
                  {{ user?.name?.charAt(0)?.toUpperCase() }}
               </div>
               
               <!-- Upload Overlay (hover) -->
               <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-1">
                  <span class="material-icons-outlined text-white text-2xl">photo_camera</span>
                  <span class="text-[7px] font-black text-white/90 uppercase tracking-widest">Cambiar</span>
               </div>

               <!-- Status Indicator -->
               <div class="absolute bottom-2.5 right-2.5 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 z-10"
                    [ngClass]="isOnline ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)] animate-pulse' : 'bg-gray-400'">
               </div>
            </div>

            <!-- Hidden File Input -->
            <input #avatarInput type="file" accept="image/*" class="hidden" (change)="onAvatarSelected($event)">
          </div>

          <!-- Upload hint -->
          <div *ngIf="selectedAvatarFile()" 
               class="w-full -mt-2 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-primary-500/10 border border-primary-500/20">
             <span class="material-icons-outlined text-primary-500 text-sm">check_circle</span>
             <p class="text-[8px] font-black uppercase tracking-wider text-primary-600 dark:text-primary-400">Nueva foto lista</p>
          </div>

          <!-- User Name & Role pills -->
          <div *ngIf="user" class="w-full text-center space-y-2">
            <p class="text-sm font-black text-main dark:text-white truncate leading-none">{{ user.name }}</p>
            <div class="flex flex-wrap items-center justify-center gap-1.5">
              <span *ngFor="let role of user.roles" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[7px] font-black uppercase tracking-wider"
                    [ngClass]="role === 'ADMIN' 
                      ? 'bg-primary-500/15 text-primary-600 dark:text-primary-400 border border-primary-500/25' 
                      : (role === 'DELIVERER' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25' : 'bg-primary-500/15 text-primary-600 dark:text-primary-400 border border-primary-500/25')">
                <span class="material-icons-outlined text-[9px]">{{ role === 'ADMIN' ? 'shield' : (role === 'DELIVERER' ? 'local_shipping' : 'person') }}</span>
                {{ role }}
              </span>
            </div>
            <div class="flex items-center justify-center gap-2 mt-1">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[7px] font-black uppercase tracking-wider"
                    [ngClass]="isOnline 
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25' 
                      : 'bg-gray-500/10 text-gray-500 border border-gray-500/20'">
                <div class="w-1 h-1 rounded-full" [ngClass]="isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'"></div>
                {{ isOnline ? 'Online' : 'Offline' }}
              </span>
            </div>
          </div>

          <!-- Divider -->
          <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-white/10 to-transparent"></div>

          <!-- Stats Section -->
          <div class="w-full space-y-3">
             <!-- Section Header -->
             <div class="flex items-center gap-2 px-0.5">
                <span class="material-icons-outlined text-primary-500 text-sm">bar_chart</span>
                <h4 class="text-[9px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Estadísticas</h4>
             </div>

             <div *ngIf="loadingProfile" class="py-6 flex flex-col items-center justify-center space-y-2 opacity-40">
                <div class="w-6 h-6 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
                <p class="text-[8px] font-black uppercase tracking-widest text-muted">Cargando...</p>
             </div>

             <div *ngIf="!loadingProfile && profile" class="space-y-2.5 animate-fade-in">

                <!-- Orders Card -->
                <div class="relative overflow-hidden rounded-2xl border border-primary-500/20 bg-primary-500/5 dark:bg-primary-500/10 p-3.5 flex items-center gap-3 hover:border-primary-500/40 transition-all">
                   <div class="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shrink-0 shadow-md shadow-primary-500/30">
                      <span class="material-icons-outlined text-white text-base">shopping_bag</span>
                   </div>
                   <div>
                      <p class="text-[8px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider leading-none mb-0.5">Total Pedidos</p>
                      <div class="flex items-end gap-1.5">
                         <span class="text-xl font-black text-gray-900 dark:text-white leading-none">{{ profile.stats.totalOrders }}</span>
                         <span class="text-[9px] font-bold text-gray-500 dark:text-gray-400 mb-0.5">compras</span>
                      </div>
                   </div>
                </div>

                <!-- Spent Card -->
                <div class="relative overflow-hidden rounded-2xl border border-primary-500/20 bg-primary-500/5 dark:bg-primary-500/10 p-3.5 flex items-center gap-3 hover:border-primary-500/40 transition-all">
                   <div class="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shrink-0 shadow-md shadow-primary-500/30">
                      <span class="material-icons-outlined text-white text-base">payments</span>
                   </div>
                   <div class="min-w-0">
                      <p class="text-[8px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider leading-none mb-0.5">Inversión Total</p>
                      <span class="text-lg font-black text-gray-900 dark:text-white leading-none">{{ profile.stats.totalSpent | currency:'USD':'symbol':'1.0-0' }}</span>
                   </div>
                </div>

                <!-- Since Card -->
                <div class="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10 p-3.5 flex items-center gap-3 hover:border-emerald-500/40 transition-all">
                   <div class="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/30">
                      <span class="material-icons-outlined text-white text-base">calendar_month</span>
                   </div>
                   <div class="min-w-0">
                      <p class="text-[8px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider leading-none mb-0.5">Cliente Desde</p>
                      <p class="text-[11px] font-black text-gray-900 dark:text-white leading-none truncate">
                        {{ user?.createdAt | date:'dd MMM yyyy' }}
                      </p>
                   </div>
                </div>
             </div>
          </div>

          <!-- View Full Profile Button -->
          <div *ngIf="user" class="w-full">
             <button type="button" (click)="onViewFullProfile()" 
                class="w-full py-3 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-500 text-white flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary-500/30 hover:-translate-y-0.5 transition-all group/btn">
                <span class="material-icons-outlined text-sm group-hover/btn:scale-110 transition-transform">open_in_new</span>
                <span class="text-[9px] font-black uppercase tracking-wider">Ver Perfil Completo</span>
             </button>
          </div>

        </div>
    </ng-template>

    <ng-template #mainContent>
        <form (ngSubmit)="onSave()" id="userForm" #uForm="ngForm" class="space-y-8 lg:space-y-10 custom-scrollbar overflow-y-auto lg:px-2 pb-4 lg:pb-10">
          
          <!-- Identity Section -->
          <section class="space-y-8">
            <div class="flex items-center gap-3">
              <span class="w-10 h-10 rounded-2xl bg-primary-500 text-white flex items-center justify-center text-base font-black shadow-lg shadow-primary-500/30">
                <span class="material-icons-outlined">badge</span>
              </span>
              <div>
                <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white leading-none">Identidad & Contacto</h3>
                <p class="text-[9px] text-muted font-bold uppercase tracking-widest mt-1.5 ml-0.5">Información básica del usuario</p>
              </div>
            </div>

            <div class="pl-14 grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
              <div class="space-y-2 lg:col-span-2">
                <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">
                  Nombre Completo <span class="text-rose-500">*</span>
                </label>
                <input type="text" [(ngModel)]="form.name" (ngModelChange)="onFormValueChange()" name="name" #nameModel="ngModel" required
                       class="form-input-premium w-full text-base"
                       [class.border-rose-500]="nameModel.invalid && nameModel.touched">
              </div>
 
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">
                  Correo Electrónico <span class="text-rose-500">*</span>
                </label>
                <input type="email" [(ngModel)]="form.email" (ngModelChange)="onFormValueChange()" name="email" #emailModel="ngModel" required
                       class="form-input-premium w-full !text-xs font-bold"
                       [class.border-rose-500]="emailModel.invalid && emailModel.touched">
              </div>
 
              <div class="space-y-2">
                <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">Teléfono</label>
                <input type="text" [(ngModel)]="form.phone" (ngModelChange)="onFormValueChange()" name="phone"
                       class="form-input-premium w-full !text-xs font-bold"
                       placeholder="Ej: +57 300 123 4567">
              </div>
            </div>
          </section>

          <!-- Extended Profile (New / Optional) -->
          <section class="space-y-8 pt-4">
            <div class="flex items-center gap-3">
              <span class="w-10 h-10 rounded-2xl bg-indigo-500 text-white flex items-center justify-center text-base font-black shadow-lg shadow-indigo-500/30">
                <span class="material-icons-outlined">person_pin</span>
              </span>
              <div>
                <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white leading-none">Perfil Detallado</h3>
                <p class="text-[9px] text-muted font-bold uppercase tracking-widest mt-1.5 ml-0.5">Información demográfica (Opcional)</p>
              </div>
            </div>

            <div class="pl-14 grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
               <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">Tipo Documento</label>
                  <select [(ngModel)]="form.documentType" (ngModelChange)="onFormValueChange()" name="documentType" class="form-input-premium w-full !text-xs font-bold appearance-none">
                    <option [ngValue]="null">Seleccionar...</option>
                    <option value="CC">Cédula de Ciudadanía</option>
                    <option value="CE">Cédula de Extranjería</option>
                    <option value="TI">Tarjeta de Identidad</option>
                    <option value="PP">Pasaporte</option>
                  </select>
               </div>
               <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">Número Documento</label>
                  <input type="text" [(ngModel)]="form.documentNumber" (ngModelChange)="onFormValueChange()" name="documentNumber"
                         class="form-input-premium w-full !text-xs font-bold" placeholder="Ej: 10203040">
               </div>
               <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">Fecha Nacimiento</label>
                  <input type="date" [(ngModel)]="form.birthDate" (ngModelChange)="onFormValueChange()" name="birthDate"
                         class="form-input-premium w-full !text-xs font-bold">
               </div>
               <div class="space-y-2">
                  <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">Género</label>
                  <select [(ngModel)]="form.gender" (ngModelChange)="onFormValueChange()" name="gender" class="form-input-premium w-full !text-xs font-bold appearance-none">
                    <option [ngValue]="null">Seleccionar...</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
               </div>
            </div>
          </section>

          <!-- Access & Permissions Section -->
          <section class="space-y-8 pt-4">
            <div class="flex items-center gap-3">
              <span class="w-10 h-10 rounded-2xl bg-primary-500 text-white flex items-center justify-center text-base font-black shadow-lg shadow-primary-500/30">
                <span class="material-icons-outlined">admin_panel_settings</span>
              </span>
              <div>
                <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white leading-none">Acceso al Sistema</h3>
                <p class="text-[9px] text-muted font-bold uppercase tracking-widest mt-1.5 ml-0.5">Control de permisos y estado</p>
              </div>
            </div>

            <div class="pl-14 space-y-6">
               <div class="space-y-4">
                <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">Roles del Usuario</label>
                <div class="flex flex-wrap gap-3">
                   <!-- Client Role -->
                    <div class="flex-1 min-w-[140px] group opacity-70 cursor-not-allowed">
                      <div class="w-full py-3 px-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2 border shadow-sm bg-primary-50 border-primary-200 text-primary-600">
                        <span class="material-icons-outlined text-sm">person</span> Cliente (Mandatorio)
                      </div>
                    </div>
 
                    <!-- Admin Role -->
                    <label class="flex-1 min-w-[140px] transition-all"
                           [ngClass]="authService.isSuperAdmin() ? 'cursor-pointer group' : 'cursor-not-allowed opacity-50'">
                      <input type="checkbox" [checked]="hasRole('ADMIN')" (change)="toggleRole('ADMIN')" class="hidden" [disabled]="!authService.isSuperAdmin()">
                      <div class="w-full py-3 px-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2 border shadow-sm"
                           [ngClass]="hasRole('ADMIN') ? 'bg-primary-600 border-primary-400 text-white shadow-lg scale-[1.02]' : 'bg-gray-50 dark:bg-white/[0.03] border-slate-200 text-gray-400 group-hover:bg-gray-100 dark:group-hover:bg-white/[0.05]'">
                        <span class="material-icons-outlined text-sm">shield</span> Admin
                        <span *ngIf="!authService.isSuperAdmin()" class="material-icons-outlined text-[10px] opacity-40">lock</span>
                      </div>
                    </label>

                    <!-- Super Admin Role -->
                    <label *ngIf="authService.isSuperAdmin() || hasRole('SUPER_ADMIN')" class="flex-1 min-w-[140px] transition-all"
                           [ngClass]="authService.isSuperAdmin() ? 'cursor-pointer group' : 'cursor-not-allowed opacity-50'">
                      <input type="checkbox" [checked]="hasRole('SUPER_ADMIN')" (change)="toggleRole('SUPER_ADMIN')" class="hidden" [disabled]="!authService.isSuperAdmin()">
                      <div class="w-full py-3 px-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2 border shadow-sm"
                           [ngClass]="hasRole('SUPER_ADMIN') ? 'bg-purple-600 border-purple-400 text-white shadow-lg scale-[1.02]' : 'bg-gray-50 dark:bg-white/[0.03] border-slate-200 text-gray-400 group-hover:bg-gray-100 dark:group-hover:bg-white/[0.05]'">
                        <span class="material-icons-outlined text-sm">workspace_premium</span> Super Admin
                        <span *ngIf="!authService.isSuperAdmin()" class="material-icons-outlined text-[10px] opacity-40">lock</span>
                      </div>
                    </label>
 
                    <!-- Deliverer Role -->
                    <label class="flex-1 min-w-[140px] cursor-pointer group">
                      <input type="checkbox" [checked]="hasRole('DELIVERER')" (change)="toggleRole('DELIVERER')" class="hidden">
                      <div class="w-full py-3 px-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2 border shadow-sm"
                           [ngClass]="hasRole('DELIVERER') ? 'bg-amber-600 border-amber-400 text-white shadow-lg scale-[1.02]' : 'bg-gray-50 dark:bg-white/[0.03] border-slate-200 text-gray-400 group-hover:bg-gray-100 dark:group-hover:bg-white/[0.05]'">
                        <span class="material-icons-outlined text-sm">local_shipping</span> Repartidor
                      </div>
                    </label>
                 </div>
               </div>
            </div>
          </section>

          <!-- Security Section -->
          <section class="space-y-8 pt-4">
            <div class="flex items-center gap-3">
              <span class="w-10 h-10 rounded-2xl bg-rose-500 text-white flex items-center justify-center text-base font-black shadow-lg shadow-rose-500/30">
                <span class="material-icons-outlined">security</span>
              </span>
              <div>
                <h3 class="text-sm font-black uppercase tracking-[0.2em] text-main dark:text-white leading-none">Restablecimiento de Credenciales</h3>
                <p class="text-[9px] text-muted font-bold uppercase tracking-widest mt-1.5 ml-0.5">Gestión de seguridad avanzada</p>
              </div>
            </div>

            <div class="pl-14 space-y-4">
              <div class="space-y-2 max-w-[300px]">
                <label class="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-0.5">Nueva Contraseña (Opcional)</label>
                <div class="relative group">
                  <input [type]="showPassword ? 'text' : 'password'" 
                         [(ngModel)]="form.password" 
                         (ngModelChange)="onFormValueChange()"
                         name="password"
                         placeholder="••••••••"
                         class="form-input-premium w-full !text-base font-black tracking-widest">
                  <button type="button" (click)="showPassword = !showPassword" 
                          class="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-main dark:hover:text-white transition-colors">
                    <span class="material-icons-outlined text-base">{{ showPassword ? 'visibility_off' : 'visibility' }}</span>
                  </button>
                </div>
                <p class="text-[8px] font-bold text-muted px-1 italic">Deja en blanco para no cambiarla</p>
              </div>
            </div>
          </section>

        </form>
    </ng-template>

    <ng-template #footerContent>
       <div class="flex items-center justify-between w-full">
          <!-- Standard footer for Edit Mode (no changes) -->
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
export class UserAdminModalComponent implements OnChanges {
  private userService = inject(UserService);
  public authService = inject(AuthService);

  @Input() show = false;
  @Input() user: User | null = null;
  @Input() loading = false;
  @Input() isOnline = false;
  @Input() isEditing = true;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ data: any, file: File | null }>();
  @Output() viewProfile = new EventEmitter<User>();

  breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  @ViewChild('uForm') uForm?: NgForm;
  @ViewChild('actionBarPortal') actionBarPortal!: CdkPortal;
  private portalService = inject(AppPortalService);

  loadingProfile = false;
  profile: UserProfile | null = null;
  showPassword = false;
  avatarPreview: string | null = null;
  selectedAvatarFile = signal<File | null>(null);
  
  initialFormSnapshot = signal<string>('');
  currentFormSnapshot = signal<string>('');

  hasChanges = computed(() => {
    const formChanged = this.initialFormSnapshot() !== this.currentFormSnapshot();
    return formChanged || this.selectedAvatarFile() !== null;
  });


  onFormValueChange() {
    this.currentFormSnapshot.set(JSON.stringify(this.form));
  }

  form: any = {
    name: '',
    email: '',
    phone: '',
    documentType: null,
    documentNumber: '',
    birthDate: '',
    gender: null,
    roles: [] as string[],
    password: ''
  };

  ngOnChanges(changes: SimpleChanges) {
    if (changes['user'] || changes['show']) {
      if (this.show && this.user) {
        const justOpened = changes['show']?.currentValue && !changes['show']?.previousValue;
        
        this.form = {
          name: this.user.name || '',
          email: this.user.email || '',
          phone: this.user.phone || '',
          documentType: this.user.documentType || 'CC',
          documentNumber: this.user.documentNumber || '',
          birthDate: this.user.birthDate || '',
          gender: this.user.gender || 'OTHER',
          roles: [...(this.user.roles || [])],
          password: ''
        };
        this.showPassword = false;
        
        // Only reset ORIGINAL snapshot if modal just opened or it's empty
        const snapshot = JSON.stringify(this.form);
        if (justOpened || !this.initialFormSnapshot()) {
          this.initialFormSnapshot.set(snapshot);
        }
        this.currentFormSnapshot.set(snapshot);
        
        this.selectedAvatarFile.set(null);
        this.loadInsights();
      }
    }
  }

  onAvatarSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedAvatarFile.set(file);
      const reader = new FileReader();
      reader.onload = (e: any) => this.avatarPreview = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  loadInsights() {
    if (!this.user?.id) return;
    this.loadingProfile = true;
    this.userService.getUserProfile(this.user.id).subscribe({
      next: (res) => {
        this.profile = res;
        this.loadingProfile = false;
      },
      error: () => this.loadingProfile = false
    });
  }

  onClose() {
    this.close.emit();
    this.initialFormSnapshot.set('');
    this.currentFormSnapshot.set('');
    this.selectedAvatarFile.set(null);
    this.avatarPreview = null;
  }

  resetForm() {
    if (this.initialFormSnapshot()) {
      this.form = JSON.parse(this.initialFormSnapshot());
      this.currentFormSnapshot.set(this.initialFormSnapshot());
      this.selectedAvatarFile.set(null);
      this.avatarPreview = null;
    }
  }

  hasRole(role: string): boolean {
    // If it's the client role, it must ALWAYS be true according to our new RBAC rules.
    if (role === 'CLIENT') return true;
    return this.form.roles.includes(role);
  }

  toggleRole(role: string) {
    if (role === 'CLIENT') return; // Cannot toggle client role
    
    // Safety check for Admin management
    if ((role === 'ADMIN' || role === 'SUPER_ADMIN') && !this.authService.isSuperAdmin()) {
      return;
    }

    const roles = [...this.form.roles];
    const index = roles.indexOf(role);
    if (index > -1) {
      roles.splice(index, 1);
    } else {
      roles.push(role);
    }
    
    // Ensure CLIENT is always present
    if (!roles.includes('CLIENT')) roles.push('CLIENT');
    
    this.form.roles = roles;
    this.onFormValueChange();
  }

  onSave() {
    const data: any = {
      name: this.form.name,
      email: this.form.email,
      phone: this.form.phone,
      documentType: this.form.documentType,
      documentNumber: this.form.documentNumber,
      birthDate: this.form.birthDate,
      gender: this.form.gender,
      roles: this.form.roles,
      password: this.form.password || null
    };
    this.save.emit({ data, file: this.selectedAvatarFile() });
  }

  onViewFullProfile() {
    if (this.user) {
      this.viewProfile.emit(this.user);
    }
  }
}
