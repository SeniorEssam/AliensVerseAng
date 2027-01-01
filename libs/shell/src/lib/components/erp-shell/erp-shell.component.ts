import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
  CommandItem,
  CommandPaletteComponent,
  UnsavedChangesService,
  WorkspaceBranchOption,
  WorkspaceLanguageOption,
  WorkspaceStoreOption,
  WorkspaceSwitchPayload,
  WorkspaceSwitcherModalComponent,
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
    WorkspaceSwitcherModalComponent,
    CommandPaletteComponent,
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
  readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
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
  isWorkspaceModalOpen = signal(false);
  isCommandPaletteOpen = signal(false);
  isChangingCtx = signal(false);
  readonly contextError = this.authService.contextError;

  // ─── Computed Labels & Options ───────────────────────────────────────────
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
    return l?.name ?? this.i18n.t('language');
  });

  readonly workspaceBranches = computed<WorkspaceBranchOption[]>(() =>
    this.branches().map((b) => ({ id: b.id, name: b.name })),
  );

  readonly workspaceStores = computed<WorkspaceStoreOption[]>(() =>
    this.stores().map((s) => ({
      id: s.id,
      name: s.name,
      branchId: s.branchId,
    })),
  );

  readonly workspaceLanguages = computed<WorkspaceLanguageOption[]>(() =>
    this.languages().map((l) => ({
      id: l.id,
      name: l.name,
      code: l.code ?? '',
    })),
  );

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
          this.featureFlags.hasFeature(nav.permissions[0]),
      )
      .map((nav) => ({
        label: nav.label,
        icon: nav.icon ?? 'grid',
        route: nav.route,
        feature: nav.permissions?.[0] ?? null,
      }));

    return [...base, ...pluginItems];
  });

  // ─── Command Palette Items ───────────────────────────────────────────────
  readonly commandItems = computed<CommandItem[]>(() => {
    const screensGroup = this.i18n.t('screensAndModules');
    const quickGroup = this.i18n.t('quickActions');

    const navCommands: CommandItem[] = this.navItems().map((item) => ({
      id: `nav:${item.route}`,
      label: item.label,
      group: screensGroup,
      keywords: [item.route, item.label],
      data: { route: item.route },
    }));

    const quickCommands: CommandItem[] = [
      {
        id: 'action:workspace-switcher',
        label: this.i18n.t('workspaceSwitcherTitle'),
        group: quickGroup,
        description: `${this.currentBranchName()} · ${this.currentStoreName()} · ${this.currentLanguageName()}`,
        keywords: ['branch', 'store', 'language', 'context', 'workspace', 'الفرع', 'المخزن', 'اللغة'],
      },
      {
        id: 'action:toggle-theme',
        label: this.isDark() ? this.i18n.t('switchToLight') : this.i18n.t('switchToDark'),
        group: quickGroup,
        keywords: ['theme', 'dark', 'light', 'mode', 'فاتح', 'غامق'],
      },
    ];

    return [...navCommands, ...quickCommands];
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

  openWorkspaceModal(): void {
    this.authService.contextError.set(null);
    this.isWorkspaceModalOpen.set(true);
  }

  closeWorkspaceModal(): void {
    this.authService.contextError.set(null);
    this.isWorkspaceModalOpen.set(false);
  }

  async applyWorkspaceSwitch(payload: WorkspaceSwitchPayload): Promise<void> {
    this.isChangingCtx.set(true);
    this.authService.contextError.set(null);
    try {
      const ok = await this.authService.changeContext(
        payload.branchId,
        payload.storeId,
        payload.languageId,
      );
      if (ok) {
        this.publicCtx.setActiveLanguageById(payload.languageId);
        this.unsavedChanges.clearAll();
        this.isWorkspaceModalOpen.set(false);
      }
    } finally {
      this.isChangingCtx.set(false);
    }
  }

  openCommandPalette(): void {
    this.isCommandPaletteOpen.set(true);
  }

  onCommandSelect(item: CommandItem): void {
    if (item.id === 'action:workspace-switcher') {
      this.openWorkspaceModal();
      return;
    }
    if (item.id === 'action:toggle-theme') {
      this.toggleTheme();
      return;
    }
    const routeTarget = (item.data as { route?: string } | undefined)?.route;
    if (routeTarget) {
      void this.router.navigate([routeTarget], { relativeTo: this.route });
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
  }
}
