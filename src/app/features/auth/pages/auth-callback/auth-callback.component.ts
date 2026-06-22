import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 bg-white dark:bg-gray-900 flex flex-col items-center justify-center z-[2000]">
      <div class="relative w-24 h-24 mb-8">
        <!-- Premium Loader -->
        <div class="absolute inset-0 rounded-full border-4 border-gray-100 dark:border-gray-800"></div>
        <div class="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin"></div>
        <div class="absolute inset-4 rounded-3xl bg-brand-gradient shadow-lg shadow-primary-500/20 flex items-center justify-center animate-pulse">
          <span class="material-icons-outlined text-white text-2xl font-black">lock</span>
        </div>
      </div>
      <h2 class="text-2xl font-black brand-font tracking-tight text-main dark:text-white mb-2 animate-pulse">
        Finalizando inicio de sesión...
      </h2>
      <p class="text-muted text-[10px] font-black tracking-[0.2em] uppercase">
        Conectando de forma segura con Google
      </p>
    </div>
  `
})
export class AuthCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      const refreshToken = params['refreshToken'];
      const error = params['error'];

      if (token && refreshToken) {
        this.handleSuccess(token, refreshToken);
      } else if (token) {
        this.handleSuccess(token, null);
      } else if (error) {
        this.handleError(error);
      } else {
        this.router.navigate(['/']);
      }
    });
  }

  private handleSuccess(token: string, refreshToken: string | null = null): void {
    this.authService.getProfile(token).subscribe({
      next: (user) => {
        // Construct full AuthResponse, injecting both tokens into user data
        const fullUser = { ...user, token, refreshToken };
        this.authService.handleAuthentication(fullUser as any);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.handleError('No se pudo obtener el perfil del usuario');
      }
    });
  }

  private handleError(error: string): void {
    this.toastService.error('Error al iniciar sesión con Google: ' + error);
    this.router.navigate(['/']);
  }
}
