import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '@aliens-verse/auth-sdk';
import { LookupService } from '@aliens-verse/lookup-sdk';
import {
  FeatureFlagsService,
  PluginManagerService,
  PublicContextService,
  UiI18nService,
} from '@aliens-verse/api-sdk';
import {
  ThemeService,
  AppLogoComponent,
  SvgIconComponent,
  NavItemComponent,
  UserCardComponent,
} from '@aliens-verse/ui';

interface NavEntry {
  label: string;
  icon: string;
  route: string;
  feature: string | null;
}

@Component({
  selector: 'av-erp-shell',
  standalone: true,
  imports: [
    RouterModule,
    AppLogoComponent,
    SvgIconComponent,
    NavItemComponent,
    UserCardComponent,
  ],
  templateUrl: './erp-shell.component.html',
  styleUrl: './erp-shell.component.scss',
})
export class ERPShellComponent implements OnInit {
  // ─── Services ───────────────────────────────────────────────────────────────
  readonly authService = inject(AuthService);
  readonly lookupService = inject(LookupService);
  readonly publicCtx = inject(PublicContextService);
  readonly themeService = inject(ThemeService);
  readonly featureFlags = inject(FeatureFlagsService);
  readonly pluginManager = inject(PluginManagerService);
  readonly i18n = inject(UiI18nService);
  private readonly platformId = inject(PLATFORM_ID);

  // ─── Session Data ────────────────────────────────────────────────────────────
  session = this.authService.currentSession;
  stores = this.lookupService.stores;
  branches = this.lookupService.branches;
  languages = this.lookupService.languages;
  companyInfo = this.publicCtx.companyInfo;

  // ─── UI State ─────────────────────────────────────────────────────────────
  /** Persisted across reloads (SSR-safe) */
  sidebarCollapsed = signal<boolean>(
    isPlatformBrowser(this.platformId) &&
      localStorage.getItem('erp_sidebar_collapsed') === 'true',
  );
  isContextOpen = signal(false);
  isChangingCtx = signal(false);

  // ─── Computed Labels ─────────────────────────────────────────────────────
  currentStoreName = computed(() => {
    const s = this.stores().find((x) => x.id === this.session()?.storeId);
    return s?.name ?? '—';
  });

  currentBranchName = computed(() => {
    const b = this.branches().find((x) => x.id === this.session()?.branchId);
    return b?.name ?? '—';
  });

  currentLanguageName = computed(() => {
    const l = this.languages().find((x) => x.id === this.session()?.languageId);
    return l?.name ?? 'Language';
  });

  isDark = computed(() => this.themeService.currentTheme() === 'dark');

  // ─── Navigation Items (feature-flag-aware) ───────────────────────────────
  readonly navItems = computed<NavEntry[]>(() => {
    const base: NavEntry[] = [
      { label: this.i18n.t('dashboard'), icon: 'grid', route: 'dashboard', feature: null },
    ];
    // Plugin-injected nav items (e.g. from future plugins)
    const pluginItems: NavEntry[] = this.pluginManager
      .getNavigationForZone('sidebar')
      .filter(
        (nav) =>
          !nav.permissions?.length ||
          this.featureFlags.hasFeature(nav.permissions![0]),
      )
      .map((nav) => ({
        label: nav.label,
        icon: nav.icon ?? 'grid',
        route: nav.route,
        feature: nav.permissions?.[0] ?? null,
      }));

    return [...base, ...pluginItems];
  });

  // ─── Lifecycle ───────────────────────────────────────────────────────────
  ngOnInit(): void {
    const currentSession = this.session();
    if (currentSession) {
      this.publicCtx
        .initContext()
        .then(() => {
          if (currentSession.languageId) {
            this.publicCtx.setActiveLanguageById(currentSession.languageId);
          }
        })
        .catch(() => {
          /* handled elsewhere */
        });
    }
  }

  // ─── Actions ─────────────────────────────────────────────────────────────
  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(
        'erp_sidebar_collapsed',
        String(this.sidebarCollapsed()),
      );
    }
  }

  readonly contextError = this.authService.contextError;

  toggleContext(): void {
    this.authService.contextError.set(null);
    this.isContextOpen.update((v) => !v);
  }

  closeContext(): void {
    this.authService.contextError.set(null);
    this.isContextOpen.set(false);
  }

  async switchBranch(branchId: string): Promise<void> {
    this.isChangingCtx.set(true);
    try {
      const ok = await this.authService.changeContext(
        branchId,
        this.session()?.storeId ?? '',
        this.session()?.languageId ?? '',
      );
      if (ok) {
        this.isContextOpen.set(false);
      }
    } finally {
      this.isChangingCtx.set(false);
    }
  }

  async switchStore(storeId: string): Promise<void> {
    this.isChangingCtx.set(true);
    try {
      const ok = await this.authService.changeContext(
        this.session()?.branchId ?? '',
        storeId,
        this.session()?.languageId ?? '',
      );
      if (ok) {
        this.isContextOpen.set(false);
      }
    } finally {
      this.isChangingCtx.set(false);
    }
  }

  async switchLanguage(languageId: string): Promise<void> {
    this.isChangingCtx.set(true);
    try {
      const ok = await this.authService.changeContext(
        this.session()?.branchId ?? '',
        this.session()?.storeId ?? '',
        languageId,
      );
      if (ok) {
        this.publicCtx.setActiveLanguageById(languageId);
        this.isContextOpen.set(false);
      }
    } finally {
      this.isChangingCtx.set(false);
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
  }
}
