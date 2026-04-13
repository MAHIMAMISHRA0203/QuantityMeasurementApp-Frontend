import { Routes } from '@angular/router';
import { HomeComponent } from './home.component';
import { HistoryComponent } from './history.component';
import { LoginComponent } from './login.component';
import { SignupComponent } from './signup.component';
import { AuthGuard } from './auth.guard';
import { OAuthCallbackComponent } from './oauth-callback.component';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

const loginGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  if (authService.isTokenValid(authService.getToken())) {
    return router.createUrlTree(['/home']);
  }

  return true;
};

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'home', component: HomeComponent, canActivate: [AuthGuard] },
  { path: 'history', component: HistoryComponent, canActivate: [AuthGuard] },
  { path: 'login', component: LoginComponent, canActivate: [loginGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [loginGuard] },
  { path: 'oauth-callback', component: OAuthCallbackComponent },
  { path: 'oauth2-callback', component: OAuthCallbackComponent },
  { path: '**', redirectTo: '/login' }
];
