import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const token = this.authService.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return false;
    }

    const expectedRole = route.data['expectedRole'];  // e.g., 'ADMIN'
    const actualRole = this.authService.getRole();    // Extracted from JWT

    if (!expectedRole || expectedRole === actualRole) {
      return true;
    }

    // Unauthorized access
    this.router.navigate(['/unauthorized']); // Optional page for role rejection
    return false;
  }
}

