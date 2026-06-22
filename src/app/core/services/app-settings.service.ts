import { Injectable, inject, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { signal } from '@angular/core';
import { AppSettings } from '../../models/app-settings.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AppSettingsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/settings`;
  
  settings = signal<AppSettings | null>(this.loadFromCache());
  
  effectiveLogoUrl = computed(() => {
    const s = this.settings();
    return s?.logoUrl || s?.faviconUrl || '/favicon.ico';
  });

  constructor() {
    window.addEventListener('storage', (event) => {
      if (event.key === 'app_settings_cache' && event.newValue) {
        try {
          const newSettings = JSON.parse(event.newValue);
          this.settings.set(newSettings);
          this.updateFavicon(newSettings.faviconUrl);
        } catch (e) {
          console.error('Error parsing synced settings', e);
        }
      }
    });
  }

  private loadFromCache(): AppSettings | null {
    try {
      const cached = localStorage.getItem('app_settings_cache');
      return cached ? JSON.parse(cached) : null;
    } catch (e) {
      return null;
    }
  }

  getSettings(): Observable<AppSettings> {
    return this.http.get<AppSettings>(this.apiUrl).pipe(
      tap(s => {
        this.settings.set(s);
        localStorage.setItem('app_settings_cache', JSON.stringify(s));
        this.updateFavicon(s.faviconUrl);
      })
    );
  }

  updateSettings(settings: AppSettings): Observable<AppSettings> {
    return this.http.put<AppSettings>(`${this.apiUrl}/admin`, settings).pipe(
      tap(s => {
        this.settings.set(s);
        localStorage.setItem('app_settings_cache', JSON.stringify(s));
        // Disparar evento de storage manualmente para la misma pestaña si es necesario
        // Aunque localmente ya actualizamos el signal, esto asegura consistencia
        appSettingsCacheUpdated.next(s); 
        this.updateFavicon(s.faviconUrl);
      })
    );
  }

  uploadLogo(file: File): Observable<{url: string}> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{url: string}>(`${this.apiUrl}/admin/upload-logo`, formData);
  }

  uploadFavicon(file: File): Observable<{url: string}> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{url: string}>(`${this.apiUrl}/admin/upload-favicon`, formData);
  }

  uploadBackground(mode: 'light' | 'dark', file: File): Observable<{url: string}> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{url: string}>(`${this.apiUrl}/admin/upload-bg?mode=${mode}`, formData);
  }

  updateFavicon(url: string | null | undefined) {
    if (!url) return;
    let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = url;
  }
}

import { Subject } from 'rxjs';
export const appSettingsCacheUpdated = new Subject<AppSettings>();

