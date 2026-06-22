import { Component, EventEmitter, Input, OnChanges, Output, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate } from '@angular/animations';
import { MecatronicService, MecatronicDashboard } from '../../services/mecatronic.service';
import { AppModalComponent } from '../../../../shared/components/app-modal/app-modal.component';
import { AppMobileModalComponent } from '../../../../shared/components/app-mobile-modal/app-mobile-modal.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

type WizardStep = 'welcome' | 'form' | 'connecting' | 'success' | 'error';

@Component({
  selector: 'app-device-setup-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule, AppModalComponent, AppMobileModalComponent],
  template: `
    <!-- ─── DESKTOP Modal (LG+) ─────────────────────────────────── -->
    <app-modal
      *ngIf="!isMobile()"
      [isOpen]="isVisible"
      (close)="closeWizard()"
      size="md"
      variant="standard"
      [hasFooter]="false"
      title="Vincular Dispositivo"
      [subtitle]="device?.productName || 'BelMarket IoT'"
      [closable]="step() !== 'connecting'">
      <div modal-body>
        <ng-container *ngTemplateOutlet="wizardBody"></ng-container>
      </div>
    </app-modal>

    <!-- ─── MOBILE Modal (<LG) ──────────────────────────────────── -->
    <app-mobile-modal
      *ngIf="isMobile()"
      [isOpen]="isVisible"
      (close)="closeWizard()"
      variant="standard"
      [hasFooter]="false"
      title="Vincular Dispositivo"
      [subtitle]="device?.productName || 'BelMarket IoT'"
      [closable]="step() !== 'connecting'">
      <div modal-body>
        <ng-container *ngTemplateOutlet="wizardBody"></ng-container>
      </div>
    </app-mobile-modal>

    <!-- ─── Shared Step Content ─────────────────────────────────── -->
    <ng-template #wizardBody>
      <div class="min-h-[350px] flex flex-col justify-center py-2">

        <!-- STEP 1: WELCOME -->
        <div *ngIf="step() === 'welcome'" [@stepAnimation] class="text-center">
          <!-- Premium Squircle Image Container -->
          <div class="w-44 h-32 mx-auto mb-8 relative group/img">
            <div class="absolute -inset-3 bg-gradient-to-br from-primary-500/20 to-indigo-500/20 rounded-[2.5rem] blur-2xl opacity-40 animate-pulse"></div>
            <div class="relative w-full h-full bg-slate-100 dark:bg-slate-800 rounded-[2.2rem] p-1.5 shadow-2xl border border-white/50 dark:border-white/10 overflow-hidden">
              <img [src]="device?.productImageUrl || 'assets/images/placeholder.png'"
                   class="w-full h-full object-cover rounded-[1.8rem] transition-transform duration-700 group-hover/img:scale-110"
                   alt="Device">
              <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
            </div>
          </div>
          <h2 class="text-2xl font-black text-slate-900 dark:text-white mb-3">Conecta tu Tablero</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-sm mx-auto leading-relaxed">
            Antes de enviar comandos o monitorear sensores, debes vincular físicamente esta placa
            <strong>{{ device?.productName }}</strong> a tu cuenta de BelMarket ingresando su Llave de Activación.
          </p>
          <button (click)="step.set('form')"
                  class="w-full py-4 rounded-2xl bg-primary-500 text-white font-bold tracking-wide hover:bg-primary-600 active:scale-95 transition-all shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2">
            <span>Comenzar Vinculación</span>
            <span class="material-icons-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>

        <!-- STEP 2: FORM -->
        <div *ngIf="step() === 'form'" [@stepAnimation] class="flex flex-col h-full">
          <h2 class="text-xl font-black text-slate-900 dark:text-white mb-2 text-center">Ingresa las Credenciales</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-8 text-center max-w-[40ch] mx-auto">
            Revisa la caja de tu dispositivo o la etiqueta trasera para encontrar el Número de Serie y el PIN de Vinculación Seguro.
          </p>

          <div class="space-y-5">
            <!-- Serial Field -->
            <div>
              <label class="block text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Número de Serie Físico
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span class="material-icons-outlined text-slate-400 text-[18px]">tag</span>
                </div>
                <input type="text" [(ngModel)]="inputSerial"
                       placeholder="Ej. BM-IOT-9928"
                       class="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-900/50 border border-subtle rounded-2xl text-slate-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none">
              </div>
            </div>

            <!-- PIN Field -->
            <div>
              <label class="block text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                PIN de Vinculación
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span class="material-icons-outlined text-slate-400 text-[18px]">lock</span>
                </div>
                <input type="password" [(ngModel)]="inputPin"
                       placeholder="••••••••"
                       class="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-900/50 border border-subtle rounded-2xl text-slate-900 dark:text-white font-mono text-lg tracking-widest focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none">
              </div>
            </div>
          </div>

          <div class="mt-auto pt-8 flex gap-3">
            <button (click)="step.set('welcome')"
                    class="flex-1 py-3.5 rounded-2xl bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-gray-700 transition-all">
              Atrás
            </button>
            <button (click)="simulateConnection()"
                    [disabled]="!inputSerial || !inputPin"
                    class="flex-1 py-3.5 rounded-2xl bg-indigo-500 text-white font-bold hover:bg-indigo-600 active:scale-95 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed">
              Vincular
            </button>
          </div>
        </div>

        <!-- STEP 3: CONNECTING -->
        <div *ngIf="step() === 'connecting'" [@stepAnimation] class="text-center flex flex-col items-center justify-center py-6">
          <!-- Radar Animation -->
          <div class="relative w-28 h-28 mb-8 flex items-center justify-center mx-auto">
            <div class="absolute inset-0 border-2 border-indigo-500/20 rounded-full animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
            <div class="absolute inset-2 border-2 border-primary-500/30 rounded-full animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite_0.5s]"></div>
            <div class="w-14 h-14 bg-gradient-to-br from-indigo-500 to-primary-500 rounded-full flex items-center justify-center shadow-xl shadow-primary-500/30">
              <span class="material-icons-outlined text-white animate-spin">sync</span>
            </div>
          </div>

          <h2 class="text-xl font-black text-slate-900 dark:text-white mb-2">Conectando...</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 max-w-[30ch] mx-auto">
            Validando información y estableciendo el túnel seguro hacia el servidor IoT.
          </p>
        </div>

        <!-- STEP ERROR -->
        <div *ngIf="step() === 'error'" [@stepAnimation] class="text-center py-4 text-rose-500">
          <div class="w-24 h-24 mx-auto bg-rose-50 dark:bg-rose-500/10 rounded-full flex items-center justify-center mb-6 border border-rose-200 dark:border-rose-500/20 text-rose-500">
            <span class="material-icons-outlined text-4xl">gpp_bad</span>
          </div>
          <h2 class="text-2xl font-black text-slate-900 dark:text-white mb-2">Error de Vinculación</h2>
          <p class="text-sm text-rose-500/80 mb-8 max-w-[32ch] mx-auto">
            {{ errorMessage || 'No pudimos verificar las credenciales de este dispositivo. Intenta de nuevo.' }}
          </p>
          <button (click)="step.set('form')"
                  class="w-full py-4 rounded-2xl bg-rose-500/10 text-rose-600 font-bold hover:bg-rose-500/20 active:scale-95 transition-all">
            Reintentar
          </button>
        </div>

        <!-- STEP 4: SUCCESS -->
        <div *ngIf="step() === 'success'" [@stepAnimation] class="text-center py-4 text-emerald-500">
          <div class="w-24 h-24 mx-auto bg-emerald-50 dark:bg-emerald-500/10 rounded-full flex items-center justify-center mb-6">
            <div class="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)] animate-[bounce_1s_ease-in-out_1]">
              <span class="material-icons-outlined text-4xl">check</span>
            </div>
          </div>
          <h2 class="text-2xl font-black text-slate-900 dark:text-white mb-2">¡Vinculación Exitosa!</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-[32ch] mx-auto">
            Tu dispositivo ya está en línea y sincronizado con tu cuenta. Tienes el control total.
          </p>
          <button (click)="finalizeSuccess()"
                  class="w-full py-4 rounded-2xl bg-emerald-500 text-white font-bold tracking-wide hover:bg-emerald-600 active:scale-95 transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2">
            Abrir Panel IoT de Control
          </button>
        </div>

      </div>
    </ng-template>
  `,
  animations: [
    trigger('stepAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(15px)' }),
        animate('300ms 100ms cubic-bezier(0.16, 1, 0.3, 1)', style({ opacity: 1, transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        style({ position: 'absolute', width: '100%' }),
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateX(-15px)' }))
      ])
    ])
  ]
})
export class DeviceSetupWizardComponent implements OnChanges {
  private mecatronicService = inject(MecatronicService);
  private breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).pipe(
      map(result => result.matches)
    ),
    { initialValue: false }
  );

  @Input() isVisible: boolean = false;
  @Input() device: MecatronicDashboard | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() bindSuccess = new EventEmitter<{ serial: string, pin: string }>();

  step = signal<WizardStep>('welcome');
  inputSerial: string = '';
  inputPin: string = '';
  errorMessage: string = '';

  // Resets wizard state when opening
  ngOnChanges() {
    if (this.isVisible) {
      this.step.set('welcome');
      this.inputSerial = '';
      this.inputPin = '';
    }
  }

  closeWizard() {
    this.close.emit();
  }

  simulateConnection() {
    this.step.set('connecting');
    this.errorMessage = '';

    if (!this.device) {
      this.errorMessage = 'Dispositivo no seleccionado.';
      this.step.set('error');
      return;
    }

    this.mecatronicService.bindDevice(this.device.productId, this.inputSerial, this.inputPin).subscribe({
      next: () => {
        setTimeout(() => this.step.set('success'), 600);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err?.error?.message || 'Revisa meticulosamente el Serial y PIN de vinculación y comprueba tu conexión.';
        this.step.set('error');
      }
    });
  }

  finalizeSuccess() {
    this.bindSuccess.emit({
      serial: this.inputSerial,
      pin: this.inputPin
    });
  }
}
