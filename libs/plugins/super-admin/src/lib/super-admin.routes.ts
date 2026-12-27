import { Routes } from '@angular/router';

export const SUPER_ADMIN_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.component').then(
        (m) => m.SuperAdminDashboardComponent
      ),
  },
  {
    path: 'onboarding-wizard',
    loadComponent: () =>
      import('./pages/onboarding-wizard/company-onboarding-wizard.component').then(
        (m) => m.CompanyOnboardingWizardComponent
      ),
  },
  {
    path: 'companies',
    loadComponent: () =>
      import('./pages/companies-hub/companies-branches-stores.component').then(
        (m) => m.CompaniesBranchesStoresComponent
      ),
  },
  {
    path: 'users-objects',
    loadComponent: () =>
      import('./pages/users-objects/users-devices-objects.component').then(
        (m) => m.UsersDevicesObjectsComponent
      ),
  },
  {
    path: 'subscriptions',
    loadComponent: () =>
      import('./pages/subscriptions/subscriptions-plans.component').then(
        (m) => m.SubscriptionsPlansComponent
      ),
  },
  {
    path: 'templates-studio',
    loadComponent: () =>
      import('./pages/templates-studio/templates-studio.component').then(
        (m) => m.TemplatesStudioComponent
      ),
  },
];
