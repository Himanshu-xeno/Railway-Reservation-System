import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { UserRole } from '../models';

export const roleGuard = (allowedRoles: UserRole[]): CanActivateFn => {
  return (_route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return authService.restoreSession().pipe(
      map((isValid) => {
        if (!isValid) {
          const targetLogin = state.url.startsWith('/admin') ? '/admin/login' : '/login';
          return router.createUrlTree([targetLogin]);
        }

        const role = authService.userRole();
        if (role && allowedRoles.includes(role)) {
          return true;
        }

        return router.createUrlTree(['/forbidden']);
      })
    );
  };
};
