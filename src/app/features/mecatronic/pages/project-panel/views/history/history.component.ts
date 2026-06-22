import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectPanelComponent } from '../../project-panel.component';

@Component({
  selector: 'app-project-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6"
           style="border-bottom: 1px solid var(--border-subtle)">
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.3em] mb-2"
             style="color: rgba(var(--color-primary-500), 1)">ANÁLISIS DE DATOS</p>
          <h2 class="text-3xl md:text-4xl font-black brand-font tracking-tight text-main">Historial</h2>
          <p class="text-sm font-medium mt-1" style="color: var(--text-muted)">
            Tendencias cronológicas del dispositivo BM-{{ parent.dashboard?.productId }}-IoT
          </p>
        </div>
        <div class="flex items-center gap-3 px-5 py-2.5 rounded-2xl self-start"
             style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
          <span class="material-icons-outlined text-base" style="color: var(--text-muted)">schedule</span>
          <span class="text-[10px] font-black uppercase tracking-[0.2em] text-main">Últimas 24h</span>
        </div>
      </div>

      <!-- Charts -->
      <div class="space-y-6">
        @for (variable of parent.dashboard?.variables; track variable.id) {
          @if (variable.type === 'SENSOR') {
            <div class="rounded-[1.5rem] overflow-hidden transition-all duration-400"
                 style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">

              <!-- Card Header -->
              <div class="flex justify-between items-center px-7 pt-6 pb-5"
                   style="border-bottom: 1px solid var(--border-subtle)">
                <div class="flex items-center gap-4">
                  <div class="w-10 h-10 rounded-xl flex items-center justify-center"
                       style="background: rgba(var(--color-primary-500), 0.1); border: 1px solid rgba(var(--color-primary-500), 0.2)">
                    <span class="material-icons-outlined text-lg" style="color: rgba(var(--color-primary-500), 1)">sensors</span>
                  </div>
                  <div>
                    <h4 class="text-base font-black brand-font tracking-tight text-main leading-none">{{ variable.label }}</h4>
                    <p class="text-[10px] font-bold uppercase tracking-widest mt-1" style="color: var(--text-muted)">
                      Tendencia ({{ variable.unit }})
                    </p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="text-[9px] font-black uppercase tracking-widest mb-1" style="color: var(--text-muted)">Última Lectura</p>
                  <span class="text-2xl font-black brand-font text-main">{{ variable.lastValue || 'N/A' }} <span class="text-base font-bold" style="color: var(--text-muted)">{{ variable.unit }}</span></span>
                </div>
              </div>

              <!-- Chart Area -->
              <div class="relative mx-6 mb-6 mt-4 rounded-2xl overflow-hidden"
                   style="height: 180px; background: var(--bg-app); border: 1px solid var(--border-subtle)">
                <svg class="w-full h-full" viewBox="0 0 1000 200" preserveAspectRatio="none">
                  <defs>
                    <linearGradient [id]="'grad-' + variable.id" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style="stop-color:rgb(var(--color-primary-500));stop-opacity:0.15" />
                      <stop offset="100%" style="stop-color:rgb(var(--color-primary-500));stop-opacity:0" />
                    </linearGradient>
                  </defs>
                  <!-- Grid -->
                  <line x1="0" y1="50" x2="1000" y2="50" stroke="var(--border-subtle)" stroke-width="1" />
                  <line x1="0" y1="100" x2="1000" y2="100" stroke="var(--border-subtle)" stroke-width="1" />
                  <line x1="0" y1="150" x2="1000" y2="150" stroke="var(--border-subtle)" stroke-width="1" />
                  <!-- Area -->
                  <path [attr.d]="getAreaPath(variable)" [attr.fill]="'url(#grad-' + variable.id + ')'"/>
                  <!-- Line -->
                  <path [attr.d]="getLinePath(variable)" fill="none"
                        stroke="rgba(var(--color-primary-500), 1)" stroke-width="2.5"
                        stroke-linecap="round" stroke-linejoin="round"/>
                </svg>

                @if (!variable.history.length) {
                  <div class="absolute inset-0 flex items-center justify-center">
                    <span class="text-[10px] font-black uppercase tracking-widest" style="color: var(--border-subtle)">
                      Sin datos históricos disponibles
                    </span>
                  </div>
                }
              </div>

              <!-- Timeline labels -->
              <div class="flex justify-between px-8 pb-5">
                <span class="text-[9px] font-black uppercase tracking-widest" style="color: var(--text-muted)">Hace 1h</span>
                <span class="text-[9px] font-black uppercase tracking-widest" style="color: var(--text-muted)">Hace 30m</span>
                <span class="text-[9px] font-black uppercase tracking-widest"
                      style="color: rgba(var(--color-primary-500), 1)">Ahora</span>
              </div>
            </div>
          }
        }

        @if (!hasSensors()) {
          <div class="py-20 rounded-[1.5rem] flex flex-col items-center justify-center text-center"
               style="background: var(--bg-surface); border: 2px dashed var(--border-subtle)">
            <span class="material-icons-outlined text-5xl mb-4" style="color: var(--border-subtle)">bar_chart</span>
            <h3 class="text-xl font-black brand-font tracking-tight text-main">Sin Historial</h3>
            <p class="text-sm mt-2 max-w-xs font-medium" style="color: var(--text-muted)">
              El dispositivo debe reportar datos por al menos 10 minutos para generar gráficas.
            </p>
          </div>
        }
      </div>
    </div>
  `
})
export class ProjectHistoryComponent {
  protected parent = inject(ProjectPanelComponent);

  hasSensors(): boolean {
    return !!this.parent.dashboard?.variables.some(v => v.type === 'SENSOR');
  }

  getLinePath(v: any): string {
    if (!v.history || v.history.length < 2) return '';
    return 'M ' + v.history.map((h: any, i: number) => {
      const x = (i / (v.history.length - 1)) * 1000;
      const val = parseFloat(h.value);
      const y = 180 - ((val % 100) * 1.5);
      return `${x},${Math.max(10, Math.min(190, y))}`;
    }).join(' L ');
  }

  getAreaPath(v: any): string {
    const line = this.getLinePath(v);
    return line ? `${line} L 1000,200 L 0,200 Z` : '';
  }
}
