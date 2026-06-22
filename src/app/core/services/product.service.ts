import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, Review, ReviewRequest } from '../../models/product.model';
import { ProductAudit } from '../../models/product-audit.model';
import { environment } from '../../../environments/environment';
import { SKIP_ERROR_TOAST } from '../interceptors/error.interceptor';

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${environment.apiUrl}/api/products`;

  constructor(private http: HttpClient) {}

  getProductAudits(): Observable<ProductAudit[]> {
    return this.http.get<ProductAudit[]>(`${this.apiUrl}/admin/audit`);
  }

  getPublicProducts(page: number = 0, size: number = 12): Observable<PageResponse<Product>> {
    return this.http.get<PageResponse<Product>>(`${this.apiUrl}/public?page=${page}&size=${size}`);
  }

  searchProducts(query?: string, category?: string, brand?: string, minPrice?: number, maxPrice?: number, page: number = 0, size: number = 12, minRating?: number, onlyOffers?: boolean, isMecatronic?: boolean): Observable<PageResponse<Product>> {
    let url = `${this.apiUrl}/public/search?page=${page}&size=${size}`;
    if (query) url += `&q=${query}`;
    if (category) url += `&category=${category}`;
    if (brand) url += `&brand=${brand}`;
    if (isMecatronic !== null && isMecatronic !== undefined) url += `&isMecatronic=${isMecatronic}`;
    if (minPrice !== null && minPrice !== undefined) url += `&minPrice=${minPrice}`;
    if (maxPrice !== null && maxPrice !== undefined) url += `&maxPrice=${maxPrice}`;
    if (minRating !== null && minRating !== undefined) url += `&minRating=${minRating}`;
    if (onlyOffers) url += `&onlyOffers=true`;
    return this.http.get<PageResponse<Product>>(url);
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/public/categories`);
  }

  getBrands(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/public/brands`);
  }

  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/public/slug/${slug}`, {
      context: new HttpContext().set(SKIP_ERROR_TOAST, true)
    });
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/public/${id}`, {
      context: new HttpContext().set(SKIP_ERROR_TOAST, true)
    });
  }

  getRelatedProducts(id: number, limit: number = 4): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/public/${id}/related?limit=${limit}`);
  }

  createProduct(product: Partial<Product>, mainImage: File, technicalManuals: File[] = []): Observable<Product> {
    const formData = new FormData();
    formData.append('product', new Blob([JSON.stringify(product)], { type: 'application/json' }));
    formData.append('mainImage', mainImage);
    technicalManuals.forEach(file => {
      formData.append('technicalManuals', file);
    });
    return this.http.post<Product>(`${this.apiUrl}/admin`, formData);
  }

  updateProduct(id: number, product: Partial<Product>, mainImage?: File, gallery: File[] = [], technicalManuals: File[] = []): Observable<Product> {
    const formData = new FormData();
    formData.append('product', new Blob([JSON.stringify(product)], { type: 'application/json' }));
    if (mainImage) {
      formData.append('mainImage', mainImage);
    }
    gallery.forEach(file => {
      formData.append('gallery', file);
    });
    technicalManuals.forEach(file => {
      formData.append('technicalManuals', file);
    });
    return this.http.put<Product>(`${this.apiUrl}/admin/${id}`, formData);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/${id}`);
  }

  getReviews(productId: number, page: number = 0, size: number = 10): Observable<PageResponse<Review>> {
    return this.http.get<PageResponse<Review>>(`${this.apiUrl}/${productId}/reviews?page=${page}&size=${size}`);
  }

  getMyReview(productId: number): Observable<Review | null> {
    return this.http.get<Review | null>(`${this.apiUrl}/${productId}/reviews/my`);
  }

  addOrUpdateReview(productId: number, request: ReviewRequest): Observable<Review> {
    return this.http.post<Review>(`${this.apiUrl}/${productId}/reviews`, request);
  }

  deleteReview(productId: number, reviewId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${productId}/reviews/${reviewId}`);
  }

  getPendingReviews(page: number = 0, size: number = 50): Observable<PageResponse<Review>> {
    // Uses any productId=0 as a placeholder; backend ignores it for global pending list
    return this.http.get<PageResponse<Review>>(`${this.apiUrl}/0/reviews/admin/pending?page=${page}&size=${size}`);
  }

  moderateReview(productId: number, reviewId: number, status: 'APPROVED' | 'REJECTED'): Observable<Review> {
    return this.http.patch<Review>(`${this.apiUrl}/${productId}/reviews/${reviewId}/moderate?status=${status}`, {});
  }

  getReviewStats(): Observable<ReviewStats> {
    return this.http.get<ReviewStats>(`${this.apiUrl}/0/reviews/admin/stats`);
  }
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  pendingReviews: number;
  ratingDistribution: { [key: number]: number };
}
