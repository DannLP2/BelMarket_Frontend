import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupportService {
  private apiUrl = `${environment.apiUrl}/api/support`;

  constructor(private http: HttpClient) {}

  /**
   * Envía una solicitud de soporte al backend.
   */
  submitRequest(formData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }

  /**
   * Admin: Obtiene todas las solicitudes.
   */
  getAdminRequests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin`);
  }

  /**
   * Admin: Actualiza el estado de una solicitud.
   */
  updateStatus(id: number, status: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/admin/${id}/status`, { status });
  }

  /**
   * Admin: Elimina una solicitud.
   */
  deleteRequest(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/${id}`);
  }
}
