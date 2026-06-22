import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AdminStatsService } from '../../../core/services/admin-stats.service';
import { NavigationConfig } from '../../../shared/models/navigation.model';
import { AppDashboardShellComponent, FooterShortcut } from '../../../shared/components/app-dashboard-shell/app-dashboard-shell.component';
import { FloatingSupportComponent } from '../../../shared/components/floating-support/floating-support.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, AppDashboardShellComponent, FloatingSupportComponent],
  template: `
    <app-dashboard-shell
      [brandTitle]="settings()?.storeName || 'BelMarket'"
      brandSubtitle="Admin Central"
      [appInitials]="(settings()?.storeName || 'B').charAt(0).toUpperCase()"
      headerTitle="Panel de Control"
      notificationScope="ADMIN"
      layoutClass="admin-mode"
      [navConfig]="adminNavigationConfig"
      [footerShortcuts]="adminFooterShortcuts">
      
      <router-outlet></router-outlet>
      
    </app-dashboard-shell>

    <!-- Floating support hub (WhatsApp + chatbot) also visible in admin -->
    <app-floating-support mode="ADMIN"></app-floating-support>
  `
})
export class AdminLayoutComponent {
  authService = inject(AuthService);
  appSettingsService = inject(AppSettingsService);
  notificationService = inject(NotificationService);
  adminStats = inject(AdminStatsService);
  
  settings = this.appSettingsService.settings;
  
  adminFooterShortcuts: FooterShortcut[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/admin/dashboard' },
    { label: 'Productos', icon: 'inventory_2', route: '/admin/products' },
    { label: 'Usuarios', icon: 'people', route: '/admin/users' }
  ];

  adminNavigationConfig: NavigationConfig = {
    groups: [
      {
        title: 'Principal',
        items: [
          { label: 'Dashboard', icon: 'dashboard', route: '/admin/dashboard' }
        ]
      },
      {
        title: 'Gestión Operativa',
        items: [
          { label: 'Productos', icon: 'inventory_2', route: '/admin/products' },
          { label: 'Clasificación', icon: 'category', route: '/admin/inventory-masters' },
          { label: 'Ofertas', icon: 'local_offer', route: '/admin/offers' }
        ]
      },
      {
        title: 'Publicidad & Pauta',
        items: [
          { label: 'Banners / Ads', icon: 'view_carousel', route: '/admin/banners' },
          { label: 'Anunciantes', icon: 'business', route: '/admin/advertisers' },
          { 
            label: 'Solicitudes Pauta', 
            icon: 'history_edu', 
            route: '/admin/ad-requests',
            count: () => this.adminStats.pendingAdRequestsCount()
          }
        ]
      },
      {
        title: 'Clientes y Ventas',
        items: [
          { 
            label: 'Reservas', 
            icon: 'event_note', 
            route: '/admin/reservations',
            count: () => this.adminStats.pendingReservationsCount()
          },
          { label: 'Usuarios', icon: 'people', route: '/admin/users' },
          { label: 'Reseñas', icon: 'rate_review', route: '/admin/reviews' },
          { 
            label: 'Soporte', 
            icon: 'contact_support', 
            route: '/admin/support',
            count: () => this.adminStats.pendingSupportCount()
          }
        ]
      },
      {
        title: 'Inteligencia',
        items: [
          { label: 'Reportes y Análisis', icon: 'query_stats', route: '/admin/reports' },
          { 
            label: 'Notificaciones', 
            icon: 'notifications', 
            route: '/admin/activity',
            count: () => this.notificationService.adminUnreadCount(),
            badge: () => this.notificationService.adminUnreadCount() > 0 ? { style: 'new' as const } : undefined
          },
          { label: 'Centro de Difusión', icon: 'campaign', route: '/admin/notifications' }
        ]
      },
      {
        title: 'Mantenimiento',
        items: [
          { label: 'Biblioteca Media', icon: 'photo_library', route: '/admin/media' },
          { 
            label: 'Infraestructura', 
            icon: 'dns', 
            route: '/admin/infrastructure' 
          },
          { 
            label: 'Auditoría Seg.', 
            icon: 'gpp_good', 
            route: '/admin/security',
            visible: () => this.authService.isSuperAdmin() 
          },
          { label: 'Auditoría Operativa', icon: 'analytics', route: '/admin/operational-audit' },
          { label: 'Ajustes', icon: 'settings_suggest', route: '/admin/settings' }
        ]
      },
      {
        title: 'Desarrollo',
        titleColor: '#7c3aed',
        badge: { text: 'DEV', style: 'dev' },
        visible: () => this.authService.isSuperAdmin(),
        items: [
          { 
            label: 'Dev Tools', 
            icon: 'code', 
            route: '/admin/dev-tools',
            color: '#7c3aed'
          }
        ]
      }
    ]
  };
}
