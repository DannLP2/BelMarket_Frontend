import { Injectable, signal } from '@angular/core';

export interface OmniboxSelection {
  entityType: 'product' | 'user' | 'reservation';
  id: number;
  timestamp: number; // Ensures re-selecting same ID triggers the effect
}

@Injectable({
  providedIn: 'root'
})
export class OmniboxNavigationService {
  /** Controls whether the Omnibox dialog is visible */
  readonly isOpen = signal(false);

  /** The last selected entity from the Omnibox */
  readonly selection = signal<OmniboxSelection | null>(null);

  open() {
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
  }

  toggle() {
    this.isOpen.set(!this.isOpen());
  }

  select(entityType: OmniboxSelection['entityType'], id: number) {
    this.isOpen.set(false);
    // Use timestamp to ensure same-ID re-selection still triggers effects
    this.selection.set({ entityType, id, timestamp: Date.now() });
  }

  clearSelection() {
    this.selection.set(null);
  }
}
