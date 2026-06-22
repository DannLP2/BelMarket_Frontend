import { Injectable, inject, signal, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class DeliveryStatsService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  private _availableOrdersCount = signal(0);

  readonly availableOrdersCount = this._availableOrdersCount.asReadonly();

  constructor() {
    // Load initial count when a delivery agent logs in
    effect(() => {
      if (this.authService.isDeliverer()) {
        this.loadAvailableCount();
      } else {
        this._availableOrdersCount.set(0);
      }
    });

    // Auto-refresh when a new reservation SSE event fires
    effect(() => {
      const update = this.notificationService.lastReservationUpdate();
      if (update && this.authService.isDeliverer()) {
        this.loadAvailableCount();
      }
    });
  }

  loadAvailableCount() {
    this.http.get<any[]>(`${environment.apiUrl}/api/reservations/delivery/available`).subscribe({
      next: (res) => this._availableOrdersCount.set(res.length),
      error: () => {} // Silently fail for badge counts
    });
  }

  refresh() {
    this.loadAvailableCount();
  }
}
