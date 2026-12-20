import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../auth/auth.service';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.restoreSession().pipe(
    map((isValid) => {
      if (!isValid) {
        return true;
      }
      return router.createUrlTree([authService.getDashboardRoute()]);
    })
  );
};
