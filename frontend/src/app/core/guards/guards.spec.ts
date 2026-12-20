import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { authGuard } from './auth.guard';
import { guestGuard } from './guest.guard';
import { roleGuard } from './role.guard';

describe('Route Guards', () => {
  let authSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(() => {
    authSpy = jasmine.createSpyObj<AuthService>('AuthService', [
      'restoreSession',
      'userRole',
      'getDashboardRoute'
    ]);

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: authSpy }]
    });
    router = TestBed.inject(Router);
  });

  it('authGuard redirects unauthenticated users to /login', async () => {
    authSpy.restoreSession.and.returnValue(of(false));
    const result = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, { url: '/customer/dashboard' } as RouterStateSnapshot)
      ) as Observable<boolean | UrlTree>
    );
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('roleGuard redirects mismatched role to /forbidden', async () => {
    authSpy.restoreSession.and.returnValue(of(true));
    authSpy.userRole.and.returnValue('User');
    const guard = roleGuard(['Admin']);
    const result = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        guard({} as ActivatedRouteSnapshot, { url: '/admin/trains' } as RouterStateSnapshot)
      ) as Observable<boolean | UrlTree>
    );
    expect(router.serializeUrl(result as UrlTree)).toBe('/forbidden');
  });

  it('guestGuard redirects authenticated user to dashboard', async () => {
    authSpy.restoreSession.and.returnValue(of(true));
    authSpy.getDashboardRoute.and.returnValue('/customer/dashboard');
    const result = await firstValueFrom(
      TestBed.runInInjectionContext(() =>
        guestGuard({} as ActivatedRouteSnapshot, { url: '/login' } as RouterStateSnapshot)
      ) as Observable<boolean | UrlTree>
    );
    expect(router.serializeUrl(result as UrlTree)).toBe('/customer/dashboard');
  });
});
