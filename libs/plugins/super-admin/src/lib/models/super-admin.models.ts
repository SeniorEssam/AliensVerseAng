export interface SuperAdminDashboardDto {
  totalCompanies: number;
  activeCompanies: number;
  totalUsers: number;
  totalBranches: number;
  totalStores: number;
  activeSubscriptions: number;
  expiringSoonSubscriptions: number;
  totalRegisteredLayouts: number;
  totalMasterPalettes: number;
  companiesHealth: CompanyHealthSummaryDto[];
}

export interface CompanyHealthSummaryDto {
  companyId: string;
  companyName: string;
  companySlug: string;
  isActive: boolean;
  isTemplateSource: boolean;
  healthScorePercent: number;
  isFullyProvisioned: boolean;
  missingRequirements: string[];
}

export interface CompanyHealthCheckDto {
  companyId: string;
  companyName: string;
  companySlug: string;
  companyActive: boolean;
  hasLanguages: boolean;
  languagesCount: number;
  hasDefaultBranch: boolean;
  branchesCount: number;
  hasDefaultStore: boolean;
  storesCount: number;
  hasActiveUsers: boolean;
  usersCount: number;
  hasUserBranchLinks: boolean;
  hasUserStoreLinks: boolean;
  hasCompanyObjects: boolean;
  companyObjectsCount: number;
  totalSystemTablesCount: number;
  hasActiveRole: boolean;
  hasActiveSubscription: boolean;
  subscriptionStatusName?: string | null;
  subscriptionEndDate?: string | null;
  hasWebProfile: boolean;
  webPagesCount: number;
  hasActiveColorPalette: boolean;
  healthScorePercent: number;
  issues: HealthIssueItemDto[];
}

export interface HealthIssueItemDto {
  code: string;
  titleAr: string;
  descriptionAr: string;
  severity: 'critical' | 'warning' | 'info' | string;
  canAutoRepair: boolean;
}

export interface AutoRepairResultDto {
  companyId: string;
  repairedItemsCount: number;
  repairedActions: string[];
  updatedHealth: CompanyHealthCheckDto;
}

export interface FullCompanyProvisionRequestDto {
  companyName: string;
  companySlug: string;
  companyDomain?: string | null;
  businessDescription?: string | null;
  taxNumber?: string | null;
  contactPhone?: string | null;
  companyAddress?: string | null;
  currencyId?: string | null;
  seedArabicLanguage: boolean;
  seedEnglishLanguage: boolean;
  defaultLanguageKey: string;
  mainBranchName: string;
  mainBranchAddress?: string | null;
  mainBranchPhone?: string | null;
  mainStoreName: string;
  mainStoreAddress?: string | null;
  mainStorePhone?: string | null;
  adminFullName: string;
  adminEmail: string;
  adminPhone: string;
  adminPassword: string;
  roleName: string;
  isJokerRole: boolean;
  syncAllCompanyObjects: boolean;
  subscriptionPlanId?: string | null;
  billingCycleId?: string | null;
  subscriptionDurationDays: number;
  isTrial: boolean;
  autoRenew: boolean;
  cloneWebProfile: boolean;
  sourceTemplateCompanyId?: string | null;
  masterColorPaletteId?: string | null;
}

export interface ProvisionStepLogDto {
  stepNumber: number;
  stepTitleAr: string;
  tableName: string;
  success: boolean;
  detailsAr: string;
}

export interface FullCompanyProvisionResultDto {
  companyId: string;
  companyName: string;
  companySlug: string;
  defaultBranchId: string;
  defaultBranchName: string;
  defaultStoreId: string;
  defaultStoreName: string;
  adminUserId: string;
  adminEmail: string;
  adminPasswordPlain: string;
  adminRoleId: string;
  syncedObjectsCount: number;
  subscriptionId?: string | null;
  webProfileId?: string | null;
  stepsCompleted: ProvisionStepLogDto[];
}

