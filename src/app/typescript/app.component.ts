import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth.service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: '../templates/app.component.html',
  styleUrls: ['../styles/app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Quantity Measurement App';
  isAuthenticated = false;
  currentUsername = '';
  showNavbar = false;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.updateAuthStatus();
    this.updateNavbarVisibility(this.router.url);

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.updateAuthStatus();
      this.updateNavbarVisibility(event.urlAfterRedirects || event.url);
    });
  }

  private updateNavbarVisibility(url: string) {
    const hiddenRoutes = ['/login', '/signup', '/oauth-callback', '/oauth2-callback'];
    const isHiddenRoute = hiddenRoutes.some(route => url.startsWith(route));
    this.showNavbar = !isHiddenRoute && this.isAuthenticated;
  }

  private updateAuthStatus() {
    this.isAuthenticated = this.authService.isAuthenticated();
    this.currentUsername = this.authService.getCurrentUsername();
  }

  logout() {
    this.authService.logout();
    this.isAuthenticated = false;
    this.showNavbar = false;
  }
}
