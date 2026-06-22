import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AdminNotificationService } from '../../../../core/services/admin-notification.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../../models/user.model';
import { NotificationCategory } from '../../../../core/models/notification.model';

import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { AppNotification } from '../../../../core/models/notification.model';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, AppButtonComponent],
  template: `
    <div class="max-w-6xl mx-auto space-y-8 animate-fade-in pb-0">
      
      <!-- Header -->
      <div class="flex flex-col items-center sm:items-start text-center sm:text-left flex-1 min-w-0">
        <h2 class="text-3xl font-black tracking-tight text-main dark:text-white truncate brand-font">Centro de Difusión</h2>
        <p class="text-[10px] md:text-sm font-bold text-muted uppercase tracking-[0.2em] mt-1 md:mt-2 truncate">Comunícate con tus clientes o equipo interno</p>
      </div>

      <!-- Main Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <!-- Form Section (Bigger chunk) -->
        <div class="lg:col-span-7 space-y-6">
          <form [formGroup]="notificationForm" (ngSubmit)="onSubmit()" class="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-[2rem] border border-slate-200 dark:border-gray-700 shadow-sm space-y-6">
            
            <!-- Message Content -->
            <div class="space-y-1.5">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted px-1">Título del Anuncio</label>
              <input type="text" formControlName="title" 
                     placeholder="Ej: ¡Nueva Colección de Verano!"
                     class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all dark:text-white font-bold">
            </div>

            <div class="space-y-1.5">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted px-1">Cuerpo del Mensaje</label>
              <textarea formControlName="description" rows="4"
                        placeholder="Redacta los detalles de tu anuncio..."
                        class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all dark:text-white resize-none font-medium"></textarea>
            </div>

            <div class="space-y-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted px-1 flex justify-between items-center">
                Link de Redirección
                <span class="text-[8px] opacity-70">Ruta de destino</span>
              </label>
              <input type="text" formControlName="link" 
                     placeholder="Ej: /my-reservations"
                     class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all dark:text-white font-mono">
              
              <!-- Quick Link Presets -->
              <div class="flex flex-wrap gap-2 mt-2 px-1">
                <button type="button" (click)="setPresetLink('/')" class="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-all border border-transparent hover:border-primary-200">Catálogo</button>
                <button type="button" (click)="setPresetLink('/my-reservations')" class="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-all border border-transparent hover:border-primary-200">Mis Reservas</button>
                <button type="button" (click)="setPresetLink('/profile')" class="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-all border border-transparent hover:border-primary-200">Mi Perfil</button>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted px-1">Categoría</label>
                <select formControlName="category" class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all dark:text-white appearance-none font-bold">
                  <option [value]="cat.INFO">Información (Gris)</option>
                  <option [value]="cat.SUCCESS">Éxito (Verde)</option>
                  <option [value]="cat.WARNING">Aviso (Ambar)</option>
                  <option [value]="cat.ERROR">Error (Rojo)</option>
                  <option [value]="cat.SECURITY">Seguridad (Crimson)</option>
                  <option [value]="cat.ORDER">Pedido (Índigo)</option>
                  <option [value]="cat.PROMO">Promoción (Púrpura)</option>
                </select>
              </div>

              <div class="space-y-1.5">
                <label class="text-[10px] font-black uppercase tracking-widest text-muted px-1">Icono</label>
                <select formControlName="icon" class="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all dark:text-white appearance-none font-bold">
                  <option value="notifications">Campana</option>
                  <option value="local_offer">Oferta</option>
                  <option value="priority_high">Importante</option>
                  <option value="star">Novedad</option>
                  <option value="campaign">Anuncio</option>
                  <option value="info">Información</option>
                  <option value="security">Escudo</option>
                  <option value="shopping_bag">Bolsa</option>
                </select>
              </div>
            </div>

            <!-- Email Toggle -->
            <label class="flex items-center gap-3 cursor-pointer group px-1">
              <div class="relative">
                <input type="checkbox" formControlName="sendEmail" class="sr-only peer">
                <div class="w-10 h-5 bg-gray-200 dark:bg-gray-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600 border border-transparent peer-focus:ring-2 peer-focus:ring-primary-500/20"></div>
              </div>
              <span class="text-sm font-bold text-gray-600 dark:text-gray-300">Enviar copia por Correo Electrónico</span>
            </label>

            <!-- Recipient Mode Toggle - 5 AUDIENCES -->
            <div class="space-y-3 pt-2">
              <label class="text-[10px] font-black uppercase tracking-widest text-muted px-1">Destinatarios (Audiencia)</label>
              <!-- Row 1: 4 main audiences -->
              <div class="grid grid-cols-4 gap-2 border border-gray-100 dark:border-gray-800 p-1.5 bg-gray-50 dark:bg-gray-900 rounded-2xl">
                <button type="button" (click)="setMode('everyone')"
                        [class]="'py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wide transition-all flex flex-col items-center justify-center gap-1 ' + (mode() === 'everyone' ? 'bg-white dark:bg-gray-800 text-emerald-600 shadow-sm border border-emerald-100/50' : 'text-gray-400 hover:text-gray-600')">
                  <span class="material-icons-outlined text-lg">public</span>
                  <span class="hidden sm:inline">Todos</span>
                </button>
                <button type="button" (click)="setMode('clients')"
                        [class]="'py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wide transition-all flex flex-col items-center justify-center gap-1 ' + (mode() === 'clients' ? 'bg-white dark:bg-gray-800 text-primary-600 shadow-sm border border-primary-100/50' : 'text-gray-400 hover:text-gray-600')">
                  <span class="material-icons-outlined text-lg">groups</span>
                  <span class="hidden sm:inline">Clientes</span>
                </button>
                <button type="button" (click)="setMode('admins')"
                        [class]="'py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wide transition-all flex flex-col items-center justify-center gap-1 ' + (mode() === 'admins' ? 'bg-white dark:bg-gray-800 text-indigo-600 shadow-sm border border-indigo-100/50' : 'text-gray-400 hover:text-gray-600')">
                  <span class="material-icons-outlined text-lg">shield</span>
                  <span class="hidden sm:inline">Admins</span>
                </button>
                <button type="button" (click)="setMode('deliverers')"
                        [class]="'py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wide transition-all flex flex-col items-center justify-center gap-1 ' + (mode() === 'deliverers' ? 'bg-white dark:bg-gray-800 text-orange-600 shadow-sm border border-orange-100/50' : 'text-gray-400 hover:text-gray-600')">
                  <span class="material-icons-outlined text-lg">local_shipping</span>
                  <span class="hidden sm:inline">Reparto</span>
                </button>
              </div>
              <!-- Row 2: Specific Users -->
              <button type="button" (click)="setMode('specific')" class="w-full">
                <div [class]="'py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 border ' + (mode() === 'specific' ? 'bg-amber-500 text-white shadow-md border-amber-500' : 'bg-transparent text-gray-400 border-gray-200 dark:border-gray-800 hover:text-amber-600 hover:border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/10')">
                  <span class="material-icons-outlined text-base">person_search</span>
                  Selección Específica
                </div>
              </button>

              <!-- Help Text per Mode -->
              <div class="px-4 py-3 rounded-xl bg-gray-50/50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-800 transition-all mt-3">
                <p class="text-xs font-bold text-gray-500 leading-normal" *ngIf="mode() === 'everyone'">
                   <span class="text-emerald-500 font-black tracking-widest">GLOBAL:</span> La notificación llegará a <strong>todos</strong> (Clientes, Admins, Reparto).
                </p>
                <p class="text-xs font-bold text-gray-500 leading-normal" *ngIf="mode() === 'clients'">
                   <span class="text-primary-500 font-black tracking-widest">CLIENTES:</span> Solo los compradores registrados.
                </p>
                <p class="text-xs font-bold text-gray-500 leading-normal" *ngIf="mode() === 'admins'">
                   <span class="text-indigo-500 font-black tracking-widest">ADMINS:</span> Alerta solo para el equipo de gestión.
                </p>
                <p class="text-xs font-bold text-gray-500 leading-normal" *ngIf="mode() === 'deliverers'">
                   <span class="text-orange-500 font-black tracking-widest">REPARTO:</span> Solo los repartidores activos.
                </p>
                <p class="text-xs font-bold text-gray-500 leading-normal" *ngIf="mode() === 'specific'">
                   <span class="text-amber-500 font-black tracking-widest">PERSONALIZADO:</span> Elige usuarios manualmente abajo.
                </p>
              </div>
            </div>

            <!-- User Selector -->
            <div *ngIf="mode() === 'specific'" class="space-y-4 animate-fade-in pt-4 border-t border-gray-100 dark:border-gray-800">
              <div class="flex items-center justify-between px-1">
                <span class="text-[10px] font-black uppercase tracking-widest text-amber-500">
                  {{ selectedUserIds().size }} seleccionado(s)
                </span>
                <app-button
                        type="button"
                        (click)="clearSelection()"
                        *ngIf="selectedUserIds().size > 0"
                        label="Limpiar"
                        variant="ghost"
                        size="xs"
                        class="text-rose-400 hover:text-rose-600">
                </app-button>
              </div>

              <!-- Search Input -->
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 material-icons-outlined text-gray-400 text-sm">search</span>
                <input type="text" [(ngModel)]="userSearch" [ngModelOptions]="{standalone: true}"
                       placeholder="Buscar por nombre o email..."
                       class="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 transition-all dark:text-white">
              </div>

              <!-- User List -->
              <div class="border border-slate-200 dark:border-gray-700 rounded-2xl overflow-hidden max-h-48 overflow-y-auto custom-scrollbar">
                <div *ngIf="loadingUsers()" class="flex items-center justify-center py-6">
                  <span class="material-icons-outlined animate-spin text-gray-400">sync</span>
                </div>
                <div *ngIf="!loadingUsers() && filteredUsers().length === 0" class="py-6 text-center text-xs text-gray-400 font-bold">
                  No se encontraron usuarios
                </div>
                <button *ngFor="let u of filteredUsers()" type="button"
                        (click)="toggleUser(u.id)"
                        [class]="'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all hover:bg-gray-50 dark:hover:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800/50 last:border-none ' + (selectedUserIds().has(u.id) ? 'bg-amber-50/50 dark:bg-amber-900/10' : '')">
                  <div [class]="'w-8 h-8 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 transition-colors ' + (selectedUserIds().has(u.id) ? 'bg-amber-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400')">
                    <span *ngIf="selectedUserIds().has(u.id)" class="material-icons-outlined text-sm">check</span>
                    <span *ngIf="!selectedUserIds().has(u.id)">{{ u.name.charAt(0).toUpperCase() }}</span>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-xs font-bold text-gray-800 dark:text-white truncate">{{ u.name }}</p>
                    <p class="text-[10px] text-gray-400 truncate">{{ u.email }}</p>
                  </div>
                </button>
              </div>
            </div>

            <app-button
                    type="submit"
                    [disabled]="notificationForm.invalid || (mode() === 'specific' && selectedUserIds().size === 0)"
                    [loading]="loading()"
                    [label]="loading() ? 'Enviando...' : getLaunchButtonLabel()"
                    [icon]="loading() ? 'sync' : 'launch'"
                    variant="primary"
                    size="lg"
                    [fullWidth]="true">
            </app-button>
          </form>
        </div>

        <!-- Preview Section (Smaller chunk to prevent massive stretches) -->
        <div class="lg:col-span-5 flex justify-center lg:sticky lg:top-6">
          <div class="w-full max-w-sm space-y-6">
            <!-- Premium Header -->
            <div class="flex items-center justify-between px-2 mb-2">
              <div class="flex flex-col">
                <span class="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Vista Previa Real</span>
                <div class="h-0.5 w-8 bg-primary-500/40 mt-1 rounded-full"></div>
              </div>
              <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 animate-pulse-subtle shadow-sm">
                 <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"></span>
                 <span class="text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Live</span>
              </div>
            </div>

            <!-- Authentic Toast Representation -->
            <div class="bg-white/80 dark:bg-[#0d0d0f]/90 backdrop-blur-3xl rounded-[2rem] p-6 sm:p-8 border border-slate-200 dark:border-white/5 shadow-2xl relative overflow-hidden group">
              <!-- Decorative light -->
              <div class="absolute -right-24 -top-24 w-48 h-48 bg-primary-500/5 rounded-full blur-[80px] pointer-events-none group-hover:bg-primary-500/10 transition-colors duration-1000"></div>
              
              <!-- Real User Notification -->
              <div class="relative bg-white dark:bg-gray-950/40 rounded-2xl border border-subtle overflow-hidden shadow-lg p-4 flex items-start gap-4 hover:shadow-xl transition-all duration-500 group/toast">
                <!-- Squircle Icon -->
                <div class="w-11 h-11 rounded-[0.85rem] flex-shrink-0 flex items-center justify-center shadow-md relative overflow-hidden transition-transform duration-500 group-hover/toast:scale-105"
                     [ngStyle]="{
                       'background': getCategoryColors(notificationForm.value.category || cat.INFO).gradient,
                       'color': 'white',
                       'box-shadow': '0 8px 15px -4px ' + getCategoryColors(notificationForm.value.category || cat.INFO).accent + '66'
                     }">
                  <span class="material-icons-outlined text-[20px]">{{ notificationForm.value.icon || 'notifications' }}</span>
                  <div class="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-40"></div>
                </div>

                <!-- Text content -->
                <div class="flex-1 min-w-0 pr-1">
                  <div class="flex justify-between items-start mb-0.5">
                    <div class="flex flex-col min-w-0">
                      <span class="text-[8px] font-black uppercase tracking-widest mb-1"
                            [ngStyle]="{'color': getCategoryColors(notificationForm.value.category || cat.INFO).accent}">
                        {{ getCategoryLabel(notificationForm.value.category || cat.INFO) }}
                      </span>
                      <h5 class="text-xs font-black text-main dark:text-white truncate">
                        {{ notificationForm.value.title || 'Título del anuncio' }}
                      </h5>
                    </div>
                    <span class="text-[8px] font-bold uppercase tracking-wider text-muted/60 whitespace-nowrap ml-2 mt-1">AHORA</span>
                  </div>
                  <p class="text-[11px] text-muted line-clamp-2 leading-relaxed font-bold">
                    {{ notificationForm.value.description || 'Aquí aparecerá el contenido...' }}
                  </p>
                  
                  <div *ngIf="notificationForm.value.link" class="mt-2.5 flex items-center gap-1.5 py-1 px-2.5 bg-primary-500/5 rounded-lg border border-primary-500/10 w-fit">
                     <span class="material-icons-outlined text-[10px] text-primary-500">open_in_new</span>
                     <span class="text-[9px] font-mono font-bold text-primary-600/70 truncate max-w-[140px]">{{ notificationForm.value.link }}</span>
                  </div>
                </div>
              </div>

              <!-- Audience Preview -->
              <div class="mt-8 flex flex-col gap-3">
                <div class="flex items-center gap-2 px-1">
                  <div class="h-px flex-1 bg-gradient-to-r from-transparent via-slate-200 dark:via-white/10 to-transparent"></div>
                  <p class="text-[8px] font-black uppercase tracking-widest text-muted">A quién enviamos</p>
                  <div class="h-px flex-1 bg-gradient-to-r from-transparent via-slate-200 dark:via-white/10 to-transparent"></div>
                </div>
                
                <div class="p-4 rounded-2xl flex items-center justify-between border shadow-sm transition-all duration-300"
                     [ngClass]="getAudienceCardStyles().bg">
                  <div class="flex items-center gap-3 w-full min-w-0 pr-2">
                    <div class="w-10 h-10 rounded-xl bg-white/60 dark:bg-black/20 flex items-center justify-center shadow-inner shrink-0">
                      <span class="material-icons-outlined text-lg" [ngClass]="getAudienceCardStyles().text">{{ getAudienceCardStyles().icon }}</span>
                    </div>
                    <div class="flex flex-col min-w-0 flex-1">
                      <span class="text-xs font-black tracking-tight truncate" [ngClass]="getAudienceCardStyles().text">
                        {{ getAudienceCardStyles().label }}
                      </span>
                      <span class="text-[9px] font-bold opacity-70 truncate uppercase tracking-widest" [ngClass]="getAudienceCardStyles().text">
                        {{ getAudienceCardStyles().desc }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Email Preview -->
              <div *ngIf="notificationForm.value.sendEmail" 
                   class="mt-4 p-4 bg-slate-950/90 border border-slate-800 rounded-2xl flex items-center justify-between shadow-xl animate-fade-in">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-xl bg-primary-500/20 flex items-center justify-center text-primary-400 border border-primary-500/20">
                    <span class="material-icons-outlined text-base">forward_to_inbox</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[10px] font-black uppercase tracking-widest text-white leading-none">Campaña Email</span>
                    <span class="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-tighter">Notificación Inbox</span>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary-500/10 border border-primary-500/20">
                  <span class="text-[8px] font-black text-primary-400 tracking-widest">ON</span>
                  <span class="w-1.5 h-1.5 rounded-full bg-primary-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- History Section -->
      <div class="mt-12 space-y-4 max-w-6xl mx-auto">
        <div class="flex items-center justify-between px-2">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
            <label class="text-[11px] font-black uppercase tracking-[0.2em] text-muted">Historial de Difusión</label>
          </div>
          <span class="text-[10px] font-bold text-muted/60">{{ broadcastHistory().length }} mensajes recientes</span>
        </div>

        <div class="bg-white dark:bg-gray-900 border border-subtle rounded-[2rem] overflow-hidden shadow-sm">
           <div *ngIf="broadcastHistory().length === 0" class="p-12 text-center">
             <div class="w-16 h-16 rounded-3xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4 text-gray-400">
                <span class="material-icons-outlined text-3xl">history</span>
             </div>
             <h4 class="text-sm font-black text-main dark:text-white">Sin historial registrado</h4>
             <p class="text-xs text-muted mt-1 font-bold">Tus envíos masivos aparecerán organizados aquí.</p>
           </div>

           <div class="divide-y divide-gray-100 dark:divide-gray-800">
             <div *ngFor="let msg of broadcastHistory()" 
                  class="p-5 flex items-start gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group/item">
                
                <div class="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center border shadow-sm transition-transform group-hover/item:scale-105"
                     [ngClass]="getCategoryColors(msg.category || cat.INFO).bg + ' ' + getCategoryColors(msg.category || cat.INFO).border + ' ' + getCategoryColors(msg.category || cat.INFO).text">
                   <span class="material-icons-outlined text-lg">{{ msg.icon || 'notifications' }}</span>
                </div>

                <div class="flex-1 min-w-0">
                  <div class="flex justify-between items-start mb-1">
                    <h5 class="text-sm font-black text-main dark:text-white truncate pr-4">{{ msg.title }}</h5>
                    <span class="text-[9px] font-bold text-muted uppercase tracking-widest">{{ msg.createdAt | date:'short' }}</span>
                  </div>
                  <p class="text-xs text-muted line-clamp-1 group-hover/item:line-clamp-none transition-all font-medium">{{ msg.description }}</p>
                  
                  <div class="flex items-center gap-3 mt-3">
                    <div class="px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-[8px] font-black uppercase tracking-widest text-muted text-center">
                      {{ msg.scope }}
                    </div>
                    <div *ngIf="msg.isRead" class="flex items-center gap-1.5">
                       <span class="material-icons-outlined text-[12px] text-emerald-500">done_all</span>
                       <span class="text-[10px] font-bold text-emerald-600">Visto por {{ msg.lastReadByName || 'Admin' }}</span>
                    </div>
                    <div *ngIf="!msg.isRead" class="flex items-center gap-1.5">
                       <span class="material-icons-outlined text-[12px] text-amber-500">schedule</span>
                       <span class="text-[10px] font-bold text-amber-600">Sin leer</span>
                    </div>
                  </div>
                </div>

                <button (click)="notificationService.markAsRead(msg.id)"
                        *ngIf="!msg.isRead"
                        class="opacity-0 group-hover/item:opacity-100 transition-opacity p-2 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:scale-110"
                        title="Marcar como leído">
                  <span class="material-icons-outlined text-sm">check</span>
                </button>
             </div>
           </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-pulse-subtle { animation: pulseSubtle 3s infinite ease-in-out; }
    @keyframes pulseSubtle { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.005); } }
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
    :host-context(.dark) .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); }
  `]
})
export class AdminNotificationsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private adminNotificationService = inject(AdminNotificationService);
  private toastService = inject(ToastService);
  private userService = inject(UserService);
  private confirmService = inject(ConfirmService);
  public notificationService = inject(NotificationService);
  cat = NotificationCategory;

  broadcastHistory = computed(() => {
    // Show Shared/Global notifications in this center
    return this.notificationService.adminNotifications()
      .filter(n => n.scope !== 'PERSONAL' && !n.id.toString().includes('fake'))
      .slice(0, 15);
  });

  loading = signal(false);
  loadingUsers = signal(false);
  mode = signal<'everyone' | 'clients' | 'admins' | 'deliverers' | 'specific'>('everyone');
  users = signal<User[]>([]);
  selectedUserIds = signal<Set<number>>(new Set());
  userSearch = '';

  notificationForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    link: ['/'],
    icon: ['notifications', [Validators.required]],
    category: [NotificationCategory.INFO, [Validators.required]],
    sendEmail: [false]
  });

  filteredUsers = computed(() => {
    const q = this.userSearch.toLowerCase();
    return this.users().filter(u =>
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  selectedUsersDetails = computed(() => {
    const ids = this.selectedUserIds();
    return this.users().filter(u => ids.has(u.id));
  });

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loadingUsers.set(true);
    this.userService.getAllUsers().subscribe({
      next: (res) => { this.users.set(res); this.loadingUsers.set(false); },
      error: () => this.loadingUsers.set(false)
    });
  }

  setPresetLink(link: string) {
    this.notificationForm.get('link')?.setValue(link);
  }

  setMode(m: 'everyone' | 'clients' | 'admins' | 'deliverers' | 'specific') {
    this.mode.set(m);
    if (m !== 'specific') {
      this.selectedUserIds.set(new Set());
    }
  }

  toggleUser(id: number) {
    const set = new Set(this.selectedUserIds());
    if (set.has(id)) { set.delete(id); } else { set.add(id); }
    this.selectedUserIds.set(set);
  }

  clearSelection() {
    this.selectedUserIds.set(new Set());
  }

  getLaunchButtonLabel() {
    switch (this.mode()) {
      case 'everyone':    return 'Lanzar a Todos (Plataforma)';
      case 'clients':     return 'Lanzar a Clientes';
      case 'admins':      return 'Lanzar a Equipo Admin';
      case 'deliverers':  return 'Lanzar a Repartidores';
      case 'specific':    return `Enviar a ${this.selectedUserIds().size} Usuario(s)`;
    }
  }

  getAudienceCardStyles() {
    switch (this.mode()) {
      case 'everyone':
        return {
          icon: 'public',
          label: 'Toda la Plataforma',
          desc: 'Clientes, Admins y Repartidores',
          bg: 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/20',
          text: 'text-emerald-600 dark:text-emerald-400',
          badge: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700',
          badgeLabel: 'GLOBAL'
        };
      case 'clients':
        return {
          icon: 'groups',
          label: 'Clientes (Tienda)',
          desc: 'Solo compradores registrados',
          bg: 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-900/20',
          text: 'text-primary-600 dark:text-primary-400',
          badge: 'bg-primary-100 dark:bg-primary-900/40 text-primary-700',
          badgeLabel: 'CLIENTES'
        };
      case 'admins':
        return {
          icon: 'shield',
          label: 'Equipo de Gestión',
          desc: 'Alertas compartidas para administradores',
          bg: 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-900/20',
          text: 'text-indigo-600 dark:text-indigo-400',
          badge: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700',
          badgeLabel: 'INTERNO'
        };
      case 'deliverers':
        return {
          icon: 'local_shipping',
          label: 'Equipo de Reparto',
          desc: 'Solo repartidores activos',
          bg: 'bg-orange-50 dark:bg-orange-900/10 border-orange-100 dark:border-orange-900/20',
          text: 'text-orange-600 dark:text-orange-400',
          badge: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700',
          badgeLabel: 'REPARTO'
        };
      case 'specific':
        return {
          icon: 'person_search',
          label: 'Segmento Específico',
          desc: `${this.selectedUserIds().size} perfil(es) seleccionado(s)`,
          bg: 'bg-amber-50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-900/20',
          text: 'text-amber-600 dark:text-amber-400',
          badge: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700',
          badgeLabel: 'PERSONALIZADO'
        };
    }
  }

  async onSubmit() {
    if (this.notificationForm.invalid) return;
    if (this.mode() === 'specific' && this.selectedUserIds().size === 0) return;

    const targetLabel = {
      'everyone':   'A TODA la plataforma (Clientes, Admins y Repartidores)',
      'clients':    'A todos los CLIENTES registrados',
      'admins':     'A todo el EQUIPO ADMINISTRATIVO',
      'deliverers': 'A todos los REPARTIDORES',
      'specific':   `a ${this.selectedUserIds().size} personas seleccionadas`
    }[this.mode()];

    const confirmed = await this.confirmService.confirm({
      title: '¿Confirmar Lanzamiento?',
      message: `El anuncio se enviará inmediatamente ${targetLabel}. ¿Deseas continuar?`,
      confirmText: 'Lanzar Ahora',
      isDanger: this.mode() === 'everyone'
    });

    if (!confirmed) return;

    this.loading.set(true);
    const formVal = this.notificationForm.getRawValue();
    
    // Send the `audience` field so the backend knows exactly which group to target
    const request: any = { 
      ...formVal,
      audience: this.mode(),
      userIds: this.mode() === 'specific' ? Array.from(this.selectedUserIds()) : undefined
    };

    this.adminNotificationService.sendMassNotification(request).subscribe({
      next: () => {
        this.toastService.success('¡Campaña de difusión iniciada con éxito!');
        this.notificationForm.reset({ 
          icon: 'notifications', 
          category: NotificationCategory.INFO,
          sendEmail: false, 
          link: '/' 
        });
        this.selectedUserIds.set(new Set());
        this.mode.set('everyone');
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('Hubo un problema al procesar la difusión');
        this.loading.set(false);
      }
    });
  }

  getCategoryLabel(category: NotificationCategory): string {
    switch (category) {
      case NotificationCategory.INFO:     return 'Información';
      case NotificationCategory.SUCCESS:  return 'Éxito';
      case NotificationCategory.WARNING:  return 'Aviso';
      case NotificationCategory.ERROR:    return 'Error';
      case NotificationCategory.SECURITY: return 'Seguridad';
      case NotificationCategory.ORDER:    return 'Pedido';
      case NotificationCategory.PROMO:    return 'Promoción';
      default:                            return 'Sistema';
    }
  }

  getCategoryColors(category: NotificationCategory) {
    switch (category) {
      case NotificationCategory.SUCCESS:
        return { 
          bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', 
          text: 'text-emerald-600 dark:text-emerald-400', 
          border: 'border-emerald-500/30',
          accent: '#10b981',
          gradient: 'linear-gradient(135deg, #10b981, #059669)'
        };
      case NotificationCategory.WARNING:
        return { 
          bg: 'bg-amber-500/10 dark:bg-amber-500/20', 
          text: 'text-amber-600 dark:text-amber-400', 
          border: 'border-amber-500/30',
          accent: '#f59e0b',
          gradient: 'linear-gradient(135deg, #f59e0b, #d97706)'
        };
      case NotificationCategory.ERROR:
        return { 
          bg: 'bg-rose-500/10 dark:bg-rose-500/20', 
          text: 'text-rose-600 dark:text-rose-400', 
          border: 'border-rose-500/30',
          accent: '#f43f5e',
          gradient: 'linear-gradient(135deg, #f43f5e, #e11d48)'
        };
      case NotificationCategory.SECURITY:
        return { 
          bg: 'bg-red-600/10 dark:bg-red-600/20', 
          text: 'text-red-600 dark:text-red-400', 
          border: 'border-red-600/30',
          accent: '#dc2626',
          gradient: 'linear-gradient(135deg, #dc2626, #b91c1c)'
        };
      case NotificationCategory.ORDER:
        return { 
          bg: 'bg-indigo-500/10 dark:bg-indigo-500/20', 
          text: 'text-indigo-600 dark:text-indigo-400', 
          border: 'border-indigo-500/30',
          accent: '#6366f1',
          gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)'
        };
      case NotificationCategory.PROMO:
        return { 
          bg: 'bg-fuchsia-500/10 dark:bg-fuchsia-500/20', 
          text: 'text-fuchsia-600 dark:text-fuchsia-400', 
          border: 'border-fuchsia-500/30',
          accent: '#d946ef',
          gradient: 'linear-gradient(135deg, #d946ef, #c026d3)'
        };
      default:
        return { 
          bg: 'bg-slate-500/10 dark:bg-slate-500/20', 
          text: 'text-slate-600 dark:text-slate-400', 
          border: 'border-slate-500/30',
          accent: '#64748b',
          gradient: 'linear-gradient(135deg, #64748b, #475569)'
        };
    }
  }
}
