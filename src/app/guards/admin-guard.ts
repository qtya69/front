import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const user = authService.getCurrentUser();

  // Feltételezzük, hogy a role_id 1 az admin (ahogy a seederben írtuk)
  if (user && user.role_id === 1) {
    return true;
  } else {
    // Ha nem admin, küldjük vissza a szavazó felületre
    router.navigate(['/voter']);
    return false;
  }
};