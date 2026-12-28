import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '@aliens-verse/auth-sdk';
import {
  FeatureFlagsService,
  PublicContextService,
  TenantResolverService,
  UiI18nService,
} from '@aliens-verse/api-sdk';
import { LookupService } from '@aliens-verse/lookup-sdk';

@Component({
  selector: 'av-erp-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dash-page">
      <header class="dash-header">
        <div>
          <p class="dash-eyebrow">{{ i18n.t('workspaceOverview') }}</p>
          <h1 class="dash-title">{{ companyName() }}</h1>
          <p class="dash-subtitle">
            {{ i18n.t('signedInAs') }} <strong>{{ session()?.email || i18n.t('authenticatedUser') }}</strong>
          </p>
        </div>
      </header>

      <section class="dash-grid" [attr.aria-label]="i18n.t('workspaceOverview')">
        <div class="stat-card">
          <span class="stat-label">{{ i18n.t('activeBranch') }}</span>
          <span class="stat-value">{{ branchName() }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">{{ i18n.t('activeStore') }}</span>
          <span class="stat-value">{{ storeName() }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">{{ i18n.t('language') }}</span>
          <span class="stat-value">{{ languageName() }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">{{ i18n.t('activeModules') }}</span>
          <span class="stat-value">{{ enabledModulesCount() }}</span>
        </div>
      </section>

      <section class="dash-section">
        <h2 class="section-title">{{ i18n.t('quickActions') }}</h2>
        <div class="actions-grid">
          @if (hasWebsiteBuilder()) {
            <a class="action-card" [routerLink]="websiteBuilderRoute()">
              <div class="action-body">
                <span class="action-title">{{ i18n.t('websiteBuilder') }}</span>
                <span class="action-desc">{{ i18n.t('websiteBuilderDesc') }}</span>
              </div>
              <span class="action-arrow" aria-hidden="true">{{ i18n.isRtl() ? '←' : '→' }}</span>
            </a>
          }
          <div class="action-card action-card--muted">
            <div class="action-body">
              <span class="action-title">{{ i18n.t('erpModules') }}</span>
              <span class="action-desc">{{ i18n.t('erpModulesDesc') }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    .dash-page {
      max-width: 1120px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 28px;
    }
    .dash-header {
      padding-bottom: 20px;
      border-bottom: 1px solid var(--card-border, rgba(148, 163, 184, 0.18));
    }
    .dash-eyebrow {
      margin: 0 0 6px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--accent, #2563eb);
    }
    .dash-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: var(--text-primary, #0f172a);
    }
    .dash-subtitle {
      margin: 6px 0 0;
      font-size: 14px;
      color: var(--text-secondary, #64748b);
    }
    .dash-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 16px;
    }
    .stat-card {
      background: var(--card-bg, #ffffff);
      border: 1px solid var(--card-border, rgba(148, 163, 184, 0.22));
      border-radius: 10px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .stat-label {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-secondary, #64748b);
    }
    .stat-value {
      font-size: 17px;
      font-weight: 600;
      color: var(--text-primary, #0f172a);
    }
    .dash-section {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .section-title {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: var(--text-primary, #0f172a);
    }
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
    }
    .action-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 18px 20px;
      border-radius: 10px;
      background: var(--card-bg, #ffffff);
      border: 1px solid var(--card-border, rgba(148, 163, 184, 0.22));
      text-decoration: none;
      color: inherit;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .action-card:not(.action-card--muted):hover {
      border-color: var(--accent, #2563eb);
    }
    .action-card--muted {
      opacity: 0.72;
    }
    .action-body {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .action-title {
      font-size: 15px;
      font-weight: 600;
      color: var(--text-primary, #0f172a);
    }
    .action-desc {
      font-size: 13px;
      line-height: 1.45;
      color: var(--text-secondary, #64748b);
    }
    .action-arrow {
      font-size: 18px;
      color: var(--accent, #2563eb);
    }
  `],
})
export class ErpDashboardComponent {
  private readonly auth = inject(AuthService);
  private readonly publicCtx = inject(PublicContextService);
  private readonly lookup = inject(LookupService);
  private readonly featureFlags = inject(FeatureFlagsService);
  private readonly tenantResolver = inject(TenantResolverService);
  readonly i18n = inject(UiI18nService);

  readonly session = this.auth.currentSession;
  readonly companyName = computed(() => this.publicCtx.companyInfo()?.company_name || 'AliensVerse');

  readonly branchName = computed(() => {
    const id = this.session()?.branchId;
    return this.lookup.branches().find(b => b.id === id)?.name || '—';
  });

  readonly storeName = computed(() => {
    const id = this.session()?.storeId;
    return this.lookup.stores().find(s => s.id === id)?.name || '—';
  });

  readonly languageName = computed(() => {
    const id = this.session()?.languageId;
    return this.lookup.languages().find(l => l.id === id)?.name || 'English';
  });

  readonly hasWebsiteBuilder = computed(() => this.featureFlags.hasFeature('website_builder'));
  readonly enabledModulesCount = computed(() =>
    Object.values(this.featureFlags.flags()).filter(Boolean).length
  );

  readonly websiteBuilderRoute = computed(() => {
    const slug = this.tenantResolver.getCompanySlugForHeader();
    return slug ? ['/', slug, 'erp', 'website-builder'] : ['/erp', 'website-builder'];
  });
}
