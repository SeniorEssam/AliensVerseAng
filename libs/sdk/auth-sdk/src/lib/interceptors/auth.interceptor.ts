import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, switchMap } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TenantResolverService } from '@aliens-verse/api-sdk';

const IS_AUTH_RETRY = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const tenantResolver = inject(TenantResolverService);
  const platformId = inject(PLATFORM_ID);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        return throwError(() => error);
      }

      const isExcludedAuthUrl =
        req.url.includes('auth/login') ||
        req.url.includes('auth/refresh') ||
        req.url.includes('auth/check') ||
        req.url.includes('auth/logout') ||
        req.url.includes('auth/change-context') ||
        req.url.includes('device/check');

      if (isExcludedAuthUrl) {
        return throwError(() => error);
      }

      // SSR guard: never attempt cookie-mutating refresh loops on the server
      if (!isPlatformBrowser(platformId)) {
        return throwError(() => error);
      }

      // Prevent infinite 401 retry loops if the replayed request still fails
      if (req.context.get(IS_AUTH_RETRY)) {
        authService.authStatus.set('unauthenticated');
        authService.currentSession.set(null);
        router.navigateByUrl(tenantResolver.buildUrl('login'));
        return throwError(() => error);
      }

      // Single-flight refresh lock: all concurrent 401s share ONE POST /auth/refresh call
      return authService.refreshToken().pipe(
        switchMap((refreshed) => {
          if (refreshed) {
            const retriedReq = req.clone({
              context: req.context.set(IS_AUTH_RETRY, true),
            });
            return next(retriedReq);
          }

          authService.authStatus.set('unauthenticated');
          authService.currentSession.set(null);
          router.navigateByUrl(tenantResolver.buildUrl('login'));
          return throwError(() => error);
        })
      );
    })
  );
};
