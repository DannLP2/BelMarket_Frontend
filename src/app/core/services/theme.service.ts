import { Injectable, signal, PLATFORM_ID, Inject, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AppSettingsService } from './app-settings.service';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private appSettingsService = inject(AppSettingsService);
  isDarkMode = signal<boolean>(false);
  
  private readonly STORAGE_KEYS = {
    THEME: 'theme'
  };

  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    if (this.isBrowser) {
      this.initTheme();
    }

    // Effect to auto-apply backgrounds when settings change
    effect(() => {
      const settings = this.appSettingsService.settings();
      if (settings && this.isBrowser) {
        this.applyBackground('light', settings.bgLightUrl);
        this.applyBackground('dark', settings.bgDarkUrl);
      }
    });
  }

  private initTheme() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEYS.THEME);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    this.isDarkMode.set(isDark);
    this.applyTheme();
  }

  toggleTheme() {
    this.isDarkMode.set(!this.isDarkMode());
    localStorage.setItem(this.STORAGE_KEYS.THEME, this.isDarkMode() ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme() {
    if (this.isDarkMode()) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  private applyBackground(mode: 'light' | 'dark', url: string | null | undefined) {
    const variableName = mode === 'light' ? '--bg-light-url' : '--bg-dark-url';
    const defaultValue = mode === 'light' ? "url('/recursos/Dia.webp')" : "url('/recursos/Noche.webp')";
    
    if (!url) {
      document.documentElement.style.setProperty(variableName, defaultValue);
      return;
    }

    // If it's a relative path starting with /logo or /assets, or absolute, ensure url() wrapping
    const finalUrl = url.startsWith('url') ? url : `url('${url}')`;
    document.documentElement.style.setProperty(variableName, finalUrl);
  }
}
