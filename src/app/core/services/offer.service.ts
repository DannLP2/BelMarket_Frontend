import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, tap } from 'rxjs';
import { Offer } from '../../models/offer.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OfferService {
  private apiUrl = `${environment.apiUrl}/api/offers`;

  private openModalSubject = new Subject<void>();
  openModal$ = this.openModalSubject.asObservable();
  
  activeOfferCount = signal(0);

  constructor(private http: HttpClient) {}

  openModal() {
    this.openModalSubject.next();
  }

  getAll(): Observable<Offer[]> {
    return this.http.get<Offer[]>(this.apiUrl);
  }

  create(offer: Partial<Offer>): Observable<Offer> {
    return this.http.post<Offer>(this.apiUrl, offer);
  }

  deactivate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getForProduct(productId: number): Observable<Offer> {
    return this.http.get<Offer>(`${this.apiUrl}/public/product/${productId}`);
  }

  getActiveOffers(): Observable<Offer[]> {
    return this.http.get<Offer[]>(`${this.apiUrl}/public/active`).pipe(
      tap(offers => this.activeOfferCount.set(offers ? offers.length : 0))
    );
  }
}
