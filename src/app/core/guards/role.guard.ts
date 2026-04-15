import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredRoles: string[] = route.data?.['roles'] ?? [];

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  if (requiredRoles.length === 0) {
    return true;
  }

  const hasRequiredRole = requiredRoles.some(role => authService.hasRole(role));

  if (!hasRequiredRole) {
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};
