import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  const isPublic = req.url.includes('/auth/') || 
                   req.url.includes('/public/') || 
                   req.url.endsWith('/banners') || 
                   req.url.endsWith('/settings') ||
                   req.url.endsWith('/categories') ||
                   req.url.endsWith('/brands');

  if (token && !isPublic) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req);
};
