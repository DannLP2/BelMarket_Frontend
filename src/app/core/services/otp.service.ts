import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OtpService {
  private apiUrl = `${environment.apiUrl}/api/otp`;

  constructor(private http: HttpClient) {}

  sendOtp(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/send`, {});
  }

  verifyOtp(code: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/verify`, { code });
  }
}
