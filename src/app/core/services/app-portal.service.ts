import { Injectable, signal } from '@angular/core';
import { Portal } from '@angular/cdk/portal';

@Injectable({
  providedIn: 'root'
})
export class AppPortalService {
  /**
   * Holds the currently active modal or fullscreen portal.
   * Components will register themselves here to be rendered at the app root.
   */
  readonly activePortal = signal<Portal<any> | null>(null);

  /**
   * Holds a secondary portal outlet for overlays like action bars or notifications.
   * This allows them to coexist with main portals.
   */
  readonly activeOverlayPortal = signal<Portal<any> | null>(null);

  /**
   * Sets the active portal to be rendered in the global host.
   */
  setPortal(portal: Portal<any> | null) {
    this.activePortal.set(portal);
  }

  setOverlayPortal(portal: Portal<any> | null) {
    this.activeOverlayPortal.set(portal);
  }

  /**
   * Helper to clear the active portal.
   */
  clearPortal() {
    this.activePortal.set(null);
  }

  clearOverlayPortal() {
    this.activeOverlayPortal.set(null);
  }
}
