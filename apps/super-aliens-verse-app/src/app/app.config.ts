import {
  APP_INITIALIZER,
  ApplicationConfig,
  provideZonelessChangeDetection,
} from '@angular/core';
import { PlatformLocation } from '@angular/common';
import { provideRouter } from '@angular/router';
import {
  HttpInterceptorFn,
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import {
  API_BASE_URL,
  apiInterceptor,
  errorInterceptor,
  FeatureFlagsService,
  PublicContextService,
  tenantConfig,
  TenantResolverService,
} from '@aliens-verse/api-sdk';
import { environment } from '../environments/environment';
import { LookupService } from '@aliens-verse/lookup-sdk';
import { AuthService, authInterceptor } from '@aliens-verse/auth-sdk';
import { provideWebsiteBuilderPlugin } from '@aliens-verse/website-builder';
import { provideSuperAdminPlugin } from '@aliens-verse/super-admin';
import { appRoutes } from './app.routes';

// Ensure Single-Tenant AliensVerse header on every HTTP call from Super Admin App
export const superAdminTenantInterceptor: HttpInterceptorFn = (req, next) => {
  const cloned = req.clone({
    setHeaders: {
      'X-Company-Slug': 'aliensverse',
    },
  });
  return next(cloned);
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(appRoutes),
    { provide: API_BASE_URL, useValue: environment.apiUrl },
    provideHttpClient(
      withFetch(),
      withInterceptors([
        superAdminTenantInterceptor,
        apiInterceptor,
        authInterceptor,
        errorInterceptor,
      ])
    ),

    // Register Super Admin & Website Builder Plugins for Sidebar & Routes
    provideSuperAdminPlugin(),
    provideWebsiteBuilderPlugin(),

    {
      provide: APP_INITIALIZER,
      useFactory:
        (
          publicCtx: PublicContextService,
          auth: AuthService,
          lookup: LookupService,
          tenantResolver: TenantResolverService,
          platformLocation: PlatformLocation,
          featureFlags: FeatureFlagsService
        ) =>
        async () => {
          tenantConfig.mode = 'single';
          tenantConfig.defaultCompanySlug = 'aliensverse';
          tenantResolver.resolveTenant(platformLocation.pathname);

          await publicCtx
            .initContext()
            .catch((e) =>
              console.error('SuperAdmin Bootstrap: failed to init public context', e)
            );
        },
      deps: [
        PublicContextService,
        AuthService,
        LookupService,
        TenantResolverService,
        PlatformLocation,
        FeatureFlagsService,
      ],
      multi: true,
    },
  ],
};
