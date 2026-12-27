import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiService, ResponseAPI } from '@aliens-verse/api-sdk';
import { Observable, tap } from 'rxjs';
import {
  AutoRepairResultDto,
  BillingCycleItemDto,
  CloneWebProfileRequestDto,
  CloneWebProfileResultDto,
  ColorPaletteDto,
  CompanyBranchesStoresDto,
  CompanyDetailDto,
  CompanyHealthCheckDto,
  CompanyLanguageItemDto,
  CompanyObjectItemDto,
  CompanyObjectsOverviewDto,
  CompanyOverviewCardDto,
  CompanySubscriptionItemDto,
  CurrencyLookupDto,
  FullCompanyProvisionRequestDto,
  FullCompanyProvisionResultDto,
  ManualTrustDeviceDto,
  RoleItemDto,
  RoleObjectPermissionDto,
  SaveBillingCycleDto,
  SaveBranchDto,
  SaveCompanyDto,
  SaveCompanyLanguageDto,
  SaveCompanySubscriptionDto,
  SaveFeatureDto,
  SaveMasterPaletteDto,
  SaveRoleDto,
  SaveRolePermissionsDto,
  SaveSectionLayoutDto,
  SaveSectionTypeDto,
  SaveStoreDto,
  SaveSubscriptionPlanDto,
  SaveSubscriptionStatusDto,
  SaveSuperAdminUserDto,
  SaveUserAccessMatrixDto,
  SectionLayoutDto,
  SectionTypeDto,
  StoreItemDto,
  SubscriptionFeatureItemDto,
  SubscriptionLookupsDto,
  SubscriptionPlanDto,
  SubscriptionStatusItemDto,
  SuperAdminDashboardDto,
  SuperAdminUserDto,
  SyncObjectsResultDto,
  TemplateSourceProfileDto,
  UpdateCompanyObjectDto,
  UserBranchStoreMatrixDto,
  UserDeviceManagementDto,
  UserStatusLookupDto,
  BranchItemDto,
} from '../models/super-admin.models';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class SuperAdminService {
  private readonly api = inject(ApiService);

  // Shared active company selection across tabs/screens
  private readonly _companies = signal<CompanyOverviewCardDto[]>([]);
  private readonly _selectedCompanyId = signal<string>('0f01cf6d-f844-4156-8901-edb658f9e501');
  private readonly _toasts = signal<ToastMessage[]>([]);
  private _toastSeq = 1;

  readonly companies = computed(() => this._companies());
  readonly selectedCompanyId = computed(() => this._selectedCompanyId());
  readonly selectedCompany = computed(
    () => this._companies().find((c) => c.id === this._selectedCompanyId()) ?? null
  );
  readonly toasts = computed(() => this._toasts());

  selectCompany(companyId: string): void {
    if (companyId) {
      this._selectedCompanyId.set(companyId);
    }
  }

  notify(text: string, type: 'success' | 'error' | 'info' | 'warning' = 'success'): void {
    const id = this._toastSeq++;
    this._toasts.update((list) => [...list, { id, type, text }]);
    setTimeout(() => this.dismissToast(id), 5500);
  }

  dismissToast(id: number): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  // ─── 1. PROVISIONING, DASHBOARD & HEALTH CHECK ───────────────────────────────

  getDashboard(): Observable<ResponseAPI<SuperAdminDashboardDto>> {
    return this.api.get<SuperAdminDashboardDto>('super-admin/provisioning/dashboard');
  }

  getHealthCheck(companyId: string): Observable<ResponseAPI<CompanyHealthCheckDto>> {
    return this.api.get<CompanyHealthCheckDto>(`super-admin/provisioning/health-check/${companyId}`);
  }

  autoRepairCompany(companyId: string): Observable<ResponseAPI<AutoRepairResultDto>> {
    return this.api.post<AutoRepairResultDto>(`super-admin/provisioning/auto-repair/${companyId}`, {});
  }

  provisionFullCompany(
    dto: FullCompanyProvisionRequestDto
  ): Observable<ResponseAPI<FullCompanyProvisionResultDto>> {
    return this.api.post<FullCompanyProvisionResultDto>(
      'super-admin/provisioning/create-full-company',
      dto
    );
  }

  // ─── 2. COMPANIES & LANGUAGES ────────────────────────────────────────────────

  loadCompanies(): Observable<ResponseAPI<CompanyOverviewCardDto[]>> {
    return this.api.get<CompanyOverviewCardDto[]>('super-admin/companies').pipe(
      tap((res) => {
        const list = res?.data ?? [];
        this._companies.set(list);
        if (list.length > 0 && !list.some((c) => c.id === this._selectedCompanyId())) {
          this._selectedCompanyId.set(list[0].id);
        }
      })
    );
  }

  getCurrencies(): Observable<ResponseAPI<CurrencyLookupDto[]>> {
    return this.api.get<CurrencyLookupDto[]>('super-admin/companies/currencies');
  }

  getCompanyDetail(id: string): Observable<ResponseAPI<CompanyDetailDto>> {
    return this.api.get<CompanyDetailDto>(`super-admin/companies/${id}`);
  }

  createCompany(dto: SaveCompanyDto): Observable<ResponseAPI<CompanyDetailDto>> {
    return this.api.post<CompanyDetailDto>('super-admin/companies', dto);
  }

  updateCompany(id: string, dto: SaveCompanyDto): Observable<ResponseAPI<CompanyDetailDto>> {
    return this.api.put<CompanyDetailDto>(`super-admin/companies/${id}`, dto);
  }

  toggleCompanyActive(id: string, active: boolean): Observable<ResponseAPI<boolean>> {
    return this.api.patch<boolean>(`super-admin/companies/${id}/active`, active);
  }

  getCompanyLanguages(companyId: string): Observable<ResponseAPI<CompanyLanguageItemDto[]>> {
    return this.api.get<CompanyLanguageItemDto[]>(`super-admin/companies/${companyId}/languages`);
  }

  saveCompanyLanguage(dto: SaveCompanyLanguageDto): Observable<ResponseAPI<CompanyLanguageItemDto>> {
    return this.api.post<CompanyLanguageItemDto>('super-admin/companies/languages', dto);
  }

  deleteCompanyLanguage(languageId: string): Observable<ResponseAPI<boolean>> {
    return this.api.delete<boolean>(`super-admin/companies/languages/${languageId}`);
  }

  // ─── 3. BRANCHES, STORES & USER ACCESS MATRIX ────────────────────────────────

  getBranchesAndStores(companyId: string): Observable<ResponseAPI<CompanyBranchesStoresDto>> {
    return this.api.get<CompanyBranchesStoresDto>(`super-admin/branches-stores/company/${companyId}`);
  }

  createBranch(dto: SaveBranchDto): Observable<ResponseAPI<BranchItemDto>> {
    return this.api.post<BranchItemDto>('super-admin/branches-stores/branch', dto);
  }

  updateBranch(id: string, dto: SaveBranchDto): Observable<ResponseAPI<BranchItemDto>> {
    return this.api.put<BranchItemDto>(`super-admin/branches-stores/branch/${id}`, dto);
  }

  deleteBranch(id: string): Observable<ResponseAPI<boolean>> {
    return this.api.delete<boolean>(`super-admin/branches-stores/branch/${id}`);
  }

  createStore(dto: SaveStoreDto): Observable<ResponseAPI<StoreItemDto>> {
    return this.api.post<StoreItemDto>('super-admin/branches-stores/store', dto);
  }

  updateStore(id: string, dto: SaveStoreDto): Observable<ResponseAPI<StoreItemDto>> {
    return this.api.put<StoreItemDto>(`super-admin/branches-stores/store/${id}`, dto);
  }

  deleteStore(id: string): Observable<ResponseAPI<boolean>> {
    return this.api.delete<boolean>(`super-admin/branches-stores/store/${id}`);
  }

  getUserAccessMatrix(companyId: string): Observable<ResponseAPI<UserBranchStoreMatrixDto>> {
    return this.api.get<UserBranchStoreMatrixDto>(
      `super-admin/branches-stores/company/${companyId}/user-access`
    );
  }

  saveUserAccessMatrix(dto: SaveUserAccessMatrixDto): Observable<ResponseAPI<boolean>> {
    return this.api.post<boolean>('super-admin/branches-stores/user-access', dto);
  }

  // ─── 4. USERS, ROLES & DEVICES ───────────────────────────────────────────────

  getCompanyUsers(companyId: string): Observable<ResponseAPI<SuperAdminUserDto[]>> {
    return this.api.get<SuperAdminUserDto[]>(`super-admin/users/company/${companyId}`);
  }

  getUserStatuses(): Observable<ResponseAPI<UserStatusLookupDto[]>> {
    return this.api.get<UserStatusLookupDto[]>('super-admin/users/statuses');
  }

  createUser(dto: SaveSuperAdminUserDto): Observable<ResponseAPI<SuperAdminUserDto>> {
    return this.api.post<SuperAdminUserDto>('super-admin/users', dto);
  }

  updateUser(id: string, dto: SaveSuperAdminUserDto): Observable<ResponseAPI<SuperAdminUserDto>> {
    return this.api.put<SuperAdminUserDto>(`super-admin/users/${id}`, dto);
  }

  resetUserPassword(id: string, newPassword: string): Observable<ResponseAPI<boolean>> {
    return this.api.post<boolean>(`super-admin/users/${id}/reset-password`, { newPassword });
  }

  getUserDevices(userId: string): Observable<ResponseAPI<UserDeviceManagementDto>> {
    return this.api.get<UserDeviceManagementDto>(`super-admin/users/${userId}/devices`);
  }

  manualTrustDevice(userId: string, dto: ManualTrustDeviceDto): Observable<ResponseAPI<boolean>> {
    return this.api.post<boolean>(`super-admin/users/${userId}/devices/trust`, dto);
  }

  removeVerifiedDevice(deviceId: string): Observable<ResponseAPI<boolean>> {
    return this.api.delete<boolean>(`super-admin/users/devices/${deviceId}`);
  }

  unblockUserSessions(userId: string): Observable<ResponseAPI<boolean>> {
    return this.api.post<boolean>(`super-admin/users/${userId}/unblock-sessions`, {});
  }

  // ─── 5. COMPANY OBJECTS & ROLES PERMISSIONS ──────────────────────────────────

  getCompanyObjectsOverview(companyId: string): Observable<ResponseAPI<CompanyObjectsOverviewDto>> {
    return this.api.get<CompanyObjectsOverviewDto>(`super-admin/objects/company/${companyId}`);
  }

  syncCompanyObjects(companyId: string): Observable<ResponseAPI<SyncObjectsResultDto>> {
    return this.api.post<SyncObjectsResultDto>(`super-admin/objects/company/${companyId}/sync`, {});
  }

  syncAllCompaniesObjects(): Observable<ResponseAPI<SyncObjectsResultDto>> {
    return this.api.post<SyncObjectsResultDto>('super-admin/objects/sync-all-companies', {});
  }

  updateCompanyObject(
    companyId: string,
    objectId: string,
    dto: UpdateCompanyObjectDto
  ): Observable<ResponseAPI<CompanyObjectItemDto>> {
    return this.api.patch<CompanyObjectItemDto>(
      `super-admin/objects/company/${companyId}/object/${objectId}`,
      dto
    );
  }

  createRole(dto: SaveRoleDto): Observable<ResponseAPI<RoleItemDto>> {
    return this.api.post<RoleItemDto>('super-admin/objects/roles', dto);
  }

  updateRole(roleId: string, dto: SaveRoleDto): Observable<ResponseAPI<RoleItemDto>> {
    return this.api.put<RoleItemDto>(`super-admin/objects/roles/${roleId}`, dto);
  }

  getRolePermissions(
    companyId: string,
    roleId: string
  ): Observable<ResponseAPI<RoleObjectPermissionDto[]>> {
    return this.api.get<RoleObjectPermissionDto[]>(
      `super-admin/objects/company/${companyId}/roles/${roleId}/permissions`
    );
  }

  saveRolePermissions(dto: SaveRolePermissionsDto): Observable<ResponseAPI<boolean>> {
    return this.api.post<boolean>('super-admin/objects/roles/permissions', dto);
  }

  // ─── 6. SUBSCRIPTIONS & PLANS ────────────────────────────────────────────────

  getSubscriptionLookups(): Observable<ResponseAPI<SubscriptionLookupsDto>> {
    return this.api.get<SubscriptionLookupsDto>('super-admin/subscriptions/lookups');
  }

  createPlan(dto: SaveSubscriptionPlanDto): Observable<ResponseAPI<SubscriptionPlanDto>> {
    return this.api.post<SubscriptionPlanDto>('super-admin/subscriptions/plans', dto);
  }

  updatePlan(
    id: string,
    dto: SaveSubscriptionPlanDto
  ): Observable<ResponseAPI<SubscriptionPlanDto>> {
    return this.api.put<SubscriptionPlanDto>(`super-admin/subscriptions/plans/${id}`, dto);
  }

  createFeature(dto: SaveFeatureDto): Observable<ResponseAPI<SubscriptionFeatureItemDto>> {
    return this.api.post<SubscriptionFeatureItemDto>('super-admin/subscriptions/features', dto);
  }

  createBillingCycle(dto: SaveBillingCycleDto): Observable<ResponseAPI<BillingCycleItemDto>> {
    return this.api.post<BillingCycleItemDto>('super-admin/subscriptions/billing-cycles', dto);
  }

  createSubscriptionStatus(
    dto: SaveSubscriptionStatusDto
  ): Observable<ResponseAPI<SubscriptionStatusItemDto>> {
    return this.api.post<SubscriptionStatusItemDto>('super-admin/subscriptions/statuses', dto);
  }

  getCompanySubscriptions(
    companyId?: string
  ): Observable<ResponseAPI<CompanySubscriptionItemDto[]>> {
    const query = companyId ? `?companyId=${companyId}` : '';
    return this.api.get<CompanySubscriptionItemDto[]>(`super-admin/subscriptions/companies${query}`);
  }

  createCompanySubscription(
    dto: SaveCompanySubscriptionDto
  ): Observable<ResponseAPI<CompanySubscriptionItemDto>> {
    return this.api.post<CompanySubscriptionItemDto>(
      'super-admin/subscriptions/company-subscription',
      dto
    );
  }

  updateCompanySubscription(
    id: string,
    dto: SaveCompanySubscriptionDto
  ): Observable<ResponseAPI<CompanySubscriptionItemDto>> {
    return this.api.put<CompanySubscriptionItemDto>(
      `super-admin/subscriptions/company-subscription/${id}`,
      dto
    );
  }

  // ─── 7. TEMPLATES STUDIO & WEB PROFILES ──────────────────────────────────────

  getSectionTypes(): Observable<ResponseAPI<SectionTypeDto[]>> {
    return this.api.get<SectionTypeDto[]>('super-admin/templates/section-types');
  }

  createSectionType(dto: SaveSectionTypeDto): Observable<ResponseAPI<SectionTypeDto>> {
    return this.api.post<SectionTypeDto>('super-admin/templates/section-types', dto);
  }

  updateSectionType(id: string, dto: SaveSectionTypeDto): Observable<ResponseAPI<SectionTypeDto>> {
    return this.api.put<SectionTypeDto>(`super-admin/templates/section-types/${id}`, dto);
  }

  getSectionLayouts(sectionTypeId?: string): Observable<ResponseAPI<SectionLayoutDto[]>> {
    const query = sectionTypeId ? `?sectionTypeId=${sectionTypeId}` : '';
    return this.api.get<SectionLayoutDto[]>(`super-admin/templates/section-layouts${query}`);
  }

  createSectionLayout(dto: SaveSectionLayoutDto): Observable<ResponseAPI<SectionLayoutDto>> {
    return this.api.post<SectionLayoutDto>('super-admin/templates/section-layouts', dto);
  }

  updateSectionLayout(
    id: string,
    dto: SaveSectionLayoutDto
  ): Observable<ResponseAPI<SectionLayoutDto>> {
    return this.api.put<SectionLayoutDto>(`super-admin/templates/section-layouts/${id}`, dto);
  }

  getSourceProfiles(): Observable<ResponseAPI<TemplateSourceProfileDto[]>> {
    return this.api.get<TemplateSourceProfileDto[]>('super-admin/templates/source-profiles');
  }

  cloneWebProfile(
    dto: CloneWebProfileRequestDto
  ): Observable<ResponseAPI<CloneWebProfileResultDto>> {
    return this.api.post<CloneWebProfileResultDto>('super-admin/templates/clone-profile', dto);
  }

  getMasterPalettes(): Observable<ResponseAPI<ColorPaletteDto[]>> {
    return this.api.get<ColorPaletteDto[]>('super-admin/templates/palettes');
  }

  createMasterPalette(dto: SaveMasterPaletteDto): Observable<ResponseAPI<ColorPaletteDto>> {
    return this.api.post<ColorPaletteDto>('super-admin/templates/palettes', dto);
  }

  updateMasterPalette(
    id: string,
    dto: SaveMasterPaletteDto
  ): Observable<ResponseAPI<ColorPaletteDto>> {
    return this.api.put<ColorPaletteDto>(`super-admin/templates/palettes/${id}`, dto);
  }
}
