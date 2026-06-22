import { Injectable, inject, signal, effect, Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppSettingsService } from './app-settings.service';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private http = inject(HttpClient);
  private settingsService = inject(AppSettingsService);

  // Moneda actual (sea la global o la detectada en modo inteligente)
  currentCurrencyCode = signal<string>('COP');
  currentCurrencySymbol = signal<string>('$');
  
  // Tasa actual a aplicar (si es 1, no hay conversión)
  currentRate = signal<number>(1);
  
  baseCurrency = signal<string>('COP');
  readonly INTERNAL_BASE_CURRENCY = 'COP';

  public isReady = signal<boolean>(false);
  private injector = inject(Injector);

  constructor() {
    // 🎭 Unified Reactive Sync
    // This effect runs whenever Settings OR User changes
    effect(() => {
      const authService = this.injector.get(AuthService);
      
      const settings = this.settingsService.settings();
      const user = authService.currentUser();
      
      if (!settings) {
        console.log('⏳ [Currency] Waiting for settings...');
        return;
      }

      console.group('🔄 [Currency] Sync Triggered');
      console.log('⚙️ Settings:', settings.smartCurrencyEnabled ? 'Smart ON' : 'Smart OFF');
      console.log('👤 User:', user?.email || 'Guest');
      console.log('📍 User Location:', user?.location || 'Not set');

      this.loadCurrencyConfig(
        settings.storeCurrency || 'COP', 
        settings.storeCurrencySymbol || '$', 
        settings.smartCurrencyEnabled || false,
        user?.location
      );
      console.groupEnd();
    }, { allowSignalWrites: true });
  }

  private async loadCurrencyConfig(storeBase: string, storeSymbol: string, smartEnabled: boolean, userLocation?: string | null) {
      try {
          this.baseCurrency.set(storeBase);
          let targetCurrency = storeBase;
          let targetSymbol = storeSymbol;

          if (smartEnabled) {
              const cachedCurrency = localStorage.getItem('detectedCurrency');
              let rawLocation = userLocation || cachedCurrency || await this.fetchDetectedCurrency(storeBase);
              
              // Normalización inteligente (ej: EU -> EUR)
              targetCurrency = this.normalizeCurrencyCode(rawLocation);
              targetSymbol = this.getSymbolFor(targetCurrency);
              
              console.log(`🧠 [Currency] Smart Logic -> Input: ${rawLocation}, Normalized: ${targetCurrency} (via ${userLocation ? 'User Profile' : cachedCurrency ? 'Cache' : 'IP Detection'})`);
          } else {
              console.log(`🏠 [Currency] Static Logic -> Target: ${storeBase} (Store Base)`);
          }

          // Si la moneda destino es igual a nuestra referencia física en DB (COP), tasa es 1
          if (targetCurrency === this.INTERNAL_BASE_CURRENCY) {
              this.currentCurrencyCode.set(this.INTERNAL_BASE_CURRENCY);
              this.currentCurrencySymbol.set(this.getSymbolFor(this.INTERNAL_BASE_CURRENCY));
              this.currentRate.set(1);
          } else {
              // Cargar tasa de cambio desde COP (Referencia Interna) hasta la moneda destino
              const rate = await this.getExchangeRate(this.INTERNAL_BASE_CURRENCY, targetCurrency);
              this.currentCurrencyCode.set(targetCurrency);
              this.currentCurrencySymbol.set(targetSymbol);
              this.currentRate.set(rate);
          }
      } catch (e) {
          console.warn('Currency load failed, falling back to base', e);
          this.currentCurrencyCode.set(storeBase);
          this.currentCurrencySymbol.set(storeSymbol);
          this.currentRate.set(1);
      }
      this.isReady.set(true);
  }

  private normalizeCurrencyCode(code: string | null | undefined): string {
    if (!code) return this.INTERNAL_BASE_CURRENCY;
    const clean = code.trim().toUpperCase();
    
    // Mapeo de Alias Comunes
    const aliases: any = {
      'EU': 'EUR',
      'US': 'USD',
      'UK': 'GBP',
      'EN': 'GBP',
      'ES': 'EUR',
      'MX': 'MXN',
      'CO': 'COP',
      'CL': 'CLP',
      'AR': 'ARS',
      'BR': 'BRL'
    };

    return aliases[clean] || clean;
  }

  private async getExchangeRate(from: string, to: string): Promise<number> {
      try {
          const cacheKey = `exchangeRates_${from}`;
          const cachedStr = localStorage.getItem(cacheKey);
          let rates: any = null;

          if (cachedStr) {
              const cached = JSON.parse(cachedStr);
              if (Date.now() - cached.timestamp < 43200000) { // 12h
                  rates = cached.rates;
              }
          }

          if (!rates) {
              const data = await this.http.get<any>(`${environment.apiUrl}/api/public/currency/rates/${from}`).toPromise();
              rates = data.rates;
              localStorage.setItem(cacheKey, JSON.stringify({
                  timestamp: Date.now(),
                  rates: rates
              }));
          }

          // Si el código no existe en la API, devolvemos 1 para evitar errores pero mantenemos el símbolo
          if (!rates[to]) {
            console.warn(`[Currency] Rate for ${to} not found in API. Using 1:1.`);
            return 1;
          }

          return rates[to];
      } catch (e) {
          console.error('Rate fetch failed', e);
          return 1;
      }
  }

  private async fetchDetectedCurrency(fallback: string): Promise<string> {
      try {
         const response = await this.http.get<any>('https://ipapi.co/json/').toPromise();
         if (response && response.currency) {
             localStorage.setItem('detectedCurrency', response.currency);
             return response.currency;
         }
      } catch (e) {
          // Ignorar silenciosamente
      }
      return fallback;
  }

  private getSymbolFor(currency: string): string {
    const map: any = { 
      'USD': '$', 'COP': '$', 'EUR': '€', 'MXN': '$', 'GBP': '£',
      'BRL': 'R$', 'ARS': '$', 'CLP': '$', 'EU': '€', 'US': '$'
    };
    return map[currency] || '$';
  }

  /**
   * Devuelve solo el valor numérico formateado según la moneda actual
   */
  getFormattedValue(value: number): string {
    const code = this.currentCurrencyCode();
    let amount = parseFloat((value * this.currentRate()).toFixed(2));
    
    const isNoDecimal = ['COP', 'MXN', 'CLP'].includes(code);
    if (isNoDecimal) {
      amount = Math.round(amount);
    }
    
    const formatter = new Intl.NumberFormat('es-CO', {
       minimumFractionDigits: isNoDecimal ? 0 : 2,
       maximumFractionDigits: isNoDecimal ? 0 : 2,
    });
    
    return formatter.format(amount);
  }

  /**
   * Devuelve el prefijo de moneda actual (ej: 'COL $', 'US $')
   */
  getCurrencyPrefix(): string {
    const code = this.currentCurrencyCode();
    const symbol = this.currentCurrencySymbol();
    
    const prefixes: any = {
      'COP': 'COL',
      'MXN': 'MX',
      'USD': 'US',
      'EUR': 'EU',
      'GBP': 'UK',
      'BRL': 'BR',
      'ARS': 'AR',
      'CLP': 'CL'
    };
    const prefix = prefixes[code] || '';
    return `${prefix} ${symbol}`.trim();
  }

  /**
   * Recibe precio base y lo devuelve convertido en texto y símbolo con prefijo de país si aplica
   */
  convertAndFormat(value: number): string {
     return `${this.getCurrencyPrefix()} ${this.getFormattedValue(value)}`.trim();
  }
}
