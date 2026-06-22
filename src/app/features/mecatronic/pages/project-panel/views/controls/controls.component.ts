import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectPanelComponent } from '../../project-panel.component';
import { MecatronicService, MecatronicVariable } from '../../../../services/mecatronic.service';
import { ToastService } from '../../../../../../core/services/toast.service';

@Component({
  selector: 'app-project-controls',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6"
           style="border-bottom: 1px solid var(--border-subtle)">
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.3em] mb-2"
             style="color: rgba(var(--color-primary-500), 1)">CONTROL REMOTO</p>
          <h2 class="text-3xl md:text-4xl font-black brand-font tracking-tight text-main">Centro de Control</h2>
          <p class="text-sm font-medium mt-1" style="color: var(--text-muted)">
            Gestión de actuadores y parámetros del dispositivo BM-{{ parent.dashboard?.productId }}-IoT
          </p>
        </div>
        <div class="flex items-center gap-3 px-5 py-2.5 rounded-2xl self-start"
             style="background: rgba(var(--color-primary-500), 0.08); border: 1px solid rgba(var(--color-primary-500), 0.2)">
          <span class="material-icons-outlined text-base" style="color: rgba(var(--color-primary-500), 1)">bolt</span>
          <span class="text-[10px] font-black uppercase tracking-[0.2em]"
                style="color: rgba(var(--color-primary-600), 1)">Transmisión Segura Activa</span>
        </div>
      </div>

      <!-- Control Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (variable of parent.dashboard?.variables; track variable.id) {
          <!-- ACTUADOR (Interruptor) -->
          @if (variable.type === 'ACTUATOR') {
            <div class="actuator-card rounded-[1.5rem] relative overflow-hidden"
                 style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
              
              <!-- Progress Indicator -->
              <div *ngIf="loadingMap[variable.id]" 
                   class="absolute inset-0 bg-surface/50 backdrop-blur-[1px] z-10 flex items-center justify-center animate-in fade-in">
                <div class="flex flex-col items-center gap-2">
                  <div class="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              </div>

              <div class="p-7 flex flex-col gap-6">
                <!-- Icon + Status -->
                <div class="flex justify-between items-start">
                  <div class="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-400"
                       [style.background]="variable.lastValue === '1' ? 'rgba(var(--color-primary-500), 0.12)' : 'var(--bg-app)'"
                       [style.borderColor]="variable.lastValue === '1' ? 'rgba(var(--color-primary-500), 0.25)' : 'var(--border-subtle)'"
                       style="border: 1px solid">
                    <span class="material-icons-outlined text-xl"
                          [style.color]="variable.lastValue === '1' ? 'rgba(var(--color-primary-500), 1)' : 'var(--text-muted)'">
                      {{ variable.icon || 'power_settings_new' }}
                    </span>
                  </div>
                  <span class="text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg"
                        [style.background]="variable.lastValue === '1' ? 'rgba(16,185,129,0.1)' : 'var(--bg-app)'"
                        [style.color]="variable.lastValue === '1' ? '#059669' : 'var(--text-muted)'"
                        style="border: 1px solid var(--border-subtle)">
                    {{ variable.lastValue === '1' ? 'ACTIVO' : 'INACTIVO' }}
                  </span>
                </div>

                <!-- Label -->
                <div>
                  <p class="text-[10px] font-black uppercase tracking-[0.25em] mb-1.5" style="color: var(--text-muted)">{{ variable.label }}</p>
                  <p class="text-lg font-black brand-font tracking-tight text-main">
                    {{ variable.lastValue === '1' ? 'ENCENDIDO' : 'APAGADO' }}
                  </p>
                </div>

                <!-- Toggle -->
                <div class="flex items-center justify-between p-3 pl-5 rounded-2xl"
                     style="background: var(--bg-app); border: 1px solid var(--border-subtle)">
                  <span class="text-[10px] font-black uppercase tracking-widest" style="color: var(--text-muted)">Alternar</span>
                  <button (click)="toggle(variable)"
                          [disabled]="loadingMap[variable.id]"
                          class="relative w-14 h-7 rounded-full transition-all duration-300 active:scale-95 focus:outline-none disabled:opacity-50"
                          [style.background]="variable.lastValue === '1' ? 'rgba(var(--color-primary-500), 1)' : 'var(--border-subtle)'">
                    <div class="absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300"
                         [style.transform]="variable.lastValue === '1' ? 'translateX(32px)' : 'translateX(2px)'"></div>
                  </button>
                </div>
              </div>
            </div>
          }

          <!-- CONFIGURACIÓN (Ajuste numérico) -->
          @if (variable.type === 'CONFIG') {
            <div class="config-card rounded-[1.5rem] relative overflow-hidden"
                 style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
              
              <!-- Progress Indicator -->
              <div *ngIf="loadingMap[variable.id]" 
                   class="absolute inset-0 bg-surface/50 backdrop-blur-[1px] z-10 flex items-center justify-center animate-in fade-in">
                <div class="flex flex-col items-center gap-2">
                  <div class="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                  <span class="text-[8px] font-black uppercase tracking-widest text-primary-600">Guardando</span>
                </div>
              </div>

              <div class="p-7 flex flex-col gap-6">
                <!-- Icon + Unit -->
                <div class="flex justify-between items-start">
                  <div class="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-400"
                       style="background: rgba(var(--color-primary-500), 0.05); border: 1px solid var(--border-subtle)">
                    <span class="material-icons-outlined text-xl" style="color: var(--text-muted)">
                      {{ variable.icon || 'tune' }}
                    </span>
                  </div>
                  <div class="flex flex-col items-end gap-1">
                    <span class="text-[10px] font-black text-main bg-app px-2.5 py-1 rounded-lg"
                          style="border: 1px solid var(--border-subtle)">
                      {{ variable.unit }}
                    </span>
                    <span class="text-[8px] font-bold text-muted uppercase tracking-tighter" *ngIf="variable.minValue !== undefined">
                      Lím: {{ variable.minValue }} - {{ variable.maxValue }}
                    </span>
                  </div>
                </div>

                <!-- Label -->
                <div>
                  <p class="text-[10px] font-black uppercase tracking-[0.25em] mb-1.5" style="color: var(--text-muted)">{{ variable.label }}</p>
                  <p class="text-xl font-black brand-font tracking-tight text-main">{{ variable.lastValue }}</p>
                </div>

                <!-- Input Stepper -->
                <div class="flex items-center gap-2 p-1.5 rounded-2xl"
                     style="background: var(--bg-app); border: 1px solid var(--border-subtle)">
                  <button (click)="updateConfig(variable, -5)"
                          class="w-10 h-10 flex items-center justify-center rounded-xl bg-surface border border-subtle hover:bg-subtle transition-all active:scale-95 disabled:opacity-30"
                          [disabled]="loadingMap[variable.id]">
                    <span class="material-icons-outlined text-base">remove</span>
                  </button>
                  <input type="number" 
                         [value]="variable.lastValue"
                         (change)="onConfigChange(variable, $event)"
                         class="flex-1 bg-transparent text-center font-bold text-sm outline-none text-main"
                         [disabled]="loadingMap[variable.id]">
                  <button (click)="updateConfig(variable, 5)"
                          class="w-10 h-10 flex items-center justify-center rounded-xl bg-surface border border-subtle hover:bg-subtle transition-all active:scale-95 disabled:opacity-30"
                          [disabled]="loadingMap[variable.id]">
                    <span class="material-icons-outlined text-base">add</span>
                  </button>
                </div>
              </div>
            </div>
          }
        }

        @if (!hasControls()) {
          <div class="col-span-full py-20 rounded-[1.5rem] flex flex-col items-center justify-center text-center"
               style="background: var(--bg-surface); border: 2px dashed var(--border-subtle)">
            <span class="material-icons-outlined text-5xl mb-4" style="color: var(--border-subtle)">settings_input_component</span>
            <h3 class="text-xl font-black brand-font tracking-tight text-main">Sin Controles</h3>
            <p class="text-sm mt-2 max-w-xs font-medium" style="color: var(--text-muted)">
              No se han configurado controles para este dispositivo.
            </p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .actuator-card, .config-card {
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .actuator-card:hover, .config-card:hover {
      box-shadow: 0 12px 40px rgba(0,0,0,0.12);
      transform: translateY(-4px);
      border-color: rgba(var(--color-primary-500), 0.3) !important;
    }
  `]
})
export class ProjectControlsComponent {
  protected parent = inject(ProjectPanelComponent);
  private mecatronicService = inject(MecatronicService);
  private toast = inject(ToastService);

  loadingMap: { [key: number]: boolean } = {};

  hasControls(): boolean {
    return !!this.parent.dashboard?.variables.some(v => v.type === 'ACTUATOR' || v.type === 'CONFIG');
  }

  toggle(variable: MecatronicVariable): void {
    const newValue = variable.lastValue === '1' ? '0' : '1';
    this.sendAction(variable, newValue);
  }

  updateConfig(variable: MecatronicVariable, delta: number): void {
    let current = parseFloat(variable.lastValue) || 0;
    let newValue = current + delta;
    
    // Enforce range limits
    if (variable.minValue !== undefined) newValue = Math.max(variable.minValue, newValue);
    if (variable.maxValue !== undefined) newValue = Math.min(variable.maxValue, newValue);

    this.validateAndSend(variable, newValue.toString());
  }

  onConfigChange(variable: MecatronicVariable, event: any): void {
    let newValue = event.target.value;
    
    // Enforce range limits on manual input
    let numValue = parseFloat(newValue) || 0;
    if (variable.minValue !== undefined) numValue = Math.max(variable.minValue, numValue);
    if (variable.maxValue !== undefined) numValue = Math.min(variable.maxValue, numValue);

    this.validateAndSend(variable, numValue.toString());
  }

  private validateAndSend(variable: MecatronicVariable, newValue: string): void {
    // Cross-validation for Humidity thresholds
    if (variable.key === 'hum_min') {
      const humMax = this.parent.dashboard?.variables.find(v => v.key === 'hum_max');
      if (humMax && parseFloat(newValue) >= parseFloat(humMax.lastValue)) {
        this.toast.error('La humedad mínima no puede ser mayor o igual a la máxima');
        return;
      }
    }
    if (variable.key === 'hum_max') {
      const humMin = this.parent.dashboard?.variables.find(v => v.key === 'hum_min');
      if (humMin && parseFloat(newValue) <= parseFloat(humMin.lastValue)) {
        this.toast.error('La humedad máxima no puede ser menor o igual a la mínima');
        return;
      }
    }

    this.sendAction(variable, newValue);
  }

  private sendAction(variable: MecatronicVariable, value: string): void {
    this.loadingMap[variable.id] = true;
    this.mecatronicService.sendAction(variable.id, value).subscribe({
      next: () => {
        variable.lastValue = value;
        this.loadingMap[variable.id] = false;
        this.toast.success(`${variable.label} actualizado`);
      },
      error: () => {
        this.loadingMap[variable.id] = false;
        this.toast.error('Error al sincronizar con el hardware');
      }
    });
  }
}
