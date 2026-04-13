import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: '../templates/signup.component.html',
  styleUrls: ['../styles/login.component.css']
})
export class SignupComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  message = '';
  isLoading = false;

  constructor(private authService: AuthService, private router: Router) {}

  signupWithGoogle(): void {
    this.authService.loginWithGoogle();
  }

  signup(): void {
    if (!this.name.trim() || !this.email.trim() || !this.password.trim()) {
      this.message = 'Please fill in all fields.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.message = 'Passwords do not match.';
      return;
    }
    this.isLoading = true;
    this.message = '';

    this.authService.signup(this.name, this.email, this.password).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/home']);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.message = err?.error?.message || 'Signup failed. Please try again.';
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}