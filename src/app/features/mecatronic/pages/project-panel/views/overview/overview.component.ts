import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectPanelComponent } from '../../project-panel.component';

@Component({
  selector: 'app-project-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <!-- Section Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6"
           style="border-bottom: 1px solid var(--border-subtle)">
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.3em] mb-2"
             style="color: rgba(var(--color-primary-500), 1)">TELEMETRÍA EN VIVO</p>
          <h2 class="text-3xl md:text-4xl font-black brand-font tracking-tight text-main">Panel General</h2>
          <p class="text-sm font-medium mt-1" style="color: var(--text-muted)">
            Monitoreo de salud del dispositivo BM-{{ parent.dashboard?.productId }}-IoT
          </p>
        </div>
        <div class="flex items-center gap-3 px-5 py-2.5 rounded-2xl self-start"
             style="background: rgba(var(--color-primary-500), 0.08); border: 1px solid rgba(var(--color-primary-500), 0.2)">
          <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span class="text-[10px] font-black uppercase tracking-[0.2em]"
                style="color: rgba(var(--color-primary-600), 1)">Totalmente Operativo</span>
        </div>
      </div>

      <!-- Sensor Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        @for (variable of parent.dashboard?.variables; track variable.id) {
          @if (variable.type === 'SENSOR') {
            <div class="sensor-card group relative rounded-[1.5rem] overflow-hidden transition-all duration-400"
                 style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
              <!-- Accent top line -->
              <div class="h-0.5 w-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                   style="background: rgba(var(--color-primary-500), 1)"></div>

              <div class="p-7">
                <!-- Icon + Badge -->
                <div class="flex justify-between items-start mb-6">
                  <div class="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-400 group-hover:scale-110"
                       style="background: rgba(var(--color-primary-500), 0.1); border: 1px solid rgba(var(--color-primary-500), 0.2)">
                    <span class="material-icons-outlined text-xl" style="color: rgba(var(--color-primary-500), 1)">
                      {{ getIcon(variable.icon) }}
                    </span>
                  </div>
                  <span class="text-[8px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-lg"
                        style="background: var(--bg-app); border: 1px solid var(--border-subtle); color: var(--text-muted)">
                    Sensor Activo
                  </span>
                </div>

                <!-- Label -->
                <p class="text-[10px] font-black uppercase tracking-[0.25em] mb-2"
                   style="color: var(--text-muted)">{{ variable.label }}</p>

                <!-- Value -->
                <div class="flex items-baseline gap-2">
                  <span class="text-5xl font-black brand-font tracking-tight transition-colors duration-300 text-main group-hover:text-primary">
                    {{ variable.lastValue || 'N/A' }}
                  </span>
                  <span class="text-base font-bold uppercase" style="color: var(--text-muted)">{{ variable.unit }}</span>
                </div>

                <!-- Signal bar -->
                <div class="mt-6 pt-5" style="border-top: 1px solid var(--border-subtle)">
                  <div class="flex justify-between text-[8px] font-black uppercase tracking-widest mb-2"
                       style="color: var(--text-muted)">
                    <span>Confianza de Señal</span>
                    <span class="text-emerald-600 dark:text-emerald-400">Fuerte</span>
                  </div>
                  <div class="h-1 w-full rounded-full" style="background: var(--border-subtle)">
                    <div class="h-full bg-emerald-500 rounded-full w-[85%]"></div>
                  </div>
                </div>
              </div>
            </div>
          }
        }

        @if (!hasSensors()) {
          <div class="col-span-full py-20 rounded-[1.5rem] flex flex-col items-center justify-center text-center"
               style="background: var(--bg-surface); border: 2px dashed var(--border-subtle)">
            <span class="material-icons-outlined text-5xl mb-4" style="color: var(--border-subtle)">sensors_off</span>
            <h3 class="text-xl font-black brand-font tracking-tight text-main">Sin Sensores Vinculados</h3>
            <p class="text-sm mt-2 max-w-xs font-medium" style="color: var(--text-muted)">
              Este dispositivo aún no tiene sensores configurados.
            </p>
          </div>
        }
      </div>

      <!-- Info Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div class="flex flex-col items-center text-center gap-4 p-6 rounded-[1.5rem]"
             style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
          <div class="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
               style="background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.2)">
            <span class="material-icons-outlined text-3xl text-indigo-500">wifi</span>
          </div>
          <div>
            <h4 class="text-base font-black brand-font tracking-tight text-main">Conectividad BelMarket Cloud</h4>
            <p class="text-[11px] mt-1 font-medium uppercase tracking-wider" style="color: var(--text-muted)">Latencia promedio de 42ms</p>
          </div>
        </div>

        <div class="flex flex-col items-center text-center gap-4 p-6 rounded-[1.5rem]"
             style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
          <div class="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
               style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.2)">
            <span class="material-icons-outlined text-3xl text-amber-500">admin_panel_settings</span>
          </div>
          <div>
            <h4 class="text-base font-black brand-font tracking-tight text-main">Seguridad Perimetral</h4>
            <p class="text-[11px] mt-1 font-medium uppercase tracking-wider" style="color: var(--text-muted)">Encriptación SSL/TLS 1.3</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sensor-card:hover {
      box-shadow: 0 10px 40px rgba(var(--color-primary-500), 0.08);
      transform: translateY(-2px);
    }
    .group-hover\\:text-primary:hover,
    .sensor-card:hover .group-hover\\:text-primary {
      color: rgba(var(--color-primary-500), 1);
    }
  `]
})
export class ProjectOverviewComponent {
  protected parent = inject(ProjectPanelComponent);

  hasSensors(): boolean {
    return !!this.parent.dashboard?.variables.some(v => v.type === 'SENSOR');
  }

  getIcon(icon: string | undefined): string {
    if (!icon) return 'sensors';
    // Convert phosphor class to material icon name if needed
    if (icon.includes('ph-thermometer')) return 'thermostat';
    if (icon.includes('ph-drop')) return 'water_drop';
    if (icon.includes('ph-lightning')) return 'bolt';
    if (icon.includes('ph-sun')) return 'light_mode';
    return 'sensors';
  }
}
