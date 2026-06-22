import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppCurrencyPipe } from '../../pipes/app-currency.pipe';

@Component({
  selector: 'app-price',
  standalone: true,
  imports: [CommonModule, AppCurrencyPipe],
  template: `
    <div class="flex flex-col relative" [ngClass]="containerClass + ' ' + customClass">
      <!-- Original Price (Crossed out) -->
      <span *ngIf="originalValue && originalValue > value" 
            class="absolute font-bold text-gray-400 line-through opacity-60 whitespace-nowrap"
            [ngClass]="originalPriceClass">
        <span class="text-[7px] uppercase tracking-tighter mr-0.5 line-none no-underline inline-block translate-y-[-1px]">Antes</span>
        {{ originalValue | appCurrency:'value' }}
      </span>
      
      <!-- Main Price -->
      <div class="flex items-baseline gap-[1px] sm:gap-[2px] whitespace-nowrap" [ngClass]="mainPriceClass">
        <span class="font-bold opacity-80 whitespace-nowrap" [ngClass]="symbolClass">
          {{ value | appCurrency:'symbol' }}
        </span>
        <span class="font-black brand-font leading-none tracking-tight whitespace-nowrap" [ngClass]="valueClass">
          {{ value | appCurrency:'value' }}
        </span>
      </div>
    </div>
  `,
  styles: [`
    :host { display: inline-block; }
  `]
})
export class AppPriceComponent {
  @Input({ required: true }) value: number = 0;
  @Input() originalValue?: number;
  @Input() size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' = 'md';
  @Input() isOffer: boolean = false;
  @Input() colorClass?: string;
  @Input() align: 'start' | 'center' | 'end' = 'end';
  @Input() customClass: string = '';

  get containerClass(): string {
    switch (this.align) {
      case 'start': return 'items-start text-left';
      case 'center': return 'items-center text-center';
      case 'end': return 'items-end text-right';
      default: return 'items-end text-right';
    }
  }

  get originalPriceClass() {
    const alignClass = this.align === 'start' ? 'left-0' : 'right-0';
    const base = `absolute ${alignClass} font-bold text-gray-400 line-through opacity-60`;
    
    switch (this.size) {
      case 'xs': return `${base} text-[8px] -top-2.5`;
      case 'sm': return `${base} text-[9px] -top-3`;
      case 'md': return `${base} text-[10px] -top-3.5`;
      case 'lg': return `${base} text-[11px] -top-4`;
      case 'xl': return `${base} text-[13px] -top-5`;
      case '2xl': return `${base} text-base -top-6`;
      default: return `${base} text-[10px] -top-3.5`;
    }
  }

  get mainPriceClass() {
    if (this.colorClass) return this.colorClass;
    return this.isOffer ? 'text-rose-500' : 'text-gray-900 dark:text-white';
  }

  get symbolClass() {
    switch (this.size) {
      case 'xs': return 'text-[8px]';
      case 'sm': return 'text-[9px]';
      case 'md': return 'text-[10px] sm:text-[11px] mb-[1px]';
      case 'lg': return 'text-[12px] sm:text-[13px] mb-[2px]';
      case 'xl': return 'text-[14px] sm:text-[16px] mb-[3px]';
      case '2xl': return 'text-xl sm:text-2xl mb-[6px]';
      default: return 'text-[10px] mb-[1px]';
    }
  }

  get valueClass() {
    switch (this.size) {
      case 'xs': return 'text-[11px]';
      case 'sm': return 'text-[13px] md:text-sm';
      case 'md': return 'text-base md:text-lg';
      case 'lg': return 'text-xl md:text-2xl';
      case 'xl': return 'text-3xl md:text-4xl';
      case '2xl': return 'text-5xl md:text-6xl 2xl:text-7xl';
      default: return 'text-lg';
    }
  }
}
