import { Injectable, inject, signal } from '@angular/core';
import { ApiService, FeatureFlagsService, TenantResolverService } from '@aliens-verse/api-sdk';
import { DeviceService } from '@aliens-verse/device-sdk';
import { Observable, catchError, finalize, firstValueFrom, map, of, shareReplay } from 'rxjs';
import { Router } from '@angular/router';

export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated';

export interface UserSession {
  userId: string;
  email: string;
  branchId: string;
  storeId: string;
  languageId: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiService = inject(ApiService);
  private readonly deviceService = inject(DeviceService);
  private readonly featureFlags = inject(FeatureFlagsService);
  private readonly tenantResolver = inject(TenantResolverService);
  private readonly router = inject(Router);

  // State Signals (Isolated from LocalStorage)
  readonly authStatus = signal<AuthStatus>('unknown');
  readonly currentSession = signal<UserSession | null>(null);

  // Single-flight refresh mutex: concurrent 401s share ONE POST /auth/refresh call
  private refreshInFlight$: Observable<boolean> | null = null;

  refreshToken(): Observable<boolean> {
    if (!this.refreshInFlight$) {
      this.refreshInFlight$ = this.apiService.post<any>('auth/refresh', {}).pipe(
        map((res) => res?.statusCode === 200),
        catchError(() => of(false)),
        shareReplay(1),
        finalize(() => {
          this.refreshInFlight$ = null;
        })
      );
    }
    return this.refreshInFlight$;
  }

  async revokeAllSessions(): Promise<boolean> {
    try {
      await firstValueFrom(this.apiService.post('auth/revoke-all', {}));
      return true;
    } catch {
      return false;
    } finally {
      this.authStatus.set('unauthenticated');
      this.currentSession.set(null);
      const slug = this.tenantResolver.getCompanySlugForHeader();
      this.router.navigate(slug ? ['/', slug, 'login'] : ['/login']);
    }
  }

  /**
   * Stateless Session Check: The single source of truth is the backend response.
   * Called on application load and in AuthGuards.
   */
  async checkSession() {
    try {
      // Ping the secure backend session verifier
      const res = await firstValueFrom(
        this.apiService.get<any>('auth/check')
      );
      
      if (res.statusCode === 200) {
        this.authStatus.set('authenticated');
        this.currentSession.set({
          userId: res.data.userId,
          email: res.data.email,
          branchId: res.data.branchId,
          storeId: res.data.storeId,
          languageId: res.data.languageId
        });
        await this.featureFlags.loadFlags();
      } else {
        this.authStatus.set('unauthenticated');
        this.currentSession.set(null);
      }
    } catch (error) {
      this.authStatus.set('unauthenticated');
      this.currentSession.set(null);
    }
  }

  async login(credentials: any) {
    const payload = {
      ...credentials,
      deviceId: this.deviceService.serverDeviceId(),
      clientDeviceId: this.deviceService.clientDeviceId(),
      deviceType: this.deviceService.isNative() ? 'mobile' : 'web'
    };

    const res = await firstValueFrom(this.apiService.post<any>('auth/login', payload));

    if (res.statusCode === 200) {
      this.authStatus.set('authenticated');
      this.currentSession.set({
        userId: res.data.userId,
        email: res.data.email,
        branchId: res.data.branchId,
        storeId: res.data.storeId,
        languageId: res.data.languageId
      });
      await this.featureFlags.loadFlags();
      return true;
    }
    return false;
  }

  async logout() {
    try {
      await firstValueFrom(this.apiService.post('auth/logout', {}));
    } finally {
      this.authStatus.set('unauthenticated');
      this.currentSession.set(null);
      const slug = this.tenantResolver.getCompanySlugForHeader();
      this.router.navigate(slug ? ['/', slug, 'login'] : ['/login']);
    }
  }

  readonly contextError = signal<string | null>(null);

  async changeContext(branchId: string, storeId: string, languageId: string): Promise<boolean> {
    this.contextError.set(null);
    const payload = {
      branchId,
      storeId,
      languageId,
      deviceId: this.deviceService.serverDeviceId(),
      clientDeviceId: this.deviceService.clientDeviceId(),
      deviceType: this.deviceService.isNative() ? 'mobile' : 'web'
    };

    try {
      const res = await firstValueFrom(this.apiService.post<any>('auth/change-context', payload));

      if (res.statusCode === 200) {
        // Backend automatically updates the 'av_token' HttpOnly cookie
        this.currentSession.update(s => s ? { ...s, branchId, storeId, languageId } : null);
        return true;
      }
      this.contextError.set(res.message || 'Unable to switch workspace context.');
      return false;
    } catch (err: any) {
      const msg = err?.error?.message || err?.message || 'You do not have permission for the selected branch or store.';
      this.contextError.set(msg);
      return false;
    }
  }
}
