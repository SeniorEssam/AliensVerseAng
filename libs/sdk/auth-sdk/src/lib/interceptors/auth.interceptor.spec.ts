import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, of } from 'rxjs';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TenantResolverService } from '@aliens-verse/api-sdk';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor (ESS-11 Single-Flight Refresh Lock)', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authServiceMock: {
    authStatus: ReturnType<typeof signal<'unknown' | 'authenticated' | 'unauthenticated'>>;
    currentSession: ReturnType<typeof signal<any>>;
    refreshToken: ReturnType<typeof vi.fn>;
  };
  let routerMock: { navigateByUrl: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    authServiceMock = {
      authStatus: signal<'unknown' | 'authenticated' | 'unauthenticated'>('authenticated'),
      currentSession: signal<any>({ userId: 'u-1' }),
      refreshToken: vi.fn(),
    };
    routerMock = { navigateByUrl: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: TenantResolverService, useValue: { buildUrl: (p: string) => `/aliensverse/${p}` } },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('replays concurrent 401 requests after a single refreshToken() succeeds', () => {
    const refreshSubject = new Subject<boolean>();
    authServiceMock.refreshToken.mockReturnValue(refreshSubject.asObservable());

    let res1: any;
    let res2: any;
    http.get('/api/v1/erp/branches').subscribe((r) => (res1 = r));
    http.get('/api/v1/erp/stores').subscribe((r) => (res2 = r));

    httpMock.expectOne('/api/v1/erp/branches').flush({}, { status: 401, statusText: 'Unauthorized' });
    httpMock.expectOne('/api/v1/erp/stores').flush({}, { status: 401, statusText: 'Unauthorized' });

    // Both concurrent 401s subscribe to refreshToken()
    expect(authServiceMock.refreshToken).toHaveBeenCalledTimes(2);

    refreshSubject.next(true);
    refreshSubject.complete();

    // Both requests are replayed automatically after refresh succeeds
    httpMock.expectOne('/api/v1/erp/branches').flush({ ok: 'branches' });
    httpMock.expectOne('/api/v1/erp/stores').flush({ ok: 'stores' });

    expect(res1).toEqual({ ok: 'branches' });
    expect(res2).toEqual({ ok: 'stores' });
    expect(routerMock.navigateByUrl).not.toHaveBeenCalled();
  });

  it('logs out and redirects to login when refreshToken() fails', () => {
    authServiceMock.refreshToken.mockReturnValue(of(false));

    let errored = false;
    http.get('/api/v1/erp/branches').subscribe({ error: () => (errored = true) });

    httpMock.expectOne('/api/v1/erp/branches').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(errored).toBe(true);
    expect(authServiceMock.authStatus()).toBe('unauthenticated');
    expect(authServiceMock.currentSession()).toBeNull();
    expect(routerMock.navigateByUrl).toHaveBeenCalledWith('/aliensverse/login');
  });

  it('does NOT trigger refresh on excluded auth endpoints like auth/login or auth/check', () => {
    let errored = false;
    http.get('/api/v1/auth/check').subscribe({ error: () => (errored = true) });

    httpMock.expectOne('/api/v1/auth/check').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(errored).toBe(true);
    expect(authServiceMock.refreshToken).not.toHaveBeenCalled();
    expect(routerMock.navigateByUrl).not.toHaveBeenCalled();
  });
});
