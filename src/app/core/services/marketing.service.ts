import { Injectable, signal } from '@angular/core';
import { AdvertiserDto } from './banner.service';

@Injectable({
  providedIn: 'root'
})
export class MarketingService {
  showBrandModal = signal(false);
  selectedAdvertiser = signal<AdvertiserDto | null>(null);

  openBrandInfo(ad: AdvertiserDto) {
    this.selectedAdvertiser.set(ad);
    this.showBrandModal.set(true);
  }

  closeBrandInfo() {
    this.showBrandModal.set(false);
    setTimeout(() => {
        this.selectedAdvertiser.set(null);
    }, 300); // Wait for modal animation to finish
  }
}
