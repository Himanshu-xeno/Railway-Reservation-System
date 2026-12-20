import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { jwtInterceptor } from './jwt.interceptor';

describe('jwtInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(() => {
    authSpy = jasmine.createSpyObj<AuthService>('AuthService', ['token', 'handleSessionExpired']);
    authSpy.token.and.returnValue('test-jwt-token');

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authSpy }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('attaches Bearer token on /api requests', () => {
    http.get('/api/trains').subscribe();
    const req = httpMock.expectOne('/api/trains');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-jwt-token');
    req.flush([]);
  });

  it('handles 401 by triggering handleSessionExpired', () => {
    http.get('/api/reservations/history').subscribe({ error: () => {} });
    const req = httpMock.expectOne('/api/reservations/history');
    req.flush({ statusCode: 401, message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
    expect(authSpy.handleSessionExpired).toHaveBeenCalled();
  });

  it('handles 403 by navigating to /forbidden', () => {
    const navSpy = spyOn(router, 'navigate').and.resolveTo(true);
    http.get('/api/reservations').subscribe({ error: () => {} });
    const req = httpMock.expectOne('/api/reservations');
    req.flush({ statusCode: 403, message: 'Forbidden' }, { status: 403, statusText: 'Forbidden' });
    expect(navSpy).toHaveBeenCalledWith(['/forbidden']);
  });
});
