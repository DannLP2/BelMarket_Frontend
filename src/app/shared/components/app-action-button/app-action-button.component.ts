import { Component, Input, Output, EventEmitter, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableAction } from '../../models/table.model';
import { AppButtonComponent } from '../app-button/app-button.component';

@Component({
  selector: 'app-action-button',
  standalone: true,
  imports: [CommonModule, AppButtonComponent],
  template: `
    <app-button
      [label]="config().label"
      [icon]="config().icon"
      [variant]="config().variant"
      [title]="config().title"
      [size]="size"
      [disabled]="disabled"
      [loading]="loading"
      (click)="onClick.emit(item)"
      [customClass]="customClass"
      [noScale]="noScale"
    ></app-button>
  `
})
export class AppActionButtonComponent {
  @Input({ required: true }) item: any;
  @Input({ required: true }) action!: TableAction;
  @Input() size: 'xs' | 'sm' | 'md' | 'lg' = 'xs';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() customClass = '';
  @Input() noScale = false;
  
  @Output() onClick = new EventEmitter<any>();

  config = computed(() => {
    // 1. Handle dynamic states
    if (this.action.dynamic) {
      const stateValue = this.action.dynamic.getValue(this.item);
      const state = stateValue ? this.action.dynamic.trueState : this.action.dynamic.falseState;
      return {
        label: this.resolve(this.action.label, this.item) || state.label,
        icon: this.resolve(this.action.icon, this.item) || state.icon,
        variant: (this.resolve(this.action.variant, this.item) || state.variant) as any,
        title: this.resolve(this.action.title, this.item) || ''
      };
    }

    // 2. Handle predefined types
    const defaults = this.getDefaults(this.action.type);
    
    return {
      label: this.resolve(this.action.label, this.item) || defaults.label,
      icon: this.resolve(this.action.icon, this.item) || defaults.icon,
      variant: (this.resolve(this.action.variant, this.item) || defaults.variant) as any,
      title: this.resolve(this.action.title, this.item) || ''
    };
  });

  private resolve(prop: any, item: any): string {
    if (!prop) return '';
    return typeof prop === 'function' ? prop(item) : prop;
  }

  private getDefaults(type: string): { label: string; icon: string; variant: string } {
    switch (type) {
      case 'view':   return { label: 'Ver', icon: 'visibility', variant: 'ghost' };
      case 'edit':   return { label: 'Editar', icon: 'edit', variant: 'indigo' };
      case 'delete': return { label: 'Eliminar', icon: 'delete', variant: 'danger-outline' };
      case 'toggle': return { label: 'Estado', icon: 'sync', variant: 'outline' };
      case 'lock':   return { label: 'Bloquear', icon: 'lock', variant: 'danger-outline' };
      case 'unlock': return { label: 'Desbloquear', icon: 'lock_open', variant: 'success' };
      case 'status': return { label: 'Estado', icon: 'sync', variant: 'outline' };
      case 'audit':  return { label: 'Historial', icon: 'history', variant: 'outline' };
      case 'download': return { label: 'Descargar', icon: 'download', variant: 'outline' };
      case 'confirm':  return { label: 'Confirmar', icon: 'check_circle', variant: 'primary' };
      case 'prepare':  return { label: 'Preparar', icon: 'inventory_2', variant: 'indigo' };
      case 'ship':     return { label: 'Enviar', icon: 'local_shipping', variant: 'indigo' };
      case 'complete': return { label: 'Completar', icon: 'done_all', variant: 'success' };
      case 'cancel':   return { label: 'Cancelar', icon: 'cancel', variant: 'danger' };
      default:       return { label: '', icon: '', variant: 'primary' };
    }
  }
}
