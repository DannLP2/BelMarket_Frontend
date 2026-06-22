import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { SecurityLog, SecurityStats, DelivererAudit, UserAudit, ProductAudit } from '../models/security-log.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminSecurityService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/users/admin/security`;

  getLogs(params: any = {}): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/logs`, { params });
  }

  getStats(): Observable<SecurityStats> {
    return this.http.get<SecurityStats>(`${this.apiUrl}/stats`);
  }

  getDelivererAudit(): Observable<DelivererAudit[]> {
    return this.http.get<DelivererAudit[]>(`${this.apiUrl}/deliverers`);
  }

  getUserAudit(): Observable<UserAudit[]> {
    return this.http.get<UserAudit[]>(`${this.apiUrl}/customers`);
  }

  getProductAudit(): Observable<ProductAudit[]> {
    return this.http.get<ProductAudit[]>(`${this.apiUrl}/products`);
  }
}
