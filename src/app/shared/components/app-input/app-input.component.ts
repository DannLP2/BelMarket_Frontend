import { Component, Input, forwardRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppInputComponent),
      multi: true
    }
  ],
  template: `
    <div class="space-y-2.5 w-full">
      <label *ngIf="label" [for]="id" class="block text-[10px] font-black uppercase tracking-widest text-gray-900 dark:text-gray-100 ml-1 mb-0.5">
        {{ label }} <span *ngIf="required" class="text-rose-500">*</span>
      </label>

      <div class="relative group">
        <!-- Leading Icon -->
        <div *ngIf="icon" class="absolute z-10 left-0 top-0 bottom-0 w-12 flex items-center justify-center pointer-events-none">
          <span class="material-icons-outlined text-gray-500 group-focus-within:text-primary-500 transition-colors">
            {{ icon }}
          </span>
        </div>

        <input
          [id]="id"
          [name]="name"
          [type]="isPassword ? (showPassword() ? 'text' : 'password') : type"
          [required]="required"
          [placeholder]="placeholder"
          [pattern]="pattern"
          [disabled]="disabled"
          [value]="value"
          [attr.minlength]="minlength"
          [attr.inputmode]="inputmode"
          (input)="onInputChange($event)"
          (blur)="onTouchedFn()"
          class="w-full py-4 rounded-2xl border-2 bg-gray-50 dark:bg-gray-800/50 backdrop-blur-sm outline-none transition-all text-sm font-bold text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-primary-500 focus:bg-white dark:focus:bg-gray-800"
          [ngClass]="[
            icon ? 'pl-12' : 'pl-4',
            isPassword ? 'pr-12' : 'pr-4',
            error ? '!border-rose-500 !bg-rose-50 dark:!bg-rose-900/10' : 'border-gray-200 dark:border-gray-700'
          ]"
        >

        <!-- Trailing Password Toggle -->
        <div *ngIf="isPassword" class="absolute z-10 right-0 top-0 bottom-0 w-12 flex items-center justify-center">
          <button type="button" (click)="togglePassword()" 
                  class="w-10 h-10 flex items-center justify-center rounded-xl text-muted/60 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all focus:outline-none active:scale-90"
                  tabindex="-1">
            <span class="material-icons-outlined text-xl">
              {{ showPassword() ? 'visibility_off' : 'visibility' }}
            </span>
          </button>
        </div>
      </div>
      
      <!-- Error Message -->
      <p *ngIf="error" class="text-[10px] font-bold text-rose-500 ml-1 mt-1 animate-form-transition">
        {{ error }}
      </p>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
    .animate-form-transition {
      animation: formTransition 0.3s ease-out forwards;
    }
    @keyframes formTransition {
      from { opacity: 0; transform: translateY(-5px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class AppInputComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() type = 'text';
  @Input() icon = '';
  @Input() placeholder = '';
  @Input() required = false;
  @Input() name = '';
  @Input() id = `app-input-${Math.random().toString(36).substring(2, 9)}`;
  @Input() pattern?: string;
  @Input() minlength?: string;
  @Input() inputmode?: string;
  @Input() error?: string | null = null;
  @Input() disabled = false;

  value: string = '';
  showPassword = signal(false);

  get isPassword(): boolean {
    return this.type === 'password';
  }

  togglePassword() {
    this.showPassword.update(s => !s);
  }

  onChangeFn = (value: any) => {};
  onTouchedFn = () => {};

  writeValue(value: any): void {
    if (value !== undefined) {
      this.value = value;
    }
  }

  registerOnChange(fn: any): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouchedFn = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInputChange(event: any) {
    const val = event.target.value;
    this.value = val;
    this.onChangeFn(val);
  }
}
