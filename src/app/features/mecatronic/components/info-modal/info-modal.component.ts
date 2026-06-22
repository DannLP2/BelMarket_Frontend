import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppButtonComponent } from '../../../../shared/components/app-button/app-button.component';
import { MecatronicVariable } from '../../services/mecatronic.service';

@Component({
  selector: 'app-mecatronic-info-modal',
  standalone: true,
  imports: [CommonModule, AppModalComponent, AppButtonComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen" 
      [title]="'Ficha Técnica IoT'" 
      subtitle="Tecnología BelMarket Mecatrónic"
      size="lg"
      (close)="close.emit()">
      
      <div modal-body class="space-y-8 py-4">
        <!-- Hero Section -->
        <div class="relative p-8 rounded-[2rem] bg-gradient-to-br from-orange-500 to-amber-600 overflow-hidden text-white shadow-2xl">
          <div class="absolute -right-10 -top-10 w-40 h-40 bg-white/10 blur-[50px] rounded-full"></div>
          <div class="relative z-10 flex items-center gap-6">
            <div class="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30 shadow-inner">
               <i class="ph-duotone ph-cpu text-4xl"></i>
            </div>
            <div>
              <h3 class="text-2xl font-black brand-font tracking-tight mb-1">Control Inteligente</h3>
              <p class="text-sm font-medium text-white/80 leading-tight">Hardware inteligente diseñado para el control avanzado y la integración nativa con el ecosistema BelMarket Cloud.</p>
            </div>
          </div>
        </div>

        <!-- Specs Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Sensors Card -->
          <div class="p-6 rounded-[2rem] bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/5 space-y-5 transition-all duration-500">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center border border-orange-500/20">
                <i class="ph-duotone ph-waves text-2xl"></i>
              </div>
              <div>
                 <h4 class="text-[11px] font-black uppercase tracking-[0.2em] text-main dark:text-white">Lectura de Señal</h4>
                 <p class="text-xs font-medium text-muted">Sensores Disponibles</p>
              </div>
            </div>
            
            <div *ngIf="sensors.length > 0; else noSensors" class="space-y-3">
              <div *ngFor="let s of sensors" class="group flex items-start gap-4 p-3 rounded-2xl bg-white dark:bg-slate-900/50 hover:bg-orange-50 dark:hover:bg-orange-500/5 transition-colors border border-subtle">
                <div class="mt-1 w-8 h-8 rounded-full bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                   <ng-container *ngTemplateOutlet="smartIcon; context: { $implicit: s }"></ng-container>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-bold text-main dark:text-white truncate">{{ s.label || s.key }}</p>
                  <p class="text-[11px] text-muted font-medium mt-0.5">
                     <span class="inline-block px-1.5 py-0.5 rounded bg-gray-100 dark:bg-white/10 uppercase tracking-wider text-[9px] mr-1">Pin {{ s.id }}</span>
                     <ng-container *ngIf="s.minValue !== null && s.maxValue !== null && s.minValue !== undefined && s.maxValue !== undefined">
                        Rango: {{ s.minValue }} a {{ s.maxValue }} {{ s.unit || '' }}
                     </ng-container>
                     <ng-container *ngIf="(s.minValue === null || s.minValue === undefined) && s.unit">
                        Unidad: {{ s.unit }}
                     </ng-container>
                  </p>
                </div>
              </div>
            </div>
            <ng-template #noSensors>
              <div class="p-4 rounded-2xl bg-gray-100/50 dark:bg-white/5 border border-dashed border-gray-300 dark:border-white/10 text-center">
                 <p class="text-xs font-bold text-muted/70 uppercase tracking-widest pl-2">Sin Sensores</p>
              </div>
            </ng-template>
          </div>

          <!-- Actuators Card -->
          <div class="p-6 rounded-[2rem] bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/5 space-y-5 transition-all duration-500">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
                <i class="ph-duotone ph-plugs-connected text-2xl"></i>
              </div>
              <div>
                 <h4 class="text-[11px] font-black uppercase tracking-[0.2em] text-main dark:text-white">Envío de Mando</h4>
                 <p class="text-xs font-medium text-muted">Capacidades de Actuación</p>
              </div>
            </div>
            
            <div *ngIf="actuators.length > 0; else noActuators" class="space-y-3">
              <div *ngFor="let a of actuators" class="group flex items-start gap-4 p-3 rounded-2xl bg-white dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-indigo-500/5 transition-colors border border-subtle">
                <div class="mt-1 w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                   <ng-container *ngTemplateOutlet="smartIcon; context: { $implicit: a }"></ng-container>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-bold text-main dark:text-white truncate">{{ a.label || a.key }}</p>
                  <p class="text-[11px] text-muted font-medium mt-0.5">
                     <span class="inline-block px-1.5 py-0.5 rounded bg-gray-100 dark:bg-white/10 uppercase tracking-wider text-[9px] mr-1">Pin {{ a.id }}</span>
                     <ng-container *ngIf="a.minValue !== null && a.maxValue !== null && a.minValue !== undefined && a.maxValue !== undefined">
                        Soporta: {{ a.minValue }} a {{ a.maxValue }} {{ a.unit || '' }}
                     </ng-container>
                     <ng-container *ngIf="(a.minValue === null || a.minValue === undefined) && a.type === 'ACTUATOR'">
                        Módulo de relevador Relé/Interruptor
                     </ng-container>
                  </p>
                </div>
              </div>
            </div>
            <ng-template #noActuators>
              <div class="p-4 rounded-2xl bg-gray-100/50 dark:bg-white/5 border border-dashed border-gray-300 dark:border-white/10 text-center">
                 <p class="text-xs font-bold text-muted/70 uppercase tracking-widest pl-2">Sin Actuadores</p>
              </div>
            </ng-template>
          </div>
        </div>

        <ng-template #smartIcon let-v>
           <i [class]="getSmartRendererClass(v)"></i>
        </ng-template>

        <!-- Connectivity Section -->
        <div class="p-8 rounded-[2.5rem] bg-slate-900 border border-white/10 relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 blur-3xl group-hover:bg-primary-500/20 transition-all"></div>
          <div class="relative z-10 flex flex-col md:flex-row gap-8 items-center">
             <div class="flex-1 space-y-3">
               <h4 class="text-lg font-black text-white brand-font tracking-tight">Ecosistema BelMarket Cloud</h4>
               <p class="text-xs text-gray-400 leading-relaxed font-medium">Este producto se vincula automáticamente a tu cuenta BelMarket. Podrás visualizar gráficas históricas, configurar umbrales de alerta y controlar el hardware remotamente sin necesidad de programar nada sofisticado.</p>
             </div>
             <div class="w-full md:w-auto flex flex-col gap-3">
                <div class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-emerald-400">
                   <span class="material-icons-outlined text-lg">wifi</span>
                   <span class="text-[10px] font-black uppercase tracking-widest">Protocolo MQTT Seguro</span>
                </div>
                <div class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-orange-400">
                   <span class="material-icons-outlined text-lg">memory</span>
                   <span class="text-[10px] font-black uppercase tracking-widest">Firmware OTA Soportado</span>
                </div>
             </div>
          </div>
        </div>

        <div class="pt-4 flex justify-center">
          <p class="text-[9px] font-black uppercase tracking-[0.3em] text-muted opacity-40">Diseñado por el departamento de ingeniería BelMarket</p>
        </div>
      </div>

      <div modal-footer class="w-full">
        <app-button 
          label="Entendido" 
          variant="primary" 
          [fullWidth]="true" 
          (click)="close.emit()">
        </app-button>
      </div>

    </app-modal>
  `
})
export class MecatronicInfoModalComponent {
  @Input() isOpen = false;
  @Input() variables: MecatronicVariable[] = [];
  @Output() close = new EventEmitter<void>();

  get sensors() {
    return this.variables.filter(v => v.type === 'SENSOR');
  }

  get actuators() {
    return this.variables.filter(v => v.type === 'ACTUATOR' || v.type === 'CONFIG');
  }

  getSmartRendererClass(variable: MecatronicVariable): string {
    // 1. Si el usuario proporcionó un icono Phosphor explícito y válido
    if (variable.icon && variable.icon.trim().startsWith('ph-')) {
       return `ph-duotone ${variable.icon.trim()} text-lg`;
    }

    // 2. Si no, aplicar heurística inteligente basada en el label o la unidad
    const label = (variable.label || variable.key || '').toLowerCase();
    const unit = (variable.unit || '').toLowerCase();
    const type = variable.type;

    let iconClass = 'ph-duotone text-lg ';

    if (label.includes('temp') || unit.includes('c') || unit.includes('f')) {
      iconClass += 'ph-thermometer';
    } else if (label.includes('hum') || label.includes('agua') || label.includes('water')) {
      iconClass += 'ph-drop';
    } else if (label.includes('luz') || label.includes('iluminacion') || label.includes('light')) {
      iconClass += 'ph-sun';
    } else if (label.includes('power') || label.includes('energia') || label.includes('corriente') || unit.includes('w')) {
      iconClass += 'ph-lightning';
    } else if (label.includes('modo') || label.includes('mode')) {
      iconClass += 'ph-sliders-horizontal';
    } else if (label.includes('puerta') || label.includes('door')) {
      iconClass += 'ph-door';
    } else if (label.includes('ventilador') || label.includes('fan') || label.includes('viento')) {
      iconClass += 'ph-fan';
    } else if (label.includes('peso') || label.includes('masa') || unit.includes('kg') || unit.includes('g')) {
      iconClass += 'ph-scales';
    } else {
      // Fallbacks por defecto
      if (type === 'ACTUATOR') {
        iconClass += 'ph-plugs-connected';
      } else if (type === 'SENSOR') {
        iconClass += 'ph-radar';
      } else {
        iconClass += 'ph-faders';
      }
    }

    return iconClass;
  }
}
