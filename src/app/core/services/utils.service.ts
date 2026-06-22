import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {
  resolveImageUrl(url: string | undefined | null): string {
    if (!url) return environment.fallbackImageUrl || 'assets/images/placeholder.png';
    if (url.startsWith('http')) return url;
    if (url.startsWith('assets/')) return url;
    
    const baseUrl = environment.apiUrl;
    const path = url.startsWith('/') ? url : `/${url}`;
    
    if (!path.includes('uploads') && path.split('/').filter(p => !!p).length === 1) {
      return `${baseUrl}/products/images${path}`;
    }
    
    return `${baseUrl}${path}`;
  }

  resolveThumbnailUrl(url: string | undefined | null, width: number = 400, height: number = 400): string {
    const original = this.resolveImageUrl(url);
    if (!original.includes('cloudinary.com')) return original;

    const transformation = `w_${width},h_${height},c_fill,g_auto,f_auto,q_auto`;
    return original.replace('/upload/', `/upload/${transformation}/`);
  }

  resolvePdfThumbnail(url: string | undefined | null, width: number = 400): string {
    let original = this.resolveImageUrl(url);
    if (!original.includes('cloudinary.com')) {
      // Return a base64 encoded SVG document icon instead of a broken image path
      return 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTRhM2I4IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTE0IDJoLTZjLTEuMSAwLTIgLjktMiAydjE2YzAgMS4xLjkgMiAyIDJoMTJjMS4xIDAgMi0uOSAyLTJWOGwtNi02eiIvPjxwb2x5Z29uIHBvaW50cz0iMTQgMiAxNCA4IDIwIDgiLz48bGluZSB4MT0iMTYiIHkxPSIxMyIgeDI9IjgiIHkyPSIxMyIvPjxsaW5lIHgxPSIxNiIgeTE9IjE3IiB4Mj0iOCIgeTI9IjE3Ii8+PGxpbmUgeDE9IjEwIiB5MT0iOSIgeDI9IjgiIHkyPSI5Ii8+PC9zdmc+';
    }

    // Cloudinary magic: cambiar extensión a .png y añadir transformación de ancho
    // Esto genera una imagen de la primera página del PDF
    const base = original.split('?')[0].replace(/\.pdf$/i, '.png');
    const transformation = `w_${width},c_scale,f_auto,q_auto`;
    return base.replace('/upload/', `/upload/${transformation}/`);
  }

  getWhatsAppUrl(phone?: string): string {
    const baseUrl = environment.whatsappBaseUrl;
    const number = phone || environment.whatsappNumber;
    return `${baseUrl}${number}`;
  }

  scrollToElement(elementId: string): void {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
    }
  }
}
