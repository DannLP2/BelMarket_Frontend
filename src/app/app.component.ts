import { Component, inject, effect } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { AppSettingsService } from './core/services/app-settings.service';
import { computed } from '@angular/core';
import { SeoService } from './core/services/seo.service';
import { PortalModule } from '@angular/cdk/portal';
import { AppPortalService } from './core/services/app-portal.service';

import { ToastComponent } from './shared/components/toast/toast.component';
import { ConfirmModalComponent } from './shared/components/confirm-modal/confirm-modal.component';
import { AuthTransitionComponent } from './core/components/auth-transition/auth-transition.component';
import { AdminOmniboxComponent } from './features/admin/components/admin-omnibox/admin-omnibox.component';
import { SupportModeBarComponent } from './core/components/support-mode-bar/support-mode-bar.component';
import { AppOfflineOverlayComponent } from './shared/components/app-offline-overlay/app-offline-overlay.component';
import { DashboardSelectorComponent } from './shared/components/dashboard-selector/dashboard-selector.component';
import { ProfileModalComponent } from './shared/components/profile-modal/profile-modal.component';
import { AppComparisonBarComponent } from './shared/components/app-comparison-bar/app-comparison-bar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent, ConfirmModalComponent, AuthTransitionComponent, SupportModeBarComponent, AdminOmniboxComponent, AppOfflineOverlayComponent, DashboardSelectorComponent, ProfileModalComponent, AppComparisonBarComponent, PortalModule],
  template: `
    <router-outlet></router-outlet>
    <app-confirm-modal />
    <app-toast />
    <app-auth-transition />
    <app-support-mode-bar />
    <!-- Omnibox rendered at root to escape any CSS stacking context from child layouts -->
    <app-admin-omnibox />
    <app-offline-overlay />
    <app-dashboard-selector />
    <app-profile-modal />
    <app-comparison-bar />
    
    <!-- Global Modal Portal Host: This ensures modals are rendered at the root level -->
    <ng-template [cdkPortalOutlet]="portalService.activePortal()"></ng-template>

    <!-- Global Overlay Portal Host: For floating action bars, toolbars, etc. -->
    <ng-template [cdkPortalOutlet]="portalService.activeOverlayPortal()"></ng-template>
  `,
  styles: []
})
export class AppComponent {
  private appSettingsService = inject(AppSettingsService);
  private themeService = inject(ThemeService);
  private seoService = inject(SeoService);
  public portalService = inject(AppPortalService);

  title = computed(() => this.appSettingsService.settings()?.storeName || 'BelMarket');

  constructor() {
    // Refresh settings from server on app load
    this.appSettingsService.getSettings().subscribe();

    // Reactively update SEO meta tags (title, description, og:*) whenever settings change.
    // This covers both the initial load and any live updates made from the Admin panel.
    effect(() => {
      const settings = this.appSettingsService.settings();
      if (settings) {
        this.seoService.updateSeoTags(settings);
      }
    });
  }
}
