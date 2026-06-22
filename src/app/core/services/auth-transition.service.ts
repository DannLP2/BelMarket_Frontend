import { Injectable, signal } from '@angular/core';

export type AuthTransitionType = 'login' | 'logout' | null;

export interface AuthTransitionState {
  isActive: boolean;
  type: AuthTransitionType;
  userName?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthTransitionService {
  state = signal<AuthTransitionState>({ isActive: false, type: null });

  startLoginTransition(userName: string) {
    this.state.set({ isActive: true, type: 'login', userName });
  }

  startLogoutTransition() {
    this.state.set({ isActive: true, type: 'logout' });
  }

  endTransition() {
    this.state.set({ isActive: false, type: this.state().type, userName: this.state().userName });
    setTimeout(() => {
      this.state.set({ isActive: false, type: null });
    }, 500); // Allow fade-out animation to finish
  }
}
