import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LoginRequestDto,
  LoginResponseDto,
  RegisterRequestDto,
  RegisterResponseDto,
  UserDto,
  UserRole
} from '../models';
import { ToastService } from '../services/toast.service';

const TOKEN_KEY = 'railone_jwt_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  private readonly tokenSignal = signal<string | null>(this.readStoredToken());
  private readonly userSignal = signal<UserDto | null>(null);
  private readonly initializedSignal = signal<boolean>(false);

  readonly token = this.tokenSignal.asReadonly();
  readonly currentUser = this.userSignal.asReadonly();
  readonly initialized = this.initializedSignal.asReadonly();

  readonly isAuthenticated = computed(() => {
    const token = this.tokenSignal();
    return Boolean(token && !this.isTokenExpired(token));
  });

  readonly userRole = computed<UserRole | null>(() => {
    const user = this.userSignal();
    if (user) {
      return user.role;
    }
    return this.extractRoleFromToken(this.tokenSignal());
  });

  login(payload: LoginRequestDto): Observable<UserDto> {
    return this.http.post<LoginResponseDto>(`${environment.apiBaseUrl}/auth/login`, payload).pipe(
      tap((res) => {
        this.storeToken(res.token);
      }),
      switchMap(() => this.fetchCurrentUser())
    );
  }

  register(payload: Omit<RegisterRequestDto, 'role'>): Observable<RegisterResponseDto> {
    const request: RegisterRequestDto = {
      ...payload,
      role: 'User'
    };
    return this.http.post<RegisterResponseDto>(`${environment.apiBaseUrl}/auth/register`, request);
  }

  fetchCurrentUser(): Observable<UserDto> {
    return this.http.get<UserDto>(`${environment.apiBaseUrl}/auth/me`).pipe(
      tap((user) => {
        this.userSignal.set(user);
        this.initializedSignal.set(true);
      })
    );
  }

  restoreSession(): Observable<boolean> {
    const token = this.tokenSignal();
    if (!token || this.isTokenExpired(token)) {
      this.clearSession();
      this.initializedSignal.set(true);
      return of(false);
    }

    if (this.userSignal()) {
      this.initializedSignal.set(true);
      return of(true);
    }

    return this.fetchCurrentUser().pipe(
      map(() => true),
      catchError(() => {
        this.clearSession();
        this.initializedSignal.set(true);
        return of(false);
      })
    );
  }

  logout(redirectTo = '/login'): void {
    this.clearSession();
    this.toast.info('You have been signed out.');
    void this.router.navigate([redirectTo]);
  }

  handleSessionExpired(): void {
    const wasAdmin = this.userRole() === 'Admin';
    this.clearSession();
    this.toast.warning('Your session has expired. Please sign in again.');
    void this.router.navigate([wasAdmin ? '/admin/login' : '/login']);
  }

  getDashboardRoute(role: UserRole | null = this.userRole()): string {
    return role === 'Admin' ? '/admin/dashboard' : '/customer/dashboard';
  }

  private clearSession(): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  private storeToken(token: string): void {
    this.tokenSignal.set(token);
    try {
      sessionStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Ignore storage errors
    }
  }

  private readStoredToken(): string | null {
    try {
      const token = sessionStorage.getItem(TOKEN_KEY);
      if (token && !this.isTokenExpired(token)) {
        return token;
      }
      if (token) {
        sessionStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  }

  private isTokenExpired(token: string): boolean {
    const payload = this.decodePayload(token);
    if (!payload || typeof payload['exp'] !== 'number') {
      return true;
    }
    return Date.now() >= payload['exp'] * 1000;
  }

  private extractRoleFromToken(token: string | null): UserRole | null {
    if (!token) {
      return null;
    }
    const payload = this.decodePayload(token);
    if (!payload) {
      return null;
    }
    const rawRole = payload['role'] ?? payload['Role'];
    if (rawRole === 'Admin' || rawRole === 'User') {
      return rawRole;
    }
    return null;
  }

  private decodePayload(token: string): Record<string, unknown> | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = atob(base64);
      return JSON.parse(json) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}
