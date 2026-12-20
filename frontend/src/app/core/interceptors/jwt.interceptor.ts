import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../services/toast.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  const token = authService.token();
  const isApiRequest = req.url.startsWith('/api');
  const isAuthPublic = req.url.includes('/api/auth/login') || req.url.includes('/api/auth/register');

  const requestToSend =
    token && isApiRequest
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : req;

  return next(requestToSend).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthPublic) {
        authService.handleSessionExpired();
      } else if (error.status === 403) {
        toast.error('Access denied. You do not have permission to perform this action.');
        void router.navigate(['/forbidden']);
      }
      return throwError(() => error);
    })
  );
};
