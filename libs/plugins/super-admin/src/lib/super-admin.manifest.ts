import { PluginManifest } from '@aliens-verse/api-sdk';

export const SUPER_ADMIN_MANIFEST: PluginManifest = {
  pluginId: '@aliens-verse/super-admin',
  routes: [
    {
      path: '',
      loadChildren: () => import('./super-admin.routes').then((m) => m.SUPER_ADMIN_ROUTES),
    },
  ],
  navigation: [
    {
      label: 'تأسيس شركة (10 خطوات)',
      icon: 'plus',
      route: 'onboarding-wizard',
      targetZone: 'sidebar',
    },
    {
      label: 'الشركات والمخازن',
      icon: 'grid',
      route: 'companies',
      targetZone: 'sidebar',
    },
    {
      label: 'المستخدمون والأوبجيكتس',
      icon: 'user',
      route: 'users-objects',
      targetZone: 'sidebar',
    },
    {
      label: 'الباقات والاشتراكات',
      icon: 'chart-bar',
      route: 'subscriptions',
      targetZone: 'sidebar',
    },
    {
      label: 'استوديو القوالب والألوان',
      icon: 'layout',
      route: 'templates-studio',
      targetZone: 'sidebar',
    },
  ],
};
