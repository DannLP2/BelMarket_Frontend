import { Component, inject, signal, computed, HostListener, ViewChild, ElementRef, OnInit, OnDestroy, Renderer2 } from '@angular/core';
import { Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { AppButtonComponent } from '../../../shared/components/app-button/app-button.component';
import { ImgFallbackDirective } from '../../../shared/directives/img-fallback.directive';

import { NavigationConfig } from '../../models/navigation.model';
import { UtilsService } from '../../../core/services/utils.service';
import { OmniboxNavigationService } from '../../../core/services/omnibox-navigation.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AuthModalComponent } from '../../../shared/components/auth-modal/auth-modal.component';
import { Router, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';

export interface FooterShortcut {
  label: string;
  icon: string;
  route?: string;
  action?: () => void;
}

@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, AppButtonComponent, ImgFallbackDirective, AuthModalComponent],
  styles: [`
    :host { 
      display: block;
      --sidebar-bg: #ffffff; 
      --sidebar-border: rgba(249, 115, 22, 0.12);
      --nav-text: #57534e;
      --nav-hover-bg: #fff7ed;
      --nav-active-bg: #ffedd5;
      --nav-active-text: #ea580c;
      --section-title: #78716c;
      --separator: rgba(249, 115, 22, 0.08);
      --user-card-bg: #fff7ed;
      --user-card-border: rgba(249, 115, 22, 0.12);
      --header-btn-bg: #f8fafc;
      --header-btn-border: #e2e8f0;
    }

    :host-context(.dark) {
      --sidebar-bg: #0B1121;
      --sidebar-border: rgba(255,255,255,0.05);
      --nav-text: rgba(148, 163, 184, 0.6);
      --nav-hover-bg: rgba(255,255,255,0.04);
      --nav-active-bg: rgba(59, 130, 246, 0.15);
      --nav-active-text: #60a5fa;
      --section-title: #475569;
      --separator: rgba(255,255,255,0.05);
      --user-card-bg: rgba(255,255,255,0.03);
      --user-card-border: rgba(255,255,255,0.05);
      --header-btn-bg: rgba(255, 255, 255, 0.03);
      --header-btn-border: rgba(255, 255, 255, 0.08);
    }

    .header-btn {
      width: 38px; height: 38px;
      display: flex; align-items: center; justify-content: center;
      border-radius: 16px;
      background: var(--header-btn-bg);
      border: 1px solid var(--header-btn-border);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      color: #64748b;
      flex-shrink: 0;
      position: relative;
    }
    :host-context(.dark) .header-btn { color: #94a3b8; }
    .header-btn:hover { 
      border-color: #cbd5e1; 
      background: #f1f5f9;
      color: var(--nav-active-text);
    }
    :host-context(.dark) .header-btn:hover { border-color: rgba(255,255,255,0.15); background: rgba(255,255,255,0.06); }
    .header-btn:active { transform: scale(0.95); }

    .nav-link {
      display: flex; align-items: center; gap: 14px;
      padding: 12px 16px; border-radius: 16px;
      font-size: 13.5px; font-weight: 700;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer; text-decoration: none;
      color: var(--nav-text);
      margin: 0 4px; border: 1px solid transparent;
      white-space: nowrap;
    }
    .nav-link:hover { 
      background: var(--nav-hover-bg); 
      color: var(--nav-active-text);
      border-color: var(--sidebar-border);
      transform: translateX(4px);
    }
    .nav-link.active {
      background: var(--nav-active-bg);
      color: var(--nav-active-text);
      border-color: rgba(59, 130, 246, 0.15);
      box-shadow: 0 4px 20px -5px rgba(0,0,0,0.05);
      position: relative;
    }
    :host-context(.dark) .nav-link.active {
      box-shadow: 0 4px 20px -5px rgba(0,0,0,0.5);
    }
    .nav-link.active::before {
      content: ''; position: absolute; left: 0; top: 25%; bottom: 25%;
      width: 4px; background: rgba(var(--color-primary-500), 1); border-radius: 0 4px 4px 0;
      box-shadow: 0 0 12px rgba(var(--color-primary-500), 0.6);
    }
    .nav-link .icon { font-size: 22px; flex-shrink: 0; transition: transform 0.3s ease; }
    .nav-link:hover .icon { transform: scale(1.1); }

    aside { 
      background: var(--sidebar-bg);
      border-right: 1px solid var(--sidebar-border);
      transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
    }
    aside:not(.collapsed) { overflow-x: hidden; }
    
    .brand-text, .section-title, .user-card-content {
      white-space: nowrap;
    }

    .mobile-sidebar {
      position: fixed; top: 0; left: 0; height: 100vh; width: 280px;
      z-index: 200;
      background: var(--sidebar-bg);
      transform: translateX(-101%);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      overflow-y: auto;
      border-right: 1px solid var(--sidebar-border);
      will-change: transform;
    }
    .mobile-sidebar.open { transform: translateX(0); }
    .mobile-sidebar.dragging { transition: none !important; }

    main::-webkit-scrollbar { width: 6px; }
    main::-webkit-scrollbar-track { background: transparent; }
    main::-webkit-scrollbar-thumb { background: rgba(var(--color-primary-500), 0.15); border-radius: 10px; }
    main::-webkit-scrollbar-thumb:hover { background: rgba(var(--color-primary-500), 0.25); }

    nav::-webkit-scrollbar { display: none; }
    nav { -ms-overflow-style: none; scrollbar-width: none; }

    aside.collapsed { width: 80px; overflow: visible; }
    aside.collapsed .nav-link { 
      padding: 0; width: 52px; height: 52px; 
      justify-content: center; margin: 8px auto; 
      transform: none !important;
    }
    aside.collapsed .nav-link:hover,
    aside.collapsed .nav-link:hover .icon { transform: none !important; }
    aside.collapsed .nav-link.active::before { display: none; }
    aside.collapsed .nav-link .icon { margin: 0; }
    aside.collapsed .nav-link span:not(.icon) { display: none; }
    aside.collapsed .section-title { display: none; }
    aside.collapsed .brand-separator { display: block; margin: 0 15px; }
    aside.collapsed nav .separator { display: none; }
    aside.collapsed nav { display: flex; flex-direction: column; gap: 4px; }
    aside.collapsed nav > div { margin-top: 0 !important; }
    aside.collapsed .brand-text { display: none; }
    aside.collapsed .brand-container { padding: 32px 0; justify-content: center; }
    aside.collapsed .scroll-indicator-btn:hover { border-color: transparent !important; box-shadow: none !important; }
    aside.collapsed .system-status { display: none !important; }

    /* Mobile Sidebar refinements */
    .mobile-profile-card {
      background: linear-gradient(135deg, rgba(var(--color-primary-500), 0.05), rgba(79, 70, 229, 0.05));
      border: 1px solid rgba(var(--color-primary-500), 0.1);
    }
    :host-context(.dark) .mobile-profile-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
      border-color: rgba(255,255,255,0.05);
    }

    .user-sidebar {
      position: fixed; top: 0; right: 0; height: 100vh; width: 280px;
      z-index: 200;
      background: var(--sidebar-bg);
      transform: translateX(101%);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      overflow-y: auto;
      border-left: 1px solid var(--sidebar-border);
      will-change: transform;
    }
    .user-sidebar.open { transform: translateX(0); }

    .notification-sidebar {
      position: fixed; top: 0; right: 0; height: 100vh; width: 320px;
      z-index: 200;
      background: var(--sidebar-bg);
      transform: translateX(101%);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      overflow-y: auto;
      border-left: 1px solid var(--sidebar-border);
      will-change: transform;
    }
    .notification-sidebar.open { transform: translateX(0); }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(10px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .animate-slide-up { animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

    .nav-count {
      margin-left: auto;
      min-width: 20px; height: 20px;
      padding: 0 5px;
      background: rgba(var(--color-primary-500), 1);
      color: white;
      font-size: 10px; font-weight: 900;
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      line-height: 1;
      box-shadow: 0 2px 8px rgba(var(--color-primary-500), 0.4);
      transition: transform 0.2s ease, opacity 0.2s ease;
      flex-shrink: 0;
      letter-spacing: 0;
    }
    .nav-count.danger { background: #ef4444; box-shadow: 0 2px 8px rgba(239,68,68,0.4); }
    aside.collapsed .nav-count {
      position: absolute; top: 6px; right: 6px;
      min-width: 16px; height: 16px;
      font-size: 8px; padding: 0 3px;
    }

    .sidebar-tooltip {
      position: absolute;
      left: 100%;
      margin-left: 14px;
      padding: 8px 14px;
      background: #1e293b;
      color: white;
      font-size: 11px;
      font-weight: 800;
      border-radius: 12px;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transform: translateX(-10px);
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      pointer-events: none;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.2);
      z-index: 100;
      letter-spacing: 0.02em;
      display: none; /* Hidden by default */
    }
    
    @media (min-width: 1024px) {
      aside.collapsed .sidebar-tooltip {
        display: block;
      }
    }

    .sidebar-tooltip::before {
      content: '';
      position: absolute;
      left: -4px;
      top: 50%;
      transform: translateY(-50%) rotate(45deg);
      width: 8px;
      height: 8px;
      background: inherit;
    }

    :host-context(.dark) .sidebar-tooltip {
      background: #ffffff;
      color: #0f172a;
    }

    /* Show only on desktop hover when collapsed */
    @media (min-width: 1024px) {
      aside.collapsed .nav-link:hover .sidebar-tooltip {
        opacity: 1;
        visibility: visible;
        transform: translateX(0);
      }
    }
  `],
  template: `
    <div class="h-screen flex overflow-hidden font-sans bg-gray-50/50 dark:bg-gray-950/50 transition-colors duration-500">

      <!-- Offline Banner -->
      <div *ngIf="isOffline" class="fixed top-0 left-0 right-0 bg-rose-500 text-white px-4 py-2 text-center text-[10px] sm:text-xs font-black uppercase tracking-widest animate-pulse flex items-center justify-center gap-2 z-[300]">
        <span class="material-icons-outlined text-sm">wifi_off</span>
        Sin conexión - Reconectando...
      </div>

      <!-- DESKTOP SIDEBAR -->
      <aside class="w-64 h-screen flex-shrink-0 hidden lg:flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.2)] relative z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-3xl border-r border-subtle"
             [class.collapsed]="isCollapsed()">
        <!-- Brand -->
        <div class="px-7 pt-10 pb-8 brand-container flex items-center">
          <a routerLink="/admin/dashboard" class="flex items-center gap-4 no-underline group">
            <ng-container *ngIf="appSettingsService.effectiveLogoUrl(); else noLogoDesktop">
              <div class="w-11 h-11 rounded-2xl flex-shrink-0 overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-1.5 group-hover:bg-slate-100 dark:group-hover:bg-white/10 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3 shadow-sm dark:shadow-2xl flex items-center justify-center">
                <img [src]="appSettingsService.effectiveLogoUrl()" appImgFallback class="w-full h-full object-contain">
              </div>
            </ng-container>
            <ng-template #noLogoDesktop>
              <div class="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-[22px] text-white flex-shrink-0 shadow-lg bg-gradient-to-br from-primary-600 to-primary-600 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3 relative overflow-hidden">
                <div class="absolute inset-0 bg-white/20 dark:bg-black/10"></div>
                <span class="relative z-10">{{ appInitials }}</span>
              </div>
            </ng-template>
            <div class="flex flex-col brand-text">
              <span class="text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-none">{{ appSettingsService.settings()?.storeName || brandTitle }}</span>
              <span class="text-[10px] font-black uppercase tracking-[0.3em] text-primary-600 dark:text-primary-500/60 mt-1.5 pl-0.5">{{ brandSubtitle }}</span>
            </div>
          </a>
        </div>
        <div class="mx-7 h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-white/5 to-transparent separator brand-separator"></div>

        <!-- Nav -->
        <nav #sidebarNav class="flex-1 px-4 pt-8 overflow-y-auto space-y-6 pb-4">
          <ng-container *ngFor="let group of navConfig.groups; let i = index">
            <div *ngIf="!group.visible || group.visible()">
              <p class="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--section-title)] px-4 mb-3 section-title flex items-center gap-2" [ngStyle]="{'color': group.titleColor || ''}">
                {{ group.title }}
                <span *ngIf="group.badge" class="px-1.5 py-0.5 rounded-full text-[8px] font-black tracking-widest leading-none whitespace-nowrap"
                      [ngClass]="group.badge.style === 'dev' ? 'bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30' : 'bg-primary-100 text-primary-700'">
                  {{ group.badge.text }}
                </span>
              </p>
              <div class="space-y-1">
                <ng-container *ngFor="let item of group.items">
                  <a *ngIf="!item.visible || item.visible()" 
                     [routerLink]="item.route" 
                     [routerLinkActive]="item.route ? 'active' : ''"
                     (click)="item.action ? item.action() : null"
                     class="nav-link" 
                     [title]="item.label"
                     [ngStyle]="{'color': item.color || ''}">
                    <div class="relative flex items-center justify-center">
                      <span class="material-icons-outlined icon" [ngStyle]="{'color': item.color || ''}">{{ item.icon }}</span>
                      <span *ngIf="item.badge && item.badge()?.style === 'new' && (!item.count || item.count() === 0)" class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"></span>
                    </div>
                    <span>{{ item.label }}</span>
                    <span class="sidebar-tooltip">{{ item.label }}</span>
                    <span *ngIf="item.count && item.count() > 0" 
                          class="nav-count"
                          [class.danger]="item.count() > 10">
                      {{ item.count() > 99 ? '99+' : item.count() }}
                    </span>
                  </a>
                </ng-container>
              </div>
            </div>
            <div *ngIf="i < navConfig.groups.length - 1 && (!group.visible || group.visible())" class="mx-6 h-px bg-[var(--separator)] separator"></div>
          </ng-container>
        </nav>
        
        <!-- Bottom Actions -->
        <div class="mt-auto flex-shrink-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md relative z-20">
          <div class="mx-7 h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-white/5 to-transparent brand-separator"></div>
          
          <div class="px-4 pt-3 pb-1 flex items-center gap-2" [class.justify-center]="isCollapsed()">
            <div *ngIf="!isCollapsed()"
                 title="Enfocar sección activa"
                 (click)="scrollToActive()"
                 class="cursor-pointer select-none group flex items-center justify-center h-10 w-12 shrink-0 rounded-2xl transition-all duration-300 text-sky-400/80 dark:text-sky-500/80 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-500/10 active:scale-95 border border-sky-100 dark:border-sky-500/10 hover:border-sky-200 dark:hover:border-sky-500/30 hover:shadow-sm">
              <span class="material-icons-outlined text-[20px] transition-transform group-hover:scale-110 group-active:scale-95 text-shadow-sm">my_location</span>
            </div>
            <div title="Mantén presionado para desplazar"
                 (pointerdown)="startScrollDown($event)"
                 (pointerup)="stopScroll()"
                 (pointerleave)="stopScroll()"
                 [class.w-12]="isCollapsed()"
                 [class.px-0]="isCollapsed()"
                 class="cursor-pointer select-none group flex-1 flex items-center justify-center h-10 rounded-2xl transition-all duration-300 text-slate-400 dark:text-slate-500 hover:text-primary-500 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-white/5 active:scale-95 border border-primary-100 dark:border-white/10 hover:border-primary-200 dark:hover:border-white/20 hover:shadow-sm scroll-indicator-btn">
              <span class="material-icons-outlined text-[22px] transform group-hover:translate-y-1 transition-transform">keyboard_double_arrow_down</span>
            </div>
          </div>

          <div class="px-5 pt-1 pb-4 flex items-center justify-between system-status hidden lg:flex cursor-default relative">
            <button (click)="isStatusMenuOpen.set(!isStatusMenuOpen())" 
                    class="flex items-center gap-2 group/status px-2 py-1 -ml-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-all active:scale-95">
               <div class="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse flex-shrink-0"></div>
               <span class="text-[9px] font-black uppercase tracking-[0.25em] text-muted whitespace-nowrap group-hover/status:text-emerald-500 transition-colors">System Online</span>
            </button>
            <span class="text-[8px] font-bold text-muted/50 rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5">V 1.5</span>

            <!-- System Status Popover -->
            <div *ngIf="isStatusMenuOpen()" 
                 class="absolute bottom-12 left-5 w-56 bg-white dark:bg-gray-950 rounded-2xl border border-subtle shadow-2xl p-4 z-[100] animate-slide-up backdrop-blur-3xl">
              <div class="flex items-center gap-3 mb-3 pb-3 border-b border-subtle">
                <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <span class="material-icons-outlined text-sm">verified_user</span>
                </div>
                <div class="flex flex-col">
                  <span class="text-[10px] font-black text-main dark:text-white uppercase tracking-wider">Servicio Estable</span>
                  <span class="text-[8px] font-bold text-muted">Todo funciona correctamente</span>
                </div>
              </div>
              
              <div class="space-y-2.5">
                <div class="flex items-center justify-between">
                  <span class="text-[9px] font-bold text-muted uppercase">Latencia API</span>
                  <span class="text-[9px] font-black text-emerald-500">{{ simulatedLatency() }}ms</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-[9px] font-bold text-muted uppercase">Base de Datos</span>
                  <div class="flex items-center gap-1">
                    <div class="w-1 h-1 rounded-full bg-emerald-500"></div>
                    <span class="text-[9px] font-black text-main dark:text-gray-300">Conectada</span>
                  </div>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-[9px] font-bold text-muted uppercase">Entorno</span>
                  <span class="text-[8px] font-black px-1.5 py-0.5 rounded bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400">PRODUCTION</span>
                </div>
                <div class="flex items-center justify-between pt-1 border-t border-subtle mt-2">
                  <span class="text-[8px] font-bold text-muted uppercase">Sincronización</span>
                  <span class="text-[8px] font-black text-muted">Hace 1 min</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- MOBILE SIDEBAR -->
      <div *ngIf="isMobileMenuOpen()" class="fixed inset-0 z-[190] bg-black/60 backdrop-blur-sm lg:hidden" (click)="isMobileMenuOpen.set(false)"></div>
      <div [class.open]="isMobileMenuOpen()" 
           class="mobile-sidebar flex flex-col lg:hidden" 
           style="box-shadow: 4px 0 40px rgba(0,0,0,0.6);">
        <div class="px-6 pt-8 pb-6 flex items-center justify-between">
          <a [routerLink]="authService.isAdmin() ? '/admin/dashboard' : '/delivery/dashboard'" (click)="isMobileMenuOpen.set(false)" class="flex items-center gap-3 no-underline">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-md bg-gradient-to-br from-primary-600 to-primary-600 relative overflow-hidden">
              <span class="relative z-10">{{ appInitials }}</span>
            </div>
            <div class="flex flex-col">
              <span class="text-xl font-black tracking-tight text-slate-900 dark:text-white leading-none">{{ brandTitle }}</span>
              <span class="text-[9px] font-black uppercase tracking-[0.2em] text-primary-600 dark:text-primary-500/60 mt-1">{{ brandSubtitle }}</span>
            </div>
          </a>
          <button (click)="isMobileMenuOpen.set(false)" class="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-primary-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-all active:scale-90">
            <span class="material-icons-outlined text-xl">close</span>
          </button>
        </div>

        <nav class="flex-1 px-4 pt-4 overflow-y-auto space-y-6">
           <ng-container *ngFor="let group of navConfig.groups">
             <div *ngIf="!group.visible || group.visible()">
               <p class="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--section-title)] px-4 mb-3" [ngStyle]="{'color': group.titleColor || ''}">{{ group.title }}</p>
               <div class="space-y-1">
                 <ng-container *ngFor="let item of group.items">
                    <a *ngIf="!item.visible || item.visible()" [routerLink]="item.route" (click)="isMobileMenuOpen.set(false)" class="nav-link" [routerLinkActive]="item.route ? 'active' : ''">
                      <div class="relative flex items-center justify-center">
                        <span class="material-icons-outlined icon" [ngStyle]="{'color': item.color || ''}">{{ item.icon }}</span>
                        <span *ngIf="item.badge && item.badge()?.style === 'new' && (!item.count || item.count() === 0)" class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"></span>
                      </div>
                      <span>{{ item.label }}</span>
                      <span *ngIf="item.count && item.count() > 0" class="nav-count" [class.danger]="item.count() > 10">{{ item.count() > 99 ? '99+' : item.count() }}</span>
                    </a>
                 </ng-container>
               </div>
             </div>
           </ng-container>
        </nav>
      </div>

      <!-- USER SIDEBAR (MOBILE RIGHT) -->
      <div *ngIf="isUserSidebarOpen()" class="fixed inset-0 z-[190] bg-black/60 backdrop-blur-sm lg:hidden" (click)="isUserSidebarOpen.set(false)"></div>
      <div [class.open]="isUserSidebarOpen()" 
           class="user-sidebar flex flex-col lg:hidden shadow-[-4px_0_40px_rgba(0,0,0,0.6)]">
        
        <div class="px-6 py-6 border-b border-subtle flex items-center justify-between bg-slate-50/30 dark:bg-white/5">
           <div class="flex flex-col">
              <span class="text-xs font-black brand-font brand-gradient-text">{{ brandTitle }}</span>
              <span class="text-[8px] font-bold uppercase tracking-widest opacity-40">Perfil de Usuario</span>
           </div>
           <button (click)="isUserSidebarOpen.set(false)" class="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-primary-300 hover:bg-slate-200 transition-all">
             <span class="material-icons-outlined text-xl">close</span>
           </button>
        </div>

        <div *ngIf="authService.currentUser()" class="px-6 py-5 mobile-profile-card mx-0 rounded-none border-x-0 border-t-0 border-b border-subtle">
          <div class="flex items-center gap-4">
            <div class="relative flex-shrink-0">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 via-primary-500 to-accent-500 p-[1.5px] shadow-lg shadow-primary-500/10">
                <div class="w-full h-full rounded-[14px] bg-white dark:bg-gray-950 flex items-center justify-center overflow-hidden">
                   <ng-container *ngIf="authService.currentUser()?.profilePictureUrl; else noAvatarSidebarMob">
                     <img [src]="resolveUrl(authService.currentUser()?.profilePictureUrl)" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                   </ng-container>
                   <ng-template #noAvatarSidebarMob>
                     <span class="text-xl font-black text-primary-600 dark:text-primary-400">{{ (authService.currentUser()?.name || 'A').charAt(0).toUpperCase() }}</span>
                   </ng-template>
                </div>
              </div>
              <div class="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-gray-950 rounded-full shadow-md"></div>
            </div>
            <div class="min-w-0 flex-1">
              <span class="text-[9px] font-black uppercase tracking-[0.2em] text-primary-500 mb-0.5 block">Sesión Activa</span>
              <h4 class="text-sm font-black text-slate-900 dark:text-white leading-tight truncate mb-0.5">{{ authService.currentUser()?.name }}</h4>
              <p class="text-[10px] font-medium text-slate-500 dark:text-gray-400 truncate opacity-70">{{ authService.currentUser()?.email }}</p>
            </div>
          </div>
        </div>

        <nav class="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
           <p class="text-[9px] font-black uppercase tracking-[0.3em] text-muted px-4 mb-3">Acciones de Cuenta</p>
           
           <button (click)="authService.openProfile(); isUserSidebarOpen.set(false)"
                  class="nav-link w-full text-left group">
             <span class="material-icons-outlined icon text-slate-400 group-hover:text-primary-500 transition-colors">account_circle</span>
             <span>Mi Perfil</span>
           </button>

           <a *ngIf="authService.isAdmin()" routerLink="/admin" (click)="isUserSidebarOpen.set(false)"
              class="nav-link !text-indigo-600 dark:!text-indigo-400">
             <span class="material-icons-outlined icon">dashboard</span>
             <span>Panel Administrativo</span>
           </a>

           <a *ngIf="authService.isDeliverer()" routerLink="/delivery/dashboard" (click)="isUserSidebarOpen.set(false)"
              class="nav-link !text-emerald-600 dark:!text-emerald-400">
             <span class="material-icons-outlined icon">local_shipping</span>
             <span>Panel de Reparto</span>
           </a>

           <a routerLink="/my-devices" (click)="isUserSidebarOpen.set(false)"
              class="nav-link">
             <span class="material-icons-outlined icon text-slate-400">smart_toy</span>
             <span>Mis Dispositivos IoT</span>
           </a>

           <a routerLink="/" (click)="isUserSidebarOpen.set(false)"
              class="nav-link !text-primary-600 dark:!text-primary-400">
             <span class="material-icons-outlined icon">shopping_bag</span>
             <span>Volver a la Tienda</span>
           </a>
        </nav>

        <div class="p-4 bg-slate-50/50 dark:bg-white/5 border-t border-subtle">
           <app-button
                   (click)="authService.logout(); isUserSidebarOpen.set(false)"
                   label="Cerrar Sesión"
                   icon="logout"
                   variant="ghost"
                   [fullWidth]="true"
                   size="sm"
                   class="!text-rose-500 !bg-rose-500/10 dark:!bg-rose-500/20 !rounded-2xl font-black">
           </app-button>
        </div>
      </div>

      <!-- NOTIFICATION SIDEBAR (MOBILE RIGHT) -->
      <div *ngIf="isNotificationSidebarOpen()" class="fixed inset-0 z-[190] bg-black/60 backdrop-blur-sm lg:hidden" (click)="isNotificationSidebarOpen.set(false)"></div>
      <div [class.open]="isNotificationSidebarOpen()" 
           class="notification-sidebar flex flex-col lg:hidden shadow-[-4px_0_40px_rgba(0,0,0,0.6)]">
        
        <!-- Premium Header Area (Matches Client Style) -->
        <div class="px-6 py-6 border-b border-subtle flex items-center justify-between bg-gray-50/50 dark:bg-gray-950/40">
           <div class="flex flex-col">
              <span class="text-xs font-black brand-font brand-gradient-text">{{ appSettingsService.settings()?.storeName || brandTitle }}</span>
              <div class="flex items-center gap-2">
                <span class="text-[8px] font-black uppercase tracking-widest opacity-40">Notificaciones</span>
                <span *ngIf="unreadCount() > 0" class="text-[8px] font-black px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 animate-pulse">
                  {{ unreadCount() }} pend.
                </span>
              </div>
           </div>
           <div class="flex items-center gap-2">
             <button *ngIf="unreadCount() > 0" (click)="markAllAsRead()" 
                     class="w-9 h-9 flex items-center justify-center rounded-xl bg-primary-500/10 text-primary-500 hover:bg-primary-500/20 transition-all active:scale-95 shadow-sm"
                     title="Marcar todo como leído">
               <span class="material-icons-outlined text-lg">done_all</span>
             </button>
             <button (click)="isNotificationSidebarOpen.set(false)" class="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-white/5 text-slate-600 dark:text-primary-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-all">
               <span class="material-icons-outlined text-xl">close</span>
             </button>
           </div>
        </div>

        <div class="flex-1 overflow-y-auto w-full custom-scrollbar">
          <div *ngIf="notifications().length === 0" class="flex flex-col items-center justify-center py-12 opacity-50 px-6 text-center">
            <div class="w-16 h-16 rounded-3xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4 text-gray-400">
              <span class="material-icons-outlined text-3xl">notifications_off</span>
            </div>
            <h4 class="text-sm font-black text-main dark:text-gray-300">Sin notificaciones</h4>
            <p class="text-[11px] text-muted mt-2">Te avisaremos cuando haya actualizaciones importantes.</p>
          </div>
          
          <div *ngFor="let notif of notifications()" 
               class="relative flex items-start gap-4 p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all cursor-pointer group/notif border-b border-gray-50 dark:border-gray-800/30 last:border-0" 
               [ngClass]="{'opacity-60 grayscale-[0.5]': notif.isRead}"
               (click)="onNotificationClick(notif)">
            
            <div *ngIf="!notif.isRead" class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 rounded-r-md z-20 shadow-lg"
                 [ngStyle]="{'background-color': getCategoryStyles(notif.category).accent}"></div>

            <!-- Icon box -->
            <div class="w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center transition-all group-hover/notif:scale-110 shadow-lg relative overflow-hidden"
                 [ngClass]="notif.isRead ? 'bg-gray-100 dark:bg-gray-800 text-slate-400' : ''"
                 [ngStyle]="!notif.isRead ? {
                   'background': getCategoryStyles(notif.category).gradient,
                   'color': 'white',
                   'box-shadow': '0 8px 16px -4px ' + getCategoryStyles(notif.category).accent + '44'
                 } : {}">
               <span class="material-icons-outlined text-2xl">{{ notif.icon || 'notifications' }}</span>
            </div>
            
            <!-- Info -->
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-start mb-1">
                <div class="flex flex-col min-w-0">
                  <span class="text-[8px] font-black uppercase tracking-widest mb-0.5 transition-colors group-hover/notif:translate-x-0.5" 
                        [ngStyle]="{'color': !notif.isRead ? getCategoryStyles(notif.category).accent : 'inherit'}"
                        [class.opacity-40]="notif.isRead">
                    {{ getCategoryLabel(notif.category) }}
                  </span>
                  <h5 class="text-[12px] font-black text-main dark:text-white truncate" [class.opacity-60]="notif.isRead">{{ notif.title }}</h5>
                </div>
                <span class="text-[8px] font-black text-muted/50 ml-2 mt-1 uppercase tracking-tighter">{{ notif.createdAt | date:'h:mm a' }}</span>
              </div>
              <p class="text-[11px] text-muted line-clamp-3 leading-relaxed" [class.font-black]="!notif.isRead">{{ notif.description }}</p>
            </div>
          </div>
        </div>

        <!-- Footer Area: New Navigation Link -->
        <div class="p-4 bg-gray-50/50 dark:bg-gray-950/40 border-t border-subtle">
          <app-button
                  (click)="onActivityClick()"
                  [label]="getActivityLink() ? 'Ver todas las Notificaciones' : 'Cerrar Panel'"
                  [icon]="getActivityLink() ? 'history' : 'close'"
                  variant="ghost"
                  [fullWidth]="true"
                  size="sm"
                  class="!text-primary-600 dark:!text-primary-400 !bg-primary-500/5 !border !border-primary-500/10 hover:!bg-primary-500/10 !rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-sm transition-all duration-300">
          </app-button>
        </div>
      </div>

      <!-- MAIN AREA -->
      <div class="flex-1 flex flex-col min-w-0 h-screen overflow-x-hidden pt-0 mt-0">
        <!-- Top bar -->
        <header class="h-14 md:h-16 flex items-center justify-between px-4 md:px-8 border-b border-subtle bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl sticky top-0 z-30 flex-shrink-0 transition-colors duration-300">
          <div class="flex items-center gap-4 flex-shrink-0">
            <button (click)="toggleMobileMenu()" class="lg:hidden w-9 h-9 md:w-10 md:h-10 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-gray-400 shadow-sm"><span class="material-icons-outlined text-xl">menu</span></button>
            <button (click)="toggleSidebar()" class="hidden lg:flex w-9 h-9 md:w-10 md:h-10 rounded-2xl items-center justify-center bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 active:scale-90 group transition-all"><span class="material-icons-outlined text-[20px] transition-transform duration-500 dark:text-gray-400" [style.transform]="isCollapsed() ? 'rotate(180deg)' : 'rotate(0deg)'">menu_open</span></button>
            <div class="flex flex-col justify-center min-w-0">
               <h1 class="text-sm md:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-none truncate">{{ headerTitle }}</h1>
               <p *ngIf="headerSubtitle" class="text-[9px] md:text-[10px] font-black mt-1.5 uppercase tracking-[0.2em] text-primary-600 dark:text-primary-500/60 flex items-center gap-1.5 truncate">{{ headerSubtitle }}</p>
            </div>
          </div>

          <!-- Centered Omnibox Search (Wider & Symmetrical) -->
          <div class="hidden md:flex flex-1 justify-center px-4">
            <button *ngIf="showOmnibox && authService.isAdmin() && router.url.startsWith('/admin')" 
                    (click)="omniboxNav.open()" 
                    class="w-full max-w-[440px] flex items-center justify-between gap-3 px-5 py-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 transition-all hover:border-primary-500/30 hover:bg-white dark:hover:bg-white/10 group/search shadow-sm hover:shadow-md">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-slate-400 group-hover/search:text-primary-500 transition-colors text-[20px]">search</span>
                <span class="text-[12px] font-bold text-slate-400 group-hover/search:text-slate-600 dark:group-hover/search:text-slate-200 transition-colors">Buscador<span class="hidden lg:inline"> global...</span></span>
              </div>
              <div class="hidden lg:flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-200/50 dark:bg-white/10 border border-slate-300/50 dark:border-white/10">
                <span class="text-[9px] font-black text-slate-500 dark:text-slate-400">CTRL</span>
                <span class="text-[9px] font-black text-slate-500 dark:text-slate-400">K</span>
              </div>
            </button>
          </div>

          <div class="flex items-center gap-2 md:gap-3.5 flex-shrink-0">
            <div class="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm">
              <span class="material-icons-outlined text-[15px] text-primary-500">calendar_today</span>
              <span class="text-[11px] font-bold text-slate-600 dark:text-gray-300 tracking-wide whitespace-nowrap">{{ currentDate | date:'dd-MM-yyyy' }}</span>
            </div>
            <a routerLink="/" class="header-btn !text-emerald-500 dark:!text-emerald-400"><span class="material-icons-outlined text-[18px]">storefront</span></a>
            <button (click)="themeService.toggleTheme()" 
                    class="header-btn group !transition-all !duration-150 !bg-indigo-50/70 !border-indigo-100/60 !text-indigo-500 hover:!bg-indigo-100 hover:!text-indigo-600 dark:!bg-amber-500/10 dark:!border-amber-500/20 dark:!text-amber-400 dark:hover:!bg-amber-500/20 dark:hover:!text-amber-300">
              <span class="material-icons-outlined text-[18px] transition-transform duration-500 group-hover:rotate-45">{{ themeService.isDarkMode() ? 'light_mode' : 'dark_mode' }}</span>
            </button>
            <div class="relative notification-menu-container">
              <button (click)="toggleNotificationMenu($event)" class="header-btn relative" [ngClass]="{'!bg-primary-500/10 !border-primary-500/20 !text-primary-500': isNotificationMenuOpen()}">
                <span class="material-icons-outlined text-[18px]">notifications</span>
                <!-- Numeric Counter -->
                <span *ngIf="unreadCount() > 0" 
                      class="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white dark:border-gray-900 shadow-sm z-10 animate-fade-in">
                  {{ unreadCount() > 99 ? '99+' : unreadCount() }}
                </span>
              </button>

              <!-- Notifications Dropdown -->
              <div *ngIf="isNotificationMenuOpen()" class="absolute right-0 mt-3 w-80 lg:w-96 bg-white dark:bg-gray-950 rounded-3xl border border-subtle backdrop-blur-3xl shadow-2xl py-2 z-[110] animate-slide-up">
                <!-- Header -->
                <div class="px-5 py-4 border-b border-subtle flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/20">
                  <div class="flex items-center gap-2">
                    <h4 class="text-sm font-black text-main dark:text-white">Notificaciones</h4>
                    <span *ngIf="unreadCount() > 0" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 uppercase tracking-widest">{{ unreadCount() }} Nuevas</span>
                  </div>
                  <button *ngIf="unreadCount() > 0" (click)="markAllAsRead()" class="text-primary-600 dark:text-primary-400 text-xs font-black uppercase tracking-widest hover:underline px-2 py-1">Marcar todo</button>
                </div>
                
                <!-- Items List -->
                <div class="max-h-72 overflow-y-auto w-full custom-scrollbar">
                  <div *ngIf="notifications().length === 0" class="flex flex-col items-center justify-center py-8 opacity-50 px-4">
                    <div class="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3 text-gray-400">
                      <span class="material-icons-outlined text-2xl">notifications_off</span>
                    </div>
                    <span class="text-xs font-bold text-main dark:text-gray-300">Sin notificaciones recientes</span>
                    <span class="text-[10px] text-muted text-center mt-1">Te avisaremos cuando ocurran eventos en este sector.</span>
                  </div>
                  
                  <div *ngFor="let notif of notifications().slice(0, 15)" 
                       class="relative flex items-start gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all cursor-pointer group/notif border-b border-gray-50 dark:border-gray-800/50 last:border-0" 
                       [ngClass]="{'opacity-60 grayscale-[0.5]': notif.isRead}"
                       (click)="onNotificationClick(notif)">
                    
                    <div *ngIf="!notif.isRead" class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 rounded-r-md z-20 shadow-lg"
                         [ngStyle]="{'background-color': getCategoryStyles(notif.category).accent}"></div>

                    <!-- Icon box -->
                    <div class="w-11 h-11 rounded-2xl flex-shrink-0 flex items-center justify-center transition-all group-hover/notif:scale-110 group-hover/notif:rotate-3 shadow-lg relative overflow-hidden"
                         [ngClass]="notif.isRead ? 'bg-gray-100 dark:bg-gray-800/50 text-slate-400 dark:text-slate-500' : ''"
                         [ngStyle]="!notif.isRead ? {
                           'background': getCategoryStyles(notif.category).gradient,
                           'color': 'white',
                           'box-shadow': '0 8px 16px -4px ' + getCategoryStyles(notif.category).accent + '44'
                         } : {}">
                       <span class="material-icons-outlined text-[20px]">{{ notif.icon || 'notifications' }}</span>
                       <div *ngIf="!notif.isRead" class="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-40"></div>
                    </div>
                    
                    <!-- Info -->
                    <div class="flex-1 min-w-0 pr-2 pb-0.5">
                      <div class="flex justify-between items-start mb-0.5">
                        <div class="flex flex-col min-w-0">
                          <span class="text-[8px] font-black uppercase tracking-widest mb-0.5" 
                                [ngStyle]="{'color': !notif.isRead ? getCategoryStyles(notif.category).accent : 'inherit'}"
                                [class.opacity-40]="notif.isRead">
                            {{ getCategoryLabel(notif.category) }}
                          </span>
                          <h5 class="text-[12px] font-black text-main dark:text-white truncate" [class.opacity-60]="notif.isRead">{{ notif.title }}</h5>
                        </div>
                        <span class="text-[8px] font-bold uppercase tracking-wider text-muted/60 whitespace-nowrap ml-2 mt-1">{{ notif.createdAt | date:'h:mm a' }}</span>
                      </div>
                      <p class="text-[11px] text-muted line-clamp-2 leading-relaxed" [class.font-black]="!notif.isRead">{{ notif.description }}</p>
                    </div>
                  </div>
                </div>
                
                <div class="p-4 border-t border-subtle bg-gray-50/50 dark:bg-gray-900/20 text-center">
                  <app-button
                          (click)="onActivityClick()"
                          [label]="getActivityLink() ? 'Ver todas las Notificaciones' : 'Cerrar Panel'"
                          variant="ghost"
                          [fullWidth]="true"
                          size="sm"
                          class="!text-primary-600 dark:!text-primary-400 !bg-primary-500/5 !border !border-primary-500/15 hover:!bg-primary-500/10 transition-all font-black uppercase tracking-widest text-[10px]">
                  </app-button>
                </div>
              </div>
            </div>

            <!-- Mobile User Menu Button -->
            <button (click)="toggleUserSidebar()" 
                    class="lg:hidden w-9 h-9 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-gray-400 shadow-sm">
               <span class="material-icons-outlined text-xl">account_circle</span>
            </button>
            
            <ng-content select="[headerActions]"></ng-content>
            <div class="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1 hidden sm:block"></div>
            
            <!-- RESTORED PREMIUM USER MENU -->
            <div class="relative user-menu-container hidden md:block">
              <button (click)="toggleUserMenu($event)"
                      [ngClass]="isUserMenuOpen() ? '!bg-primary-100 dark:!bg-primary-900/30 ring-2 ring-primary-400/40 border-primary-100 dark:border-primary-900' : 'hover:bg-gray-100 dark:hover:bg-gray-800 border-transparent hover:border-subtle'"
                      class="flex items-center space-x-2 p-1.5 rounded-2xl transition-all active:scale-95 border group">
                <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white shadow-md shadow-primary-500/20 overflow-hidden font-black text-xs">
                  <ng-container *ngIf="authService.currentUser()?.profilePictureUrl; else noAvatarNav">
                    <img [src]="utilsService.resolveImageUrl(authService.currentUser()?.profilePictureUrl)" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                  </ng-container>
                  <ng-template #noAvatarNav>
                    {{ (authService.currentUser()?.name || 'A').charAt(0).toUpperCase() }}
                  </ng-template>
                </div>
                <span class="material-icons-outlined text-sm opacity-40 transition-transform duration-300"
                      [class.rotate-180]="isUserMenuOpen()">
                  expand_more
                </span>
              </button>

              <div *ngIf="isUserMenuOpen()"
                   class="absolute right-0 mt-3 w-72 bg-white dark:bg-gray-950 rounded-[2rem] border border-subtle backdrop-blur-3xl shadow-2xl py-2 overflow-hidden animate-slide-up z-[110]">
                <!-- Premium Header Area -->
                <div class="px-6 pt-6 pb-5 relative group/header">
                  <div class="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-indigo-500/5 opacity-30"></div>
                  <div class="flex items-center gap-4 relative z-10">
                    <div class="relative flex-shrink-0">
                      <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 via-primary-500 to-accent-500 p-[1.5px] shadow-lg shadow-primary-500/10">
                        <div class="w-full h-full rounded-[14px] bg-white dark:bg-gray-950 flex items-center justify-center overflow-hidden">
                           <div class="w-full h-full bg-gradient-to-br from-indigo-500/10 to-primary-500/10 flex items-center justify-center overflow-hidden font-black text-2xl">
                             <ng-container *ngIf="authService.currentUser()?.profilePictureUrl; else noAvatarDrop">
                               <img [src]="utilsService.resolveImageUrl(authService.currentUser()?.profilePictureUrl)" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                             </ng-container>
                             <ng-template #noAvatarDrop>
                               <span class="text-primary-600 dark:text-primary-400">{{ (authService.currentUser()?.name || 'A').charAt(0).toUpperCase() }}</span>
                             </ng-template>
                           </div>
                        </div>
                      </div>
                      <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-[3px] border-white dark:border-gray-950 rounded-full"></div>
                    </div>
                    <div class="min-w-0 flex-1">
                      <span class="text-[9px] font-black uppercase tracking-[0.2em] text-primary-500 mb-0.5 block">Sesión Activa</span>
                      <h4 class="text-sm font-black text-main dark:text-white truncate leading-tight mb-0.5" [title]="authService.currentUser()?.name || ''">
                        {{ authService.currentUser()?.name }}
                      </h4>
                      <p class="text-[11px] font-medium text-muted truncate opacity-60">{{ authService.currentUser()?.email }}</p>
                    </div>
                  </div>
                </div>

                <div class="mx-3 mb-2 border-t border-gray-100/50 dark:border-white/5"></div>

                <!-- Menu Links -->
                <div class="px-2 space-y-1">
                  <!-- Common: Profile -->
                  <button (click)="authService.openProfile(); isUserMenuOpen.set(false)"
                     class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all duration-300 w-full text-left">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex items-center justify-center text-muted group-hover/item:text-primary-600 group-hover/item:bg-white dark:group-hover/item:bg-gray-800 dark:group-hover/item:text-primary-400 transition-all">
                        <span class="material-icons-outlined text-[20px]">account_circle</span>
                      </div>
                      <span class="text-[13px] font-bold text-main dark:text-gray-300 group-hover/item:text-primary-700 dark:group-hover/item:text-white transition-colors">Mi Perfil</span>
                    </div>
                    <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                  </button>

                  <!-- Dynamic: Admin Panel -->
                  <a *ngIf="authService.isAdmin()" routerLink="/admin" (click)="isUserMenuOpen.set(false)"
                     class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all duration-300 w-full mb-1 border border-indigo-50/50 dark:border-indigo-900/20">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-500 group-hover/item:text-indigo-600 group-hover/item:bg-white dark:group-hover/item:bg-indigo-800 transition-all">
                        <span class="material-icons-outlined text-[20px]">dashboard</span>
                      </div>
                      <span class="text-[13px] font-bold text-indigo-600 dark:text-indigo-400 group-hover/item:text-indigo-700 dark:group-hover/item:text-white transition-colors">Panel Admin</span>
                    </div>
                    <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                  </a>

                  <!-- Dynamic: Delivery Panel -->
                  <a *ngIf="authService.isDeliverer()" routerLink="/delivery/dashboard" (click)="isUserMenuOpen.set(false)"
                     class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all duration-300 w-full mb-1 border border-emerald-50/50 dark:border-emerald-900/20">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-500 group-hover/item:text-emerald-600 group-hover/item:bg-white dark:group-hover/item:bg-emerald-800 transition-all">
                        <span class="material-icons-outlined text-[20px]">local_shipping</span>
                      </div>
                      <span class="text-[13px] font-bold text-emerald-600 dark:text-emerald-400 group-hover/item:text-emerald-700 dark:group-hover/item:text-white transition-colors">Panel Repartidor</span>
                    </div>
                    <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                  </a>



                  <a routerLink="/my-devices" (click)="isUserMenuOpen.set(false)"
                     class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all duration-300 w-full mb-1">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex items-center justify-center text-muted group-hover/item:text-primary-600 group-hover/item:bg-white dark:group-hover/item:bg-gray-800 dark:group-hover/item:text-primary-400 transition-all">
                        <span class="material-icons-outlined text-[20px]">smart_toy</span>
                      </div>
                      <span class="text-[13px] font-bold text-main dark:text-gray-300 group-hover/item:text-primary-700 dark:group-hover/item:text-white transition-colors">Mis Dispositivos IoT</span>
                    </div>
                    <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                  </a>
                  
                  <div class="mx-2 h-px bg-gray-100 dark:bg-white/5 my-1"></div>

                  <a routerLink="/" (click)="isUserMenuOpen.set(false)" class="group/item flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all duration-300 w-full mb-1">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-500 group-hover/item:text-emerald-600 group-hover/item:bg-white dark:group-hover/item:bg-emerald-800 transition-all">
                        <span class="material-icons-outlined text-[20px]">storefront</span>
                      </div>
                      <span class="text-[13px] font-bold text-main dark:text-gray-300 group-hover/item:text-primary-700 dark:group-hover/item:text-white transition-colors">Ver Tienda Pública</span>
                    </div>
                    <span class="material-icons-outlined text-sm opacity-0 -translate-x-2 group-hover/item:opacity-40 group-hover/item:translate-x-0 transition-all">chevron_right</span>
                  </a>
                </div>

                <!-- Footer / Logout -->
                <div class="mt-2 p-3 border-t border-subtle bg-gray-50/50 dark:bg-gray-900/20 text-center">
                  <app-button
                          (click)="authService.logout(); isUserMenuOpen.set(false)"
                          label="Cerrar Sesión"
                          icon="logout"
                          variant="ghost"
                          [fullWidth]="true"
                          size="sm"
                          class="!text-rose-500 !bg-rose-500/10 dark:!bg-rose-500/20 !border !border-rose-500/10 hover:!bg-rose-500/20 !rounded-2xl font-black">
                  </app-button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main #scrollContainer class="flex-1 overflow-y-auto bg-transparent relative">
           <div class="min-h-full flex flex-col w-full">
             <!-- Content Area with original dynamic padding -->
             <div class="flex-1 w-full flex flex-col" 
                  [class.p-0]="isInboxPage() || disableContentPadding" 
                  [class.p-4]="!isInboxPage() && !disableContentPadding" 
                  [class.md:p-6]="!isInboxPage() && !disableContentPadding" 
                  [class.lg:p-8]="!isInboxPage() && !disableContentPadding">
               <div [class.max-w-7xl]="!isInboxPage() && !disableContentPadding" 
                    class="mx-auto w-full flex-1 flex flex-col">
                 <div class="flex-1 flex flex-col">
                   <ng-content></ng-content>
                 </div>
               </div>
             </div>
                     <!-- PREMIUM DASHBOARD FOOTER (Full Width / Refined) -->
             <footer class="w-full mt-auto pt-8 pb-6 border-t border-subtle bg-white/40 dark:bg-gray-900/40 backdrop-blur-3xl relative z-10 translate-y-[-1px]">
               <div class="max-w-7xl mx-auto px-6 md:px-12">
                 <div class="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
                   <!-- Section 1: Brand & Status -->
                   <div class="space-y-4">
                      <a [routerLink]="(navConfig.groups.length > 0 && navConfig.groups[0].items.length > 0) ? (navConfig.groups[0].items[0].route || '/') : '/'" class="flex items-center gap-3 group">
                         <div class="w-10 h-10 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-1.5 group-hover:bg-slate-100 dark:group-hover:bg-white/10 shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:rotate-3 flex items-center justify-center">
                           <img *ngIf="appSettingsService.effectiveLogoUrl()" 
                                [src]="appSettingsService.effectiveLogoUrl()" 
                                appImgFallback 
                                class="w-full h-full object-contain">
                           <span *ngIf="!appSettingsService.effectiveLogoUrl()" class="font-black text-primary-600">{{ appInitials }}</span>
                         </div>
                         <div class="flex flex-col">
                            <span class="text-base font-black text-main dark:text-white leading-tight tracking-tight">{{ brandTitle }}</span>
                            <span class="text-[8px] font-black text-primary-600 dark:text-primary-500/60 uppercase tracking-[0.2em]">{{ brandSubtitle }}</span>
                         </div>
                      </a>
                      <p class="text-[11px] font-medium text-muted leading-relaxed max-w-[200px] opacity-70">
                         {{ settings()?.tagline || 'Infraestructura tecnológica diseñada para la gestión eficiente de activos.' }}
                      </p>
                      <div class="flex items-center gap-2">
                         <div class="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse"></div>
                         <span class="text-[8px] font-black uppercase text-emerald-500 tracking-widest">Sistemas OK</span>
                      </div>
                   </div>

                   <!-- Section 2: Quick Links (Configurable) -->
                   <div class="space-y-4">
                      <h5 class="text-[9px] font-black uppercase tracking-[0.2em] text-slate-800 dark:text-white/80">Atajos del Panel</h5>
                      <div class="flex flex-col gap-2.5">
                         <ng-container *ngFor="let shortcut of footerShortcuts">
                           <a *ngIf="shortcut.route" [routerLink]="shortcut.route" class="flex items-center gap-2 text-[11px] font-bold text-muted hover:text-primary-500 transition-colors">
                              <span class="material-icons-outlined text-[16px] opacity-40">{{ shortcut.icon }}</span> {{ shortcut.label }}
                           </a>
                           <button *ngIf="shortcut.action" (click)="shortcut.action()" class="flex items-center gap-2 text-[11px] font-bold text-muted hover:text-primary-500 transition-colors text-left">
                              <span class="material-icons-outlined text-[16px] opacity-40">{{ shortcut.icon }}</span> {{ shortcut.label }}
                           </button>
                         </ng-container>
                         
                         <!-- Fallback if no shortcuts provided -->
                         <ng-container *ngIf="!footerShortcuts || footerShortcuts.length === 0">
                           <a routerLink="/" class="flex items-center gap-2 text-[11px] font-bold text-muted hover:text-primary-500 transition-colors">
                              <span class="material-icons-outlined text-[16px] opacity-40">dashboard</span> Inicio
                           </a>
                         </ng-container>
                      </div>
                   </div>

                   <!-- Section 3: Legal & Resources -->
                   <div class="space-y-4">
                      <h5 class="text-[9px] font-black uppercase tracking-[0.2em] text-slate-800 dark:text-white/80">Legal & Ayuda</h5>
                      <div class="flex flex-col gap-2.5">
                         <a routerLink="/help-center" class="flex items-center gap-2 text-[11px] font-bold text-muted hover:text-primary-500 transition-colors">
                            <span class="material-icons-outlined text-[16px] opacity-40">support_agent</span> Soporte
                         </a>
                         <button (click)="authService.showTermsModal.set(true)" class="flex items-center gap-2 text-[11px] font-bold text-muted hover:text-primary-500 transition-colors text-left">
                            <span class="material-icons-outlined text-[16px] opacity-40">gavel</span> Términos
                         </button>
                         <button (click)="authService.showPrivacyModal.set(true)" class="flex items-center gap-2 text-[11px] font-bold text-muted hover:text-primary-500 transition-colors text-left">
                            <span class="material-icons-outlined text-[16px] opacity-40">policy</span> Privacidad
                         </button>
                      </div>
                   </div>

                   <!-- Section 4: System Information Card -->
                   <div class="space-y-3">
                      <div class="p-4 rounded-3xl bg-gray-50/20 dark:bg-white/5 border border-subtle backdrop-blur-sm space-y-3">
                         <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                               <span class="material-icons-outlined text-base">cloud_done</span>
                            </div>
                            <div class="flex flex-col min-w-0">
                               <span class="text-[10px] font-black text-main dark:text-white truncate">BelMarket Cloud</span>
                               <span class="text-[8px] font-bold text-muted">V 1.5.0-STABLE</span>
                            </div>
                         </div>
                         <div class="space-y-1.5 border-t border-subtle pt-2.5">
                            <div class="flex items-center justify-between">
                               <span class="text-[9px] font-bold text-muted">Región</span>
                               <span class="text-[9px] font-black text-main dark:text-white">LATAM-01</span>
                            </div>
                            <div class="flex items-center justify-between">
                               <span class="text-[9px] font-bold text-muted">Ping</span>
                               <span class="text-[9px] font-black text-emerald-500">24ms OK</span>
                            </div>
                         </div>
                      </div>
                   </div>
                 </div>

                 <div class="pt-6 border-t border-subtle flex flex-col md:flex-row justify-between items-center gap-4">
                    <span class="text-[9px] font-black text-muted uppercase tracking-[0.2em] text-center md:text-left">
                       &copy; {{ currentDate | date:'yyyy' }} {{ settings()?.storeName }} &bull; {{ settings()?.storeName }} Enterprise
                    </span>
                 </div>
               </div>
             </footer>
           </div>

        </main>
      </div>
      
      <!-- Global Modals rendered at shell root to escape any inner scroll/clipping context -->
      <app-auth-modal />
    </div>
  `
})
export class AppDashboardShellComponent implements OnInit, OnDestroy {
  @Input() brandTitle: string = 'BelMarket';
  @Input() brandSubtitle: string = 'Admin Central';
  @Input() navConfig!: NavigationConfig;
  @Input() appInitials: string = 'B';
  @Input() headerTitle: string = 'Panel de Control';
  @Input() headerSubtitle: string = '';
  @Input() notificationScope: 'ADMIN' | 'DELIVERY' | 'CLIENT' | 'MECATRONIC' = 'ADMIN';
  @Input() showOmnibox: boolean = true;
  @Input() disableContentPadding: boolean = false;
  @Input() layoutClass: string = 'admin-mode';
  @Input() isOffline: boolean = false;
  @Input() footerShortcuts: FooterShortcut[] = [];
  
