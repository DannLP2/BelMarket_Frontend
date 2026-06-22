import { Component, inject, computed, signal, ViewChild, OnInit, OnDestroy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { AppChatbotComponent } from '../app-chatbot/app-chatbot.component';

@Component({
  selector: 'app-floating-support',
  standalone: true,
  imports: [CommonModule, AppChatbotComponent],
  template: `
    <!-- Chatbot window (rendered globally, controlled by this hub) -->
    <app-chatbot #chatbot [mode]="mode"></app-chatbot>

    <!-- Bottom-right dock: [Scroll Top] [Support Hub] -->
    <div class="fixed bottom-6 right-6 z-[95] flex flex-row items-end gap-2 pointer-events-none">

      <!-- ── Premium Scroll to Top Button ── -->
      <button (click)="scrollToTop()"
              class="relative w-12 h-12 flex items-center justify-center rounded-full bg-white dark:bg-gray-900 text-primary-600 dark:text-primary-400 shadow-xl transition-all duration-500 hover:scale-110 active:scale-95 group overflow-hidden border border-slate-200 dark:border-white/10 pointer-events-auto"
              [class.hidden]="chatbot.isOpen()"
              [class.translate-y-20]="!showScrollTop()"
              [class.opacity-0]="!showScrollTop()"
              [class.pointer-events-none]="!showScrollTop()"
              title="Volver Arriba">
        
        <svg class="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-[3px]" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="transparent" 
                  class="stroke-gray-100/60 dark:stroke-gray-800/60" 
                  stroke-width="8"></circle>
          <circle cx="50" cy="50" r="46" fill="transparent" 
                  class="stroke-primary-500 dark:stroke-primary-400 transition-all duration-200"
                  stroke-width="8" stroke-linecap="round"
                  [attr.stroke-dasharray]="289.03"
                  [attr.stroke-dashoffset]="289.03 * (1 - scrollProgress() / 100)"></circle>
        </svg>

        <span class="material-icons-outlined text-xl relative z-10 transition-transform group-hover:-translate-y-1">expand_less</span>
      </button>

      <!-- ── FAB Support Hub ───────────────────────────────────── -->
      <div class="flex flex-col items-end gap-2 pointer-events-auto shadow-none"
           (mouseleave)="isHovered.set(false)"
           [class.hidden]="chatbot.isOpen()">

        <!-- Expanded action buttons (appear on hover) -->
        <div class="flex flex-col items-center gap-2 transition-all duration-300"
             [class.opacity-0]="!isHovered()"
             [class.opacity-100]="isHovered()"
             [class.pointer-events-none]="!isHovered()"
             [class.translate-y-2]="!isHovered()"
             [class.translate-y-0]="isHovered()">

          <!-- WhatsApp Button -->
          <a *ngIf="whatsappUrl()" [href]="whatsappUrl()" target="_blank"
             (click)="isHovered.set(false)"
             class="group flex items-center justify-center relative">
            <span class="absolute right-full mr-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap translate-x-2 group-hover:translate-x-0 pointer-events-none">
              ¡Chatea por WhatsApp!
            </span>
            <div class="relative w-[48px] h-[48px] flex items-center justify-center rounded-2xl bg-[#25D366] shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-110 active:scale-95 transition-all duration-300">
              <span class="absolute inset-0 rounded-2xl bg-[#25D366] animate-ping opacity-25"></span>
              <svg class="w-6 h-6 fill-white relative z-10" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
            </div>
          </a>

          <!-- AI Chatbot Button -->
          <button *ngIf="chatbotEnabled()" (click)="chatbot.toggleChat(); isHovered.set(false)"
                  class="group flex items-center justify-center relative">
            <span class="absolute right-full mr-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap translate-x-2 group-hover:translate-x-0 pointer-events-none">
              {{ chatbot.isOpen() ? 'Cerrar chat' : (mode === 'ADMIN' ? 'Mía Intelligence ✨' : mode === 'DELIVERY' ? 'Mía Logística 🚚' : 'Hablar con Mía ✨') }}
            </span>
            <div [class]="chatbot.isOpen()
                  ? 'bg-gray-700 dark:bg-gray-600 shadow-gray-900/30'
                  : (mode === 'ADMIN' ? 'bg-indigo-600 shadow-indigo-500/30 hover:shadow-indigo-500/50' : mode === 'DELIVERY' ? 'bg-emerald-600 shadow-emerald-500/30 hover:shadow-emerald-500/50' : 'bg-gradient-to-br from-primary-500 to-rose-500 shadow-primary-500/30 hover:shadow-primary-500/50')"
                 class="relative w-[48px] h-[48px] flex items-center justify-center rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all duration-300">
              <span class="material-icons-outlined text-white text-[24px] transition-transform duration-300"
                    [class.rotate-90]="chatbot.isOpen()">
                {{ chatbot.isOpen() ? 'close' : (mode === 'ADMIN' ? 'query_stats' : mode === 'DELIVERY' ? 'local_shipping' : 'smart_toy') }}
              </span>
            </div>
          </button>
        </div>

        <!-- Main trigger button (always visible) -->
        <button class="relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 active:scale-95 shadow-2xl overflow-visible z-10"
                [class]="isHovered() ? 'bg-gray-800 dark:bg-gray-700 shadow-gray-900/40' : 
                         (mode === 'ADMIN' ? 'bg-gradient-to-br from-indigo-700 to-blue-600 shadow-indigo-500/40' : 
                          mode === 'DELIVERY' ? 'bg-gradient-to-br from-emerald-700 to-teal-600 shadow-emerald-500/40' : 
                          'bg-gradient-to-br from-primary-600 to-rose-500 shadow-primary-500/40')"
                (mouseenter)="isHovered.set(true)"
                (click)="isHovered.set(!isHovered())">
          <span *ngIf="!isHovered()" 
                [class]="mode === 'ADMIN' ? 'bg-indigo-500' : mode === 'DELIVERY' ? 'bg-emerald-500' : 'bg-primary-500'"
                class="absolute inset-0 rounded-2xl animate-ping opacity-20"></span>
          <span class="material-icons-outlined text-white text-[28px] transition-all duration-300"
                [class.rotate-45]="isHovered()">
            {{ isHovered() ? 'close' : (mode === 'ADMIN' ? 'insights' : mode === 'DELIVERY' ? 'local_shipping' : 'support_agent') }}
          </span>
        </button>

      </div>
    </div>
  `,
  styles: [`
    :host { display: contents; }
  `]
})
export class FloatingSupportComponent implements OnInit, OnDestroy {
  private settingsService = inject(AppSettingsService);

  @Input() mode: 'CLIENT' | 'ADMIN' | 'DELIVERY' = 'CLIENT';

  isHovered = signal(false);
  showScrollTop = signal(false);
  scrollProgress = signal(0);

  @ViewChild('chatbot') chatbot!: AppChatbotComponent;

  // We bind the scroll handler
  private scrollHandler = this.onScroll.bind(this);

  ngOnInit() {
    // Listen in capture phase so we catch BOTH window scroll (Client) and inner container scroll (Admin dashboard)
    window.addEventListener('scroll', this.scrollHandler, true);
  }

  ngOnDestroy() {
    window.removeEventListener('scroll', this.scrollHandler, true);
  }

  onScroll(event: Event) {
    const target = event.target as HTMLElement | Document;
    
    let scrollTop = 0;
    let scrollHeight = 0;
    let clientHeight = 0;

    if (target === document || target === document.documentElement) {
      scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      scrollHeight = document.documentElement.scrollHeight;
      clientHeight = document.documentElement.clientHeight;
    } else {
      const el = target as HTMLElement;
      // Filter out small scrolling sections like chat boxes
      if (el.clientHeight < window.innerHeight * 0.4) return;
      scrollTop = el.scrollTop;
      scrollHeight = el.scrollHeight;
      clientHeight = el.clientHeight;
    }

    this.showScrollTop.set(scrollTop > 200);
    
    const height = scrollHeight - clientHeight;
    if (height > 0) {
      this.scrollProgress.set((scrollTop / height) * 100);
    } else {
      this.scrollProgress.set(0);
    }
  }

  scrollToTop() {
    // Scroll window (client mode)
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Scroll admin and other scroll containers if present
    const scrollContainers = document.querySelectorAll('.overflow-y-auto, .overflow-y-scroll');
    scrollContainers.forEach(container => {
      // only target main layout containers
      if (container.clientHeight > window.innerHeight * 0.5) {
        container.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  whatsappUrl = computed(() => {
    const number = this.settingsService.settings()?.whatsappNumber;
    if (!number) return null;
    const cleanNumber = number.replace(/\D/g, '');
    const fullNumber = cleanNumber.length === 10 ? `57${cleanNumber}` : cleanNumber;
    const storeName = this.settingsService.settings()?.storeName || 'BelMarket';
    return `https://wa.me/${fullNumber}?text=Hola,%20necesito%20soporte%20con%20mi%20cuenta%20${storeName}.`;
  });

  chatbotEnabled = computed(() => this.settingsService.settings()?.chatbotEnabled ?? false);
}
