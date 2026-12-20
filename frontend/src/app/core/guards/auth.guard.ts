import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../auth/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.restoreSession().pipe(
    map((isValid) => {
      if (isValid) {
        return true;
      }
      const targetLogin = state.url.startsWith('/admin') ? '/admin/login' : '/login';
      return router.createUrlTree([targetLogin]);
    })
  );
};
