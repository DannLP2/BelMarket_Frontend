import { Injectable, signal, inject } from '@angular/core';
import { NotificationCategory } from '../models/notification.model';
import { GamificationService } from './gamification.service';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'notification' | 'admin-alert';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
  duration?: number;
  isClosing?: boolean;
  // Extra fields for notification toasts
  title?: string;
  icon?: string;
  link?: string;
  category?: NotificationCategory | string;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private gamificationService = inject(GamificationService);
  toasts = signal<Toast[]>([]);
  private counter = 0;

  success(message: string, duration = 5000) {
    this.show('success', message, duration);
  }

  error(message: string, duration = 6000) {
    this.show('error', message, duration);
  }

  warning(message: string, duration = 5000) {
    this.show('warning', message, duration);
  }

  info(message: string, duration = 4000) {
    this.show('info', message, duration);
  }

  /** Shows a rich in-app notification toast (bottom-right, card style) */
  notify(options: { 
    title: string; 
    message: string; 
    icon?: string; 
    link?: string; 
    duration?: number;
    category?: NotificationCategory | string;
  }) {
    const id = this.counter++;
    const toast: Toast = {
      id,
      type: 'notification',
      message: options.message,
      title: options.title,
      icon: options.icon || 'notifications',
      link: options.link,
      duration: options.duration ?? 7000,
      category: options.category || NotificationCategory.INFO
    };

    this.toasts.update(t => [...t, toast]);

    if (toast.duration! > 0) {
      setTimeout(() => this.remove(id), toast.duration);
    }
  }

  /** Specialized administrative alert for the dashboard ecosystem */
  adminNotify(options: { 
    title: string; 
    message: string; 
    icon?: string; 
    link?: string; 
    duration?: number;
    category?: NotificationCategory | string;
  }) {
    const id = this.counter++;
    const toast: Toast = {
      id,
      type: 'admin-alert',
      message: options.message,
      title: options.title,
      icon: options.icon || 'admin_panel_settings',
      link: options.link,
      duration: options.duration ?? 8000,
      category: options.category || NotificationCategory.INFO
    };

    this.toasts.update(t => [...t, toast]);

    if (toast.duration! > 0) {
      setTimeout(() => this.remove(id), toast.duration);
    }
  }

  private show(type: ToastType, message: string, duration: number) {
    const id = this.counter++;
    const toast: Toast = { id, type, message, duration };
    
    // Trigger localized synthesis sound
    switch(type) {
      case 'success': this.gamificationService.playToastSuccessSound(); break;
      case 'error':   this.gamificationService.playToastErrorSound(); break;
      case 'warning': this.gamificationService.playToastWarningSound(); break;
      case 'info':    this.gamificationService.playToastInfoSound(); break;
    }

    this.toasts.update(t => [...t, toast]);

    if (duration > 0) {
      setTimeout(() => this.remove(id), duration);
    }
  }

  remove(id: number) {
    this.toasts.update(t => t.map(x => x.id === id ? { ...x, isClosing: true } : x));
    
    // Wait for animation (400ms) before actual removal
    setTimeout(() => {
      this.toasts.update(t => t.filter(x => x.id !== id));
    }, 400);
  }
}