  @ViewChild('sidebarNav') sidebarNav!: ElementRef<HTMLElement>;
  private scrollInterval: any;

  authService = inject(AuthService);
  themeService = inject(ThemeService);
  public appSettingsService = inject(AppSettingsService);
  private renderer = inject(Renderer2);
  utilsService = inject(UtilsService);
  omniboxNav = inject(OmniboxNavigationService);
  notificationService = inject(NotificationService);
  public router = inject(Router);
  isInboxPage = signal(false);
  isStatusMenuOpen = signal(false);
  simulatedLatency = signal(24);
  @ViewChild('scrollContainer') scrollContainer!: ElementRef<HTMLElement>;

  constructor() {
    this.router.events.subscribe((event) => {
      this.isInboxPage.set(this.router.url.includes('/activity') || this.router.url.includes('/admin/activity'));
      if (event instanceof NavigationEnd && this.scrollContainer && this.scrollContainer.nativeElement) {
        this.scrollContainer.nativeElement.scrollTo({ top: 0, behavior: 'auto' });
      }
    });

    // Update simulated latency periodically
    setInterval(() => {
      const base = 20;
      const jitter = Math.floor(Math.random() * 15);
      this.simulatedLatency.set(base + jitter);
    }, 5000);
  }


  resolveUrl(url: string | undefined): string {
    return this.utilsService.resolveImageUrl(url);
  }

