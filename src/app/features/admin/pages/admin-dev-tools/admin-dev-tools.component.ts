import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { interval, Subject, takeUntil, filter, forkJoin, of } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { environment } from '../../../../../environments/environment';

interface DevStats {
  products: { total: number; active: number; mecatronic: number };
  users: { total: number };
  reservations: { total: number };
  reviews: { total: number };
  iot: { internal: number; external: number; total: number };
  security: { totalLogs: number; logsLastHour: number };
  notifications: { total: number };
  _meta: { generatedAt: string; environment: string };
}

interface SystemHealth {
  memory: { used: number; allocated: number; max: number; percentUsed: number };
  processors: number;
  os: string;
  timestamp: string;
}

interface TokenPayload {
  sub: string;
  roles: string[];
  iat: number;
  exp: number;
}

@Component({
  selector: 'app-admin-dev-tools',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-7xl mx-auto space-y-8 animate-fade-in pb-0">

      <!-- ─── Header ─── -->
      <div class="flex flex-col md:flex-row md:items-center gap-6 p-8 rounded-[2.5rem] bg-white dark:bg-[#0B1121] border border-subtle shadow-xl shadow-slate-200/50 dark:shadow-none relative overflow-hidden">
        <div class="absolute top-0 right-0 p-12 opacity-[0.03] dark:opacity-[0.07] pointer-events-none">
          <span class="material-icons-outlined text-[12rem]">terminal</span>
        </div>
        
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white shrink-0 relative z-10">
          <span class="material-icons-outlined text-3xl">developer_mode</span>
        </div>
        <div class="relative z-10">
          <div class="flex items-center gap-3 mb-1">
            <span class="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 text-[9px] font-black uppercase tracking-widest border border-indigo-500/20">Active Session</span>
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[9px] font-black uppercase tracking-widest border border-emerald-500/20">Actuator Live</span>
          </div>
          <h1 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Admin Developer Tools <span class="text-slate-400">v2.0</span></h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Monitor de sistema, diagnóstico de logs y herramientas de integridad del catálogo.</p>
        </div>

        <div class="md:ml-auto flex items-center gap-3 relative z-10">
           <button (click)="refreshAll()" class="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-black hover:scale-105 active:scale-95 transition-all shadow-lg active:shadow-none">
             <span class="material-icons-outlined text-sm">refresh</span>
             SINCRO MANUAL
           </button>
        </div>
      </div>

      <!-- ─── Grid Principal ─── -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        <!-- LEFT COLUMN (Main Metrics & Health) -->
        <div class="xl:col-span-8 space-y-8">
          
          <!-- Secciones de Salud JVM -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
             <!-- RAM Monitor -->
             <div class="p-8 rounded-[2rem] bg-white dark:bg-[#0B1121] border border-subtle shadow-sm flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-2">
                    <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Memoria JVM (RAM)</p>
                    <span class="text-[10px] font-black text-indigo-500">{{ systemHealth()?.memory?.percentUsed | number:'1.1-1' }}%</span>
                  </div>
                  <div class="h-3 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden mb-6 border border-subtle/50">
                    <div class="h-full bg-indigo-500 transition-all duration-1000 shadow-[0_0_12px_rgba(99,102,241,0.4)]"
                         [style.width.%]="systemHealth()?.memory?.percentUsed || 0"></div>
                  </div>
                </div>
                <div class="grid grid-cols-3 gap-2">
                  <div class="bg-slate-50 dark:bg-white/[0.02] p-3 rounded-xl border border-subtle">
                    <p class="text-[8px] font-black text-slate-400 uppercase">Usada</p>
                    <p class="text-xs font-black text-slate-800 dark:text-white">{{ systemHealth()?.memory?.used }}MB</p>
                  </div>
                  <div class="bg-slate-50 dark:bg-white/[0.02] p-3 rounded-xl border border-subtle">
                    <p class="text-[8px] font-black text-slate-400 uppercase">Reserva</p>
                    <p class="text-xs font-black text-slate-800 dark:text-white">{{ systemHealth()?.memory?.allocated }}MB</p>
                  </div>
                  <div class="bg-slate-50 dark:bg-white/[0.02] p-3 rounded-xl border border-subtle">
                    <p class="text-[8px] font-black text-slate-400 uppercase">Máx</p>
                    <p class="text-xs font-black text-slate-800 dark:text-white">{{ systemHealth()?.memory?.max }}MB</p>
                  </div>
                </div>
             </div>

             <!-- Latency / Stress Tool -->
             <div class="p-8 rounded-[2rem] bg-indigo-600 shadow-xl shadow-indigo-600/20 text-white flex flex-col justify-between relative overflow-hidden group">
                <div class="absolute -right-4 -top-4 opacity-10 group-hover:rotate-12 transition-transform duration-700">
                   <span class="material-icons-outlined text-[8rem]">speed</span>
                </div>
                <div class="relative z-10">
                   <p class="text-[10px] font-black opacity-70 uppercase tracking-widest">Prueba de Rendimiento (API)</p>
                   <h4 class="text-3xl font-black mt-1">{{ apiStatus() === 'OK' ? (apiPingMs() + ' ms') : '—' }}</h4>
                   <p class="text-[10px] font-bold opacity-60 mt-0.5">Latencia promedio por petición</p>
                </div>
                <div class="relative z-10 flex gap-2 mt-6">
                   <button (click)="runStressTest()" [disabled]="stressLoading()" 
                           class="flex-1 h-10 rounded-xl bg-white text-indigo-600 text-[10px] font-black uppercase hover:bg-slate-100 transition-colors disabled:opacity-50">
                      {{ stressLoading() ? 'Estresando...' : 'Run Stress Test' }}
                   </button>
                   <button (click)="openLogs()" class="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center hover:bg-indigo-400 transition-colors">
                      <span class="material-icons-outlined text-sm">visibility</span>
                   </button>
                </div>
             </div>
          </div>

          <!-- Catalog Tools (Seeder/Purge) -->
          <div class="p-8 rounded-[2.5rem] bg-white dark:bg-[#0B1121] border border-subtle">
            <div class="flex items-center gap-3 mb-8">
              <div class="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                <span class="material-icons-outlined">database</span>
              </div>
              <div>
                <h3 class="text-lg font-black text-slate-900 dark:text-white">Gestión de Catálogo e Integridad</h3>
                <p class="text-xs text-slate-500 font-bold">Operaciones de reconstrucción total de base de datos</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Seed -->
              <div class="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-subtle border-dashed hover:border-emerald-500/50 transition-all group">
                <h4 class="text-sm font-black text-slate-800 dark:text-white mb-2">Sembrar Catálogo</h4>
                <p class="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">Genera todos los productos, ofertas y variables IoT necesarias para pruebas de integración.</p>
                <button (click)="runSeeder()" [disabled]="seederLoading()" class="w-full h-11 rounded-xl bg-emerald-500 text-white text-xs font-black uppercase shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 active:scale-95 transition-all flex items-center justify-center gap-2">
                   <div *ngIf="seederLoading()" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                   {{ seederLoading() ? 'Poblando...' : 'Sembrar Datos Ahora' }}
                </button>
                <p *ngIf="seederResult()" class="mt-4 text-[10px] font-black text-emerald-600 text-center uppercase">{{ seederResult() }}</p>
              </div>
              <!-- Purge -->
              <div class="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-subtle border-dashed hover:border-rose-500/50 transition-all group">
                <h4 class="text-sm font-black text-slate-800 dark:text-white mb-2">Limpieza Profunda (Hard)</h4>
                <p class="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">Borrado físico de todas las tablas dependientes (IoT, Stock, Reservas) sin dejar rastros.</p>
                <div *ngIf="!purgeConfirmStep()">
                  <button (click)="purgeConfirmStep.set(true)" class="w-full h-11 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-500 text-xs font-black uppercase hover:bg-rose-500 hover:text-white transition-all">
                    Purgar Catálogo
                  </button>
                </div>
                <div *ngIf="purgeConfirmStep()" class="flex gap-2">
                   <button (click)="runPurge()" [disabled]="purgeLoading()" class="flex-1 h-11 rounded-xl bg-rose-600 text-white text-[10px] font-black uppercase shadow-lg shadow-rose-600/25">CONFIRMAR BORRADO</button>
                   <button (click)="purgeConfirmStep.set(false)" class="px-3 h-11 rounded-xl bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-white text-[10px] font-black">CANCELAR</button>
                </div>
                <p *ngIf="purgeResult()" class="mt-4 text-[10px] font-black text-rose-600 text-center uppercase">{{ purgeResult() }}</p>
              </div>
            </div>
          </div>

          <!-- Quick Info Cards Grid -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
             <div *ngFor="let stat of [
               { label: 'Productos', icon: 'inventory_2', val: devStats()?.products?.total || 0, color: 'text-indigo-500 bg-indigo-500/10' },
               { label: 'IoT', icon: 'developer_board', val: devStats()?.iot?.total || 0, color: 'text-violet-500 bg-violet-500/10' },
               { label: 'Security Logs', icon: 'bug_report', val: devStats()?.security?.totalLogs || 0, color: 'text-rose-500 bg-rose-500/10' },
               { label: 'Usuarios', icon: 'account_circle', val: devStats()?.users?.total || 0, color: 'text-blue-500 bg-blue-500/10' }
             ]" class="p-6 rounded-3xl bg-white dark:bg-[#0B1121] border border-subtle shadow-sm flex flex-col items-center text-center">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center mb-3" [ngClass]="stat.color">
                   <span class="material-icons-outlined text-xl">{{ stat.icon }}</span>
                </div>
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{{ stat.label }}</p>
                <h4 class="text-xl font-black text-slate-900 dark:text-white">{{ stat.val }}</h4>
             </div>
          </div>

        </div>

        <!-- RIGHT COLUMN (Token & Links) -->
        <div class="xl:col-span-4 space-y-8">
          
          <!-- JWT Inspector -->
          <div class="rounded-[2.5rem] bg-white dark:bg-[#0B1121] border border-subtle overflow-hidden shadow-sm">
             <div class="bg-indigo-600 p-8 text-white">
                <div class="flex items-center gap-4 mb-6">
                   <div class="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white border border-white/30 text-xl font-black">
                      {{ (tokenPayload()?.sub || '?').charAt(0).toUpperCase() }}
                   </div>
                   <div>
                      <h4 class="text-sm font-black truncate max-w-[180px]">{{ tokenPayload()?.sub || 'Usuario No Identificado' }}</h4>
                      <p class="text-[9px] font-bold opacity-60 uppercase tracking-widest">{{ (tokenPayload()?.roles || []).join(' · ') }}</p>
                   </div>
                </div>
                <div class="flex items-center justify-between mb-2">
                   <p class="text-[9px] font-black opacity-80 uppercase tracking-widest">Sesión Admin Restante</p>
                   <p class="text-[9px] font-black">{{ tokenTimePercent() }}%</p>
                </div>
                <div class="h-1.5 rounded-full bg-white/20 overflow-hidden mb-2">
                   <div class="h-full bg-white transition-all duration-1000 shadow-[0_0_10px_rgba(255,255,255,0.5)]" [style.width.%]="tokenTimePercent()"></div>
                </div>
                <p class="text-[10px] font-mono text-center opacity-80">{{ tokenTimeRemaining() }}</p>
             </div>
             <div class="p-8 space-y-4">
                <div *ngFor="let claim of tokenClaims().slice(0, 4)" class="bg-slate-50 dark:bg-white/[0.02] p-3 rounded-xl border border-subtle">
                   <p class="text-[8px] font-black text-slate-400 uppercase mb-1">{{ claim.key }}</p>
                   <p class="text-[10px] font-mono text-slate-600 dark:text-slate-300 truncate lowercase">{{ claim.value }}</p>
                </div>
             </div>
          </div>

          <!-- Quick JSON Links -->
          <div class="p-8 rounded-[2.5rem] bg-white dark:bg-[#0B1121] border border-subtle">
             <h3 class="text-sm font-black text-slate-900 dark:text-white mb-6 uppercase tracking-widest">Accesos Rápidos <span class="ml-2 px-1.5 py-0.5 rounded bg-blue-500 text-white text-[7px]">Viewer Active</span></h3>
             <div class="space-y-3">
                <button *ngFor="let link of quickLinks" 
                   (click)="handleLinkClick($event, link)"
                   class="w-full flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-subtle hover:border-indigo-500/50 transition-all text-left group">
                   <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform" [ngClass]="link.color">
                      <span class="material-icons-outlined text-sm">{{ link.icon }}</span>
                   </div>
                   <div class="min-w-0 flex-1">
                      <p class="text-xs font-black text-slate-800 dark:text-white group-hover:text-indigo-500 transition-colors">{{ link.label }}</p>
                   </div>
                   <span class="material-icons-outlined text-slate-300 text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                      {{ link.type === 'external' ? 'open_in_new' : 'visibility' }}
                   </span>
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ─── LOGS TERMINAL MODAL ─── -->
    <div *ngIf="viewingLogs()" class="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300">
      <div class="absolute inset-0 bg-slate-900/80 backdrop-blur-md" (click)="viewingLogs.set(false)"></div>
      <div class="relative w-full max-w-6xl h-[80vh] bg-[#0E1425] rounded-[2rem] border border-white/10 shadow-3xl flex flex-col overflow-hidden animate-in zoom-in-95">
        <!-- Header Terminal -->
        <div class="px-8 py-5 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
           <div class="flex items-center gap-3">
              <div class="flex gap-1.5">
                 <div class="w-3 h-3 rounded-full bg-rose-500"></div>
                 <div class="w-3 h-3 rounded-full bg-amber-500"></div>
                 <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
              </div>
              <p class="text-xs font-mono text-slate-500 font-black ml-4 flex items-center gap-2">
                 <span class="material-icons-outlined text-sm">terminal</span>
                 belmarket-server.log | development
              </p>
           </div>
           <button (click)="refreshLogs()" class="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white transition-colors">
              <span class="material-icons-outlined text-sm">refresh</span>
           </button>
        </div>
        <!-- Body Terminal -->
        <div class="flex-1 overflow-auto p-6 font-mono text-[11px] leading-relaxed select-text console-viewer">
           <div *ngIf="logsLoading()" class="flex flex-col items-center justify-center h-full gap-4">
              <div class="w-6 h-6 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
              <p class="text-slate-500 animate-pulse uppercase tracking-widest font-black">Reading log pool...</p>
           </div>
           <div *ngIf="!logsLoading()">
              <p *ngFor="let line of logLines()" class="mb-1">
                 <span class="text-indigo-500 font-black mr-2">>>></span>
                 <span [class]="getLogColor(line)">{{ line }}</span>
              </p>
              <div *ngIf="logLines().length === 0" class="text-center py-20 text-slate-600">
                 <p>No hay logs disponibles o el archivo está vacío.</p>
              </div>
           </div>
        </div>
        <div class="px-8 py-3 bg-black/40 border-t border-white/5 text-[9px] font-mono text-slate-500 flex justify-between">
           <span>Total: {{ logLines().length }} líneas cargadas</span>
           <span class="text-emerald-500 font-bold">READY</span>
        </div>
      </div>
    </div>

    <!-- ─── DATA VIEWER MODAL (Mixed Text/JSON) ─── -->
    <div *ngIf="viewingJson()" class="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300">
      <div class="absolute inset-0 bg-slate-900/80 backdrop-blur-md" (click)="viewingJson.set(false)"></div>
      <div class="relative w-full max-w-4xl max-h-[85vh] bg-white dark:bg-[#0B1121] rounded-[2.5rem] border border-subtle shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
         <div class="p-8 border-b border-subtle flex items-center justify-between">
            <div class="flex items-center gap-4">
               <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
                  <span class="material-icons-outlined">fact_check</span>
               </div>
               <div>
                  <h3 class="text-lg font-black text-slate-800 dark:text-white">{{ jsonTitle() }}</h3>
                  <p class="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Inspector de Salida BelMarket</p>
               </div>
            </div>
            <button (click)="viewingJson.set(false)" class="w-10 h-10 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-white hover:bg-rose-500 transition-all">
               <span class="material-icons-outlined">close</span>
            </button>
         </div>
         <div class="flex-1 overflow-auto p-8 font-mono text-[12px] bg-slate-50 dark:bg-black/20">
            <div *ngIf="jsonLoading()" class="flex flex-col items-center justify-center py-20 gap-4">
               <div class="w-8 h-8 border-3 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
               <p class="text-[10px] uppercase font-black text-slate-400 tracking-widest">Fetching data pool...</p>
            </div>
            <pre *ngIf="!jsonLoading() && jsonContent()" 
                 class="whitespace-pre-wrap p-6 rounded-2xl bg-white dark:bg-black border border-subtle text-slate-700 dark:text-slate-300 shadow-inner">
               {{ (jsonContent() | json) === 'null' || (jsonContent() | json) === '""' ? jsonContent() : (jsonContent() | json) }}
            </pre>
         </div>
         <div class="p-4 bg-slate-100 dark:bg-white/[0.02] border-t border-subtle text-center">
            <button (click)="copyToClipboard()" class="text-[10px] font-black text-indigo-500 hover:text-indigo-400 uppercase tracking-widest">
               {{ copySuccess() ? '¡Copiado al Portapapeles!' : 'Copiar respuesta completa' }}
            </button>
         </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .console-viewer { scrollbar-width: thin; scrollbar-color: #312e81 #0e1425; }
    .console-viewer::-webkit-scrollbar { width: 6px; }
    .console-viewer::-webkit-scrollbar-track { background: #0e1425; }
    .console-viewer::-webkit-scrollbar-thumb { background-color: #312e81; border-radius: 20px; }
  `]
})
export class AdminDevToolsComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  readonly apiBase = environment.apiUrl;
  readonly isProd = environment.production ?? false;
  readonly now = new Date();

  // ── States
  seederLoading = signal(false);
  seederResult = signal<string | null>(null);
  purgeLoading = signal(false);
  purgeResult = signal<string | null>(null);
  purgeConfirmStep = signal(false);
  
  apiStatus = signal<'—' | 'OK' | 'ERROR'>('—');
  apiPingMs = signal<number>(0);
  stressLoading = signal(false);

  devStats = signal<DevStats | null>(null);
  systemHealth = signal<SystemHealth | null>(null);
  
  viewingLogs = signal(false);
  logLines = signal<string[]>([]);
  logsLoading = signal(false);

  tokenPayload = signal<TokenPayload | null>(null);
  tokenClaims = signal<{ key: string; value: string }[]>([]);
  tokenTimePercent = signal<number>(100);
  tokenTimeRemaining = signal<string>('—');

  viewingJson = signal(false);
  jsonLoading = signal(false);
  jsonTitle = signal('');
  jsonContent = signal<any>(null);
  copySuccess = signal(false);

  quickLinks = [
    { label: 'Swagger UI (Live Docs)', url: `${environment.apiUrl}/swagger-ui.html`, icon: 'api', color: 'bg-emerald-500/10 text-emerald-500', type: 'external' },
    { label: 'Security Activity Logs', url: `${environment.apiUrl}/api/users/admin/security/logs`, icon: 'security', color: 'bg-rose-500/10 text-rose-500', type: 'internal' },
    { label: 'Raw Performance Stats', url: `${environment.apiUrl}/api/admin/dev/stats`, icon: 'analytics', color: 'bg-indigo-500/10 text-indigo-500', type: 'internal' },
    { label: 'System Configuration', url: `${environment.apiUrl}/api/settings`, icon: 'settings', color: 'bg-slate-500/10 text-slate-500', type: 'internal' },
  ];

  ngOnInit(): void {
    console.log('✅ Admin Dev Tools v2.0 Initialized with Live Metrics');
    this.refreshAll();
    this.startRealTime();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refreshAll() {
    this.loadStats();
    this.loadHealth();
    this.ping();
    this.decodeToken();
  }

  private startRealTime() {
    interval(1000).pipe(takeUntil(this.destroy$)).subscribe(() => this.decodeToken());
    interval(15000).pipe(takeUntil(this.destroy$), filter(() => this.canRefresh())).subscribe(() => {
      this.loadStats();
      this.loadHealth();
      this.ping();
    });
  }

  private canRefresh(): boolean {
    const payload = this.tokenPayload();
    if (!payload || !this.authService.isLoggedIn()) return false;
    return (payload.exp - (Date.now() / 1000)) > 5;
  }

  // ── Handlers
  loadStats() {
    this.http.get<DevStats>(`${this.apiBase}/api/admin/dev/stats`).subscribe(data => this.devStats.set(data));
  }

  loadHealth() {
    this.http.get<SystemHealth>(`${this.apiBase}/api/admin/dev/system-health`).subscribe(data => this.systemHealth.set(data));
  }

  ping() {
    const start = Date.now();
    this.http.get(`${this.apiBase}/api/admin/dev/system-health`).subscribe({
      next: () => { this.apiPingMs.set(Date.now() - start); this.apiStatus.set('OK'); },
      error: () => this.apiStatus.set('ERROR')
    });
  }

  runStressTest() {
    this.stressLoading.set(true);
    const start = Date.now();
    
    // Llamamos al nuevo endpoint de estrés real
    this.http.get<SystemHealth>(`${this.apiBase}/api/admin/dev/stress`).subscribe({
      next: (health) => {
        const duration = Date.now() - start;
        this.apiPingMs.set(duration);
        this.systemHealth.set(health); // Actualizamos el monitor con el pico de RAM
        
        // Mantener el estado un poco más para que el usuario vea el cambio
        setTimeout(() => {
          this.stressLoading.set(false);
          this.loadHealth(); // Recargar para ver cómo baja después del pico
        }, 2000);
      },
      error: () => {
        this.stressLoading.set(false);
        this.apiStatus.set('ERROR');
      }
    });
  }

  runSeeder() {
    this.seederLoading.set(true);
    this.seederResult.set(null);
    this.http.get(`${this.apiBase}/api/admin/seed/full-catalog`, { responseType: 'text' }).subscribe({
      next: (res) => { this.seederResult.set(res); this.seederLoading.set(false); this.loadStats(); },
      error: (e) => { this.seederResult.set('Error en Seeder'); this.seederLoading.set(false); }
    });
  }

  runPurge() {
    this.purgeLoading.set(true);
    this.purgeResult.set(null);
    this.http.delete(`${this.apiBase}/api/admin/seed/purge?confirm=CONFIRMAR`, { responseType: 'text' }).subscribe({
      next: (res) => { this.purgeResult.set(res); this.purgeLoading.set(false); this.purgeConfirmStep.set(false); this.loadStats(); },
      error: () => { this.purgeResult.set('Error en Purge'); this.purgeLoading.set(false); this.purgeConfirmStep.set(false); }
    });
  }

  openLogs() {
    this.viewingLogs.set(true);
    this.refreshLogs();
  }

  refreshLogs() {
    this.logsLoading.set(true);
    this.http.get<any>(`${this.apiBase}/api/admin/dev/logs`).subscribe({
      next: (res) => { this.logLines.set(res.lines || []); this.logsLoading.set(false); },
      error: () => { this.logLines.set(['❌ Error al conectar con el pool de logs']); this.logsLoading.set(false); }
    });
  }

  handleLinkClick(event: Event, link: any) {
    event.preventDefault();
    if (link.type === 'external') { window.open(link.url, '_blank'); return; }
    this.openJsonViewer(link.url, link.label);
  }

  openJsonViewer(url: string, title: string) {
    this.jsonLoading.set(true);
    this.jsonTitle.set(title);
    this.jsonContent.set(null);
    this.viewingJson.set(true);
    this.http.get(url, { responseType: 'text' }).subscribe({
      next: (raw) => {
        try { this.jsonContent.set(JSON.parse(raw)); } catch { this.jsonContent.set(raw); }
        this.jsonLoading.set(false);
      },
      error: (e) => { this.jsonContent.set({ error: 'Failed', details: e.message }); this.jsonLoading.set(false); }
    });
  }

  copyToClipboard() {
    const data = this.jsonContent();
    const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    navigator.clipboard.writeText(text).then(() => { this.copySuccess.set(true); setTimeout(() => this.copySuccess.set(false), 2000); });
  }

  getLogColor(line: string): string {
    if (line.includes('ERROR')) return 'text-rose-500';
    if (line.includes('WARN')) return 'text-amber-500';
    if (line.includes('INFO')) return 'text-sky-400';
    return 'text-slate-400';
  }

  private decodeToken() {
    const token = this.authService.getToken();
    if (!token) return;
    try {
      const payload: TokenPayload = JSON.parse(atob(token.split('.')[1]));
      this.tokenPayload.set(payload);
      this.tokenClaims.set(Object.entries(payload).map(([key, value]) => ({ key, value: String(value) })));
      const now = Date.now() / 1000;
      const remaining = payload.exp - now;
      this.tokenTimePercent.set(Math.round(Math.max(0, Math.min(100, (remaining / (payload.exp - payload.iat)) * 100))));
      this.tokenTimeRemaining.set(remaining > 0 ? `${Math.floor(remaining / 60)}m ${Math.floor(remaining % 60)}s` : 'Expirado');
    } catch { }
  }
}
