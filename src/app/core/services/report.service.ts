import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/reports`;

  downloadInventoryReport(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/inventory`, {
      responseType: 'blob'
    });
  }

  downloadMonthlySalesReport(month: number, year: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/sales`, {
      params: { month, year },
      responseType: 'blob'
    });
  }

  // Helper to trigger browser download
  saveFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
