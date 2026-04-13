import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

interface User {
  email: string;
  name: string;
  id: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API_URL = 'http://localhost:8080';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';

  constructor(private http: HttpClient, private router: Router) {}

  loginWithGoogle(): void {
    window.location.href = `${this.API_URL}/oauth2/authorization/google`;
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/login`, { email, password })
      .pipe(
        tap(response => {
          if (response?.data?.token) {
            this.handleOAuthSuccess(response.data.token, {
              email: response.data.email,
              name: response.data.name,
              id: response.data.id
            });
          }
        })
      );
  }

  signup(name: string, email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/signup`, { name, email, password })
      .pipe(
        tap(response => {
          if (response?.data?.token) {
            this.handleOAuthSuccess(response.data.token, {
              email: response.data.email,
              name: response.data.name,
              id: response.data.id
            });
          }
        })
      );
  }

  handleOAuthSuccess(token: string, user: User): void {
    sessionStorage.setItem(this.TOKEN_KEY, token);
    sessionStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return this.isTokenValid(this.getToken());
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  getCurrentUser(): User | null {
    const user = sessionStorage.getItem(this.USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  getCurrentUsername(): string {
    return this.getCurrentUser()?.name || '';
  }

  isTokenValid(token: string | null): boolean {
    if (!token) {
      return false;
    }

    const parts = token.split('.');
    if (parts.length !== 3) {
      return true;
    }

    const payload = this.decodeJwtPayload(parts[1]);
    if (!payload) {
      return false;
    }

    return !payload['exp'] || payload['exp'] > Math.floor(Date.now() / 1000);
  }

  private decodeJwtPayload(payload: string): Record<string, any> | null {
    try {
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), '=');
      return JSON.parse(atob(padded));
    } catch {
      return null;
    }
  }
}
