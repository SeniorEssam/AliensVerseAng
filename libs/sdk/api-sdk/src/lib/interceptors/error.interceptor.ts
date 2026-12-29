import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, throwError } from 'rxjs';

export interface AppHttpError {
  status: number;
  message: string;
  url: string | null;
  timestamp: number;
  retryAfterSeconds?: number;
}

@Injectable({ providedIn: 'root' })
export class GlobalErrorService {
  readonly lastError = signal<AppHttpError | null>(null);

  report(error: AppHttpError): void {
    this.lastError.set(error);
  }

  clear(): void {
    this.lastError.set(null);
  }
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errorService = inject(GlobalErrorService);
  const platformId = inject(PLATFORM_ID);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Expected unauthenticated probe on initial load — do not surface as global error
      const isExpectedAuthProbe =
        error.status === 401 &&
        (req.url.includes('auth/check') || req.url.includes('device/check'));

      if (!isExpectedAuthProbe) {
        const retryHeader = error.headers?.get('Retry-After');
        const parsedRetryHeader = retryHeader ? Number.parseInt(retryHeader, 10) : NaN;
        const retryAfterSeconds =
          error.status === 429
            ? !Number.isNaN(parsedRetryHeader)
              ? parsedRetryHeader
              : typeof error.error?.retryAfterSeconds === 'number'
                ? error.error.retryAfterSeconds
                : undefined
            : undefined;

        const message =
          error.status === 0
            ? 'Network error: unable to reach the server.'
            : error.status === 409
              ? error.error?.message || 'This record was modified by another user. Please refresh and try again.'
              : error.status === 429
                ? error.error?.message ||
                  (retryAfterSeconds
                    ? `Too many requests. Please try again in ${retryAfterSeconds} seconds.`
                    : 'Too many requests. Please wait a moment and try again.')
                : error.error?.message || error.message || 'An unexpected server error occurred.';

        errorService.report({
          status: error.status,
          message,
          url: req.url,
          timestamp: Date.now(),
          retryAfterSeconds,
        });

        if (isPlatformBrowser(platformId) && error.status >= 500) {
          console.error(`[HTTP ${error.status}] ${req.method} ${req.url}:`, message);
        }
      }

      return throwError(() => error);
    }),
  );
};