export interface CompanyOverviewCardDto {
  id: string;
  companyName: string;
  companySlug: string;
  companyDomain?: string | null;
  companyLogo?: string | null;
  isActive: boolean;
  isTemplateSource: boolean;
  createdDate?: string | null;
  usersCount: number;
  branchesCount: number;
  storesCount: number;
  objectsCount: number;
  languagesCount: number;
  activePlanName?: string | null;
  subscriptionStatus?: string | null;
  subscriptionEndDate?: string | null;
  hasWebProfile: boolean;
  healthScorePercent: number;
}

export interface CompanyDetailDto {
  id: string;
  companyName: string;
  companySlug: string;
  companyDomain?: string | null;
  companyLogo?: string | null;
  companyLogoDark?: string | null;
  businessDescription?: string | null;
  taxNumber?: string | null;
  contactPhone?: string | null;
  companyAddress?: string | null;
  currencyId?: string | null;
  currencyName?: string | null;
  isActive: boolean;
  isTemplateSource: boolean;
  languages: CompanyLanguageItemDto[];
}

export interface SaveCompanyDto {
  companyName: string;
  companySlug: string;
  companyDomain?: string | null;
  companyLogo?: string | null;
  companyLogoDark?: string | null;
  businessDescription?: string | null;
  taxNumber?: string | null;
  contactPhone?: string | null;
  companyAddress?: string | null;
  currencyId?: string | null;
  isActive: boolean;
  isTemplateSource: boolean;
}

