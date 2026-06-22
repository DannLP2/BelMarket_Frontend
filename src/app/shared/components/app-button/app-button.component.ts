import { Component, Input, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <button
      *ngIf="!routerLink && !href"
      [type]="type"
      [disabled]="disabled || loading"
      [attr.form]="form || null"
      (click)="onClick($event)"
      [class]="'relative flex items-center justify-center transition-all duration-300 font-bold overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed group ' + buttonClasses"
      [class.active:scale-[0.98]]="!noScale"
    >
      <!-- Glass Effect Overlay -->
      <div [class]="getRoundedClasses()" class="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      
      <!-- Content Container -->
      <div [class]="'flex items-center gap-2 ' + justifyClass" [class.opacity-0]="loading">
        <span *ngIf="icon" class="material-icons-outlined transition-transform" 
              [class.text-[1.2rem]]="size !== 'xxs'" 
              [class.text-[1rem]]="size === 'xxs'"
              [class.group-hover:scale-110]="!noScale">{{ icon }}</span>
        <span *ngIf="label" class="truncate">{{ label }}</span>
        <ng-content></ng-content>
      </div>

      <!-- Loading Spinner -->
      <div *ngIf="loading" class="absolute inset-0 flex items-center justify-center">
        <div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
      </div>
    </button>

    <a
      *ngIf="routerLink"
      [routerLink]="routerLink"
      [class]="'relative flex items-center justify-center transition-all duration-300 font-bold overflow-hidden group ' + buttonClasses"
      [class.active:scale-[0.98]]="!noScale"
    >
      <!-- Glass Effect Overlay -->
      <div [class]="getRoundedClasses()" class="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      
      <!-- Content Container -->
      <div [class]="'flex items-center gap-2 ' + justifyClass">
        <span *ngIf="icon" class="material-icons-outlined transition-transform" 
              [class.text-[1.2rem]]="size !== 'xxs'" 
              [class.text-[1rem]]="size === 'xxs'"
              [class.group-hover:scale-110]="!noScale">{{ icon }}</span>
        <span *ngIf="label" class="truncate">{{ label }}</span>
        <ng-content></ng-content>
      </div>
    </a>

    <a
      *ngIf="href && !routerLink"
      [href]="href"
      [target]="external ? '_blank' : '_self'"
      [class]="'relative flex items-center justify-center transition-all duration-300 font-bold overflow-hidden group ' + buttonClasses"
      [class.active:scale-[0.98]]="!noScale"
    >
      <!-- Glass Effect Overlay -->
      <div [class]="getRoundedClasses()" class="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      
      <!-- Content Container -->
      <div [class]="'flex items-center gap-2 ' + justifyClass">
        <span *ngIf="icon" class="material-icons-outlined transition-transform" 
              [class.text-[1.2rem]]="size !== 'xxs'" 
              [class.text-[1rem]]="size === 'xxs'"
              [class.group-hover:scale-110]="!noScale">{{ icon }}</span>
        <span *ngIf="label" class="truncate">{{ label }}</span>
        <ng-content></ng-content>
      </div>
    </a>
  `,
  styles: [`
    :host {
      display: inline-flex;
      vertical-align: middle;
      transition: all 0.3s ease;
    }
    :host.w-full {
      display: flex;
      width: 100%;
    }
  `],
  host: {
    '[style.max-width]': 'maxWidth || null'
  }
})
export class AppButtonComponent {
  @HostBinding('class') get hostClasses() {
    return `${this.getRoundedClasses()} ${this.fullWidth ? 'w-full' : ''}`;
  }

  @Input() label: string = '';
  @Input() loading: boolean = false;
  @Input() disabled: boolean = false;
  @Input() noScale: boolean = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() variant: 'primary' | 'secondary' | 'danger' | 'danger-outline' | 'outline' | 'ghost' | 'indigo' | 'success' | 'white' | 'amber' | 'amber-outline' | 'primary-outline' = 'primary';
  @Input() size: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' = 'md';
  @Input() icon: string = '';
  @Input() fullWidth: boolean = false;
  @Input() justify: 'start' | 'center' | 'end' | 'between' = 'center';
  @Input() rounded: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full' = '2xl';
  @Input() shape: 'rounded' | 'circle' | 'square' = 'rounded';
  @Input() maxWidth: string = '';
  @Input() form: string = '';
  @Input() customClass: string = '';
  @Input() routerLink: string | any[] | null = null;
  @Input() href: string = '';
  @Input() external: boolean = false;

  get buttonClasses(): string {
    const sizeClasses = this.getSizeClasses();
    const variantClasses = this.getVariantClasses();
    const roundedClass = this.getRoundedClasses();
    const wFullClass = this.fullWidth ? 'w-full' : '';
    return `${sizeClasses} ${variantClasses} ${roundedClass} ${wFullClass} ${this.customClass}`;
  }

  get justifyClass(): string {
    switch (this.justify) {
      case 'start': return 'justify-start w-full';
      case 'end': return 'justify-end w-full';
      case 'between': return 'justify-between w-full';
      default: return 'justify-center w-full';
    }
  }

  public getRoundedClasses(): string {
    if (this.shape === 'circle') return 'rounded-full aspect-square !px-0';
    if (this.shape === 'square') return 'rounded-none aspect-square !px-0';
    
    switch (this.rounded) {
      case 'none': return 'rounded-none';
      case 'sm': return 'rounded-sm';
      case 'md': return 'rounded-md';
      case 'lg': return 'rounded-lg';
      case 'xl': return 'rounded-xl';
      case '3xl': return 'rounded-3xl';
      case 'full': return 'rounded-full';
      default: return 'rounded-2xl';
    }
  }

  private getSizeClasses(): string {
    switch (this.size) {
      case 'xxs': return 'h-6 text-[9px] px-2 min-w-[1.5rem]';
      case 'xs': return 'h-8 text-[10px] px-3 min-w-[2rem]';
      case 'sm': return 'h-10 text-xs px-4 min-w-[2.5rem]';
      case 'lg': return 'h-14 text-base px-8 min-w-[3.5rem]';
      default: return 'h-12 text-sm px-6 min-w-[3rem]';
    }
  }

  private getVariantClasses(): string {
    switch (this.variant) {
      case 'secondary':
        return 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/10 border border-gray-200 dark:border-white/10 backdrop-blur-sm';
      case 'danger':
        return 'bg-gradient-to-r from-rose-600 to-rose-500 dark:from-rose-700 dark:to-rose-600 text-white hover:shadow-lg hover:shadow-rose-500/30 border-t border-white/20 transition-all';
      case 'danger-outline':
        return 'bg-transparent border border-rose-200 text-rose-500 hover:bg-rose-50 dark:border-rose-900/40 dark:hover:bg-rose-900/20';
      case 'indigo':
        return 'bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-700 dark:to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30 border-t border-white/20 transition-all';
      case 'success':
        return 'bg-gradient-to-r from-emerald-600 to-emerald-500 dark:from-emerald-700 dark:to-emerald-600 text-white hover:shadow-lg hover:shadow-emerald-500/30 border-t border-white/20 transition-all';
      case 'outline':
        return 'bg-transparent border border-subtle text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-white/5';
      case 'ghost':
        return 'bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-white/5 border border-transparent';
      case 'white':
        return 'bg-white text-gray-900 hover:bg-gray-50 shadow-sm border border-gray-200 dark:bg-gray-900 dark:text-white dark:border-gray-800';
      case 'amber':
        return 'bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-700 dark:to-amber-600 text-white hover:shadow-lg hover:shadow-amber-500/30 border-t border-white/20 transition-all';
      case 'amber-outline':
        return 'bg-transparent border border-amber-200 text-amber-600 hover:bg-amber-50 dark:border-amber-900/40 dark:hover:bg-amber-900/20';
      case 'primary-outline':
        return 'bg-transparent border border-primary-200 text-primary-600 hover:bg-primary-50 dark:border-primary-900/40 dark:hover:bg-primary-900/20';
      default: // primary
        return 'bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-700 dark:to-primary-600 text-white shadow-lg shadow-primary-500/25 dark:shadow-primary-900/40 border-t border-white/20 hover:shadow-primary-500/40 dark:hover:shadow-primary-400/20 transition-all';
    }
  }

  onClick(event: MouseEvent) {
    if (this.disabled || this.loading) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
}
