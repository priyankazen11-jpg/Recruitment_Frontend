import { HttpInterceptorFn, HttpErrorResponse, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

let isRefreshing = false;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  // Always attach tenant header to every request
  req = req.clone({
    setHeaders: { 'X-Tenant-ID': 'default' }
  });

  if (isAuthEndpoint(req.url)) {
    return next(req);
  }

  const token = authService.getToken();
  const authReq = token ? addAuthHeader(req, token) : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isRefreshing) {
        return handleUnauthorized(authReq, next, authService);
      }
      return throwError(() => error);
    })
  );
};

function addAuthHeader(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
      'X-Tenant-ID': 'default'
    }
  });
}

function isAuthEndpoint(url: string): boolean {
  return url.includes('/auth/');
}

function handleUnauthorized(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  authService: AuthService
) {
  isRefreshing = true;

  return authService.refreshToken().pipe(
    switchMap(response => {
      isRefreshing = false;
      if (response.success && response.data) {
        const newToken = response.data.accessToken;
        return next(addAuthHeader(req, newToken));
      }
      authService.logout();
      return throwError(() => new HttpErrorResponse({ status: 401 }));
    }),
    catchError(err => {
      isRefreshing = false;
      authService.logout();
      return throwError(() => err);
    })
  );
}