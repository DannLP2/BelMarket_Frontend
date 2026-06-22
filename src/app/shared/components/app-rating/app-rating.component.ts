import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center" [ngClass]="gapClass">
      <!-- Stars Container -->
      <div class="flex items-center">
        <span *ngFor="let star of [1, 2, 3, 4, 5]" 
              class="material-icons-outlined select-none"
              [ngClass]="[
                star <= rating ? 'text-amber-500 material-icons !font-normal' : 'text-gray-300 dark:text-gray-700',
                sizeClass
              ]">
          {{ star <= rating ? 'star' : 'star_outline' }}
        </span>
      </div>

      <!-- Count Badge -->
      <span *ngIf="showCount && reviewCount !== undefined" 
            class="font-bold text-muted whitespace-nowrap"
            [ngClass]="countTextClass">
        ({{ reviewCount }})
      </span>

      <!-- Numeric Rating (Optional, for detail view) -->
      <span *ngIf="showValue" 
            class="font-black text-main dark:text-white leading-none"
            [ngClass]="valueTextClass">
        {{ rating | number:'1.1-1' }}
      </span>
    </div>
  `
})
export class AppRatingComponent {
  @Input() rating: number = 0;
  @Input() reviewCount?: number;
  @Input() showCount: boolean = true;
  @Input() showValue: boolean = false;
  @Input() size: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' = 'sm';

  get sizeClass(): string {
    switch (this.size) {
      case 'xxs': return 'text-[0.5px]';
      case 'xs': return 'text-[10px]';
      case 'sm': return 'text-sm';
      case 'md': return 'text-lg';
      case 'lg': return 'text-2xl';
      default: return 'text-sm';
    }
  }

  get gapClass(): string {
    switch (this.size) {
      case 'xxs': return 'gap-0';
      case 'xs': return 'gap-0.5';
      case 'sm': return 'gap-1';
      case 'md': return 'gap-2';
      case 'lg': return 'gap-3';
      default: return 'gap-1';
    }
  }

  get countTextClass(): string {
    switch (this.size) {
      case 'xxs': return 'text-[8px] ml-0.5';
      case 'xs': return 'text-[9px] ml-0.5';
      case 'sm': return 'text-[11px] ml-1';
      case 'md': return 'text-sm ml-1.5';
      case 'lg': return 'text-base ml-2';
      default: return 'text-[11px]';
    }
  }

  get valueTextClass(): string {
    switch (this.size) {
      case 'xs': return 'text-[11px]';
      case 'sm': return 'text-sm';
      case 'md': return 'text-xl';
      case 'lg': return 'text-3xl';
      default: return 'text-sm';
    }
  }
}
