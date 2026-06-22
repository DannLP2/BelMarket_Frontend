import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface MecatronicDashboard {
  id: number;
  productId: number;
  deviceSerial: string;
  apiKey: string;
  productName: string;
  productImageUrl: string;
  productSlug: string;
  isExternallyLinked?: boolean;
  variables: MecatronicVariable[];
}

export interface MecatronicVariable {
  id: number;
  key: string;
  label: string;
  unit: string;
  type: 'SENSOR' | 'ACTUATOR' | 'CONFIG';
  icon: string;
  lastValue: string;
  minValue?: number;
  maxValue?: number;
  history: { value: string; timestamp: string }[];
}

@Injectable({
  providedIn: 'root'
})
export class MecatronicService {
  private apiUrl = `${environment.apiUrl}/api/mecatronic`;

  constructor(private http: HttpClient) {}

  getDashboard(productId: number): Observable<MecatronicDashboard> {
    return this.http.get<MecatronicDashboard>(`${this.apiUrl}/dashboard/${productId}`);
  }

  sendAction(variableId: number, value: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/action/${variableId}?value=${value}`, {});
  }

  configureVariable(productId: number, variable: any): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/admin/configure/${productId}`, variable);
  }

  getMyDevices(q?: string, type?: string, status?: string): Observable<MecatronicDashboard[]> {
    let params: any = {};
    if (q) params.q = q;
    if (type) params.type = type;
    if (status) params.status = status;
    return this.http.get<MecatronicDashboard[]>(`${this.apiUrl}/my-devices`, { params });
  }

  bindDevice(productId: number, serial: string, pin: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/bind/${productId}`, { serial, pin });
  }

  bindExternalDevice(productId: number, serial: string, pin: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/bind-external/${productId}`, { serial, pin });
  }
}
