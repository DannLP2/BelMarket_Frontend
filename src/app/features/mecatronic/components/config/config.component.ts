import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MecatronicService, MecatronicDashboard } from '../../services/mecatronic.service';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-mecatronic-config',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-transparent p-4 md:p-8 animate-in fade-in duration-700">
      
      <!-- Premium Glass Header -->
      <div class="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="flex items-center gap-5">
          <button (click)="goBack()" 
                  class="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-95 group">
            <span class="material-icons-outlined text-slate-400 group-hover:text-white">arrow_back</span>
          </button>
          <div class="flex items-center gap-4">
            <div class="p-3 bg-orange-500/10 rounded-2xl border border-orange-500/20 shadow-inner">
              <i class="ph-bold ph-gear-six text-3xl text-orange-500 animate-spin-slow"></i>
            </div>
            <div>
              <h2 class="text-2xl md:text-3xl font-black text-main dark:text-white brand-font tracking-tight uppercase">Configuración <span class="text-orange-500">IoT</span></h2>
              <p class="text-muted text-[10px] font-black uppercase tracking-[0.2em] mt-1 opacity-60">Personaliza variables y actuadores para BM-{{ productId() }}</p>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3 px-6 py-3 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10">
           <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Estado API</span>
           <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]"></div>
           <span class="text-xs font-mono font-bold text-white/80">BelMarket-Cloud Active</span>
        </div>
      </div>

      <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <!-- Form Section: Master Glass Panel -->
        <div class="lg:col-span-5 h-fit p-8 rounded-[2.5rem] bg-white/80 dark:bg-slate-900/40 backdrop-blur-3xl border border-white dark:border-white/10 shadow-2xl animate-in slide-in-from-left-4 duration-1000">
          <h3 class="text-sm font-black text-main dark:text-white uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
             <span class="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
             Añadir Nueva Variable
          </h3>
          
          <form (ngSubmit)="addVariable()" #form="ngForm" class="space-y-6">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div class="space-y-2">
                <label class="text-[9px] font-black text-muted uppercase tracking-widest ml-1">Clave (JSON Key)</label>
                <div class="relative group">
                  <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm group-focus-within:text-orange-500 transition-colors">code</span>
                  <input type="text" name="fieldKey" [(ngModel)]="newVar.fieldKey" required
                         placeholder="ej: temp"
                         class="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none text-sm font-bold text-main dark:text-white transition-all">
                </div>
              </div>
              <div class="space-y-2">
                <label class="text-[9px] font-black text-muted uppercase tracking-widest ml-1">Nombre Visible</label>
                <div class="relative group">
                   <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm group-focus-within:text-orange-500 transition-colors">label</span>
                   <input type="text" name="label" [(ngModel)]="newVar.label" required
                          placeholder="ej: Temperatura"
                          class="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none text-sm font-bold text-main dark:text-white transition-all">
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div class="space-y-2">
                <label class="text-[9px] font-black text-muted uppercase tracking-widest ml-1">Tipo de Variable</label>
                <div class="relative group">
                   <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm group-focus-within:text-orange-500 transition-colors">sensors</span>
                   <select name="variableType" [(ngModel)]="newVar.variableType" required
                           class="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none text-sm font-bold text-main dark:text-white transition-all appearance-none">
                     <option value="SENSOR">Sensor (Lectura)</option>
                     <option value="ACTUATOR">Actuador (Acción)</option>
                   </select>
                </div>
              </div>
              <div class="space-y-2">
                <label class="text-[9px] font-black text-muted uppercase tracking-widest ml-1">Unidad (ej: °C)</label>
                <div class="relative group">
                   <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm group-focus-within:text-orange-500 transition-colors">straighten</span>
                   <input type="text" name="unit" [(ngModel)]="newVar.unit"
                          placeholder="-"
                          class="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none text-sm font-bold text-main dark:text-white transition-all">
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-[9px] font-black text-muted uppercase tracking-widest ml-1">Icono (Phosphor Icons)</label>
              <div class="relative group">
                 <span class="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm group-focus-within:text-orange-500 transition-colors">grid_view</span>
                 <input type="text" name="icon" [(ngModel)]="newVar.icon"
                        placeholder="ej: ph ph-thermometer"
                        class="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none text-sm font-bold text-main dark:text-white transition-all">
              </div>
            </div>

            <button type="submit" [disabled]="!form.valid || loading()"
                    class="w-full py-5 bg-orange-600 hover:bg-orange-700 disabled:opacity-30 text-white font-black uppercase tracking-[0.2em] text-[11px] rounded-[1.8rem] shadow-2xl shadow-orange-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3">
              <span *ngIf="!loading()" class="material-icons-outlined text-sm">cloud_upload</span>
              <div *ngIf="loading()" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>{{ loading() ? 'Sincronizando...' : 'Guardar en la Nube' }}</span>
            </button>
          </form>
        </div>

        <!-- List Section: Monitor Glass Panel -->
        <div class="lg:col-span-7 p-8 rounded-[2.5rem] bg-white/60 dark:bg-slate-900/20 backdrop-blur-3xl border border-white dark:border-white/10 shadow-2xl animate-in slide-in-from-right-4 duration-1000">
          <div class="flex items-center justify-between mb-8">
            <h3 class="text-sm font-black text-main dark:text-white uppercase tracking-[0.3em] flex items-center gap-3">
               <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
               Arquitectura de Datos
            </h3>
            <span class="text-[9px] font-black text-muted uppercase tracking-widest bg-gray-100 dark:bg-white/5 px-3 py-1.5 rounded-lg border border-subtle">
               {{ dashboard?.variables?.length || 0 }} Variables Activas
            </span>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (v of dashboard?.variables; track v.id) {
              <div class="group relative overflow-hidden flex flex-col justify-between p-6 bg-white dark:bg-slate-900/60 rounded-[2rem] border border-gray-100 dark:border-white/5 hover:border-orange-500/30 transition-all duration-500">
                <div class="absolute -top-10 -right-10 w-24 h-24 bg-orange-500/5 blur-[30px] rounded-full group-hover:bg-orange-500/10 transition-all"></div>
                
                <div class="flex items-center justify-between mb-4 relative z-10">
                  <div class="w-12 h-12 bg-gray-50 dark:bg-white/5 rounded-2xl flex items-center justify-center border border-subtle group-hover:bg-orange-500 group-hover:border-transparent transition-all duration-500">
                    <i [class]="v.icon || 'ph ph-cpu'" class="text-xl text-orange-500 group-hover:text-white"></i>
                  </div>
                  <button class="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all active:scale-90 flex items-center justify-center border border-rose-500/20">
                     <i class="ph ph-trash text-sm"></i>
                  </button>
                </div>

                <div class="relative z-10">
                  <h4 class="font-black text-main dark:text-white text-sm uppercase tracking-tight mb-1">{{ v.label }}</h4>
                  <div class="flex items-center gap-3">
                     <span class="text-[8px] font-black text-slate-400 uppercase tracking-widest bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded">{{ v.type }}</span>
                     <span class="text-[8px] font-mono font-bold text-orange-600 dark:text-orange-400">#{{ v.key }}</span>
                  </div>
                </div>
              </div>
            }

            @if (!dashboard?.variables?.length) {
              <div class="col-span-full py-24 flex flex-col items-center justify-center text-center opacity-60">
                 <div class="w-20 h-20 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-6">
                    <i class="ph-duotone ph-file-dashed text-4xl text-slate-400"></i>
                 </div>
                 <p class="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em]">No hay arquitectura definida</p>
                 <p class="text-[10px] font-bold text-slate-400 mt-2">Personaliza este producto añadiendo su primera variable</p>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes spin-slow {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .animate-spin-slow {
      animation: spin-slow 12s linear infinite;
    }
    ::placeholder { 
      font-weight: 700;
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 0.1em;
      opacity: 0.3;
    }
  `]
})
export class MecatronicConfigComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(MecatronicService);
  private toastService = inject(ToastService);

  productId = signal<number | null>(null);
  dashboard?: MecatronicDashboard;
  loading = signal(false);

  newVar: any = {
    fieldKey: '',
    label: '',
    variableType: 'SENSOR',
    unit: '',
    icon: ''
  };

  ngOnInit(): void {
    // Correctly obtain ID from route params
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) {
        this.productId.set(id);
        this.loadState(id);
      }
    });
  }

  loadState(id: number): void {
    this.service.getDashboard(id).subscribe({
      next: (data) => this.dashboard = data,
      error: (err) => this.toastService.error('Error al cargar configuración')
    });
  }

  addVariable(): void {
    const id = this.productId();
    if (!id) return;

    this.loading.set(true);
    this.service.configureVariable(id, this.newVar).subscribe({
      next: () => {
        this.loading.set(false);
        this.toastService.success('Mecatrónica actualizada');
        this.newVar = { fieldKey: '', label: '', variableType: 'SENSOR', unit: '', icon: '' };
        this.loadState(id);
      },
      error: () => {
        this.loading.set(false);
        this.toastService.error('Ocurrió un error al guardar');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/products']);
  }
}
