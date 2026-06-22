import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectPanelComponent } from '../../project-panel.component';
import { ToastService } from '../../../../../../core/services/toast.service';

@Component({
  selector: 'app-project-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6"
           style="border-bottom: 1px solid var(--border-subtle)">
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.3em] mb-2"
             style="color: rgba(var(--color-primary-500), 1)">ACCESO DESARROLLADOR</p>
          <h2 class="text-3xl md:text-4xl font-black brand-font tracking-tight text-main">Configuración</h2>
          <p class="text-sm font-medium mt-1" style="color: var(--text-muted)">
            Credenciales técnicas y guía de integración del dispositivo
          </p>
        </div>
        <div class="flex items-center gap-3 px-5 py-2.5 rounded-2xl self-start"
             style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
          <span class="material-icons-outlined text-base" style="color: var(--text-muted)">shield</span>
          <span class="text-[10px] font-black uppercase tracking-[0.2em] text-main">Acceso Seguro</span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- LEFT: Credentials -->
        <div class="lg:col-span-2 space-y-5">

          <!-- API Key Card -->
          <div class="rounded-[1.5rem]" style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
            <div class="px-7 pt-6 pb-5 flex items-center gap-4" style="border-bottom: 1px solid var(--border-subtle)">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center"
                   style="background: rgba(var(--color-primary-500), 0.1); border: 1px solid rgba(var(--color-primary-500), 0.2)">
                <span class="material-icons-outlined text-xl" style="color: rgba(var(--color-primary-500), 1)">key</span>
              </div>
              <h4 class="text-lg font-black brand-font tracking-tight text-main">Credenciales de Autenticación</h4>
            </div>

            <div class="p-7 space-y-6">
              <!-- API Key input -->
              <div class="space-y-2.5">
                <label class="text-[10px] font-black uppercase tracking-[0.25em] ml-1" style="color: var(--text-muted)">API Key del Proyecto</label>
                <div class="flex items-center gap-2 p-2 rounded-2xl"
                     style="background: var(--bg-app); border: 1px solid var(--border-subtle)">
                  <input [type]="showApiKey() ? 'text' : 'password'"
                         [value]="parent.dashboard?.apiKey || ''"
                         readonly
                         class="flex-1 bg-transparent px-4 py-3 text-sm font-mono font-bold outline-none text-main">
                  <button (click)="showApiKey.set(!showApiKey())"
                          class="w-10 h-10 flex items-center justify-center rounded-xl transition-all"
                          style="background: var(--bg-surface); border: 1px solid var(--border-subtle)"
                          [title]="showApiKey() ? 'Ocultar' : 'Mostrar'">
                    <span class="material-icons-outlined text-lg" style="color: var(--text-muted)">
                      {{ showApiKey() ? 'visibility_off' : 'visibility' }}
                    </span>
                  </button>
                  <button (click)="copy(parent.dashboard?.apiKey || '')"
                          class="px-5 py-2.5 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
                          style="background: rgba(var(--color-primary-500), 1)">
                    Copiar
                  </button>
                </div>
                <p class="text-[9px] font-medium ml-1 italic" style="color: var(--text-muted)">
                  No compartas esta llave. Se usa para identificar tu hardware en el cloud.
                </p>
              </div>

              <!-- Serial -->
              <div class="space-y-2.5">
                <label class="text-[10px] font-black uppercase tracking-[0.25em] ml-1" style="color: var(--text-muted)">Número de Serie</label>
                <div class="flex items-center gap-2 p-2 rounded-2xl"
                     style="background: var(--bg-app); border: 1px solid var(--border-subtle)">
                  <input type="text" [value]="parent.dashboard?.deviceSerial || ''" readonly
                         class="flex-1 bg-transparent px-4 py-3 text-sm font-mono font-bold outline-none"
                         style="color: var(--text-muted)">
                  <button (click)="copy(parent.dashboard?.deviceSerial || '')"
                          class="w-10 h-10 flex items-center justify-center rounded-xl transition-all active:scale-95"
                          style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
                    <span class="material-icons-outlined text-lg" style="color: var(--text-muted)">content_copy</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Endpoint Guide -->
          <div class="rounded-[1.5rem]" style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
            <div class="px-7 pt-6 pb-5 flex items-center gap-4" style="border-bottom: 1px solid var(--border-subtle)">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center"
                   style="background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2)">
                <span class="material-icons-outlined text-xl text-indigo-500">code</span>
              </div>
              <h4 class="text-lg font-black brand-font tracking-tight text-main">Endpoint de Telemetría</h4>
            </div>
            <div class="p-7 space-y-5">
              <div class="p-4 rounded-2xl font-mono text-xs text-indigo-600 dark:text-indigo-400 overflow-x-auto whitespace-nowrap"
                   style="background: var(--bg-app); border: 1px solid var(--border-subtle)">
                POST https://belmarket-api.com/api/mecatronic/telemetry?apiKey=TU_LLAVE
              </div>
              <ul class="space-y-3">
                <li class="flex items-start gap-3 text-sm font-medium" style="color: var(--text-muted)">
                  <span class="material-icons-outlined text-lg text-emerald-500 flex-shrink-0 mt-0.5">check_circle</span>
                  Reporta datos cada 5–10 segundos para gráficas fluidas.
                </li>
                <li class="flex items-start gap-3 text-sm font-medium" style="color: var(--text-muted)">
                  <span class="material-icons-outlined text-lg text-emerald-500 flex-shrink-0 mt-0.5">check_circle</span>
                  Usa formato JSON simple: <code class="px-1.5 py-0.5 rounded-lg text-xs text-indigo-600 dark:text-indigo-400"
                       style="background: var(--bg-app)">{{ '{"temp": "25.4"}' }}</code>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- RIGHT: Help -->
        <div class="flex flex-col gap-5">
          <div class="rounded-[1.5rem] flex flex-col flex-1"
               style="background: var(--bg-surface); border: 1px solid var(--border-subtle)">
            <div class="p-7 flex-1 space-y-5">
              <div>
                <h4 class="text-lg font-black brand-font tracking-tight text-main mb-2">¿Necesitas Ayuda?</h4>
                <p class="text-sm font-medium leading-relaxed" style="color: var(--text-muted)">
                  Documentación preparada para ESP32, Arduino y Raspberry Pi.
                </p>
              </div>
              <div class="space-y-3">
                <button class="w-full p-4 rounded-2xl flex items-center justify-between text-[10px] font-black uppercase tracking-widest transition-all group text-main"
                        style="background: var(--bg-app); border: 1px solid var(--border-subtle)">
                  Descargar Librería C++
                  <span class="material-icons-outlined text-lg group-hover:translate-y-0.5 transition-transform"
                        style="color: rgba(var(--color-primary-500), 1)">download</span>
                </button>
                <button class="w-full p-4 rounded-2xl flex items-center justify-between text-[10px] font-black uppercase tracking-widest transition-all group text-main"
                        style="background: var(--bg-app); border: 1px solid var(--border-subtle)">
                  Guía de Referencia
                  <span class="material-icons-outlined text-lg group-hover:translate-x-0.5 transition-transform"
                        style="color: rgba(var(--color-primary-500), 1)">open_in_new</span>
                </button>
              </div>
            </div>

            <!-- Version chip -->
            <div class="mx-7 mb-7 p-4 rounded-2xl text-center"
                 style="background: rgba(var(--color-primary-500), 0.08); border: 1px solid rgba(var(--color-primary-500), 0.2)">
              <p class="text-[8px] font-black uppercase tracking-widest mb-1"
                 style="color: rgba(var(--color-primary-500), 1)">Versión del Cloud</p>
              <span class="text-sm font-bold text-main">v2.4.0 (Enterprise)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProjectSettingsComponent {
  protected parent = inject(ProjectPanelComponent);
  private toast = inject(ToastService);

  showApiKey = signal(false);

  copy(text: string): void {
    navigator.clipboard.writeText(text).then(() => this.toast.success('Copiado al portapapeles'));
  }
}
