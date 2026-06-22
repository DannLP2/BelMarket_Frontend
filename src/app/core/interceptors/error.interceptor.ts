import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn, HttpEvent, HttpContextToken } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError, switchMap, BehaviorSubject, filter, take, Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { ConnectivityService } from '../services/connectivity.service';

let isRefreshing = false;
let refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toastService = inject(ToastService);
  const connectivityService = inject(ConnectivityService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthUrl = req.url.includes('/auth/');

      if (error.status === 401 && !isAuthUrl) {
        return handle401Error(req, next, authService, toastService);
      } else if (error.status === 401 && req.url.includes('/auth/refresh')) {
        if (authService.isLoggedIn()) {
          authService.logout();
          toastService.warning('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
          authService.openLogin();
        }
      } else if (error.status === 403) {
        if (authService.isLoggedIn()) {
          authService.logout();
          toastService.warning('Tu sesión no es válida o ha expirado. Por favor, inicia sesión de nuevo.');
          authService.openLogin();
        } else if (!isAuthUrl) {
          router.navigate(['/']);
        }
      } else if (error.status === 500 && !isAuthUrl) {
        // Fallo crítico de servidor — NO activar para rutas de dev tools
        const isDevRoute = req.url.includes('/admin/dev/') || req.url.includes('/admin/seed/');
        if (!isDevRoute) {
          console.error('Fallo crítico del servidor (500). Verifique logs del backend.');
          connectivityService.setServiceError(true);
        } else {
          console.warn('[DevTools] 500 en ruta de desarrollo, ignorado globalmente:', req.url);
        }
      } else if (error.status === 400 && !isAuthUrl) {
        const message = error.error?.message || 'Ocurrió un error inesperado. Por favor, intenta de nuevo.';
        const isPriceError = message === 'PRECIO_DESACTUALIZADO';

        if (!req.context.get(SKIP_ERROR_TOAST) && !connectivityService.isServiceError() && !isPriceError) {
          toastService.error(message);
        }
      } else if (error.status === 0) {
        // Sin conexión al servidor
        if (!connectivityService.isServerOffline()) {
        }
        connectivityService.setOffline(true);
      }
      return throwError(() => error);
    })
  );
};

function handle401Error(request: HttpRequest<any>, next: HttpHandlerFn, authService: AuthService, toastService: ToastService): Observable<HttpEvent<any>> {
  // If we are already refreshing, wait for the new token
  if (isRefreshing) {
    return refreshTokenSubject.pipe(
      filter(token => token != null),
      take(1),
      switchMap(token => {
        if (token === 'FAILURE') {
          return throwError(() => new Error('Session expired'));
        }
        return next(request.clone({
          setHeaders: { Authorization: `Bearer ${token}` }
        }));
      })
    );
  }

  // If not refreshing, check if we've ALREADY refreshed (stale request case)
  const currentToken = authService.getToken();
  const requestToken = request.headers.get('Authorization')?.replace('Bearer ', '');

  if (currentToken && requestToken && currentToken !== requestToken) {
    // A refresh already happened! Retry with the new current token
    return next(request.clone({
      setHeaders: { Authorization: `Bearer ${currentToken}` }
    }));
  }

  // Start the refresh process
  isRefreshing = true;
  refreshTokenSubject.next(null);

  const refreshToken = authService.getRefreshToken();
  if (refreshToken) {
    return authService.refreshToken(refreshToken).pipe(
      switchMap((response: any) => {
        isRefreshing = false;
        refreshTokenSubject.next(response.accessToken);
        return next(request.clone({
          setHeaders: { Authorization: `Bearer ${response.accessToken}` }
        }));
      }),
      catchError((err) => {
        isRefreshing = false;
        refreshTokenSubject.next('FAILURE');
        // La lógica de cerrar sesión, abrir el modal y mostrar el toast
        // ya se ejecuta en la validación principal del interceptor (líneas arriba)
        // para la ruta /auth/refresh. Por ende, aquí solo lanzamos el error.
        return throwError(() => err);
      })
    );
  } else {
    isRefreshing = false;
    refreshTokenSubject.next('FAILURE');

    // Only open login if they WERE logged in but lost the session
    if (authService.isLoggedIn()) {
      authService.logout();
      authService.openLogin();
      toastService.warning('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
    }

    return throwError(() => new Error('No refresh token available'));
  }
}
