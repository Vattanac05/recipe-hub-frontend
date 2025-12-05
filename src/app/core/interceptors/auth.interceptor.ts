import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(Auth);

  // Clone request to add withCredentials for session management
  const authReq = req.clone({
    withCredentials: true,
    setHeaders: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }
  });

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle 401 Unauthorized errors
      if (error.status === 401) {
        const currentUrl = router.url;
        
        // Don't redirect if we're already on login or signup page (avoid redirect loops)
        if (!currentUrl.includes('/login-34676031') && !currentUrl.includes('/register-34676031')) {
          // Clear authentication state immediately (don't wait for API)
          auth.clearAuthStateOnly();
          
          // Redirect to login page with return URL
          router.navigate(['/login-34676031'], {
            queryParams: { returnUrl: currentUrl }
          });
          
          // Optionally try to call logout API (fire and forget)
          auth.logout().subscribe({
            error: () => {
              // Ignore errors - we've already cleared state and redirected
            }
          });
        }
      }
      
      // Re-throw the error so components can handle it if needed
      return throwError(() => error);
    })
  );
};