  getActivityLink(): string | null {
     switch(this.notificationScope) {
       case 'ADMIN': return '/admin/activity';
       case 'DELIVERY': return '/delivery/activity';
       case 'MECATRONIC': return 'activity'; 
       default: return null;
     }
  }

  onActivityClick() {
    const link = this.getActivityLink();
    if (link) {
      this.router.navigateByUrl(link);
    }
    this.isNotificationMenuOpen.set(false);
    this.isNotificationSidebarOpen.set(false);
  }

  unreadCount = computed(() => {
    switch(this.notificationScope) {
      case 'ADMIN': return this.notificationService.adminUnreadCount();
      case 'DELIVERY': return this.notificationService.deliveryUnreadCount();
      case 'CLIENT': return this.notificationService.clientUnreadCount();
      case 'MECATRONIC': return this.notificationService.mecatronicUnreadCount();
      default: return 0;
    }
  });

  notifications = computed(() => {
    switch(this.notificationScope) {
      case 'ADMIN': return this.notificationService.adminNotifications();
      case 'DELIVERY': return this.notificationService.deliveryNotifications();
      case 'CLIENT': return this.notificationService.clientNotifications();
      case 'MECATRONIC': return this.notificationService.mecatronicNotifications();
      default: return [];
    }
  });

  ngOnInit() {
    this.renderer.addClass(document.documentElement, this.layoutClass);
  }

