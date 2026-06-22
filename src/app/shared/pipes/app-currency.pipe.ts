import { Pipe, PipeTransform, inject } from '@angular/core';
import { CurrencyService } from '../../core/services/currency.service';

@Pipe({
  name: 'appCurrency',
  pure: false, // Debe ser falso para que se actualice si la moneda cambia o se carga en diferido
  standalone: true
})
export class AppCurrencyPipe implements PipeTransform {
  private currencyService = inject(CurrencyService);

  transform(value: number | undefined | null, part: 'full' | 'value' | 'symbol' = 'full'): string {
    if (value === null || value === undefined) return '';
    if (!this.currencyService.isReady()) {
      // Retorna placeholder mientras se carga o falla la API
      return 'Actualizando...';
    }

    if (part === 'value') {
      return this.currencyService.getFormattedValue(value);
    }
    if (part === 'symbol') {
      return this.currencyService.getCurrencyPrefix();
    }
    
    return this.currencyService.convertAndFormat(value);
  }
}
