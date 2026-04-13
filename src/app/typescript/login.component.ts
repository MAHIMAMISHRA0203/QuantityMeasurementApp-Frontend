import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: '../templates/login.component.html',
  styleUrls: ['../styles/login.component.css']
})
export class LoginComponent {
  email = '';
  password = '';
  message = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.route.queryParams.subscribe(params => {
      const mergedParams = {
        ...this.parseHashParams(),
        ...params
      };

      if (mergedParams['error']) {
        this.message = 'Google login failed. Please try again.';
        return;
      }

      const token = mergedParams['token'];
      if (!token) {
        return;
      }

      this.authService.handleOAuthSuccess(token, {
        email: mergedParams['email'] || '',
        name: mergedParams['name'] || '',
        id: mergedParams['id'] || ''
      });
      this.router.navigate(['/home']);
    });
  }

  loginWithGoogle(): void {
    this.authService.loginWithGoogle();
  }

  login(): void {
    if (!this.email.trim() || !this.password.trim()) {
      this.message = 'Please enter email and password.';
      return;
    }
    this.isLoading = true;
    this.message = '';

    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/home']);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.message = err?.error?.message || 'Login failed. Please try again.';
      }
    });
  }

  goToSignup(): void {
    this.router.navigate(['/signup']);
  }

  private parseHashParams(): Record<string, string> {
    const hash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;

    return Object.fromEntries(new URLSearchParams(hash).entries());
  }
}
