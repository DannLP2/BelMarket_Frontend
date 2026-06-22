import { Injectable, inject, signal, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class AdminStatsService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  private _pendingReservationsCount = signal(0);
  private _pendingSupportCount = signal(0);
  private _pendingAdRequestsCount = signal(0);

  readonly pendingReservationsCount = this._pendingReservationsCount.asReadonly();
  readonly pendingSupportCount = this._pendingSupportCount.asReadonly();
  readonly pendingAdRequestsCount = this._pendingAdRequestsCount.asReadonly();

  constructor() {
    // Load initial counts when admin logs in
    effect(() => {
      if (this.authService.isAdmin()) {
        this.loadAllCounts();
      } else {
        this._pendingReservationsCount.set(0);
        this._pendingSupportCount.set(0);
        this._pendingAdRequestsCount.set(0);
      }
    });

    // Auto-refresh reservations count via SSE
    effect(() => {
      const update = this.notificationService.lastReservationUpdate();
      if (update && this.authService.isAdmin()) {
        this.loadReservationsCount();
      }
    });

    // Auto-refresh support count via SSE
    effect(() => {
      const update = this.notificationService.lastSupportUpdate();
      if (update && this.authService.isAdmin()) {
        this.loadSupportCount();
      }
    });
  }

  loadAllCounts() {
    this.loadReservationsCount();
    this.loadSupportCount();
    this.loadAdRequestsCount();
  }

  private loadReservationsCount() {
    this.http.get<any[]>(`${environment.apiUrl}/api/reservations/admin`).subscribe({
      next: (res) => {
        const pending = res.filter(r => r.status === 'PENDING').length;
        this._pendingReservationsCount.set(pending);
      },
      error: () => {} // Silently fail for badge counts
    });
  }

  private loadSupportCount() {
    this.http.get<any[]>(`${environment.apiUrl}/api/support/admin`).subscribe({
      next: (res) => {
        const pending = res.filter(r => r.status === 'PENDING').length;
        this._pendingSupportCount.set(pending);
      },
      error: () => {}
    });
  }

  private loadAdRequestsCount() {
    this.http.get<any[]>(`${environment.apiUrl}/api/ad-requests/admin`).subscribe({
      next: (res) => {
        const pending = res.filter(r => r.status === 'PENDING').length;
        this._pendingAdRequestsCount.set(pending);
      },
      error: () => {}
    });
  }

  /** Call after completing actions that affect counts */
  refresh() {
    this.loadAllCounts();
  }
}
