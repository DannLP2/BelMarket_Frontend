import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { NotificationService } from '../../../core/services/notification.service';
import { DeliveryStatsService } from '../../../core/services/delivery-stats.service';
import { NavigationConfig } from '../../../shared/models/navigation.model';
import { AppDashboardShellComponent, FooterShortcut } from '../../../shared/components/app-dashboard-shell/app-dashboard-shell.component';
import { FloatingSupportComponent } from '../../../shared/components/floating-support/floating-support.component';

@Component({
  selector: 'app-delivery-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, AppDashboardShellComponent, FloatingSupportComponent],
  template: `
    <app-dashboard-shell
      [brandTitle]="settings()?.storeName || 'BelMarket'"
      brandSubtitle="Despacho Central"
      [appInitials]="(settings()?.storeName || 'B').charAt(0).toUpperCase()"
      headerTitle="Panel de Delivery"
      notificationScope="DELIVERY"
      [showOmnibox]="false"
      [disableContentPadding]="isMapRoute()"
      [navConfig]="deliveryNavigationConfig"
      [footerShortcuts]="deliveryFooterShortcuts">
      
      <div class="flex flex-col h-full">
        <router-outlet></router-outlet>
      </div>
      
    </app-dashboard-shell>

    <!-- Floating support hub for delivery agents -->
    <app-floating-support mode="DELIVERY"></app-floating-support>
  `
})
export class DeliveryLayoutComponent {
  authService = inject(AuthService);
  appSettingsService = inject(AppSettingsService);
  notificationService = inject(NotificationService);
  deliveryStats = inject(DeliveryStatsService);
  router = inject(Router);
  
  settings = this.appSettingsService.settings;
  isMapRoute = signal(false);

  deliveryFooterShortcuts: FooterShortcut[] = [
    { label: 'General', icon: 'dashboard', route: '/delivery/dashboard' },
    { label: 'Entregas', icon: 'local_shipping', route: '/delivery/orders' },
    { label: 'Historial', icon: 'history', route: '/delivery/history' }
  ];

  constructor() {
    this.checkMapRoute();
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.checkMapRoute();
      }
    });
  }

  private checkMapRoute() {
    this.isMapRoute.set(this.router.url.includes('/delivery/orders'));
  }

  deliveryNavigationConfig: NavigationConfig = {
    groups: [
      {
        title: 'Principal',
        items: [
          { label: 'Dashboard', icon: 'dashboard', route: '/delivery/dashboard' },
          { 
            label: 'Notificaciones', 
            icon: 'notifications', 
            route: '/delivery/notifications',
            count: () => this.notificationService.deliveryUnreadCount(),
            badge: () => this.notificationService.deliveryUnreadCount() > 0 ? { style: 'new' as const } : undefined
          }
        ]
      },
      {
        title: 'Gestión Logística',
        items: [
          { 
            label: 'Mis Entregas (Mapa)', 
            icon: 'local_shipping', 
            route: '/delivery/orders',
            count: () => this.deliveryStats.availableOrdersCount()
          },
          { label: 'Historial', icon: 'history', route: '/delivery/history' }
        ]
      },
      {
        title: 'Mi Cuenta',
        items: [
          { label: 'Ajustes', icon: 'settings', route: '/delivery/settings' }
        ]
      }
    ]
  };
}
