import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, AuthUser, LoginRequest, SignupRequest } from '../models/user.model';

const TOKEN_KEY = 'token';
const USER_ID_KEY = 'userId';
const USER_DATA_KEY = 'codevault_user';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = environment.apiUrl;

  private readonly _token = signal<string | null>(null);
  private readonly _userId = signal<string | null>(null);
  private readonly _user = signal<AuthUser | null>(null);

  readonly token = this._token.asReadonly();
  readonly userId = this._userId.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => {
    const token = this._token();
    const userId = this._userId();
    return Boolean(token && userId && !this.isTokenExpired(token));
  });

  constructor() {
    this.restoreSession();
  }

  signup(payload: SignupRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/user/signup`, payload)
      .pipe(tap((res) => this.persistSession(res)));
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/user/login`, payload)
      .pipe(tap((res) => this.persistSession(res)));
  }

  updateStoredUser(partial: Partial<AuthUser>): void {
    const current = this._user();
    if (!current) {
      return;
    }
    const updated: AuthUser = { ...current, ...partial };
    this._user.set(updated);
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(updated));
  }

  logout(redirectToLogin = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_ID_KEY);
    localStorage.removeItem(USER_DATA_KEY);
    this._token.set(null);
    this._userId.set(null);
    this._user.set(null);

    if (redirectToLogin) {
      void this.router.navigate(['/auth']);
    }
  }

  private persistSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_ID_KEY, res.user._id);
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(res.user));

    this._token.set(res.token);
    this._userId.set(res.user._id);
    this._user.set(res.user);
  }

  private restoreSession(): void {
    const token = localStorage.getItem(TOKEN_KEY);
    const userId = localStorage.getItem(USER_ID_KEY);

    if (!token || !userId || this.isTokenExpired(token)) {
      this.logout(false);
      return;
    }

    this._token.set(token);
    this._userId.set(userId);

    const rawUser = localStorage.getItem(USER_DATA_KEY);
    if (rawUser) {
      try {
        this._user.set(JSON.parse(rawUser) as AuthUser);
      } catch {
        localStorage.removeItem(USER_DATA_KEY);
      }
    }
  }

  private isTokenExpired(token: string): boolean {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return true;
    }

    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const decoded = JSON.parse(atob(padded)) as { exp?: unknown };
      if (typeof decoded.exp === 'number') {
        return decoded.exp * 1000 <= Date.now();
      }
      return false;
    } catch {
      return true;
    }
  }
}
