import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background-color: #1a1a2e;
      color: white;
      font-family: Arial, sans-serif;
    ">
      <div *ngIf="!error">
        <p style="font-size: 1.5rem;">Logging you in, please wait...</p>
      </div>
      <div *ngIf="error">
        <p style="font-size: 1.5rem; color: #ff6b6b;">{{ error }}</p>
        <button
          (click)="goToLogin()"
          style="
            margin-top: 1rem;
            padding: 0.5rem 1.5rem;
            background: #4a90e2;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 1rem;
          ">
          Back to Login
        </button>
      </div>
    </div>
  `
})
export class OAuthCallbackComponent implements OnInit {
  error = '';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const mergedParams = {
        ...this.parseHashParams(),
        ...params
      };

      if (mergedParams['error']) {
        this.error = this.getFriendlyError(mergedParams['error']);
        return;
      }

      const token = mergedParams['token'];
      const email = mergedParams['email'];
      const name = mergedParams['name'];
      const id = mergedParams['id'];

      if (!token) {
        this.error = 'No token received. Please try again.';
        return;
      }

      this.authService.handleOAuthSuccess(token, { email, name, id });
      this.router.navigate(['/home']);
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  private parseHashParams(): Record<string, string> {
    const hash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;

    return Object.fromEntries(new URLSearchParams(hash).entries());
  }

  private getFriendlyError(errorCode: string): string {
    switch (errorCode) {
      case 'not_authenticated':
        return 'Authentication failed. Please try again.';
      case 'no_email':
        return 'Could not retrieve email from Google.';
      case 'oauth2_failed':
        return 'Google login failed. Please try again.';
      default:
        return 'An unexpected error occurred.';
    }
  }
}
