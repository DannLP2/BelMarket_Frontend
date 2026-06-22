import { Injectable, signal } from '@angular/core';
import { AdvertiserDto } from './banner.service';

@Injectable({
  providedIn: 'root'
})
export class AdConversionService {
  private pending = signal<Partial<AdvertiserDto> | null>(null);

  setPendingConversion(data: Partial<AdvertiserDto>) {
    this.pending.set(data);
  }

  getPendingConversion(): Partial<AdvertiserDto> | null {
    return this.pending();
  }

  clearPendingConversion() {
    this.pending.set(null);
  }
}
