import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { providePluginManifest } from '@aliens-verse/api-sdk';
import { SUPER_ADMIN_MANIFEST } from './super-admin.manifest';

export function provideSuperAdminPlugin(): EnvironmentProviders {
  return makeEnvironmentProviders([providePluginManifest([SUPER_ADMIN_MANIFEST])]);
}
