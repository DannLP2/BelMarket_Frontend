import { Injectable, signal } from '@angular/core';
import { Address } from '../../models/user.model';

export interface ConfirmOptions {
  title: string;
  message: string;
  subtitle?: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
  address?: Address;
  requirePassword?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmService {
  private resolveConfirm: ((value: boolean) => void) | null = null;
  
  isOpen = signal(false);
  passwordValue = signal('');
  showPassword = signal(false);
  options = signal<ConfirmOptions>({
    title: '¿Estás seguro?',
    message: 'Esta acción no se puede deshacer.',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    isDanger: false
  });

  confirm(options: ConfirmOptions): Promise<boolean> {
    this.passwordValue.set(''); // Reset password
    this.showPassword.set(false); // Reset visibility
    this.options.set({
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      isDanger: false,
      requirePassword: false,
      ...options
    });
    this.isOpen.set(true);

    return new Promise((resolve) => {
      this.resolveConfirm = resolve;
    });
  }

  handleResolve(result: boolean) {
    this.isOpen.set(false);
    if (this.resolveConfirm) {
      this.resolveConfirm(result);
      this.resolveConfirm = null;
    }
  }
}
