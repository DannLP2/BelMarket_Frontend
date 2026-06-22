import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConnectivityService } from '../../../core/services/connectivity.service';

@Component({
  selector: 'app-offline-overlay',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="connectivityService.isServerOffline() || connectivityService.isServiceError()" class="offline-overlay">
      <div class="glass-card">
        <div class="status-indicator">
          <div class="pulse-ring"></div>
          <span *ngIf="connectivityService.isServerOffline()" class="material-icons-outlined status-icon">cloud_off</span>
          <span *ngIf="connectivityService.isServiceError()" class="material-icons-outlined status-icon" style="color: #f59e0b">cloud_sync</span>
        </div>
        
        <h1 class="title">
          {{ connectivityService.isServerOffline() ? 'Sin Conexión' : 'Servicio en Ajustes' }}
        </h1>
        <p class="description">
          {{ connectivityService.isServerOffline() 
              ? 'Estamos teniendo dificultades para conectar con el servidor. BelMarket intentará reconectarse automáticamente.' 
              : 'Estamos realizando mejoras técnicas en nuestra base de datos. Por favor espera unos momentos mientras regresamos.' 
          }}
        </p>

        <div class="loading-steps">
          <div class="step-line">
            <div class="progress" [style.background]="connectivityService.isServiceError() ? '#f59e0b' : '#ef4444'"></div>
          </div>
          <span class="retry-text" [style.color]="connectivityService.isServiceError() ? '#f6ad55' : '#ef4444'">
            {{ connectivityService.isServerOffline() ? 'Reintentando conexión...' : 'Sincronizando base de datos...' }}
          </span>
        </div>

        <button (click)="retryNow()" class="retry-button">
          Reintentar Ahora
        </button>
      </div>
    </div>
  `,
  styles: [`
    .offline-overlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(15, 23, 42, 0.7);
      backdrop-filter: blur(12px);
      transition: all 0.5s ease;
      animation: fadeIn 0.4s ease;
    }

    .glass-card {
      background: rgba(30, 41, 59, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 2rem;
      padding: 3rem 2rem;
      max-width: 400px;
      width: 90%;
      text-align: center;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(20px);
    }

    .status-indicator {
      position: relative;
      width: 80px;
      height: 80px;
      margin: 0 auto 2rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .status-icon {
      font-size: 3rem;
      color: #ef4444;
      z-index: 2;
    }

    .pulse-ring {
      position: absolute;
      width: 100%;
      height: 100%;
      border: 3px solid #ef4444;
      border-radius: 50%;
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }

    .title {
      color: white;
      font-size: 1.875rem;
      font-weight: 800;
      margin-bottom: 1rem;
      font-family: 'Outfit', sans-serif;
    }

    .description {
      color: #94a3b8;
      line-height: 1.6;
      margin-bottom: 2rem;
    }

    .loading-steps {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 2rem;
    }

    .step-line {
      width: 100%;
      height: 4px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 9999px;
      overflow: hidden;
    }

    .progress {
      width: 40%;
      height: 100%;
      background: linear-gradient(90deg, #ef4444, #f87171);
      border-radius: 9999px;
      animation: sweep 1.5s ease-in-out infinite;
    }

    .retry-text {
      font-size: 0.875rem;
      color: #ef4444;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .retry-button {
      background: white;
      color: #0f172a;
      border: none;
      padding: 0.75rem 2rem;
      border-radius: 1rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
      width: 100%;
    }

    .retry-button:hover {
      background: #f1f5f9;
      transform: translateY(-2px);
    }

    @keyframes pulse {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 15px rgba(239, 68, 68, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
    }

    @keyframes sweep {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(250%); }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `]
})
export class AppOfflineOverlayComponent {
  connectivityService = inject(ConnectivityService);

  retryNow() {
    this.connectivityService.checkConnectivity();
  }
}
