import { Route } from '@angular/router';
import {
  tenantConfig,
  tenantActivateGuard,
  tenantActivateChildGuard,
} from '@aliens-verse/api-sdk';
import {
  activationGuard,
  authGuard,
  activeDeviceRedirectGuard,
  loginRedirectGuard,
  ERPShellComponent,
} from '@aliens-verse/shell';

// Lock tenantConfig to Single-Tenant ('aliensverse') for Super Admin
tenantConfig.mode = 'single';
tenantConfig.defaultCompanySlug = 'aliensverse';

export const appRoutes: Route[] = [
  {
    path: '',
    canActivate: [tenantActivateGuard],
    canActivateChild: [tenantActivateChildGuard],
    runGuardsAndResolvers: 'always',
    children: [
      {
        path: '',
        redirectTo: 'erp/dashboard',
        pathMatch: 'full',
      },
      {
        path: 'login',
        canActivate: [loginRedirectGuard],
        loadComponent: () =>
          import('@aliens-verse/auth-plugin').then((m) => m.LoginComponent),
      },
      {
        path: 'activation',
        canActivate: [activeDeviceRedirectGuard],
        loadChildren: () =>
          import('@aliens-verse/activation-plugin').then(
            (m) => m.ACTIVATION_ROUTES
          ),
      },
      {
        path: 'erp',
        component: ERPShellComponent,
        canActivate: [activationGuard, authGuard],
        children: [
          {
            path: '',
            loadChildren: () =>
              import('@aliens-verse/super-admin').then(
                (m) => m.SUPER_ADMIN_ROUTES
              ),
          },
          {
            path: 'website-builder',
            loadChildren: () =>
              import('@aliens-verse/website-builder').then(
                (m) => m.BUILDER_ROUTES
              ),
          },
        ],
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'erp/dashboard',
  },
];