  ngOnDestroy() {
    this.renderer.removeClass(document.documentElement, this.layoutClass);
  }
  
  currentDate = new Date();
  settings = this.appSettingsService.settings;

  isUserMenuOpen = signal(false);
  isNotificationMenuOpen = signal(false);
  isNotificationSidebarOpen = signal(false);
  isMobileMenuOpen = signal(false);
  isUserSidebarOpen = signal(false);
  isProfileMenuOpen = signal(false);
  isCollapsed = signal(localStorage.getItem('admin_sidebar_collapsed') === 'true');
  
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    
    // Status Menu logic
    if (!target.closest('.system-status')) {
      this.isStatusMenuOpen.set(false);
    }
    
    // User and Notification Menus logic
    if (this.isUserMenuOpen() && !target.closest('.user-menu-container')) {
      this.isUserMenuOpen.set(false);
    }
    if (this.isNotificationMenuOpen() && !target.closest('.notification-menu-container')) {
      this.isNotificationMenuOpen.set(false);
    }
  }

  toggleNotificationMenu(event: Event) {
    event.stopPropagation();
    if (window.innerWidth < 1024) {
      this.isNotificationSidebarOpen.update(v => !v);
      if (this.isNotificationSidebarOpen()) {
        this.isMobileMenuOpen.set(false);
        this.isUserSidebarOpen.set(false);
      }
    } else {
      this.isNotificationMenuOpen.update(v => !v);
      if (this.isNotificationMenuOpen()) this.isUserMenuOpen.set(false);
    }
  }

  markAllAsRead() {
    switch(this.notificationScope) {
      case 'ADMIN': this.notificationService.markAllAdminRead(); break;
      case 'DELIVERY': this.notificationService.markAllDeliveryRead(); break;
      case 'CLIENT': this.notificationService.markAllClientRead(); break;
      case 'MECATRONIC': this.notificationService.markAllMecatronicRead(); break;
      default: break;
    }
  }

  onNotificationClick(notif: any) {
    if (!notif.isRead) this.notificationService.markAsRead(notif.id);
    this.isNotificationMenuOpen.set(false);
    this.isNotificationSidebarOpen.set(false);
    if (notif.link && notif.link.trim() !== '' && notif.link !== '#') this.router.navigateByUrl(notif.link);
  }

  toggleUserMenu(event: Event) {
    event.stopPropagation();
    this.isUserMenuOpen.update(v => !v);
    if (this.isUserMenuOpen()) this.isNotificationMenuOpen.set(false);
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen.update(v => !v);
    if (this.isMobileMenuOpen()) {
      this.isUserSidebarOpen.set(false);
      this.isNotificationSidebarOpen.set(false);
    }
  }

  toggleUserSidebar() {
    this.isUserSidebarOpen.update(v => !v);
    if (this.isUserSidebarOpen()) {
      this.isMobileMenuOpen.set(false);
      this.isNotificationSidebarOpen.set(false);
    }
  }

  // Swipe logic
  private touchStartX = 0;
  private touchStartY = 0;
  swipeOffset = signal(0);
  isDragging = signal(false);

  onTouchStart(event: TouchEvent) {
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
    this.isDragging.set(true);
  }

  onTouchMove(event: TouchEvent) {
    if (!this.isDragging()) return;
    const dx = event.touches[0].clientX - this.touchStartX;
    if (dx < 0) this.swipeOffset.set(dx);
  }

  onTouchEnd() {
    this.isDragging.set(false);
    if (this.swipeOffset() < -80) this.isMobileMenuOpen.set(false);
    this.swipeOffset.set(0);
  }

  toggleSidebar() {
    const newState = !this.isCollapsed();
    this.isCollapsed.set(newState);
    localStorage.setItem('admin_sidebar_collapsed', String(newState));
  }

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth >= 1024) {
      this.isMobileMenuOpen.set(false);
      this.isProfileMenuOpen.set(false);
    }
  }

  handleLogout() {
    this.isProfileMenuOpen.set(false);
    this.authService.logout();
  }

  openMobileSearch() {
    this.isProfileMenuOpen.set(false);
    setTimeout(() => this.omniboxNav.open(), 150);
  }

  startScrollDown(event: Event) {
    event.preventDefault();
    this.scrollSidebarDown();
    this.scrollInterval = setInterval(() => this.scrollSidebarDown(), 150);
  }

  stopScroll() {
    if (this.scrollInterval) { clearInterval(this.scrollInterval); this.scrollInterval = null; }
  }

  scrollSidebarDown() {
    if (this.sidebarNav && this.sidebarNav.nativeElement) this.sidebarNav.nativeElement.scrollBy({ top: 60, behavior: 'smooth' });
  }

  scrollToActive() {
    if (this.sidebarNav && this.sidebarNav.nativeElement) {
      const activeEl = this.sidebarNav.nativeElement.querySelector('a.active') as HTMLElement;
      if (activeEl) activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  getCategoryStyles(category: string) {
    switch (category) {
      case 'SUCCESS':  return { accent: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #059669)' };
      case 'WARNING':  return { accent: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' };
      case 'ERROR':    return { accent: '#f43f5e', gradient: 'linear-gradient(135deg, #f43f5e, #e11d48)' };
      case 'SECURITY': return { accent: '#dc2626', gradient: 'linear-gradient(135deg, #dc2626, #b91c1c)' };
      case 'ORDER':    return { accent: '#6366f1', gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)' };
      case 'PROMO':    return { accent: '#d946ef', gradient: 'linear-gradient(135deg, #d946ef, #c026d3)' };
      default:         return { accent: '#64748b', gradient: 'linear-gradient(135deg, #64748b, #475569)' };
    }
  }

  getCategoryLabel(category: string): string {
    switch (category) {
      case 'SUCCESS': return 'Éxito';
      case 'WARNING': return 'Aviso';
      case 'ERROR': return 'Error';
      case 'SECURITY': return 'Seguridad';
      case 'ORDER': return 'Pedido';
      case 'PROMO': return 'Promoción';
      default: return 'Sistema';
    }
  }
}
