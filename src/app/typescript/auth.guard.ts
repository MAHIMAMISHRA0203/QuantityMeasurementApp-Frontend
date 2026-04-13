import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    const token = this.authService.getToken();

    if (this.authService.isTokenValid(token)) {
      return true;
    }

    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('current_user');

    this.router.navigate(['/login']);
    return false;
  }
}
