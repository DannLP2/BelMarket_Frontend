import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NotificationCategory } from '../models/notification.model';

export interface MassNotificationRequest {
  title: string;
  description: string;
  icon: string;
  sendEmail: boolean;
  category: NotificationCategory;
  userIds?: number[];
  link?: string;
  isAdminOnly?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AdminNotificationService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/notifications/admin/mass`;

  sendMassNotification(request: MassNotificationRequest): Observable<void> {
    return this.http.post<void>(this.apiUrl, request);
  }
}
