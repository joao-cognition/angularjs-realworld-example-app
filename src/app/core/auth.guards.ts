import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { UserService } from './user.service';

function ensureAuthIs(expected: boolean): CanActivateFn {
  return () => {
    const router = inject(Router);
    return inject(UserService)
      .verifyAuth()
      .pipe(map((authed) => authed === expected || router.parseUrl('/')));
  };
}

export const authGuard = ensureAuthIs(true);
export const guestGuard = ensureAuthIs(false);
