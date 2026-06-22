import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Address, AddressRequest } from '../../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AddressService {
  private apiUrl = `${environment.apiUrl}/api/users/addresses`;
  
  private _addresses = signal<Address[]>([]);
  public addresses = this._addresses.asReadonly();

  constructor(private http: HttpClient) {}

  loadAddresses(): void {
    this.getUserAddresses().subscribe({
      next: (data) => this._addresses.set(data)
    });
  }

  getUserAddresses(): Observable<Address[]> {
    return this.http.get<Address[]>(this.apiUrl).pipe(
      tap(data => this._addresses.set(data))
    );
  }

  addAddress(request: AddressRequest): Observable<Address> {
    return this.http.post<Address>(this.apiUrl, request).pipe(
      tap(() => this.loadAddresses())
    );
  }

  updateAddress(id: number, request: AddressRequest): Observable<Address> {
    return this.http.put<Address>(`${this.apiUrl}/${id}`, request).pipe(
      tap(() => this.loadAddresses())
    );
  }

  deleteAddress(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.loadAddresses())
    );
  }

  setDefault(id: number): Observable<Address> {
    return this.http.patch<Address>(`${this.apiUrl}/${id}/default`, {}).pipe(
      tap(() => this.loadAddresses())
    );
  }
}
