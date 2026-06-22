import { Injectable, inject } from '@angular/core';
import { ProductService } from './product.service';
import { UserService } from './user.service';
import { ReservationService } from './reservation.service';
import { Observable, forkJoin, map, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface SearchResult {
  id: string | number;
  title: string;
  subtitle: string;
  type: 'product' | 'user' | 'reservation';
  icon: string;
  link: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminSearchService {
  private productService = inject(ProductService);
  private userService = inject(UserService);
  private reservationService = inject(ReservationService);

  search(query: string): Observable<SearchResult[]> {
    if (!query || query.trim().length < 2) return of([]);

    const q = query.toLowerCase().trim();

    // 1. Products (Backend Search)
    const productSearch$ = this.productService.searchProducts(q, undefined, undefined, undefined, undefined, 0, 5).pipe(
      map(resp => resp.content.map(p => ({
        id: p.id!,
        title: p.name,
        subtitle: `${p.brand || 'Marca N/A'} - $${p.price.toLocaleString()}`,
        type: 'product' as const,
        icon: 'inventory_2',
        link: `/admin/products`
      }))),
      catchError(() => of([]))
    );

    // 2. Users (Frontend Filter)
    const userSearch$ = this.userService.getAllUsers().pipe(
      map(users => users.filter(u => 
        u.name.toLowerCase().includes(q) || 
        u.email.toLowerCase().includes(q)
      ).slice(0, 5).map(u => ({
        id: u.id!,
        title: u.name,
        subtitle: u.email,
        type: 'user' as const,
        icon: 'person',
        link: `/admin/users`
      }))),
      catchError(() => of([]))
    );

    // 3. Reservations (Frontend Filter)
    const reservationSearch$ = this.reservationService.getAllReservationsAdmin().pipe(
      map(res => res.filter(r => 
        r.id?.toString().includes(q) || 
        r.customerName?.toLowerCase().includes(q) ||
        r.customerEmail?.toLowerCase().includes(q)
      ).slice(0, 5).map(r => ({
        id: r.id!,
        title: `Reserva #${r.id}`,
        subtitle: `${r.customerName || 'Cliente'} - Total: $${r.total.toLocaleString()} (${r.status})`,
        type: 'reservation' as const,
        icon: 'event_note',
        link: `/admin/reservations`
      }))),
      catchError(() => of([]))
    );

    return forkJoin([productSearch$, userSearch$, reservationSearch$]).pipe(
      map(([products, users, reservations]) => [...products, ...users, ...reservations])
    );
  }
}
