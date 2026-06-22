import { Routes } from '@angular/router';
import { authGuard, adminGuard, delivererGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/client/layout/client-layout.component').then(m => m.ClientLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/products/pages/product-list/product-list.component').then(m => m.ProductListComponent)
      },
      {
        path: 'cart',
        canActivate: [authGuard],
        loadComponent: () => import('./features/reservations/pages/reservation-cart/reservation-cart.component').then(m => m.ReservationCartComponent)
      },
      {
        path: 'product/:slug',
        loadComponent: () => import('./features/products/pages/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
      },
      {
        path: 'product-id/:id',
        loadComponent: () => import('./features/products/pages/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
      },
      {
        path: 'product/history/:historyItemId',
        canActivate: [authGuard],
        loadComponent: () => import('./features/products/pages/product-history-detail/product-history-detail.component').then(m => m.ProductHistoryDetailComponent)
      },
      {
        path: 'my-reservations',
        canActivate: [authGuard],
        loadComponent: () => import('./features/reservations/pages/user-reservations/user-reservations.component').then(m => m.UserReservationsComponent)
      },
      {
        path: 'favorites',
        loadComponent: () => import('./features/client/pages/user-favorites/user-favorites.component').then(m => m.UserFavoritesComponent)
      },
      {
        path: 'notifications',
        canActivate: [authGuard],
        loadComponent: () => import('./features/client/pages/user-notifications/user-notifications.component').then(m => m.UserNotificationsComponent)
      },
      {
        path: 'auth/callback',
        loadComponent: () => import('./features/auth/pages/auth-callback/auth-callback.component').then(m => m.AuthCallbackComponent)
      },
      {
        path: 'help-center',
        loadComponent: () => import('./features/client/pages/help-center/help-center.component').then(m => m.HelpCenterComponent)
      },

      {
        path: 'my-devices',
        canActivate: [authGuard],
        loadComponent: () => import('./features/mecatronic/pages/my-devices/my-devices.component').then(m => m.MyMecatronicDevicesComponent)
      }
    ]
  },
  {
    path: 'mecatronic/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/mecatronic/pages/project-panel/project-panel.component').then(m => m.ProjectPanelComponent),
    children: [
      {
        path: 'overview',
        loadComponent: () => import('./features/mecatronic/pages/project-panel/views/overview/overview.component').then(m => m.ProjectOverviewComponent)
      },
      {
        path: 'controls',
        loadComponent: () => import('./features/mecatronic/pages/project-panel/views/controls/controls.component').then(m => m.ProjectControlsComponent)
      },
      {
        path: 'history',
        loadComponent: () => import('./features/mecatronic/pages/project-panel/views/history/history.component').then(m => m.ProjectHistoryComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/mecatronic/pages/project-panel/views/settings/settings.component').then(m => m.ProjectSettingsComponent)
      },
      {
        path: 'activity',
        loadComponent: () => import('./features/mecatronic/pages/mecatronic-inbox/mecatronic-inbox.component').then(m => m.MecatronicInboxComponent)
      },
      { path: '', redirectTo: 'overview', pathMatch: 'full' }
    ]
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/pages/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./features/admin/pages/admin-products/admin-products.component').then(m => m.AdminProductsComponent)
      },
      {
        path: 'reservations',
        loadComponent: () => import('./features/admin/pages/admin-reservations/admin-reservations.component').then(m => m.AdminReservationsComponent)
      },
      {
        path: 'users',
        loadComponent: () => 
          import('./features/admin/pages/admin-users/admin-users.component').then(m => m.AdminUsersComponent)
      },
      {
        path: 'offers',
        loadComponent: () =>
          import('./features/admin/pages/admin-offers/admin-offers.component').then(m => m.AdminOffersComponent)
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/admin/pages/admin-reports/admin-reports.component').then(m => m.AdminReportsComponent)
      },
      {
        path: 'media',
        loadComponent: () =>
          import('./features/admin/pages/admin-media/admin-media.component').then(m => m.AdminMediaComponent)
      },
      {
        path: 'banners',
        loadComponent: () =>
          import('./features/admin/pages/admin-banners/admin-banners.component').then(m => m.AdminBannersComponent)
      },
      {
        path: 'advertisers',
        loadComponent: () =>
          import('./features/admin/pages/admin-advertisers/admin-advertisers.component').then(m => m.AdminAdvertisersComponent)
      },
      {
        path: 'ad-requests',
        loadComponent: () =>
          import('./features/admin/pages/admin-ad-requests/admin-ad-requests.component').then(m => m.AdminAdRequestsComponent)
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/admin/pages/admin-notifications/admin-notifications.component').then(m => m.AdminNotificationsComponent)
      },
      {
        path: 'reviews',
        loadComponent: () =>
          import('./features/admin/pages/admin-reviews/admin-reviews.component').then(m => m.AdminReviewsComponent)
      },
      {
        path: 'support',
        loadComponent: () =>
          import('./features/admin/pages/admin-support/admin-support.component').then(m => m.AdminSupportComponent)
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/admin/pages/admin-settings/admin-settings.component').then(m => m.AdminSettingsComponent)
      },
      {
        path: 'infrastructure',
        loadComponent: () =>
          import('./features/admin/pages/admin-infrastructure/admin-infrastructure.component').then(m => m.AdminInfrastructureComponent)
      },
      {
        path: 'auditoria',
        redirectTo: 'reports',
        pathMatch: 'full'
      },
      {
        path: 'security',
        loadComponent: () =>
          import('./features/admin/pages/admin-security-audit/admin-security-audit.component').then(m => m.AdminSecurityAuditComponent)
      },
      {
        path: 'operational-audit',
        loadComponent: () =>
          import('./features/admin/pages/admin-operational-audit/admin-operational-audit.component').then(m => m.AdminOperationalAuditComponent)
      },
      {
        path: 'inventory-masters',
        loadComponent: () =>
          import('./features/admin/pages/admin-categories-brands/admin-categories-brands.component').then(m => m.AdminCategoriesBrandsComponent)
      },
      {
        path: 'dev-tools',
        loadComponent: () =>
          import('./features/admin/pages/admin-dev-tools/admin-dev-tools.component').then(m => m.AdminDevToolsComponent)
      },
      {
        path: 'activity',
        loadComponent: () =>
          import('./features/admin/pages/admin-inbox/admin-inbox.component').then(m => m.AdminInboxComponent)
      },
      {
        path: 'mecatronic/:id',
        loadComponent: () => import('./features/mecatronic/components/config/config.component').then(m => m.MecatronicConfigComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  {
    path: 'delivery',
    canActivate: [authGuard, delivererGuard],
    loadComponent: () => import('./features/delivery/layout/delivery-layout.component').then(m => m.DeliveryLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/delivery/pages/delivery-main-dashboard/delivery-main-dashboard.component').then(m => m.DeliveryMainDashboardComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/delivery/pages/delivery-dashboard/delivery-dashboard.component').then(m => m.DeliveryDashboardComponent)
      },
      {
        path: 'history',
        loadComponent: () => import('./features/delivery/pages/delivery-history/delivery-history.component').then(m => m.DeliveryHistoryComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/delivery/pages/delivery-notifications/delivery-notifications.component').then(m => m.DeliveryNotificationsComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/delivery/pages/delivery-settings/delivery-settings.component').then(m => m.DeliverySettingsComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '' }
];