export interface CompanyLanguageItemDto {
  id: string;
  companyId: string;
  languageName: string;
  languageKey: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface SaveCompanyLanguageDto {
  id?: string | null;
  companyId: string;
  languageName: string;
  languageKey: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface CurrencyLookupDto {
  id: string;
  currencyName: string;
  currencyCode?: string | null;
  currencySymbol?: string | null;
}

export interface CompanyBranchesStoresDto {
  companyId: string;
  companyName: string;
  branches: BranchItemDto[];
  stores: StoreItemDto[];
}

export interface BranchItemDto {
  id: string;
  companyId: string;
  branchName: string;
  branchAddress?: string | null;
  branchPhone?: string | null;
  isDefault: boolean;
  isActive: boolean;
  storesCount: number;
  linkedUsersCount: number;
}

export interface SaveBranchDto {
  companyId: string;
  branchName: string;
  branchAddress?: string | null;
  branchPhone?: string | null;
  isDefault: boolean;
  isActive: boolean;
}

export interface StoreItemDto {
  id: string;
  companyId: string;
  branchId: string;
  branchName: string;
  storeName: string;
  storeAddress?: string | null;
  storePhone?: string | null;
  isDefault: boolean;
  isActive: boolean;
  linkedUsersCount: number;
}

export interface SaveStoreDto {
  companyId: string;
  branchId: string;
  storeName: string;
  storeAddress?: string | null;
  storePhone?: string | null;
  isDefault: boolean;
  isActive: boolean;
}

export interface UserBranchStoreMatrixDto {
  companyId: string;
  branches: BranchItemDto[];
  stores: StoreItemDto[];
  users: UserAccessRowDto[];
}

export interface UserAccessRowDto {
  userId: string;
  fullName: string;
  email: string;
  isActive: boolean;
  branchIds: string[];
  storeIds: string[];
}

export interface SaveUserAccessMatrixDto {
  companyId: string;
  userId: string;
  branchIds: string[];
  storeIds: string[];
}

export interface SuperAdminUserDto {
  id: string;
  companyId: string;
  companyName: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  statusId?: string | null;
  statusCode?: string | null;
  statusName?: string | null;
  isActive: boolean;
  createdDate?: string | null;
  branchIds: string[];
  branchNames: string[];
  storeIds: string[];
  storeNames: string[];
  roleIds: string[];
  roleNames: string[];
  verifiedDevicesCount: number;
  activeSessionsCount: number;
}

export interface UserStatusLookupDto {
  id: string;
  code: string;
  name: string;
  allowsLogin: boolean;
}

export interface SaveSuperAdminUserDto {
  companyId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  passwordPlain?: string | null;
  statusId?: string | null;
  isActive: boolean;
  branchIds: string[];
  storeIds: string[];
  roleIds: string[];
}

export interface UserDeviceManagementDto {
  userId: string;
  userEmail: string;
  fullName: string;
  verifiedDevices: UserVerifiedDeviceItemDto[];
  pendingActivations: DevicePendingActivationItemDto[];
  activeSessions: UserSessionItemDto[];
}

export interface UserVerifiedDeviceItemDto {
  id: string;
  deviceId: string;
  deviceName?: string | null;
  verifiedAt: string;
  lastUsedAt?: string | null;
  isActive: boolean;
}

export interface DevicePendingActivationItemDto {
  id: string;
  deviceIdentifier: string;
  lastOtpCode?: string | null;
  otpExpiresAt?: string | null;
  isBlocked: boolean;
  blockUntil?: string | null;
  failedAttempts: number;
}

export interface UserSessionItemDto {
  id: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  isBlocked: boolean;
  expiresAt: string;
}

export interface ManualTrustDeviceDto {
  deviceIdentifier: string;
  deviceName?: string | null;
}

export interface CompanyObjectsOverviewDto {
  companyId: string;
  companyName: string;
  syncedObjectsCount: number;
  totalSystemTablesCount: number;
  missingTablesCount: number;
  missingTableNames: string[];
  objects: CompanyObjectItemDto[];
  roles: RoleItemDto[];
}

export interface CompanyObjectItemDto {
  id: string;
  objectName: string;
  displayName?: string | null;
  arabicName?: string | null;
  formName?: string | null;
  sortOrder?: number | null;
  isVisible: boolean;
  isActive: boolean;
  columnsCount: number;
  searchableColumnsCount: number;
  columns: CompanyObjectColumnItemDto[];
}

export interface CompanyObjectColumnItemDto {
  id: string;
  columnName: string;
  isVisible: boolean;
  isSearchable: boolean;
}

export interface UpdateCompanyObjectDto {
  displayName?: string | null;
  arabicName?: string | null;
  formName?: string | null;
  sortOrder?: number | null;
  isVisible: boolean;
  isActive: boolean;
  columns?: UpdateObjectColumnDto[] | null;
}

export interface UpdateObjectColumnDto {
  columnName: string;
  isVisible: boolean;
  isSearchable: boolean;
}

export interface SyncObjectsResultDto {
  companiesProcessed: number;
  newObjectsInserted: number;
  newColumnsInserted: number;
  newSearchColumnsInserted: number;
  newRolePermissionsInserted: number;
  message: string;
}

export interface RoleItemDto {
  id: string;
  companyId: string;
  roleName: string;
  isJoker: boolean;
  isActive: boolean;
  assignedUsersCount: number;
  permissionsCount: number;
}

export interface SaveRoleDto {
  companyId: string;
  roleName: string;
  isJoker: boolean;
  isActive: boolean;
  grantAllObjectsFullAccess: boolean;
}

export interface RoleObjectPermissionDto {
  roleObjectId?: string | null;
  companyObjectId: string;
  objectName: string;
  displayName?: string | null;
  canView: boolean;
  canInsert: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export interface SaveRolePermissionsDto {
  companyId: string;
  roleId: string;
  permissions: RoleObjectPermissionInputDto[];
}

export interface RoleObjectPermissionInputDto {
  companyObjectId: string;
  canView: boolean;
  canInsert: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export interface SubscriptionLookupsDto {
  plans: SubscriptionPlanDto[];
  features: SubscriptionFeatureItemDto[];
  billingCycles: BillingCycleItemDto[];
  statuses: SubscriptionStatusItemDto[];
}

export interface SubscriptionPlanDto {
  id: string;
  planName: string;
  description?: string | null;
  price: number;
  maxBranches: number;
  maxUsers: number;
  isTrial: boolean;
  trialDays?: number | null;
  isActive: boolean;
  activeCompaniesCount: number;
  planFeatures: PlanFeatureAssignmentDto[];
}

export interface PlanFeatureAssignmentDto {
  featureId: string;
  featureCode: string;
  featureName: string;
  isBoolean: boolean;
  limitValue?: number | null;
  isActive: boolean;
}

export interface SaveSubscriptionPlanDto {
  planName: string;
  description?: string | null;
  price: number;
  maxBranches: number;
  maxUsers: number;
  isTrial: boolean;
  trialDays?: number | null;
  isActive: boolean;
  features: SavePlanFeatureInputDto[];
}

export interface SavePlanFeatureInputDto {
  featureId: string;
  limitValue?: number | null;
  isActive: boolean;
}

export interface SubscriptionFeatureItemDto {
  id: string;
  featureCode: string;
  featureName: string;
  description?: string | null;
  isBoolean: boolean;
  isActive: boolean;
}

export interface SaveFeatureDto {
  featureCode: string;
  featureName: string;
  description?: string | null;
  isBoolean: boolean;
}

export interface BillingCycleItemDto {
  id: string;
  cycleName: string;
  durationInDays: number;
  isActive: boolean;
}

export interface SaveBillingCycleDto {
  cycleName: string;
  durationInDays: number;
}

export interface SubscriptionStatusItemDto {
  id: string;
  statusName: string;
  description?: string | null;
  isActive: boolean;
}

export interface SaveSubscriptionStatusDto {
  statusName: string;
  description?: string | null;
}

export interface CompanySubscriptionItemDto {
  id: string;
  companyId: string;
  companyName: string;
  companySlug: string;
  planId: string;
  planName: string;
  billingCycleId: string;
  billingCycleName: string;
  statusId: string;
  statusName: string;
  startDate: string;
  endDate: string;
  trialEndsAt?: string | null;
  autoRenew: boolean;
  isActive: boolean;
  daysRemaining: number;
  isExpired: boolean;
}

export interface SaveCompanySubscriptionDto {
  companyId: string;
  planId: string;
  billingCycleId: string;
  statusId: string;
  startDate: string;
  endDate: string;
  trialEndsAt?: string | null;
  autoRenew: boolean;
  isActive: boolean;
}

export interface SectionTypeDto {
  id: string;
  typeKey: string;
  displayName: string;
  icon?: string | null;
  sortOrder: number;
  isActive: boolean;
  layoutsCount: number;
}

export interface SaveSectionTypeDto {
  typeKey: string;
  displayName: string;
  icon?: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface SectionLayoutDto {
  id: string;
  sectionTypeId: string;
  sectionTypeKey: string;
  sectionTypeName: string;
  layoutKey: string;
  displayName: string;
  componentName: string;
  previewImage?: string | null;
  defaultConfigJson: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SaveSectionLayoutDto {
  sectionTypeId: string;
  layoutKey: string;
  displayName: string;
  componentName: string;
  previewImage?: string | null;
  defaultConfigJson: string;
  sortOrder: number;
  isActive: boolean;
}

export interface TemplateSourceProfileDto {
  companyId: string;
  companyName: string;
  companySlug: string;
  isTemplateSource: boolean;
  webProfileId: string;
  siteTitle?: string | null;
  defaultLocale?: string | null;
  isPublished: boolean;
  pagesCount: number;
  sectionsCount: number;
  activePaletteName?: string | null;
}

export interface CloneWebProfileRequestDto {
  sourceCompanyId: string;
  targetCompanyId: string;
  overwriteExisting: boolean;
  masterColorPaletteId?: string | null;
}

export interface CloneWebProfileResultDto {
  targetCompanyId: string;
  newWebProfileId: string;
  pagesCloned: number;
  sectionsCloned: number;
  settingsCloned: number;
  deepItemsCloned: number;
  paletteAssigned: boolean;
  message: string;
}

export interface SaveMasterPaletteDto {
  name: string;
  displayNameAr: string;
  displayNameEn: string;
  category: string;
  isDarkAllowed: boolean;
  sortOrder: number;
  paletteJson: string;
  previewSwatches: string;
  isActive: boolean;
}

export interface ColorPaletteDto {
  id: string;
  name: string;
  displayNameAr: string;
  displayNameEn: string;
  category: string;
  isDarkAllowed: boolean;
  sortOrder: number;
  paletteJson: any;
  previewSwatches: any;
}
