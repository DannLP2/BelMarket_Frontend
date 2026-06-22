import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppNotification, NotificationCategory } from '../models/notification.model';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { GamificationService } from './gamification.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private gamificationService = inject(GamificationService);
  private apiUrl = `${environment.apiUrl}/api/notifications`;

  private notificationsSignal = signal<AppNotification[]>([]);
  private eventSource: EventSource | null = null;
  /** IDs already seen — used to detect new arrivals */
  private seenIds = new Set<number>();
  /** Skip toast on the very first load */
  private isFirstLoad = true;

  private catalogUpdateSignal = signal<{ reason: string; ts: number } | null>(null);
  private reservationUpdateSignal = signal<{ reason: string; ts: number } | null>(null);
  private supportUpdateSignal = signal<{ reason: string; ts: number } | null>(null);
  private iotUpdateSignal = signal<{ productId: number; reason: string; ts: number } | null>(null);
  private deviceListUpdateSignal = signal<{ userId: number; ts: number } | null>(null);
  private marketingUpdateSignal = signal<{ reason: string; ts: number } | null>(null);

  readonly notifications = this.notificationsSignal.asReadonly();
  readonly lastCatalogUpdate = this.catalogUpdateSignal.asReadonly();
  readonly lastReservationUpdate = this.reservationUpdateSignal.asReadonly();
  readonly lastSupportUpdate = this.supportUpdateSignal.asReadonly();
  readonly lastIotUpdate = this.iotUpdateSignal.asReadonly();
  readonly lastDeviceListUpdate = this.deviceListUpdateSignal.asReadonly();
  readonly lastMarketingUpdate = this.marketingUpdateSignal.asReadonly();

  /** 🛡️ Notifications strictly for the Admin Dashboard: Only Admin alerts and Global system messages */
  readonly adminNotifications = computed(() => 
    this.notifications().filter(n => n.scope === 'ADMIN_SHARED' || n.scope === 'GLOBAL')
  );

  /** 🛍️ Notifications strictly for the Client / Personal Storefront: Personal updates, Shared promos, and Global messages */
  readonly clientNotifications = computed(() => 
    this.notifications().filter(n => n.scope === 'PERSONAL' || n.scope === 'CLIENT_SHARED' || n.scope === 'GLOBAL')
  );

  readonly unreadCount = computed(() => this.notifications().filter(n => n.isRead === false).length);

  /** 🔔 Unread count specifically for Admin Panel */
  readonly adminUnreadCount = computed(() => this.adminNotifications().filter(n => n.isRead === false).length);

  /** 🔔 Unread count specifically for Client Storefront */
  readonly clientUnreadCount = computed(() => this.clientNotifications().filter(n => n.isRead === false).length);

  /** 🚚 Notifications for the Logistics / Delivery Panel: Logistics alerts and Global messages */
  readonly deliveryNotifications = computed(() => 
    this.notifications().filter(n => n.scope === 'DELIVERER_SHARED' || n.scope === 'GLOBAL')
  );

  /** 🔔 Unread count specifically for Delivery Panel */
  readonly deliveryUnreadCount = computed(() => this.deliveryNotifications().filter(n => n.isRead === false).length);

  /** 🤖 Notifications for the Mecatronic / IoT Panel: Personal IoT updates and Global messages */
  readonly mecatronicNotifications = computed(() => 
    this.notifications().filter(n => n.scope === 'PERSONAL' || (n.scope === 'GLOBAL' && n.category === NotificationCategory.IOT))
  );

  /** 🔔 Unread count specifically for Mecatronic Panel */
  readonly mecatronicUnreadCount = computed(() => this.mecatronicNotifications().filter(n => n.isRead === false).length);

  constructor() {
    effect(() => {
      if (this.authService.isLoggedIn()) {
        this.loadNotifications();
        this.startSse();
      } else {
        this.stopSse();
        this.notificationsSignal.set([]);
      }
    }, { allowSignalWrites: true });
  }

  startSse(): void {
    if (this.eventSource) return;

    const token = this.authService.getToken();
    if (!token) return;

    const url = `${this.apiUrl}/subscribe?token=${token}`;
    this.eventSource = new EventSource(url);

    this.eventSource.addEventListener('NOTIFICATION', (event: any) => {
      console.log('🔔 SSE Notification Received:', event.data);
      const notification: AppNotification = JSON.parse(event.data);
      
      this.notificationsSignal.update(notifs => {
        if (notifs.some(n => n.id === notification.id)) return notifs;
        return [notification, ...notifs];
      });

      if (notification.isRead === false) {
        const isAdminLogged = this.authService.isAdmin();

        // SEGMENTATION LOGIC:
        // 1. If notification is isAdminOnly, only show if user is admin.
        // 2. If notification is NOT isAdminOnly, show as personal client toast.
        
        const options = {
          title: notification.title,
          message: notification.description,
          icon: notification.icon,
          link: notification.link,
          category: notification.category || NotificationCategory.INFO
        };

        // SEGMENTATION LOGIC BY SCOPE & ENVIRONMENT:
        const url = this.router.url;
        const isInAdmin = url.includes('/admin');
        const isInDelivery = url.includes('/delivery');
        const isInStorefront = !isInAdmin && !isInDelivery;

        let shouldShowToast = false;
        let useAdminStyle = false;
        let useClientSound = true;

        if (notification.scope === 'ADMIN_SHARED') {
          shouldShowToast = isAdminLogged && isInAdmin;
          useAdminStyle = true;
          useClientSound = false;
        } else if (notification.scope === 'DELIVERER_SHARED') {
          shouldShowToast = isInDelivery;
          useAdminStyle = true;
          useClientSound = false;
          options.title = '🚚 ' + options.title;
        } else if (notification.scope === 'GLOBAL') {
          // Global shows everywhere, style depends on active environment
          shouldShowToast = true;
          useAdminStyle = isInAdmin || isInDelivery;
          useClientSound = !useAdminStyle;
        } else {
          // PERSONAL or CLIENT_SHARED - Strictly for Storefront users
          shouldShowToast = isInStorefront;
          useAdminStyle = false;
          useClientSound = true;
        }

        if (shouldShowToast) {
          if (useAdminStyle) {
            this.toastService.adminNotify(options);
            this.gamificationService.playAdminNotificationSound();
          } else {
            this.toastService.notify(options);
            if (useClientSound) {
              this.gamificationService.playClientNotificationSound();
            }
          }
        } else {
          console.log(`🔇 Notification [${notification.scope}] muted for current environment [${url}]`);
        }
      }
    });

    this.eventSource.addEventListener('READ_UPDATE', (event: any) => {
      console.log('📖 SSE Read Update:', event.data);
      const update = JSON.parse(event.data);
      this.notificationsSignal.update(notifs => 
        notifs.map(n => n.id === update.id ? { ...n, isRead: true, lastReadByName: update.lastReadByName } : n)
      );
    });

    this.eventSource.addEventListener('READ_ALL_UPDATE', (event: any) => {
      console.log('📖 SSE Read All Update:', event.data);
      const update = JSON.parse(event.data);
      this.notificationsSignal.update(notifs =>
        notifs.map(n => {
          // Match by scope array if provided, otherwise fallback to isAdminOnly legacy
          if (update.scopes && Array.isArray(update.scopes)) {
            return update.scopes.includes(n.scope) ? { ...n, isRead: true } : n;
          }
          // Legacy fallback
          const isTargetType = update.isAdminOnly ? n.isAdminOnly : !n.isAdminOnly;
          return isTargetType ? { ...n, isRead: true } : n;
        })
      );
    });

    this.eventSource.addEventListener('USER_UPDATE', (event: any) => {
      console.log('👤 SSE User Update Signal (Live Session Sync):', event.data);
      if (this.authService.isLoggedIn()) {
        this.authService.refreshSession().subscribe({
          next: (updatedProfile) => {
            console.log('🔄 Session synchronized in real-time (Silent Token Refresh)');
            this.toastService.info('💡 Tus permisos han sido actualizados.');
          },
          error: (err) => console.error('Error syncing profile via SSE:', err)
        });
      }
    });
    
    this.eventSource.addEventListener('CATALOG_UPDATE', (event: any) => {
      console.log('⚡ SSE Catalog Update Signal:', event.data);
      try {
        const update = JSON.parse(event.data);
        this.catalogUpdateSignal.set(update);
      } catch (e) {
        console.error('Error parsing CATALOG_UPDATE SSE:', e);
      }
    });

    this.eventSource.addEventListener('RESERVATION_UPDATE', (event: any) => {
      console.log('⚡ SSE Reservation Update Signal:', event.data);
      try {
        const update = JSON.parse(event.data);
        this.reservationUpdateSignal.set(update);
      } catch (e) {
        console.error('Error parsing RESERVATION_UPDATE SSE:', e);
      }
    });

    this.eventSource.addEventListener('SUPPORT_UPDATE', (event: any) => {
      console.log('⚡ SSE Support Update Signal:', event.data);
      try {
        const update = JSON.parse(event.data);
        this.supportUpdateSignal.set(update);
      } catch (e) {
        console.error('Error parsing SUPPORT_UPDATE SSE:', e);
      }
    });

    this.eventSource.addEventListener('IOT_UPDATE', (event: any) => {
      console.log('⚡ SSE Iot Update Signal:', event.data);
      try {
        const update = JSON.parse(event.data);
        this.iotUpdateSignal.set(update);
      } catch (e) {
        console.error('Error parsing IOT_UPDATE SSE:', e);
      }
    });

    this.eventSource.addEventListener('DEVICE_LIST_UPDATE', (event: any) => {
      console.log('⚡ SSE Device List Update Signal:', event.data);
      try {
        const update = JSON.parse(event.data);
        this.deviceListUpdateSignal.set(update);
      } catch (e) {
        console.error('Error parsing DEVICE_LIST_UPDATE SSE:', e);
      }
    });

    this.eventSource.addEventListener('MARKETING_UPDATE', (event: any) => {
      console.log('⚡ SSE Marketing Update Signal:', event.data);
      try {
        const update = JSON.parse(event.data);
        this.marketingUpdateSignal.set(update);
      } catch (e) {
        console.error('Error parsing MARKETING_UPDATE SSE:', e);
      }
    });

    this.eventSource.onerror = (err) => {
      console.error('SSE Error:', err);
      this.stopSse();
      // Reconnect after 5 seconds if still logged in
      setTimeout(() => {
        if (this.authService.isLoggedIn()) {
          this.startSse();
        }
      }, 5000);
    };
  }

  stopSse(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  loadNotifications(): void {
    if (!this.authService.isLoggedIn()) {
      this.notificationsSignal.set([]);
      this.seenIds.clear();
      this.isFirstLoad = true;
      this.stopSse();
      return;
    }
    this.http.get<AppNotification[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.notificationsSignal.set(data);
        // Seed seenIds for future filtering if needed, 
        // but SSE will now handle new arrivals directly.
        data.forEach(n => this.seenIds.add(n.id));
      },
      error: (err) => {
        console.error('Error loading notifications', err);
        if (err.status === 401) this.stopSse();
      }
    });
  }

  markAsRead(id: number): void {
    // Optimistic update
    this.notificationsSignal.update(notifs =>
      notifs.map(n => n.id === id ? { ...n, isRead: true } : n)
    );

    this.http.put(`${this.apiUrl}/${id}/read`, {}).subscribe({
      error: (err) => {
        console.error('Error marking notification as read', err);
        // If error, we might want to reload to sync state
        this.loadNotifications();
      }
    });
  }

  sendCartReminder(productName: string): void {
    this.http.post(`${this.apiUrl}/cart-reminder`, null, {
      params: { productName }
    }).subscribe({
      next: () => this.loadNotifications(),
      error: (err) => console.error('Error sending cart reminder', err)
    });
  }

  markAllAsRead(isAdminOnly?: boolean, scope?: string): void {
    const params: any = {};
    if (isAdminOnly !== undefined) {
      params.isAdminOnly = isAdminOnly;
    }
    if (scope !== undefined) {
      params.scope = scope;
    }

    this.http.put(`${this.apiUrl}/read-all`, {}, { params }).subscribe({
      next: () => this.loadNotifications(),
      error: (err) => console.error('Error marking all notifications as read', err)
    });
  }

  /**
   * Marks all Admin panel notifications as read.
   * Touches ADMIN_SHARED + GLOBAL (both appear in the admin dropdown).
   * Does NOT affect PERSONAL, CLIENT_SHARED, or DELIVERER_SHARED.
   */
  markAllAdminRead(): void {
    // Mark ADMIN_SHARED scope
    this.http.put(`${this.apiUrl}/read-all`, {}, { params: { isAdminOnly: true } }).subscribe({
      error: (err) => console.error('Error marking admin notifications as read', err)
    });
    // Mark GLOBAL scope (also shown in admin panel)
    this.http.put(`${this.apiUrl}/read-all`, {}, { params: { scope: 'GLOBAL' } }).subscribe({
      next: () => this.loadNotifications(),
      error: (err) => console.error('Error marking global notifications as read', err)
    });
    // Optimistic local update for instant UI feedback
    this.notificationsSignal.update(notifs =>
      notifs.map(n =>
        (n.scope === 'ADMIN_SHARED' || n.scope === 'GLOBAL') ? { ...n, isRead: true } : n
      )
    );
  }

  /**
   * Marks all Delivery panel notifications as read.
   * Touches DELIVERER_SHARED + GLOBAL.
   */
  markAllDeliveryRead(): void {
    // Mark DELIVERER_SHARED scope
    this.http.put(`${this.apiUrl}/read-all`, {}, { params: { scope: 'DELIVERER_SHARED' } }).subscribe({
      error: (err) => console.error('Error marking delivery notifications as read', err)
    });
    // Mark GLOBAL scope
    this.http.put(`${this.apiUrl}/read-all`, {}, { params: { scope: 'GLOBAL' } }).subscribe({
      next: () => this.loadNotifications(),
      error: (err) => console.error('Error marking global notifications as read', err)
    });
    // Optimistic local update
    this.notificationsSignal.update(notifs =>
      notifs.map(n =>
        (n.scope === 'DELIVERER_SHARED' || n.scope === 'GLOBAL') ? { ...n, isRead: true } : n
      )
    );
  }

  /**
   * Marks all Client panel notifications as read.
   * Touches PERSONAL + CLIENT_SHARED + GLOBAL.
   */
  markAllClientRead(): void {
    this.http.put(`${this.apiUrl}/read-all`, {}, { params: { isAdminOnly: false } }).subscribe({
      error: (err) => console.error('Error marking client notifications as read', err)
    });
    this.http.put(`${this.apiUrl}/read-all`, {}, { params: { scope: 'GLOBAL' } }).subscribe({
      next: () => this.loadNotifications(),
      error: (err) => console.error('Error marking global notifications as read', err)
    });
    this.notificationsSignal.update(notifs =>
      notifs.map(n =>
        (n.scope === 'PERSONAL' || n.scope === 'CLIENT_SHARED' || n.scope === 'GLOBAL') ? { ...n, isRead: true } : n
      )
    );
  }

  /**
   * Marks all Mecatronic panel notifications as read.
   * Touches PERSONAL + GLOBAL.
   */
  markAllMecatronicRead(): void {
    this.http.put(`${this.apiUrl}/read-all`, {}, { params: { scope: 'PERSONAL' } }).subscribe({
      error: (err) => console.error('Error marking personal notifications as read', err)
    });
    this.http.put(`${this.apiUrl}/read-all`, {}, { params: { scope: 'GLOBAL' } }).subscribe({
      next: () => this.loadNotifications(),
      error: (err) => console.error('Error marking global notifications as read', err)
    });
    this.notificationsSignal.update(notifs =>
      notifs.map(n =>
        (n.scope === 'PERSONAL' || n.scope === 'GLOBAL') ? { ...n, isRead: true } : n
      )
    );
  }
}
