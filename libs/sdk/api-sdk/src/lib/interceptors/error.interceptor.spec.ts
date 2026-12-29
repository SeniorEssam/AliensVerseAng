import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { GlobalErrorService, errorInterceptor } from './error.interceptor';

describe('errorInterceptor (ESS-11 429 Retry-After & Error Normalization)', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let errorService: GlobalErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    errorService = TestBed.inject(GlobalErrorService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('parses Retry-After header and backend message on 429 Too Many Requests', () => {
    http.post('/api/v1/auth/login', {}).subscribe({ error: () => {} });

    httpMock.expectOne('/api/v1/auth/login').flush(
      { message: 'Rate limit exceeded. Try again in 45 seconds.' },
      {
        status: 429,
        statusText: 'Too Many Requests',
        headers: new HttpHeaders({ 'Retry-After': '45' }),
      }
    );

    const reported = errorService.lastError();
    expect(reported).not.toBeNull();
    expect(reported?.status).toBe(429);
    expect(reported?.retryAfterSeconds).toBe(45);
    expect(reported?.message).toContain('45 seconds');
  });

  it('suppresses expected 401 probe on auth/check so initial load stays clean', () => {
    http.get('/api/v1/auth/check').subscribe({ error: () => {} });

    httpMock.expectOne('/api/v1/auth/check').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(errorService.lastError()).toBeNull();
  });

  it('reports friendly concurrency message on 409 Conflict', () => {
    http.put('/api/v1/erp/items/1', {}).subscribe({ error: () => {} });

    httpMock.expectOne('/api/v1/erp/items/1').flush({}, { status: 409, statusText: 'Conflict' });

    const reported = errorService.lastError();
    expect(reported?.status).toBe(409);
    expect(reported?.message).toContain('modified by another user');
  });
});
