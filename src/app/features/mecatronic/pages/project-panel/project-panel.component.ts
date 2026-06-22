import { Component, OnInit, OnDestroy, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { MecatronicService, MecatronicDashboard } from '../../services/mecatronic.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { NavigationConfig } from '../../../../shared/models/navigation.model';
import { AppDashboardShellComponent, FooterShortcut } from '../../../../shared/components/app-dashboard-shell/app-dashboard-shell.component';
import { Subscription, interval, startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-project-panel',
  standalone: true,
  imports: [CommonModule, AppDashboardShellComponent, RouterOutlet],
  template: `
    <app-dashboard-shell
      brandTitle="PROJECT"
      brandSubtitle="BelMarket IoT"
      appInitials="IoT"
      [headerTitle]="dashboard?.productName || 'Cargando...'"
      [headerSubtitle]="dashboard ? 'S/N: ' + dashboard.deviceSerial : ''"
      notificationScope="MECATRONIC"
      layoutClass="iot-mode"
      [showOmnibox]="false"
      [navConfig]="mecatronicNavigationConfig"
      [footerShortcuts]="mecatronicFooterShortcuts">
      
      <router-outlet></router-outlet>
      
    </app-dashboard-shell>
  `
})
export class ProjectPanelComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private mecatronicService = inject(MecatronicService);
  
  authService = inject(AuthService);
  themeService = inject(ThemeService);
  notificationService = inject(NotificationService);

  dashboard: MecatronicDashboard | null = null;
  private refreshSub?: Subscription;

  mecatronicFooterShortcuts: FooterShortcut[] = [
    { label: 'General', icon: 'dashboard', route: 'overview' },
    { label: 'Controles', icon: 'toggle_on', route: 'controls' },
    { label: 'Historial', icon: 'query_stats', route: 'history' }
  ];

  mecatronicNavigationConfig: NavigationConfig = {
    groups: [
      {
        title: 'Principal',
        items: [
          { label: 'Panel General', icon: 'dashboard', route: 'overview' }
        ]
      },
      {
        title: 'Control Físico',
        items: [
          { label: 'Actuadores (Relés)', icon: 'toggle_on', route: 'controls' }
        ]
      },
      {
        title: 'Inteligencia',
        items: [
          { label: 'Historial Sensor', icon: 'query_stats', route: 'history' },
          { label: 'Ajustes Placa', icon: 'settings_suggest', route: 'settings' },
          { 
            label: 'Notificaciones', 
            icon: 'notifications', 
            route: 'activity',
            count: () => this.notificationService.mecatronicUnreadCount(),
            badge: () => this.notificationService.mecatronicUnreadCount() > 0 ? { style: 'new' as const } : undefined
          }
        ]
      },
      {
        title: 'Sistema',
        items: [
          { label: 'Salir al Portal', icon: 'arrow_back', route: '/my-devices', color: '#f59e0b' }
        ]
      }
    ]
  };

  constructor() {
    effect(() => {
      const update = this.notificationService.lastIotUpdate();
      if (update && this.dashboard && update.productId === this.dashboard.productId) {
        this.refreshData();
      }
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) this.startPolling(id);
    });

    // Handle root redirect
    if (this.router.url.split('/').length === 3) {
      this.router.navigate(['overview'], { relativeTo: this.route });
    }
  }

  private startPolling(id: number) {
    this.refreshSub?.unsubscribe();
    this.refreshSub = interval(60000)
      .pipe(startWith(0), switchMap(() => this.mecatronicService.getDashboard(id)))
      .subscribe(data => { this.dashboard = data; });
  }

  private refreshData() {
    if (!this.dashboard) return;
    this.mecatronicService.getDashboard(this.dashboard.productId).subscribe(data => {
      this.dashboard = data;
    });
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }
}
