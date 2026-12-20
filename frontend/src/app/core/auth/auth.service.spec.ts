import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';

function makeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('should always send role=User on public registration', () => {
    service
      .register({
        name: 'Priya Sharma',
        email: 'priya@example.com',
        phone: '9876543210',
        password: 'Password@123'
      })
      .subscribe();

    const req = httpMock.expectOne('/api/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.role).toBe('User');
    req.flush({ message: 'User registered successfully', userId: 1 });
  });

  it('should login, store token, and fetch /api/auth/me', () => {
    const token = makeJwt({ exp: Math.floor(Date.now() / 1000) + 3600, role: 'User' });

    service.login({ email: 'priya@example.com', password: 'Password@123' }).subscribe((user) => {
      expect(user.email).toBe('priya@example.com');
      expect(service.isAuthenticated()).toBeTrue();
      expect(service.userRole()).toBe('User');
    });

    const loginReq = httpMock.expectOne('/api/auth/login');
    expect(loginReq.request.method).toBe('POST');
    loginReq.flush({ token, userId: 1, role: 'User' });

    const meReq = httpMock.expectOne('/api/auth/me');
    expect(meReq.request.method).toBe('GET');
    meReq.flush({
      userId: 1,
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '9876543210',
      role: 'User'
    });
  });

  it('should clear session and navigate on logout', () => {
    const navSpy = spyOn(router, 'navigate').and.resolveTo(true);
    service.logout('/login');
    expect(service.isAuthenticated()).toBeFalse();
    expect(navSpy).toHaveBeenCalledWith(['/login']);
  });
});
