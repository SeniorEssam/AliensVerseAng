# Graph Report - AliensVerseAng  (2026-11-17)

## Corpus Check
- 262 files · ~87,396 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 95 file(s) not represented in the graph (top: .css 50, .scss 17, .woff2 14)

## Summary
- 2560 nodes · 4217 edges · 172 communities (101 shown, 71 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 151 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `78cba0af`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- gsap.min.js
- swiper.min.js
- package.json
- widget-scripts.js
- frontend.min.js
- @angular/core
- ScrollTrigger.min.js
- super-admin.models.ts
- @angular/router
- super-aliens-verse-app/project.json
- Frontend
- SuperAdminService
- HumanLogic.md
- nx.json
- _default
- postbuild.js
- PublicContextService
- TenantResolverService
- AGENTS.md
- GlobalComponentRegistryService
- PropertiesPanelComponent
- compilerOptions
- SmoothScroll.js
- tenant.guard.ts
- LandingPageComponent
- landing.component.ts
- companies-branches-stores.component.ts
- CompaniesBranchesStoresComponent
- section.contracts.ts
- frontend-modules.min.js
- CarouselHandlerBase
- TemplatesStudioComponent
- WebsiteBuilderService
- compilerOptions
- compilerOptions
- compilerOptions
- compilerOptions
- compilerOptions
- compilerOptions
- compilerOptions
- ThemeService
- compilerOptions
- compilerOptions
- compilerOptions
- compilerOptions
- SubscriptionsPlansComponent
- UsersDevicesObjectsComponent
- builder.component.ts
- LoginComponent
- h
- server.ts
- dependencies
- HeaderV1Component
- @nx/eslint-plugin
- CompanyOnboardingWizardComponent
- activation-plugin/project.json
- ActivationComponent
- @analogjs/vite-plugin-angular
- auth-plugin/project.json
- landing-page/project.json
- api-sdk/project.json
- auth-sdk/project.json
- device-sdk/project.json
- lookup-sdk/project.json
- ui/project.json
- shell/project.json
- compilerOptions
- StretchedElement
- BuilderSection
- BuilderComponent
- @analogjs/vitest-angular
- BuiltupHeaderComponent
- WebProfileScriptsService
- options
- compilerOptions
- compilerOptions
- BuiltupProjectsComponent
- compilerOptions
- properties-panel.component.ts
- PaletteManagerComponent
- compilerOptions
- compilerOptions
- compilerOptions
- compilerOptions
- compilerOptions
- compilerOptions
- development
- getUniqueHandlerID
- ThemeManagerService
- ERPShellComponent
- SuperAdminDashboardComponent
- AliensVerse
- @playwright/test
- options
- aliens-verse-app/tsconfig.app.json
- super-aliens-verse-app/tsconfig.app.json
- activation-plugin/tsconfig.spec.json
- auth-plugin/tsconfig.spec.json
- ConsentBannerComponent
- BuiltupHeroSliderComponent
- landing-page/tsconfig.spec.json
- SuperAdminUserDto
- api-sdk/tsconfig.spec.json
- auth-sdk/tsconfig.spec.json
- device-sdk/tsconfig.spec.json
- lookup-sdk/tsconfig.spec.json
- ui/tsconfig.spec.json
- shell/tsconfig.spec.json
- aliens-verse-app-e2e/project.json
- aliens-verse-app/project.json
- ArgsObject
- SwiperHandlerBase
- _default
- aliens-verse-app/tsconfig.spec.json
- BuiltupFooterComponent
- LayersPanelComponent
- vercel.json
- targets
- serve
- magiccursor.js
- BuiltupHeroVideoComponent
- SectionLayoutDto
- website-builder/src/index.ts
- builder.models.ts
- GlobalPublicHeaderComponent
- build
- options
- app.spec.ts
- BuiltupAboutComponent
- BuiltupFaqsComponent
- BuiltupHeroStaticComponent
- BuiltupTestimonialsComponent
- FooterV1Component
- CompanyLanguageItemDto
- contracts.ts
- onInit
- InstanceType
- @capacitor/cli
- BuiltupCtaComponent
- BuiltupTeamComponent
- BranchItemDto
- RoleItemDto
- palette-manager.component.ts
- AliensVerse Absolute Project Map
- activation-plugin
- auth-plugin
- landing-page
- PricingV1Component
- ServicesV1Component
- api-sdk
- auth-sdk
- device-sdk
- lookup-sdk
- ui
- shell
- @swc-node/register@~1.11.1
- @vitest/coverage-v8@~4.1.0

## God Nodes (most connected - your core abstractions)
1. `@angular/core` - 94 edges
2. `SuperAdminService` - 72 edges
3. `@angular/common` - 66 edges
4. `@angular/router` - 36 edges
5. `_default` - 32 edges
6. `PropertiesPanelComponent` - 31 edges
7. `Frontend` - 30 edges
8. `CompaniesBranchesStoresComponent` - 29 edges
9. `WebsiteBuilderService` - 28 edges
10. `PublicContextService` - 28 edges

## Surprising Connections (you probably didn't know these)
- `buildPluginRoutes()` --indirect_call--> `activeDeviceRedirectGuard()`  [INFERRED]
  apps/aliens-verse-app/src/app/app.routes.ts → libs/shell/src/lib/guards/active-device-redirect.guard.ts
- `buildPluginRoutes()` --indirect_call--> `loginRedirectGuard()`  [INFERRED]
  apps/aliens-verse-app/src/app/app.routes.ts → libs/shell/src/lib/guards/login-redirect.guard.ts
- `buildRoutes()` --indirect_call--> `tenantActivateChildGuard()`  [INFERRED]
  apps/aliens-verse-app/src/app/app.routes.ts → libs/sdk/api-sdk/src/lib/guards/tenant.guard.ts
- `buildRoutes()` --indirect_call--> `tenantActivateGuard()`  [INFERRED]
  apps/aliens-verse-app/src/app/app.routes.ts → libs/sdk/api-sdk/src/lib/guards/tenant.guard.ts
- `buildRoutes()` --indirect_call--> `tenantMatchGuard()`  [INFERRED]
  apps/aliens-verse-app/src/app/app.routes.ts → libs/sdk/api-sdk/src/lib/guards/tenant.guard.ts

## Import Cycles
- None detected.

## Communities (172 total, 71 thin omitted)

### Community 0 - "gsap.min.js"
Cohesion: 0.05
Nodes (64): $a(), aa(), ad(), _assertThisInitialized(), ba(), bd(), $c(), ca() (+56 more)

### Community 1 - "swiper.min.js"
Cohesion: 0.07
Nodes (36): e(), a(), B(), C(), u(), cancelAnimationFrame(), clearTimeout(), d() (+28 more)

### Community 2 - "package.json"
Cohesion: 0.04
Nodes (74): devDependencies, @angular/build@~21.2.0, @angular/cli@~21.2.0, @angular/compiler-cli@~21.2.0, @angular-devkit/core@~21.2.0, @angular-devkit/schematics@~21.2.0, angular-eslint@^21.2.0, @angular/language-service@~21.2.0 (+66 more)

### Community 3 - "widget-scripts.js"
Cohesion: 0.09
Nodes (51): a(), c(), i(), l(), n(), o(), r(), s() (+43 more)

### Community 4 - "frontend.min.js"
Cohesion: 0.05
Nodes (13): adjustConfig(), applyMotionPreferences(), AssetsLoader, BaseLoader, Breakpoints, constructor(), createSwiperInstance(), Events (+5 more)

### Community 5 - "@angular/core"
Cohesion: 0.12
Nodes (10): AboutV1Component, BuiltupMenuItem, BuiltupStyleService, HeaderMenuItem, HeroV1Component, HeroV2Component, HeroV3Component, HeroSectionData (+2 more)

### Community 6 - "ScrollTrigger.min.js"
Cohesion: 0.05
Nodes (28): Plugin(), e(), i(), h(), u(), n(), o(), r() (+20 more)

### Community 7 - "super-admin.models.ts"
Cohesion: 0.07
Nodes (31): BillingCycleItemDto, CloneWebProfileRequestDto, CloneWebProfileResultDto, CompanyBranchesStoresDto, CompanyHealthSummaryDto, CompanyObjectColumnItemDto, CompanyObjectItemDto, CompanyObjectsOverviewDto (+23 more)

### Community 8 - "@angular/router"
Cohesion: 0.09
Nodes (20): buildPluginRoutes(), buildRoutes(), TenantNotFoundComponent, ACTIVATION_PLUGIN_MANIFEST, ACTIVATION_ROUTES, AUTH_PLUGIN_MANIFEST, tenantActivateChildGuard(), tenantActivateGuard() (+12 more)

### Community 9 - "super-aliens-verse-app/project.json"
Cohesion: 0.06
Nodes (36): configurations, defaultConfiguration, executor, options, outputs, development, production, buildTarget (+28 more)

### Community 11 - "SuperAdminService"
Cohesion: 0.07
Nodes (10): AutoRepairResultDto, CompanyDetailDto, ManualTrustDeviceDto, SaveCompanyDto, SaveUserAccessMatrixDto, SyncObjectsResultDto, UserBranchStoreMatrixDto, UserDeviceManagementDto (+2 more)

### Community 12 - "HumanLogic.md"
Cohesion: 0.06
Nodes (32): 🔌 10. Plugin vs Feature, 🧪 11. Execution Mapping (Backend → Frontend), 🚨 12. Strict AI Rules, 📌 1. Core Philosophy, 2.1 General Rules, 2.2 Required Suffixes, 2.3 File Naming, 🧱 2. Global Naming Conventions (+24 more)

### Community 13 - "nx.json"
Cohesion: 0.06
Nodes (32): analytics, cache, dependsOn, inputs, cache, inputs, generators, @nx/angular:application (+24 more)

### Community 15 - "postbuild.js"
Cohesion: 0.07
Nodes (24): { createGlobPatternsForDependencies }, { join }, { createGlobPatternsForDependencies }, { join }, filePath, fs, fullPath, path (+16 more)

### Community 16 - "PublicContextService"
Cohesion: 0.10
Nodes (8): PublicContextService, LookupItem, LookupService, AppLogoComponent, NavItemComponent, SvgIconComponent, UserCardComponent, NavEntry

### Community 17 - "TenantResolverService"
Cohesion: 0.09
Nodes (12): AppComponent, appConfig, appRoutes, AppComponent, appConfig, appRoutes, provideWebsiteBuilderPlugin(), apiInterceptor() (+4 more)

### Community 18 - "AGENTS.md"
Cohesion: 0.06
Nodes (30): 10. EXECUTION RULES, 11. OUTPUT FORMAT (MANDATORY), 12. ERROR HANDLING, 13. FORBIDDEN ACTIONS, 14. SUCCESS CRITERIA, 15. EXAMPLE TASK, 16. EXECUTION STYLE, 1. ROLE (+22 more)

### Community 19 - "GlobalComponentRegistryService"
Cohesion: 0.10
Nodes (8): PageRendererComponent, LoadState, SectionHostComponent, SectionRendererComponent, SectionItem, GlobalComponentRegistryService, ComponentRegistration, SECTION_COMPONENTS_TOKEN

### Community 21 - "compilerOptions"
Cohesion: 0.07
Nodes (29): compileOnSave, compilerOptions, baseUrl, declaration, emitDecoratorMetadata, experimentalDecorators, importHelpers, lib (+21 more)

### Community 22 - "SmoothScroll.js"
Cohesion: 0.16
Nodes (25): addEvent(), allDeltasDivisableBy(), cleanup(), directionCheck(), getCache(), init(), initTest(), isContentOverflowing() (+17 more)

### Community 23 - "tenant.guard.ts"
Cohesion: 0.13
Nodes (12): tenantConfig, activateTenant(), clearTenancyCookies(), handleFailedTenantRedirect(), ResponseAPI, TenantConfig, TenantMode, ApiService (+4 more)

### Community 25 - "landing.component.ts"
Cohesion: 0.12
Nodes (10): ConsentState, LANDING_PAGE_COMPONENTS, LANDING_PAGE_MANIFEST, provideLandingPagePlugin(), LANDING_ROUTES, PluginManifest, PluginNavItem, PLUGIN_MANIFESTS_TOKEN (+2 more)

### Community 26 - "companies-branches-stores.component.ts"
Cohesion: 0.17
Nodes (9): SaCompanySelectorBarComponent, SaHintBannerComponent, CompanyHealthCheckDto, CurrencyLookupDto, SaveStoreDto, StoreItemDto, TemplateSourceProfileDto, SUPER_ADMIN_ROUTES (+1 more)

### Community 28 - "section.contracts.ts"
Cohesion: 0.08
Nodes (11): AboutSplitComponent, BuiltupContactComponent, BuiltupServicesComponent, ServicesCardsComponent, ServicesGridComponent, AboutSectionData, ContactSectionData, ProjectsSectionData (+3 more)

### Community 29 - "frontend-modules.min.js"
Cohesion: 0.10
Nodes (8): applyCssVariables(), ForceMethodImplementation, formatSection(), get(), register(), reset(), resetCssVariables(), stretch()

### Community 30 - "CarouselHandlerBase"
Cohesion: 0.16
Nodes (4): CarouselHandlerBase, getCurrentDeviceSetting(), getElementSettings(), getID()

### Community 31 - "TemplatesStudioComponent"
Cohesion: 0.13
Nodes (5): ColorPaletteDto, SaveMasterPaletteDto, SaveSectionTypeDto, SectionTypeDto, TemplatesStudioComponent

### Community 33 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 34 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 35 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 36 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 37 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 38 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 39 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 40 - "ThemeService"
Cohesion: 0.14
Nodes (12): AppTheme, ThemeService, buildSetCookieHeader(), COOKIE_NAMES, COOKIE_POLICIES, CookieOptions, DEFAULTS, deleteCookie() (+4 more)

### Community 41 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 42 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 43 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 44 - "compilerOptions"
Cohesion: 0.09
Nodes (21): angularCompilerOptions, enableI18nLegacyMessageIdFormat, strictInjectionParameters, strictInputAccessModifiers, strictTemplates, compilerOptions, emitDecoratorMetadata, isolatedModules (+13 more)

### Community 45 - "SubscriptionsPlansComponent"
Cohesion: 0.14
Nodes (3): CompanySubscriptionItemDto, SaveCompanySubscriptionDto, SubscriptionsPlansComponent

### Community 47 - "builder.component.ts"
Cohesion: 0.14
Nodes (5): LayoutItem, AddSectionPickerComponent, SectionThemeFilter, LayoutPickerComponent, PageConfigModalComponent

### Community 49 - "h"
Cohesion: 0.15
Nodes (4): d(), e(), h, p()

### Community 50 - "server.ts"
Cohesion: 0.14
Nodes (10): config, serverConfig, serverRoutes, angularApp, app, browserDistFolder, reqHandler, serverDistFolder (+2 more)

### Community 51 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, @angular/common@~21.2.0, @angular/compiler@~21.2.0, @angular/core@~21.2.0, @angular-devkit/build-angular@~21.2.0, @angular/forms@~21.2.0, @angular/platform-browser@~21.2.0, @angular/platform-server@~21.2.0 (+10 more)

### Community 53 - "@nx/eslint-plugin"
Cohesion: 0.21
Nodes (4): eslint-plugin-playwright@^1.6.2, @nx/eslint-plugin@22.6.5, eslint-plugin-playwright, @nx/eslint-plugin

### Community 54 - "CompanyOnboardingWizardComponent"
Cohesion: 0.17
Nodes (3): FullCompanyProvisionRequestDto, FullCompanyProvisionResultDto, CompanyOnboardingWizardComponent

### Community 55 - "activation-plugin/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 57 - "@analogjs/vite-plugin-angular"
Cohesion: 0.29
Nodes (6): @analogjs/vite-plugin-angular@~2.1.2, @nx/vite@22.6.5, vite@^8.0.0, @analogjs/vite-plugin-angular, @nx/vite, vite

### Community 58 - "auth-plugin/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 59 - "landing-page/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 60 - "api-sdk/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 61 - "auth-sdk/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 62 - "device-sdk/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 63 - "lookup-sdk/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 64 - "ui/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 65 - "shell/project.json"
Cohesion: 0.13
Nodes (14): executor, name, reportsDirectory, prefix, projectType, $schema, sourceRoot, tags (+6 more)

### Community 66 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, module, noFallthroughCasesInSwitch, noImplicitOverride, noImplicitReturns, noPropertyAccessFromIndexSignature, outDir (+5 more)

### Community 70 - "@analogjs/vitest-angular"
Cohesion: 0.29
Nodes (3): @analogjs/vitest-angular@~2.1.2, @analogjs/vitest-angular, @angular/compiler

### Community 72 - "WebProfileScriptsService"
Cohesion: 0.27
Nodes (3): ConsentState, WebProfileScriptItem, WebProfileScriptsService

### Community 73 - "options"
Cohesion: 0.18
Nodes (11): options, assets, browser, inlineStyleLanguage, outputMode, outputPath, server, ssr (+3 more)

### Community 74 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 75 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 76 - "BuiltupProjectsComponent"
Cohesion: 0.15
Nodes (3): BuiltupProjectsComponent, ContactV1Component, HeroDarkComponent

### Community 77 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 78 - "properties-panel.component.ts"
Cohesion: 0.25
Nodes (3): SUPER_ADMIN_MANIFEST, provideSuperAdminPlugin(), MediaUploadService

### Community 80 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 81 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 82 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 83 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 84 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 85 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, declaration, declarationMap, inlineSources, outDir, types, exclude, extends (+2 more)

### Community 86 - "development"
Cohesion: 0.20
Nodes (10): development, production, buildTarget, extractLicenses, optimization, sourceMap, budgets, buildTarget (+2 more)

### Community 87 - "getUniqueHandlerID"
Cohesion: 0.22
Nodes (7): addEditorListeners(), __construct(), getEditorListeners(), getUniqueHandlerID(), initEditorListeners(), onDestroy(), removeEditorListeners()

### Community 91 - "AliensVerse"
Cohesion: 0.22
Nodes (8): Add new projects, AliensVerse, Install Nx Console, Run tasks, Set up CI!, Step 1, Step 2, Useful links

### Community 92 - "@playwright/test"
Cohesion: 0.25
Nodes (6): @nx/devkit@22.6.5, @nx/playwright@22.6.5, @playwright/test@^1.36.0, @nx/devkit, @nx/playwright, @playwright/test

### Community 93 - "options"
Cohesion: 0.25
Nodes (8): buildTarget, port, spa, staticFilePath, continuous, executor, options, serve-static

### Community 94 - "aliens-verse-app/tsconfig.app.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, exclude, extends, include, ./tsconfig.json

### Community 95 - "super-aliens-verse-app/tsconfig.app.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, exclude, extends, include, ./tsconfig.json

### Community 96 - "activation-plugin/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 97 - "auth-plugin/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 100 - "landing-page/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 102 - "api-sdk/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 103 - "auth-sdk/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 104 - "device-sdk/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 105 - "lookup-sdk/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 106 - "ui/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 107 - "shell/tsconfig.spec.json"
Cohesion: 0.25
Nodes (7): compilerOptions, outDir, types, extends, files, include, ./tsconfig.json

### Community 108 - "aliens-verse-app-e2e/project.json"
Cohesion: 0.29
Nodes (6): implicitDependencies, name, projectType, $schema, sourceRoot, // targets

### Community 109 - "aliens-verse-app/project.json"
Cohesion: 0.29
Nodes (6): name, prefix, projectType, $schema, sourceRoot, tags

### Community 111 - "SwiperHandlerBase"
Cohesion: 0.33
Nodes (3): getEditSettings(), getModelCID(), SwiperHandlerBase

### Community 113 - "aliens-verse-app/tsconfig.spec.json"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, types, extends, include, ./tsconfig.json

### Community 116 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, cleanUrls, installCommand, outputDirectory, rewrites, version

### Community 117 - "targets"
Cohesion: 0.33
Nodes (6): executor, targets, lint, test, executor, options

### Community 118 - "serve"
Cohesion: 0.33
Nodes (6): ssl, continuous, defaultConfiguration, executor, options, serve

### Community 123 - "builder.models.ts"
Cohesion: 0.53
Nodes (4): BuilderPage, LayoutGroup, PageListItem, SwitchLayoutResult

### Community 125 - "build"
Cohesion: 0.40
Nodes (5): configurations, defaultConfiguration, executor, outputs, build

### Community 126 - "options"
Cohesion: 0.40
Nodes (5): executor, options, commands, parallel, build-netlify

### Community 135 - "contracts.ts"
Cohesion: 0.40
Nodes (4): deepMergeTheme(), DEFAULT_THEME, PlatformThemeContract, ThemeConfiguration

### Community 138 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.3.1, @capacitor/cli

### Community 143 - "palette-manager.component.ts"
Cohesion: 0.50
Nodes (3): CompanyPalette, MasterPalette, ThemeTokensGroup

### Community 144 - "AliensVerse Absolute Project Map"
Cohesion: 0.50
Nodes (3): AliensVerse Absolute Project Map, 📂 Source & Documentation Tree, 📋 Summary of Components

## Knowledge Gaps
- **33 isolated node(s):** `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json`, `./tsconfig.json`, `./tsconfig.json` (+28 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1236 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **71 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@angular/core` connect `@angular/core` to `app.spec.ts`, `package.json`, `super-admin.models.ts`, `@angular/router`, `palette-manager.component.ts`, `PublicContextService`, `TenantResolverService`, `GlobalComponentRegistryService`, `tenant.guard.ts`, `landing.component.ts`, `companies-branches-stores.component.ts`, `ThemeService`, `builder.component.ts`, `server.ts`, `dependencies`, `WebProfileScriptsService`, `properties-panel.component.ts`, `website-builder/src/index.ts`, `builder.models.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `./tsconfig.json`, `../../tsconfig.base.json` to the rest of the system?**
  _33 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `gsap.min.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05126050420168067 - nodes in this community are weakly interconnected._
- **Why does `@angular/common` connect `@angular/core` to `app.spec.ts`, `package.json`, `super-admin.models.ts`, `@angular/router`, `ThemeService`, `properties-panel.component.ts`, `builder.component.ts`, `PublicContextService`, `TenantResolverService`, `palette-manager.component.ts`, `GlobalComponentRegistryService`, `dependencies`, `tenant.guard.ts`, `landing.component.ts`, `companies-branches-stores.component.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `swiper.min.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06772151898734177 - nodes in this community are weakly interconnected._
- **Why does `SuperAdminService` connect `SuperAdminService` to `SuperAdminUserDto`, `CompanyLanguageItemDto`, `super-admin.models.ts`, `SubscriptionsPlansComponent`, `BranchItemDto`, `RoleItemDto`, `CompanyOnboardingWizardComponent`, `SectionLayoutDto`, `companies-branches-stores.component.ts`, `TemplatesStudioComponent`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.03855855855855856 - nodes in this community are weakly interconnected._