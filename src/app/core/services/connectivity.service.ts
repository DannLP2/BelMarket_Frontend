import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { catchError, of, take } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConnectivityService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/settings`;
  
  isServerOffline = signal<boolean>(false);
  isServiceError = signal<boolean>(false);
  private checkInterval: any = null;

  constructor() {
    // Escuchar cambios de red (offline/online de navegador)
    window.addEventListener('online', () => this.checkConnectivity());
    window.addEventListener('offline', () => this.isServerOffline.set(true));
  }

  /**
   * Sets the server connection status (Status 0 / Network)
   */
  setOffline(status: boolean) {
    this.isServerOffline.set(status);
    this.handlePolling();
  }

  /**
   * Sets the service health status (Status 500 / Database)
   */
  setServiceError(status: boolean) {
    this.isServiceError.set(status);
    this.handlePolling();
  }

  private handlePolling() {
    const shouldPoll = this.isServerOffline() || this.isServiceError();
    if (shouldPoll) {
      this.startPolling();
    } else {
      this.stopPolling();
    }
  }

  private startPolling() {
    if (this.checkInterval) return;
    
    // Intentar reconectar cada 15 segundos
    this.checkInterval = setInterval(() => {
      this.checkConnectivity();
    }, 15000);
  }

  private stopPolling() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  checkConnectivity() {
    // We check a lightweight public endpoint to see if server and service are back
    this.http.get(this.apiUrl, { observe: 'response' }).pipe(
      take(1),
      catchError(() => {
        return of(null);
      })
    ).subscribe(response => {
      if (response && response.status !== 0 && response.status < 500) {
        // Both Server and Service are back!
        this.isServerOffline.set(false);
        this.isServiceError.set(false);
        this.stopPolling();
      } else if (response && response.status >= 500) {
        // Server responded but service is still erroring
        this.isServerOffline.set(false);
        this.isServiceError.set(true);
      } else {
        // Still no server connection
        this.isServerOffline.set(true);
      }
    });
  }
}
