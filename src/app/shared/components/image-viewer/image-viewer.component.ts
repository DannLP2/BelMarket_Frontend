import { Component, ElementRef, ViewChild, signal, computed, effect, inject, Renderer2, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-image-viewer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Custom Overlay Viewer (Replacing <dialog> for total control) -->
    <div *ngIf="isOpen()" 
         class="image-viewer-overlay" 
         [class.light-mode-viewer]="!themeService.isDarkMode()"
         [class.fullscreen-active]="isFullscreen()"
         (click)="onOverlayClick($event)">
      
      <!-- Top Toolbar -->
      <div class="viewer-header">
        <div class="flex items-center gap-4">
          <!-- Zoom Controls -->
          <div class="glass-pill zoom-controls">
            <button (click)="adjustZoom(-0.5)" class="tool-btn" title="Zoom Out (-)">
              <span class="material-icons-outlined text-sm">remove</span>
            </button>
            <div class="flex items-center gap-1 min-w-[70px] justify-center tabular-nums">
              <span class="material-icons-outlined text-xs opacity-60">zoom_in</span>
              <span>{{ (viewerScale() * 100) | number:'1.0-0' }}%</span>
            </div>
            <button (click)="adjustZoom(0.5)" class="tool-btn" title="Zoom In (+)">
              <span class="material-icons-outlined text-sm">add</span>
            </button>
          </div>

          <!-- Extra Tools -->
          <div class="glass-pill extra-tools">
            <button (click)="resetViewer()" class="tool-btn" title="Reset Vista (R)">
              <span class="material-icons-outlined text-sm">restart_alt</span>
            </button>
            <div class="divider"></div>
            <button (click)="toggleFullscreen()" class="tool-btn" [title]="isFullscreen() ? 'Salir de pantalla completa' : 'Pantalla Completa (F)'">
              <span class="material-icons-outlined text-sm">{{ isFullscreen() ? 'fullscreen_exit' : 'fullscreen' }}</span>
            </button>
            <div class="divider"></div>
            <button (click)="downloadImage()" class="tool-btn" title="Descargar Imagen">
              <span class="material-icons-outlined text-sm">download</span>
            </button>
          </div>
        </div>

        <button class="viewer-close-btn" (click)="close()" title="Cerrar (ESC)">
          <span class="material-icons-outlined">close</span>
        </button>
      </div>

      <!-- Navigation Arrows -->
      <ng-container *ngIf="images().length > 1">
        <button class="nav-arrow prev" (click)="prev(); $event.stopPropagation()" title="Anterior (←)">
          <span class="material-icons-outlined">chevron_left</span>
        </button>
        <button class="nav-arrow next" (click)="next(); $event.stopPropagation()" title="Siguiente (→)">
          <span class="material-icons-outlined">chevron_right</span>
        </button>
      </ng-container>

      <!-- Main Container -->
      <div #viewerContainer class="viewer-container" 
           (mousedown)="onMouseDown($event)"
           (mousemove)="onMouseMove($event)"
           (mouseup)="onMouseUp()"
           (mouseleave)="onMouseUp()"
           [class.cursor-grab]="viewerScale() > 1 && !isDragging()"
           [class.cursor-grabbing]="isDragging()">
        
        <div class="viewer-content" [style.transform]="viewerTransform()" [class.transition-all]="!isDragging()">
          <img *ngIf="currentImageUrl()" 
               [src]="currentImageUrl()" 
               class="viewer-image" 
               (click)="$event.stopPropagation()"
               draggable="false"
               (load)="onImageLoad()">
        </div>
      </div>

      <!-- Footer / Position Indicator -->
      <div class="viewer-footer">
        <div class="flex flex-col items-center gap-3">
          <div *ngIf="images().length > 1" class="glass-pill position-indicator">
            <span class="opacity-50">IMAGEN</span>
            <span class="font-black text-primary-500 mx-1">{{ currentIndex() + 1 }}</span>
            <span class="opacity-20 mx-1">/</span>
            <span class="opacity-50">{{ images().length }}</span>
          </div>
          <span class="viewer-hint">Zoom &bull; Arrastra &bull; Flechas para navegar &bull; ESC para cerrar</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .image-viewer-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100dvh;
      background: rgba(0, 0, 0, 0.98);
      backdrop-filter: blur(40px);
      z-index: 10000;
      display: flex;
      flex-direction: column;
      outline: none;
      user-select: none;
      animation: viewer-fade-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .light-mode-viewer {
      background: rgba(255, 255, 255, 0.98);
    }

    @keyframes viewer-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    /* Fullscreen Mode: SOLID & OPAQUE */
    .image-viewer-overlay:fullscreen,
    .image-viewer-overlay.fullscreen-active {
      width: 100vw !important;
      height: 100vh !important;
      background: #000000 !important;
      backdrop-filter: none !important;
    }
    
    .light-mode-viewer:fullscreen,
    .light-mode-viewer.fullscreen-active {
      background: #ffffff !important;
    }

    /* Glass Elements */
    .glass-pill {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 6px 14px;
      border-radius: 9999px;
      background: rgba(255,255,255,0.08);
      backdrop-filter: blur(25px);
      border: 1px solid rgba(255,255,255,0.1);
      color: rgba(255,255,255,0.9);
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s;
    }
    .light-mode-viewer .glass-pill {
      background: rgba(255,255,255,0.8);
      border: 1px solid rgba(0,0,0,0.05);
      color: #1e293b;
      box-shadow: 0 8px 30px rgba(0,0,0,0.05);
    }

    .tool-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
    }
    .tool-btn:hover {
      background: rgba(255,255,255,0.15);
      transform: scale(1.1);
    }
    .tool-btn:active { transform: scale(0.95); }
    .light-mode-viewer .tool-btn:hover {
      background: rgba(0,0,0,0.05);
    }

    .divider {
      width: 1px;
      height: 16px;
      background: rgba(255,255,255,0.1);
      margin: 0 4px;
    }
    .light-mode-viewer .divider { background: rgba(0,0,0,0.1); }

    .viewer-header {
      position: fixed;
      top: 0; left: 0; right: 0;
      padding: 32px 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 1000;
      background: linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, transparent 100%);
    }
    .light-mode-viewer .viewer-header {
      background: linear-gradient(to bottom, rgba(255,255,255,0.8) 0%, transparent 100%);
    }

    .viewer-close-btn {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: rgba(255,255,255,0.1);
      border: 1px solid rgba(255,255,255,0.1);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      backdrop-filter: blur(10px);
    }
    .light-mode-viewer .viewer-close-btn {
      background: rgba(255,255,255,0.8);
      border-color: rgba(0,0,0,0.05);
      color: #1e293b;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .viewer-close-btn:hover {
      background: #dc2626;
      border-color: #ef4444;
      transform: rotate(90deg) scale(1.1);
      box-shadow: 0 0 30px rgba(220, 38, 38, 0.6);
      color: white;
    }

    /* Navigation Arrows */
    .nav-arrow {
      position: fixed;
      top: 50%;
      transform: translateY(-50%);
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: rgba(255,255,255,0.05);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.1);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 500;
    }
    .nav-arrow:hover {
      background: #f97316;
      border-color: rgba(255,255,255,0.5);
      transform: translateY(-50%) scale(1.15);
      box-shadow: 0 0 40px rgba(249, 115, 22, 0.4);
    }
    .nav-arrow:active { transform: translateY(-50%) scale(0.9); }
    
    .nav-arrow.prev { left: 40px; }
    .nav-arrow.next { right: 40px; }
    
    .light-mode-viewer .nav-arrow {
      background: rgba(255,255,255,0.8);
      border-color: rgba(0,0,0,0.05);
      color: #1e293b;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    }
    .light-mode-viewer .nav-arrow:hover {
      background: #f97316;
      color: white;
    }

    .viewer-container {
      flex: 1;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      touch-action: none;
    }
    .viewer-image {
      max-width: 90vw;
      max-height: 85dvh;
      object-fit: contain;
      will-change: transform;
      user-select: none;
      -webkit-user-drag: none;
      filter: drop-shadow(0 20px 50px rgba(0,0,0,0.5));
    }
    .light-mode-viewer .viewer-image {
      filter: drop-shadow(0 15px 35px rgba(0,0,0,0.15));
    }

    .viewer-footer {
      position: fixed;
      bottom: 0; left: 0; right: 0;
      padding: 32px 24px;
      z-index: 100;
      background: linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 100%);
    }
    .light-mode-viewer .viewer-footer {
      background: linear-gradient(to top, rgba(255,255,255,0.8), transparent);
    }

    .viewer-hint {
      color: rgba(255,255,255,0.3);
      font-size: 8px;
      font-weight: 800;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      display: block;
      line-height: 1.6;
    }
    .light-mode-viewer .viewer-hint { color: #94a3b8; }

    .viewer-content {
      will-change: transform;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cursor-grab { cursor: grab; }
    .cursor-grabbing { cursor: grabbing; }

    @media (max-width: 768px) {
      .nav-arrow { width: 48px; height: 48px; }
      .nav-arrow.prev { left: 16px; }
      .nav-arrow.next { right: 16px; }
      .viewer-header { padding: 20px; }
    }
  `]
})
export class ImageViewerComponent implements OnDestroy {
  @ViewChild('viewerContainer') viewerContainer!: ElementRef<HTMLDivElement>;


  themeService = inject(ThemeService);
  renderer = inject(Renderer2);

  // State
  images = signal<string[]>([]);
  currentIndex = signal(0);
  viewerScale = signal(1);
  viewerTranslateX = signal(0);
  viewerTranslateY = signal(0);
  isDragging = signal(false);
  isOpen = signal(false);
  isFullscreen = signal(false);

  // Sync fullscreen state with browser events (e.g. user pressing ESC)
  private fsListener = this.renderer.listen('document', 'fullscreenchange', () => {
    this.isFullscreen.set(!!document.fullscreenElement);
  });

  // Private state
  private startDragX = 0;
  private startDragY = 0;
  private wheelListener?: () => void;

  protected currentImageUrl = computed(() => {
    const list = this.images();
    const idx = this.currentIndex();
    return list.length > 0 ? list[idx] : null;
  });

  protected viewerTransform = computed(() => {
    const s = this.viewerScale();
    const x = this.viewerTranslateX();
    const y = this.viewerTranslateY();
    return `translate3d(${x}px, ${y}px, 0) scale(${s})`;
  });

  private scrollLockEffect = effect(() => {
    if (this.isOpen()) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
  });

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (!this.isOpen()) return;

    switch (event.key) {
      case 'ArrowLeft': this.prev(); break;
      case 'ArrowRight': this.next(); break;
      case 'f':
      case 'F': this.toggleFullscreen(); break;
      case 'r':
      case 'R': this.resetViewer(); break;
      case '+': this.adjustZoom(0.5); break;
      case '-': this.adjustZoom(-0.5); break;
      case 'Escape': this.close(); break;
    }
  }

  open(images: string | string[], startIndex: number = 0) {
    this.images.set(Array.isArray(images) ? images : [images]);
    this.currentIndex.set(startIndex);
    this.resetViewer();
    this.isOpen.set(true);
    
    setTimeout(() => {
      this.attachWheelListener();
    }, 0);
  }

  close() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    this.isOpen.set(false);
    this.isFullscreen.set(false);
    this.cleanup();
    setTimeout(() => {
      this.images.set([]);
      this.currentIndex.set(0);
      this.resetViewer();
    }, 200);
  }

  next() {
    if (this.images().length <= 1) return;
    const nextIdx = (this.currentIndex() + 1) % this.images().length;
    this.currentIndex.set(nextIdx);
    this.resetViewer();
  }

  prev() {
    if (this.images().length <= 1) return;
    const len = this.images().length;
    const prevIdx = (this.currentIndex() - 1 + len) % len;
    this.currentIndex.set(prevIdx);
    this.resetViewer();
  }

  toggleFullscreen() {
    try {
      const elem = document.querySelector('.image-viewer-overlay');
      if (!elem) return;

      if (!document.fullscreenElement) {
        elem.requestFullscreen().catch(err => {
          console.error(`Error: ${err.message}`);
          // Fallback final
          document.documentElement.requestFullscreen();
        });
      } else {
        document.exitFullscreen();
      }
    } catch (e) {
      console.error('Fullscreen failed', e);
    }
  }

  async downloadImage() {
    const url = this.currentImageUrl();
    if (!url) return;

    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `belmarket-image-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      console.error('Download failed', e);
      window.open(url, '_blank');
    }
  }

  private cleanup() {
    if (this.wheelListener) {
      this.wheelListener();
      this.wheelListener = undefined;
    }
  }

  ngOnDestroy() {
    this.cleanup();
    if (this.fsListener) this.fsListener();
  }

  private attachWheelListener() {
    if (this.viewerContainer?.nativeElement) {
      this.cleanup();
      const el = this.viewerContainer.nativeElement;
      const handler = (e: WheelEvent) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.2 : 0.2;
        this.adjustZoom(delta);
      };
      el.addEventListener('wheel', handler, { passive: false });
      this.wheelListener = () => el.removeEventListener('wheel', handler);
    }
  }

  adjustZoom(delta: number) {
    const newScale = Math.max(1, Math.min(5, this.viewerScale() + delta));
    this.viewerScale.set(newScale);
    if (newScale === 1) {
      this.viewerTranslateX.set(0);
      this.viewerTranslateY.set(0);
    }
  }

  resetViewer() {
    this.viewerScale.set(1);
    this.viewerTranslateX.set(0);
    this.viewerTranslateY.set(0);
    this.isDragging.set(false);
  }

  onMouseDown(event: MouseEvent) {
    if (this.viewerScale() <= 1) return;
    this.isDragging.set(true);
    this.startDragX = event.clientX - this.viewerTranslateX();
    this.startDragY = event.clientY - this.viewerTranslateY();
    event.preventDefault();
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDragging()) return;
    this.viewerTranslateX.set(event.clientX - this.startDragX);
    this.viewerTranslateY.set(event.clientY - this.startDragY);
  }

  onMouseUp() {
    this.isDragging.set(false);
  }

  onOverlayClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  onImageLoad() {
    // Podríamos añadir lógica aquí
  }
}
