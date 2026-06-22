import { Component, OnInit, inject, signal, Input, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { AdvertiserDto, BannerService } from '../../../core/services/banner.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AppButtonComponent } from '../app-button/app-button.component';
import { MarketingService } from '../../../core/services/marketing.service';

@Component({
  selector: 'app-external-ads',
  standalone: true,
  imports: [CommonModule, AppButtonComponent],
  template: `
    <div *ngIf="ads().length > 0" class="w-full mb-12 animate-fade-in px-4 md:px-0">
       <div class="flex items-center gap-4 mb-8">
          <div class="h-px bg-slate-200 dark:bg-gray-800 flex-1"></div>
          <p class="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 text-center">Espacio Patrocinado</p>
          <div class="h-px bg-slate-200 dark:bg-gray-800 flex-1"></div>
       </div>

        <div class="grid gap-3 sm:gap-6 md:gap-10 pointer-events-auto transition-all duration-500"
             [ngClass]="{
               'grid-cols-1': ads().length === 1,
               'grid-cols-2': ads().length === 2,
               'grid-cols-3': ads().length >= 3
             }">
           <div *ngFor="let ad of ads()" class="w-full group/ad relative animate-fade-in">
             <div class="relative h-full flex flex-col">
               <a [href]="ad.redirectUrl || 'javascript:void(0)'" 
                  [target]="isExternalLink(ad.redirectUrl) ? '_blank' : '_self'"
                  (click)="handleClick($event, ad)"
                  class="group block relative w-full rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700 bg-gray-100 dark:bg-gray-900 focus:outline-none focus:ring-4 focus:ring-primary-500/20 active:scale-95 border border-slate-200/50 dark:border-white/5"
                  [ngClass]="{
                    'h-[225px] sm:h-[285px] md:h-[365px]': ads().length === 1,
                    'h-[162px] sm:h-[225px] md:h-[305px]': ads().length === 2,
                    'h-[130px] sm:h-[195px] md:h-[260px]': ads().length >= 3
                  }">
                  
                  <!-- Main Ad Img -->
                  <img *ngIf="ad.adImageUrl" [src]="ad.adImageUrl" class="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-[1.05]">
                  
                  <!-- Overlay Gradients -->
                  <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent"></div>
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
   
                  <!-- Copy & CTA Bottom -->
                  <div class="absolute bottom-3 left-3 right-3 md:bottom-6 md:left-6 md:right-6 text-white flex flex-col items-start"
                       [class.gap-1]="ads().length >= 3"
                       [class.gap-2]="ads().length === 2"
                       [class.gap-4]="ads().length === 1">
                     <h4 class="font-black leading-tight italic drop-shadow-2xl line-clamp-2 pr-2"
                         [ngClass]="{
                           'text-lg sm:text-2xl md:text-3xl': ads().length === 1,
                           'text-sm sm:text-base md:text-xl': ads().length === 2,
                           'text-[10px] sm:text-xs md:text-lg': ads().length >= 3
                         }">
                        {{ ad.adTitle || 'Promoción Especial' }}
                     </h4>
                     
                     <div class="inline-flex items-center rounded-full bg-white text-slate-900 font-black uppercase tracking-widest shadow-xl group-hover:bg-primary-500 group-hover:text-white transition-all duration-300 transform group-hover:translate-x-1"
                          [ngClass]="{
                            'px-6 py-3 text-[10px]': ads().length === 1,
                            'px-4 py-2 text-[8px]': ads().length === 2,
                            'px-2 py-1 text-[7px]': ads().length >= 3
                          }">
                        {{ ad.buttonText || 'Ver Más' }}
                        <span class="material-icons-outlined group-hover:translate-x-1 transition-transform ml-1"
                              [ngClass]="ads().length >= 3 ? 'text-[8px]' : 'text-xs'">arrow_forward</span>
                     </div>
                  </div>
               </a>
   
               <!-- Brand Floating Info (Optimized for space) -->
               <button (click)="openBrandModal($event, ad)" 
                       class="absolute top-2 left-2 md:top-5 md:left-5 flex items-center bg-black/40 backdrop-blur-2xl rounded-xl md:rounded-2xl border border-white/10 hover:bg-black/70 hover:border-white/30 shadow-lg transition-all z-20 group/brand focus:outline-none"
                       [ngClass]="{
                         'pl-2 pr-4 py-2 gap-3': ads().length === 1,
                         'pl-1.5 pr-3 py-1.5 gap-2': ads().length === 2,
                         'pl-1 pr-2 py-1 gap-1.5': ads().length >= 3
                       }">
                 <div class="relative">
                   <div *ngIf="ad.logoUrl" class="rounded-lg md:rounded-xl bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-lg p-0.5 md:p-1"
                        [ngClass]="ads().length >= 3 ? 'w-5 h-5' : 'w-6 h-6 md:w-8 md:h-8'">
                     <img [src]="ad.logoUrl" class="w-full h-full object-contain">
                   </div>
                   <div *ngIf="!ad.logoUrl" class="rounded-lg md:rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-lg"
                        [ngClass]="ads().length >= 3 ? 'w-5 h-5' : 'w-6 h-6 md:w-8 md:h-8'">
                     <span class="material-icons-outlined" [ngClass]="ads().length >= 3 ? 'text-[8px]' : 'text-[10px] md:text-sm'">business</span>
                   </div>
                   <!-- Verified Dot -->
                   <div class="absolute -top-0.5 -right-0.5 rounded-full border border-slate-950 shadow-sm animate-pulse bg-emerald-500"
                        [ngClass]="ads().length >= 3 ? 'w-1.5 h-1.5' : 'w-2 h-2 md:w-2.5 md:h-2.5'"></div>
                 </div>
                 
                 <div class="flex flex-col items-start leading-[1.1] pr-1">
                   <span class="font-black text-white uppercase tracking-widest truncate max-w-[40px] sm:max-w-none"
                         [ngClass]="ads().length >= 3 ? 'text-[6px]' : 'text-[7px] md:text-[9px]'">{{ ad.name }}</span>
                   <span *ngIf="ads().length < 3" class="text-[6px] md:text-[7px] font-bold text-primary-400 uppercase tracking-widest mt-0.5 group-hover/brand:text-white transition-colors">Perfil</span>
                 </div>

                 <div *ngIf="ads().length < 3" class="w-4 h-4 md:w-5 md:h-5 rounded-lg bg-white/5 flex items-center justify-center group-hover/brand:bg-primary-500 group-hover/brand:text-white transition-all shrink-0">
                    <span class="material-icons-outlined text-[8px] md:text-[10px] text-white/70 group-hover/brand:text-white">info</span>
                 </div>
               </button>
             </div>
           </div>
        </div>
     </div>
  `,

  styles: [`
    :host { display: block; }
  `]
})
export class AppExternalAdsComponent implements OnInit {
  @Input() placement: 'PRODUCT_LIST' | 'PRODUCT_DETAIL' | 'CHECKOUT' = 'PRODUCT_DETAIL';

  private http = inject(HttpClient);
  private bannerService = inject(BannerService);
  private notificationService = inject(NotificationService);
  private marketingService = inject(MarketingService);

  ads = signal<AdvertiserDto[]>([]);

  constructor() {
    effect(() => {
      const update = this.notificationService.lastMarketingUpdate();
      if (update) {
        this.loadAds();
      }
    });
  }

  ngOnInit() {
    this.loadAds();
  }

  loadAds() {
    this.bannerService.getActiveAdvertisersByPlacement(this.placement).subscribe({
      next: (data) => {
        const configuredAds = data.filter(ad => ad.adImageUrl || ad.adTitle).slice(0, 3);
        this.ads.set(configuredAds);

        setTimeout(() => {
          configuredAds.forEach(ad => {
            if (ad.id) {
              this.http.post(`${environment.apiUrl}/api/advertisers/${ad.id}/track?type=IMPRESSION`, {}).subscribe();
            }
          });
        }, 1500);
      }
    });
  }

  isExternalLink(url?: string): boolean {
    if (!url) return false;
    return url.startsWith('http://') || url.startsWith('https://');
  }

  handleClick(event: Event, ad: AdvertiserDto) {
    if (!ad.redirectUrl) {
      event.preventDefault();
      return;
    }
    if (ad.id) {
      this.http.post(`${environment.apiUrl}/api/advertisers/${ad.id}/track?type=CLICK`, {}).subscribe();
    }
  }

  openBrandModal(event: Event, ad: AdvertiserDto) {
    event.preventDefault();
    event.stopPropagation();
    this.marketingService.openBrandInfo(ad);
  }
}
