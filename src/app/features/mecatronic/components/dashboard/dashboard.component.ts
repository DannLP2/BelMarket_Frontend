import { Component, OnInit, OnDestroy, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MecatronicService, MecatronicDashboard, MecatronicVariable } from '../../services/mecatronic.service';
import { interval, Subscription, switchMap, startWith } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mecatronic-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-[#020617] text-white selection:bg-orange-500/30">
      <!-- High-Tech Animated Background -->
      <div class="fixed inset-0 overflow-hidden pointer-events-none">
        <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600/10 blur-[120px] rounded-full animate-pulse"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full animate-pulse" style="animation-delay: 2s"></div>
        <div class="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 py-8 md:py-12">
        <!-- Header: Control Center Navigation -->
        <header class="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
          <div class="flex items-center gap-6">
            <button routerLink="/catalog" class="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-95 group">
              <span class="material-icons-outlined text-slate-400 group-hover:text-white">arrow_back</span>
            </button>
            <div>
              <div class="flex items-center gap-3 mb-1">
                <span class="px-3 py-1 rounded-lg bg-orange-500/10 text-orange-500 text-[10px] font-black uppercase tracking-[0.2em] border border-orange-500/20">Control Remoto</span>
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
              <h1 class="text-3xl md:text-5xl font-black brand-font tracking-tight uppercase bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/40">
                Dashboard <span class="text-orange-500">Mecatrónico</span>
              </h1>
            </div>
          </div>

          <div class="flex items-center gap-4 bg-white/5 backdrop-blur-xl p-2 rounded-[2rem] border border-white/10 shadow-2xl">
             <div class="flex flex-col items-end px-4">
                <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">ID Dispositivo</span>
                <span class="text-sm font-mono font-bold text-white tracking-wider">BM-{{ productId() }}-IoT</span>
             </div>
             <div class="h-10 w-px bg-white/10"></div>
             <div class="px-4 py-2 flex items-center gap-3">
                <div class="flex flex-col items-end">
                   <span class="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none mb-1">Live Feed</span>
                   <span class="text-[11px] font-bold text-white/60">Actualizado hace {{ lastUpdateSeconds() }}s</span>
                </div>
                <div class="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/20">
                   <i class="ph-bold ph-broadcast text-emerald-500 text-xl"></i>
                </div>
             </div>
          </div>
        </header>

        <!-- Main Panel: Grid Layout -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <!-- Product Context (Mini Card) -->
          <div class="lg:col-span-1 p-8 rounded-[2.5rem] bg-gradient-to-br from-white/10 to-transparent border border-white/10 backdrop-blur-3xl shadow-2xl flex flex-col justify-between animate-in fade-in slide-in-from-left-4 duration-1000">
             <div>
                <p class="text-[10px] font-black text-orange-500 uppercase tracking-[0.3em] mb-4">Referencia Vinculada</p>
                <h3 class="text-2xl font-black leading-tight mb-4">{{ dashboard?.productName || 'Cargando...' }}</h3>
                <div class="w-full aspect-square rounded-[2rem] overflow-hidden border border-white/10 mb-6 bg-slate-800">
                   <img [src]="dashboard?.productImageUrl" class="w-full h-full object-cover">
                </div>
             </div>
             <button [routerLink]="['/product', dashboard?.productSlug]" 
                     class="group flex items-center justify-between w-full p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all font-black text-[11px] uppercase tracking-widest">
                Regresar al detalle
                <span class="material-icons-outlined text-xs group-hover:translate-x-1 transition-transform">arrow_forward</span>
             </button>
          </div>

          <!-- Variables Grid (The Masterpiece) -->
          <div class="md:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            @for (variable of dashboard?.variables; track variable.id) {
              <div class="relative group overflow-hidden p-8 rounded-[2.5rem] bg-[#0f172a]/60 border border-white/10 backdrop-blur-3xl shadow-2xl hover:border-orange-500/30 transition-all duration-500 flex flex-col justify-between animate-in zoom-in-95 duration-700"
                   [style.animation-delay]="($index * 100) + 'ms'">
                
                <!-- Glowing Accent -->
                <div class="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/5 blur-[60px] rounded-full group-hover:bg-orange-500/10 transition-all"></div>

                <div class="relative z-10">
                  <div class="flex justify-between items-start mb-10">
                    <div class="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:bg-orange-500 group-hover:border-transparent transition-all duration-700 shadow-inner">
                      <i [class]="variable.icon || 'ph ph-cpu'" class="text-2xl text-slate-400 group-hover:text-white transition-colors"></i>
                    </div>
                    <span class="px-3 py-1 rounded-lg bg-white/5 text-slate-400 text-[9px] font-black uppercase tracking-widest border border-white/5">{{ variable.type }}</span>
                  </div>

                  <h4 class="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">{{ variable.label }}</h4>
                  
                  @if (variable.type === 'SENSOR') {
                    <div class="flex items-baseline gap-2">
                       <span class="text-6xl font-black brand-font tracking-tighter text-white group-hover:text-orange-500 transition-colors drop-shadow-[0_0_20px_rgba(249,115,22,0.1)]">
                         {{ variable.lastValue }}
                       </span>
                       <span class="text-xl font-bold text-slate-600">{{ variable.unit }}</span>
                    </div>

                    <!-- Visual Progress Bar (Gauge Style) -->
                    <div class="mt-8 space-y-2">
                       <div class="flex justify-between text-[8px] font-black text-slate-600 uppercase tracking-widest">
                          <span>Status</span>
                          <span class="text-emerald-500">Normal</span>
                       </div>
                       <div class="h-2 w-full bg-white/5 rounded-full overflow-hidden p-0.5 border border-white/5">
                          <div class="h-full bg-gradient-to-r from-orange-600 to-orange-400 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(249,115,22,0.5)]" 
                               [style.width.%]="70"></div>
                       </div>
                    </div>
                  } @else {
                    <div class="flex items-center justify-between mt-4">
                       <div class="flex flex-col">
                          <span class="text-sm font-black tracking-tight" [class.text-emerald-400]="variable.lastValue === '1'" [class.text-slate-500]="variable.lastValue !== '1'">
                             {{ variable.lastValue === '1' ? 'ACTIVADO' : 'INACTIVO' }}
                          </span>
                          <span class="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em]">Ejecutando comando</span>
                       </div>

                       <!-- High-Tech Toggle -->
                       <button (click)="toggleAction(variable)"
                               class="relative w-20 h-10 rounded-full p-1.5 transition-all duration-500"
                               [ngClass]="variable.lastValue === '1' ? 'bg-orange-500' : 'bg-slate-800'">
                          <div class="absolute inset-0 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          <div class="w-7 h-7 bg-white rounded-full shadow-lg transition-transform duration-500 flex items-center justify-center"
                               [style.transform]="variable.lastValue === '1' ? 'translateX(40px)' : 'translateX(0)'">
                             <i class="ph ph-power text-orange-500 text-sm font-bold"></i>
                          </div>
                       </button>
                    </div>
                  }
                </div>

                <!-- Footer Accent -->
                <div class="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                   <div class="flex items-center gap-2">
                      <div class="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      <span class="text-[8px] font-black text-slate-500 uppercase tracking-widest">Señal Estable</span>
                   </div>
                   <span class="text-[8px] font-black text-slate-700 uppercase tracking-widest font-mono">ID:VAR-{{ variable.id }}</span>
                </div>
              </div>
            }

            @if (!dashboard?.variables?.length) {
              <div class="col-span-full py-40 flex flex-col items-center justify-center text-center">
                 <div class="w-32 h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center relative mb-8 group">
                    <div class="absolute inset-0 rounded-full border border-orange-500/20 animate-spin-slow"></div>
                    <i class="ph-duotone ph-gear-six text-6xl text-slate-700 group-hover:text-orange-500 transition-colors"></i>
                 </div>
                 <h2 class="text-2xl font-black mb-2 uppercase tracking-widest brand-font">Sincronización Pendiente</h2>
                 <p class="text-slate-500 max-w-sm font-medium">El dispositivo está conectado pero no se han configurado variables de monitoreo todavía.</p>
              </div>
            }
          </div>
        </div>

        <!-- Footer Analytics Info -->
        <footer class="mt-12 flex justify-center animate-in fade-in slide-in-from-bottom-4 duration-1000" style="animation-delay: 500ms">
           <div class="px-8 py-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl flex items-center gap-8">
              <div class="flex items-center gap-3">
                 <i class="ph ph-shield-check text-orange-500 text-xl"></i>
                 <span class="text-[10px] font-black uppercase tracking-widest text-slate-400">Conexión Encriptada SSL</span>
              </div>
              <div class="h-4 w-px bg-white/10"></div>
              <div class="flex items-center gap-3">
                 <i class="ph ph-database text-orange-500 text-xl"></i>
                 <span class="text-[10px] font-black uppercase tracking-widest text-slate-400">BelMarket Cloud Engine v2.0</span>
              </div>
           </div>
        </footer>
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
  `]
})
export class MecatronicDashboardComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private service = inject(MecatronicService);

  productId = signal<number | null>(null);
  dashboard?: MecatronicDashboard;
  lastUpdateSeconds = signal(0);
  
  private refreshSub?: Subscription;

  constructor() {
    // Timer to update "seconds ago" label
    setInterval(() => {
      this.lastUpdateSeconds.update(v => v + 1);
    }, 1000);
  }

  ngOnInit(): void {
    // 1. Get ID from Route Params
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) {
        this.productId.set(id);
        this.startPolling(id);
      }
    });
  }

  startPolling(id: number) {
    this.refreshSub?.unsubscribe();
    this.refreshSub = interval(3000)
      .pipe(
        startWith(0),
        switchMap(() => this.service.getDashboard(id))
      )
      .subscribe(data => {
        this.dashboard = data;
        this.lastUpdateSeconds.set(0); // Reset timer on every data update
      });
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }

  toggleAction(variable: MecatronicVariable): void {
    const newValue = variable.lastValue === '1' ? '0' : '1';
    
    // Optimistic UI Update
    variable.lastValue = newValue;
    
    this.service.sendAction(variable.id, newValue).subscribe();
  }
}
