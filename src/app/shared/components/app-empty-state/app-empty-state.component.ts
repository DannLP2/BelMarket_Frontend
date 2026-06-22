import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppButtonComponent } from '../app-button/app-button.component';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, RouterLink, AppButtonComponent],
  templateUrl: './app-empty-state.component.html',
  styles: [`
    @keyframes float {
      0%, 100% { transform: translateY(0) rotate(-6deg); }
      50% { transform: translateY(-10px) rotate(-3deg); }
    }
    .animate-float {
      animation: float 6s ease-in-out infinite;
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-slide-up {
      animation: slideUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }
  `]
})
export class AppEmptyStateComponent {
  @Input() icon: string = 'inventory_2';
  @Input() title: string = 'No hay datos';
  @Input() description: string = 'No se encontraron elementos para mostrar.';
  
  @Input() showAction: boolean = false;
  @Input() actionLabel: string = 'Volver al Inicio';
  @Input() actionLink?: string;
  @Input() actionVariant: 'indigo' | 'primary' | 'outline' | 'ghost' = 'primary';
  
  @Output() actionClick = new EventEmitter<void>();

  handleAction() {
    this.actionClick.emit();
  }
}
