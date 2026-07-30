import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { Auth } from './auth';
import { map } from 'rxjs/operators';
import { of } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  const platformId = inject(PLATFORM_ID);
  const authService = inject(Auth);
  const router = inject(Router);

  if (isPlatformServer(platformId)) {
    // Cannot reliably forward cookies to an absolute local API call during SSR phase
    // without passing requests/responses manually. Prevent SSR from redirecting loops.
    // Assuming unauthenticated on server render is safe for an admin area,
    // client hydration will pick up and verify authentication on the browser.
    return true;
  }

  return authService.checkStatus().pipe(
    map((isAuthenticated) => {
      if (isAuthenticated) {
        return true;
      } else {
        return router.createUrlTree(['/login']);
      }
    })
  );
};
