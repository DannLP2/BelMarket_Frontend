import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type BannerPlacement = 'HOME_CAROUSEL' | 'SIDEBAR' | 'PRODUCT_DETAIL' | 'CHECKOUT';
export type AdMetricType = 'IMPRESSION' | 'CLICK';

export interface AdvertiserDto {
  id?: number;
  name: string;
  contactEmail?: string;
  contactName?: string;
  phone?: string;
  logoUrl?: string;
  websiteUrl?: string;
  adImageUrl?: string;
  adTitle?: string;
  adDescription?: string;
  companyDescription?: string;
  redirectUrl?: string;
  buttonText?: string;
  adOrder?: number;
  viewsCount?: number;
  clicksCount?: number;
  active: boolean;
  placement?: string;
  durationMonths?: number;
  startDate?: string;
  endDate?: string;
}

export interface BannerDto {
  id?: number;
  imageUrl: string;
  title?: string;
  description?: string;
  buttonText?: string;
  linkUrl?: string;
  active: boolean;
  bannerOrder: number;
  placement: BannerPlacement;
  startDate?: string;
  endDate?: string;
  viewsCount?: number;
  clicksCount?: number;
}

@Injectable({
  providedIn: 'root'
})
export class BannerService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/banners`;

  // Public: only active
  getActiveBanners(): Observable<BannerDto[]> {
    return this.http.get<BannerDto[]>(this.apiUrl);
  }

  // Public: Placement-specific active banners
  getBannersByPlacement(placement: BannerPlacement): Observable<BannerDto[]> {
    return this.http.get<BannerDto[]>(`${this.apiUrl}/placement/${placement}`);
  }

  // Public: Track impression or click
  trackMetric(bannerId: number, type: AdMetricType): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${bannerId}/track?type=${type}`, {});
  }

  // Admin: all
  getAllBanners(): Observable<BannerDto[]> {
    return this.http.get<BannerDto[]>(`${this.apiUrl}/admin`);
  }

  createBanner(banner: BannerDto): Observable<BannerDto> {
    return this.http.post<BannerDto>(`${this.apiUrl}/admin`, banner);
  }

  updateBanner(id: number, banner: BannerDto): Observable<BannerDto> {
    return this.http.put<BannerDto>(`${this.apiUrl}/admin/${id}`, banner);
  }

  deleteBanner(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/${id}`);
  }

  toggleBannerStatus(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/admin/${id}/toggle`, {});
  }

  uploadImage(file: File): Observable<{url: string}> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{url: string}>(`${this.apiUrl}/admin/upload`, formData);
  }

  // Public Advertiser endpoints
  getActiveAdvertisersByPlacement(placement: string): Observable<AdvertiserDto[]> {
    return this.http.get<AdvertiserDto[]>(`${environment.apiUrl}/api/advertisers/active/placement/${placement}`);
  }
}
