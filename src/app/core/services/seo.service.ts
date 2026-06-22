import { Injectable, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { AppSettings } from '../../models/app-settings.model';

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private titleService = inject(Title);
  private metaService = inject(Meta);

  updateSeoTags(settings: AppSettings) {
    if (!settings) return;

    if (settings.metaTitle) {
      this.titleService.setTitle(settings.metaTitle);
    } else if (settings.storeName) {
      this.titleService.setTitle(settings.storeName);
    }

    if (settings.metaDescription) {
      this.metaService.updateTag({ name: 'description', content: settings.metaDescription });
      this.metaService.updateTag({ property: 'og:description', content: settings.metaDescription });
    }

    if (settings.metaKeywords) {
      this.metaService.updateTag({ name: 'keywords', content: settings.metaKeywords });
    }

    if (settings.storeName) {
      this.metaService.updateTag({ property: 'og:title', content: settings.metaTitle || settings.storeName });
      this.metaService.updateTag({ property: 'og:site_name', content: settings.storeName });
    }

    // Default OG tags
    this.metaService.updateTag({ property: 'og:type', content: 'website' });
    if (settings.logoUrl) {
      this.metaService.updateTag({ property: 'og:image', content: settings.logoUrl });
    }
  }
}
