import {
  BootstrapContext,
  bootstrapApplication,
} from '@angular/platform-browser';
import { AppComponent } from './app/app';
import { config } from './app/app.config.server';
import dns from 'node:dns';

// Only allow self-signed .NET dev certificates in local development — NEVER in production
if (process.env['NODE_ENV'] === 'development') {
  process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';
}
// Force IPv4 for localhost to avoid 4-second timeout delays with IIS Express during build time
dns.setDefaultResultOrder('ipv4first');

const bootstrap = (context: BootstrapContext) =>
  bootstrapApplication(AppComponent, config, context);

export default bootstrap;
