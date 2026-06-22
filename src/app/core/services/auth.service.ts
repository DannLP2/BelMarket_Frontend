import { Injectable, signal, inject, Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, throwError, switchMap } from 'rxjs';
import { AuthResponse, RegisterRequest } from '../../models/user.model';
import { OfferService } from './offer.service';
import { ReservationService } from './reservation.service';
import { environment } from '../../../environments/environment';
import { AuthTransitionService } from './auth-transition.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  
  currentUser = signal<AuthResponse | null>(this.getStoredUser());
  showAuthModal = signal(false);
  authModalView = signal<'login' | 'register' | 'verify' | 'forgot-password' | 'reset-password'>('login');
  returnUrl = signal<string | null>(null);
  showProfileModal = signal(false);

  // Legal Modals
  showTermsModal = signal(false);
  showPrivacyModal = signal(false);

  // Dashboard Selector
  showDashboardSelector = signal(false);

  // Support Mode (Impersonation)
  isImpersonating = signal(this.checkImpersonation());
  adminUser = signal<AuthResponse | null>(this.getStoredAdmin());

  private router = inject(Router);

  constructor(
    private http: HttpClient, 
    private offerService: OfferService,
    private injector: Injector,
    private authTransitionService: AuthTransitionService
  ) {}

  login(credentials: { email: string; password?: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        if (response.token) {
          this.handleAuthentication(response);
        }
      })
    );
  }

  register(request: RegisterRequest, image?: File): Observable<AuthResponse> {
    if (image) {
      const formData = new FormData();
      // Enviar el request como un JSON blob dentro del multipart
      formData.append('user', new Blob([JSON.stringify(request)], { type: 'application/json' }));
      formData.append('image', image);
      return this.http.post<AuthResponse>(`${this.apiUrl}/register`, formData).pipe(
        tap(response => {
          if (!response.needsVerification) {
            this.handleAuthentication(response);
          }
        })
      );
    }
    
    // Si no hay imagen, enviamos como multipart pero solo con la parte 'user' 
    // para mantener consistencia con el backend que ahora espera multipart/form-data
    const formData = new FormData();
    formData.append('user', new Blob([JSON.stringify(request)], { type: 'application/json' }));
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, formData).pipe(
      tap(response => {
        if (!response.needsVerification) {
          this.handleAuthentication(response);
        }
      })
    );
  }

  verifyEmail(email: string, code: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/verify-email`, { email, code }).pipe(
      tap(response => {
        if (response.token) {
          this.handleAuthentication(response);
        }
      })
    );
  }

  forgotPassword(email: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(email: string, code: string, newPassword: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/reset-password`, { email, code, newPassword });
  }

  refreshToken(refreshToken: string): Observable<{accessToken: string, refreshToken: string}> {
    return this.http.post<{accessToken: string, refreshToken: string}>(`${this.apiUrl}/refresh`, { refreshToken }).pipe(
      tap(res => {
        const current = this.currentUser();
        if (current) {
          const updated = { ...current, token: res.accessToken, refreshToken: res.refreshToken };
          localStorage.setItem('user', JSON.stringify(updated));
          this.currentUser.set(updated);
        }
      })
    );
  }

  /**
   * Performs a full silent sync: refreshes tokens AND re-fetches profile.
   * Crucial for role updates via SSE without forced logouts.
   */
  refreshSession(): Observable<AuthResponse> {
    const currentRefresh = this.getRefreshToken();
    if (!currentRefresh) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    return this.refreshToken(currentRefresh).pipe(
      switchMap(tokens => this.getProfile(tokens.accessToken)),
      tap(profile => {
        // 🔒 Now using the safe updateUserState method to avoid token regression
        this.updateUserState(profile);
      })
    );
  }

  uploadProfilePicture(file: File): Observable<AuthResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<AuthResponse>(`${environment.apiUrl}/api/users/profile/picture`, formData);
  }

  logout() {
    this.authTransitionService.startLogoutTransition();
    
    // Call backend to revoke tokens
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
      next: () => console.log('Backend logout successful'),
      error: (err) => console.error('Backend logout failed', err)
    });

    setTimeout(() => {
      localStorage.removeItem('user');
      sessionStorage.removeItem('hasSeenOffersModal');
      localStorage.removeItem('belmarket_cart');
      const reservationService = this.injector.get(ReservationService);
      reservationService.clearCart();
      this.currentUser.set(null);
      this.router.navigate(['/']);
      this.authTransitionService.endTransition();
    }, 1200);
  }

  openLogin() {
    this.authModalView.set('login');
    this.showAuthModal.set(true);
  }

  openRegister() {
    this.authModalView.set('register');
    this.showAuthModal.set(true);
  }

  closeAuthModal() {
    this.showAuthModal.set(false);
  }

  openProfile() {
    this.showProfileModal.set(true);
  }

  closeProfileModal() {
    this.showProfileModal.set(false);
  }

  getProfile(token: string): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${environment.apiUrl}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
  }

  // --- Support Mode (Impersonation) ---

  impersonate(user: AuthResponse) {
    if (this.isImpersonating()) return;

    // 1. Save Current Admin to sessionStorage
    const currentAdmin = this.currentUser();
    if (!currentAdmin) return;
    
    sessionStorage.setItem('admin_session', JSON.stringify(currentAdmin));
    this.adminUser.set(currentAdmin);

    // 2. Set Target User as Current but KEEP Admin Tokens
    // We create a "Ghost User": Target Info + Admin Security Credentials
    const ghostUser: AuthResponse = {
      ...currentAdmin, // Start with admin credentials
      ...user,         // Override with target user info (id, name, email, role)
      token: currentAdmin.token, // Explicitly keep tokens
      refreshToken: currentAdmin.refreshToken
    };

    this.isImpersonating.set(true);
    this.handleAuthentication(ghostUser, false);
    
    // 3. Navigate to Home to see what user sees
    this.router.navigate(['/']);
  }

  stopImpersonating() {
    if (!this.isImpersonating()) return;

    const storedAdmin = this.getStoredAdmin();
    if (storedAdmin) {
      // 1. Restore Admin as Current
      this.handleAuthentication(storedAdmin, false);
      sessionStorage.removeItem('admin_session');
      this.adminUser.set(null);
      this.isImpersonating.set(false);
      
      // 2. Navigate back to Admin Dashboard
      this.router.navigate(['/admin/dashboard']);
    } else {
      // Fallback
      this.logout();
    }
  }

  private checkImpersonation(): boolean {
    return sessionStorage.getItem('admin_session') !== null;
  }

  private getStoredAdmin(): AuthResponse | null {
    const stored = sessionStorage.getItem('admin_session');
    return stored ? JSON.parse(stored) : null;
  }

  public handleAuthentication(response: AuthResponse, isLogin: boolean = true) {
    localStorage.setItem('user', JSON.stringify(response));
    this.currentUser.set(response);
    
    if (isLogin) {
      // Close modal before animating!
      this.closeAuthModal();
      this.authTransitionService.startLoginTransition(response.name || 'Usuario');
      
      setTimeout(() => {
        this.authTransitionService.endTransition();
        this.offerService.openModal();
        
        const returnUrl = this.returnUrl();
        const roles = response.roles || [];
        const isStaff = roles.includes('ADMIN') || roles.includes('DELIVERER');

        if (returnUrl) {
           this.router.navigateByUrl(returnUrl);
           this.returnUrl.set(null);
        } else if (isStaff && !response.defaultDashboard) {
           // First login or no preference set — show the selector
           this.showDashboardSelector.set(true);
        } else if (response.defaultDashboard === 'ADMIN' || (!response.defaultDashboard && roles.includes('ADMIN'))) {
           this.router.navigate(['/admin/dashboard']);
        } else if (response.defaultDashboard === 'DELIVERY' || (!response.defaultDashboard && roles.includes('DELIVERER'))) {
           this.router.navigate(['/delivery/dashboard']);
        }
        // CLIENT or default: stay on home page
      }, 1500);
    }
  }

  updateUserState(updatedUser: Partial<AuthResponse>) {
    const current = this.currentUser();
    if (current) {
      // Append a timestamp to break cache if updating profile picture
      if (updatedUser.profilePictureUrl) {
        const separator = updatedUser.profilePictureUrl.includes('?') ? '&' : '?';
        const baseUrl = updatedUser.profilePictureUrl.split(/[?&]t=/)[0];
        updatedUser.profilePictureUrl = `${baseUrl}${separator}t=${Date.now()}`;
      }

      // 🛡️ CRITICAL: Filter out null/undefined tokens to avoid overwriting 
      // the valid active session during silent profile syncs.
      const cleanUpdate = { ...updatedUser };
      if (cleanUpdate.token === null || cleanUpdate.token === undefined) delete cleanUpdate.token;
      if (cleanUpdate.refreshToken === null || cleanUpdate.refreshToken === undefined) delete cleanUpdate.refreshToken;
      
      const newUser = { ...current, ...cleanUpdate };
      this.handleAuthentication(newUser, false);
    }
  }

  private getStoredUser(): AuthResponse | null {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  }

  getToken(): string | null {
    return this.currentUser()?.token || null;
  }

  getRefreshToken(): string | null {
    return this.currentUser()?.refreshToken || null;
  }

  isAdmin(): boolean {
    return this.currentUser()?.roles?.includes('ADMIN') || false;
  }
 
  isDeliverer(): boolean {
    return this.currentUser()?.roles?.includes('DELIVERER') || false;
  }

  isSuperAdmin(): boolean {
    return this.currentUser()?.roles?.includes('SUPER_ADMIN') || false;
  }

  /**
   * Returns true if user is regular ADMIN but NOT SUPER_ADMIN.
   * Useful for restricting sensitive forensic audit UI.
   */
  isOnlyAdmin(): boolean {
    const roles = this.currentUser()?.roles || [];
    return roles.includes('ADMIN') && !roles.includes('SUPER_ADMIN');
  }
 
  isStaff(): boolean {
    return this.isAdmin() || this.isDeliverer() || this.isSuperAdmin();
  }

  isLoggedIn(): boolean {
    return !!this.currentUser();
  }
}
