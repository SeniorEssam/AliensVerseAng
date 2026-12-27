import { bootstrapApplication } from '@angular/platform-browser';
import { tenantConfig } from '@aliens-verse/api-sdk';

// Super AliensVerse App is strictly Single-Tenant for the AliensVerse Super Admin company
tenantConfig.mode = 'single';
tenantConfig.defaultCompanySlug = 'aliensverse';

import { appConfig } from './app/app.config';
import { AppComponent } from './app/app';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
