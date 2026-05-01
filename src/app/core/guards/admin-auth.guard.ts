import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const adminAuthGuard: CanActivateFn = (route, state) => {
  // Authentication is handled via httpOnly cookies.
  // The client side might not have direct access to check the cookie value safely.
  // However, we can simply let the route load, and if any API call returns 401,
  // an HttpInterceptor or error handler could redirect to login.
  // For basic guard purpose without an endpoint to check state, we will assume
  // unhandled, or we could add a `check` endpoint to the server.
  // Let's implement a simple check endpoint in the guard logic later if strictly needed,
  // or use document.cookie if it wasn't httpOnly (but it is).
  // Given requirements: "assume auth logic is handled".
  // Let's allow activation and rely on API 401s to inform the user or do simple localStorage flag.
  // We'll update the login service to set a flag in localStorage for UX, while security is cookies.

  // As a robust client-side guard given "assume auth logic is handled":
  if (typeof window !== 'undefined' && window.localStorage) {
    if (localStorage.getItem('isLoggedIn') === 'true') {
      return true;
    } else {
      const router = inject(Router);
      return router.createUrlTree(['/login']);
    }
  }
  return true; // For SSR, just let it render or pass, API calls will protect data.
};
