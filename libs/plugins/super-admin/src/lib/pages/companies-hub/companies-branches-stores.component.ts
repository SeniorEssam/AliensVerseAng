import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SuperAdminService } from '../../services/super-admin.service';
import {
  BranchItemDto,
  CompanyDetailDto,
  CompanyHealthCheckDto,
  CompanyLanguageItemDto,
  CurrencyLookupDto,
  SaveBranchDto,
  SaveCompanyDto,
  SaveCompanyLanguageDto,
  SaveStoreDto,
  StoreItemDto,
  UserAccessRowDto,
  UserBranchStoreMatrixDto,
} from '../../models/super-admin.models';
import { SaHintBannerComponent } from '../../components/hint-banner/hint-banner.component';
import { SaCompanySelectorBarComponent } from '../../components/company-selector-bar/company-selector-bar.component';

@Component({
  selector: 'av-companies-branches-stores',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SaHintBannerComponent,
    SaCompanySelectorBarComponent,
  ],
  template: `
    <div class="sa-page" dir="rtl">
      <div class="sa-page-header">
        <div>
          <span class="sa-super-badge">COMPANIES, LANGUAGES, BRANCHES & STORES HUB</span>
          <h1 class="sa-page-title">🏢 إدارة الشركات، اللغات، الفروع، المخازن، وربط المستخدمين بالمخازن</h1>
          <p class="sa-page-subtitle">
            تحكم كامل في الملف التأسيسي لكل شركة، لغاتها، فروعها، مخازنها، ومصفوفة ربط المستخدمين بالمخازن (users_stores).
          </p>
        </div>
      </div>

      <av-sa-company-selector-bar (companyChanged)="onCompanyChanged($event)" />

      <av-sa-hint-banner
        title="قواعد هامة جداً عن الفروع والمخازن وربط المستخدمين (users_stores)"
        summary="يتطلب تسجيل الدخول في AuthService أن يكون المستخدم مربوطاً بالفرع والمخزن الذي يختاره في شاشة اللوجن عبر جدولي coreusers.users_branches و coreusers.users_stores. كما يجب أن تمتلك كل شركة فرعاً افتراضياً واحداً (is_default = true) ومخزناً افتراضياً واحداً على الأقل."
        [dbTables]="[
          'core.companies',
          'shared.languages',
          'core.branches',
          'core.stores',
          'coreusers.users_branches',
          'coreusers.users_stores'
        ]"
        [tips]="[
          'في قاعدة البيانات يوجد Unique Index على (is_default, company_id) في الفروع والمخازن؛ يقوم هذا النظام تلقائياً بضبط الفروع غير الافتراضية إلى NULL لمنع أي خطأ Duplicate Key.',
          'من تبويب (مصفوفة ربط المستخدمين بالمخازن) يمكنك تحديد أي مخزن وأي فرع لكل مستخدم بضغطة زر دون كتابة أي جملة SQL.',
          'إضافة اللغات للشركة في تبويب (بيانات الشركة واللغات) ضرورية لظهور قائمة اللغات في شاشة تسجيل الدخول.'
        ]"
      />

      <!-- Sub-tabs Navigation -->
      <div class="sa-tabs-bar">
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'company'"
          (click)="activeTab.set('company')"
        >
          1. بيانات الشركة واللغات (core.companies & languages)
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'branches-stores'"
          (click)="activeTab.set('branches-stores')"
        >
          2. الفروع والمخازن ({{ branches().length }} فرع / {{ stores().length }} مخزن)
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'matrix'"
          (click)="activeTab.set('matrix')"
        >
          3. مصفوفة ربط المستخدمين بالفروع والمخازن (users_stores)
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'health'"
          (click)="activeTab.set('health')"
        >
          4. فحص الجاهزية والإصلاح التلقائي
        </button>
      </div>

      <!-- TAB 1: Company Info & Languages -->
      @if (activeTab() === 'company' && companyDetail(); as comp) {
        <div class="sa-two-col">
          <!-- Company Edit Card -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>بيانات الشركة الأساسية ({{ comp.companyName }})</h3>
              <span class="sa-status-badge" [class.active]="compForm.isActive">
                {{ compForm.isActive ? 'نشطة' : 'موقوفة' }}
              </span>
            </div>

            <div class="sa-form-grid">
              <div class="sa-field">
                <label>اسم الشركة *</label>
                <input type="text" class="sa-input" [(ngModel)]="compForm.companyName" />
              </div>
              <div class="sa-field">
                <label>معرف الرابط (Company Slug) *</label>
                <input type="text" dir="ltr" class="sa-input" [(ngModel)]="compForm.companySlug" />
              </div>
              <div class="sa-field">
                <label>الدومين (Domain)</label>
                <input type="text" dir="ltr" class="sa-input" [(ngModel)]="compForm.companyDomain" />
              </div>
              <div class="sa-field">
                <label>العملة الأساسية</label>
                <select class="sa-select" [(ngModel)]="compForm.currencyId">
                  <option [ngValue]="null">— بدون تحديد —</option>
                  @for (cur of currencies(); track cur.id) {
                    <option [ngValue]="cur.id">{{ cur.currencyName }} ({{ cur.currencySymbol || cur.currencyCode }})</option>
                  }
                </select>
              </div>
              <div class="sa-field">
                <label>الرقم الضريبي</label>
                <input type="text" class="sa-input" [(ngModel)]="compForm.taxNumber" />
              </div>
              <div class="sa-field">
                <label>هاتف التواصل</label>
                <input type="text" dir="ltr" class="sa-input" [(ngModel)]="compForm.contactPhone" />
              </div>
              <div class="sa-field full-width">
                <label>العنوان</label>
                <input type="text" class="sa-input" [(ngModel)]="compForm.companyAddress" />
              </div>
              <div class="sa-field full-width">
                <label>وصف النشاط</label>
                <textarea rows="2" class="sa-input" [(ngModel)]="compForm.businessDescription"></textarea>
              </div>
              <div class="sa-field">
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="compForm.isActive" />
                  <span>الشركة نشطة ومفعلة (Active)</span>
                </label>
              </div>
              <div class="sa-field">
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="compForm.isTemplateSource" />
                  <span>كمصدر قوالب مواقع (Template Source)</span>
                </label>
              </div>
            </div>

            <div class="sa-card-footer">
              <button type="button" class="sa-btn sa-btn-primary" (click)="saveCompanyChanges()">
                💾 حفظ تعديلات بيانات الشركة
              </button>
            </div>
          </div>

          <!-- Company Languages Card -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>🌐 لغات الشركة (shared.languages)</h3>
              <div class="sa-btn-group">
                <button type="button" class="sa-btn sa-btn-outline-sm" (click)="quickAddLanguage('العربية', 'ar', true)">
                  + إضافة العربية (ar)
                </button>
                <button type="button" class="sa-btn sa-btn-outline-sm" (click)="quickAddLanguage('English', 'en', false)">
                  + إضافة الإنجليزية (en)
                </button>
              </div>
            </div>

            <p class="sa-hint" style="margin-bottom: 12px;">
              💡 اللغات المضافة هنا تظهر لمستخدمي الشركة في شاشة تسجيل الدخول وفي قائمة تغيير اللغة داخل النظام.
            </p>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>اسم اللغة</th>
                    <th>الكود (Key)</th>
                    <th>افتراضية</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  @for (lang of languages(); track lang.id) {
                    <tr>
                      <td><strong>{{ lang.languageName }}</strong></td>
                      <td><code dir="ltr">{{ lang.languageKey }}</code></td>
                      <td>
                        @if (lang.isDefault) {
                          <span class="sa-badge-green">★ افتراضية</span>
                        } @else {
                          <button type="button" class="sa-link-btn" (click)="setLanguageDefault(lang)">
                            جعلها افتراضية
                          </button>
                        }
                      </td>
                      <td>
                        <button type="button" class="sa-btn-danger-sm" (click)="removeLanguage(lang.id)">
                          حذف
                        </button>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="sa-empty-cell">
                        ⚠️ لا توجد لغات مسجلة لهذه الشركة! اضغط (+ إضافة العربية) أعلاه فوراً.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <div class="sa-sub-form">
              <h4>إضافة لغة مخصصة للشركة:</h4>
              <div class="sa-inline-inputs">
                <input type="text" class="sa-input" placeholder="اسم اللغة (مثلاً: Français)" [(ngModel)]="newLang.languageName" />
                <input type="text" dir="ltr" class="sa-input" placeholder="الكود (مثلاً: fr)" [(ngModel)]="newLang.languageKey" />
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="newLang.isDefault" />
                  <span>افتراضية</span>
                </label>
                <button type="button" class="sa-btn sa-btn-primary" (click)="saveCustomLanguage()">
                  + حفظ اللغة
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: Branches & Stores -->
      @if (activeTab() === 'branches-stores') {
        <div class="sa-two-col">
          <!-- Branches Management -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>📍 فروع الشركة (core.branches)</h3>
              <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resetBranchForm()">
                + فرع جديد
              </button>
            </div>

            <div class="sa-sub-form" style="margin-bottom: 16px;">
              <h4>{{ editingBranchId() ? 'تعديل بيانات الفرع' : 'إضافة فرع جديد للشركة' }}</h4>
              <div class="sa-form-grid">
                <div class="sa-field">
                  <label>اسم الفرع *</label>
                  <input type="text" class="sa-input" placeholder="مثال: الفرع الرئيسي" [(ngModel)]="branchForm.branchName" />
                </div>
                <div class="sa-field">
                  <label>هاتف الفرع</label>
                  <input type="text" dir="ltr" class="sa-input" [(ngModel)]="branchForm.branchPhone" />
                </div>
                <div class="sa-field full-width">
                  <label>عنوان الفرع</label>
                  <input type="text" class="sa-input" [(ngModel)]="branchForm.branchAddress" />
                </div>
                <div class="sa-field">
                  <label class="sa-check-label">
                    <input type="checkbox" [(ngModel)]="branchForm.isDefault" />
                    <span>الفرع الافتراضي للشركة (is_default = true)</span>
                  </label>
                </div>
                <div class="sa-field">
                  <button type="button" class="sa-btn sa-btn-primary" (click)="saveBranch()">
                    {{ editingBranchId() ? '💾 تحديث الفرع' : '+ إضافة الفرع وربطه بالمستخدمين' }}
                  </button>
                </div>
              </div>
            </div>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>اسم الفرع</th>
                    <th>افتراضي</th>
                    <th>المخازن التابعة</th>
                    <th>المستخدمون</th>
                    <th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  @for (b of branches(); track b.id) {
                    <tr>
                      <td>
                        <strong>{{ b.branchName }}</strong>
                        @if (b.branchAddress) {
                          <div class="sa-sub-text">{{ b.branchAddress }}</div>
                        }
                      </td>
                      <td>
                        @if (b.isDefault) {
                          <span class="sa-badge-green">★ الرئيسي</span>
                        } @else {
                          <span>فرعي</span>
                        }
                      </td>
                      <td>{{ b.storesCount }} مخزن</td>
                      <td>{{ b.linkedUsersCount }} مستخدم</td>
                      <td>
                        <div class="sa-row-btns">
                          <button type="button" class="sa-link-btn" (click)="editBranch(b)">تعديل</button>
                          <button type="button" class="sa-btn-danger-sm" (click)="removeBranch(b.id)">حذف</button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="sa-empty-cell">⚠️ لا توجد فروع مسجلة لهذه الشركة!</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Stores Management -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>📦 مخازن الشركة (core.stores)</h3>
              <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resetStoreForm()">
                + مخزن جديد
              </button>
            </div>

            <div class="sa-sub-form" style="margin-bottom: 16px;">
              <h4>{{ editingStoreId() ? 'تعديل بيانات المخزن' : 'إضافة مخزن جديد للشركة' }}</h4>
              <div class="sa-form-grid">
                <div class="sa-field">
                  <label>اسم المخزن *</label>
                  <input type="text" class="sa-input" placeholder="مثال: المخزن الرئيسي" [(ngModel)]="storeForm.storeName" />
                </div>
                <div class="sa-field">
                  <label>الفرع التابع له المخزن *</label>
                  <select class="sa-select" [(ngModel)]="storeForm.branchId">
                    @for (b of branches(); track b.id) {
                      <option [ngValue]="b.id">{{ b.branchName }} {{ b.isDefault ? '(الرئيسي)' : '' }}</option>
                    }
                  </select>
                </div>
                <div class="sa-field">
                  <label>هاتف المخزن</label>
                  <input type="text" dir="ltr" class="sa-input" [(ngModel)]="storeForm.storePhone" />
                </div>
                <div class="sa-field">
                  <label>عنوان المخزن</label>
                  <input type="text" class="sa-input" [(ngModel)]="storeForm.storeAddress" />
                </div>
                <div class="sa-field">
                  <label class="sa-check-label">
                    <input type="checkbox" [(ngModel)]="storeForm.isDefault" />
                    <span>المخزن الافتراضي (is_default = true)</span>
                  </label>
                </div>
                <div class="sa-field">
                  <button type="button" class="sa-btn sa-btn-primary" (click)="saveStore()">
                    {{ editingStoreId() ? '💾 تحديث المخزن' : '+ إضافة المخزن وربطه بالمستخدمين' }}
                  </button>
                </div>
              </div>
            </div>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>اسم المخزن</th>
                    <th>الفرع التابع له</th>
                    <th>افتراضي</th>
                    <th>المستخدمون</th>
                    <th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of stores(); track s.id) {
                    <tr>
                      <td>
                        <strong>{{ s.storeName }}</strong>
                        @if (s.storeAddress) {
                          <div class="sa-sub-text">{{ s.storeAddress }}</div>
                        }
                      </td>
                      <td>{{ s.branchName }}</td>
                      <td>
                        @if (s.isDefault) {
                          <span class="sa-badge-green">★ الرئيسي</span>
                        } @else {
                          <span>فرعي</span>
                        }
                      </td>
                      <td>{{ s.linkedUsersCount }} مستخدم</td>
                      <td>
                        <div class="sa-row-btns">
                          <button type="button" class="sa-link-btn" (click)="editStore(s)">تعديل</button>
                          <button type="button" class="sa-btn-danger-sm" (click)="removeStore(s.id)">حذف</button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="sa-empty-cell">⚠️ لا توجد مخازن مسجلة لهذه الشركة!</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 3: User-Branch & User-Store Access Matrix -->
      @if (activeTab() === 'matrix' && accessMatrix(); as mat) {
        <div class="sa-card">
          <div class="sa-card-header">
            <div>
              <h3>🔗 مصفوفة ربط المستخدمين بالفروع والمخازن (users_branches & users_stores)</h3>
              <p class="sa-hint">
                💡 حدد الفروع والمخازن المسموح لكل مستخدم العمل عليها ثم اضغط (حفظ الربط) أمام المستخدم.
              </p>
            </div>
          </div>

          <div class="sa-table-wrap">
            <table class="sa-table">
              <thead>
                <tr>
                  <th>المستخدم</th>
                  <th>الفروع المربوطة (users_branches)</th>
                  <th>المخازن المربوطة (users_stores)</th>
                  <th>إجراءات سريعة وحفظ</th>
                </tr>
              </thead>
              <tbody>
                @for (u of mat.users; track u.userId) {
                  <tr>
                    <td>
                      <strong>{{ u.fullName }}</strong>
                      <div class="sa-sub-text" dir="ltr">{{ u.email }}</div>
                    </td>
                    <td>
                      <div class="sa-checks-wrap">
                        @for (b of mat.branches; track b.id) {
                          <label class="sa-chip-check" [class.checked]="u.branchIds.includes(b.id)">
                            <input
                              type="checkbox"
                              [checked]="u.branchIds.includes(b.id)"
                              (change)="toggleUserBranch(u, b.id)"
                            />
                            <span>{{ b.branchName }}</span>
                          </label>
                        }
                      </div>
                    </td>
                    <td>
                      <div class="sa-checks-wrap">
                        @for (s of mat.stores; track s.id) {
                          <label class="sa-chip-check" [class.checked]="u.storeIds.includes(s.id)">
                            <input
                              type="checkbox"
                              [checked]="u.storeIds.includes(s.id)"
                              (change)="toggleUserStore(u, s.id)"
                            />
                            <span>{{ s.storeName }} ({{ s.branchName }})</span>
                          </label>
                        }
                      </div>
                    </td>
                    <td>
                      <div class="sa-row-btns">
                        <button
                          type="button"
                          class="sa-btn sa-btn-outline-sm"
                          (click)="selectAllForUser(u, mat)"
                        >
                          تحديد الكل
                        </button>
                        <button
                          type="button"
                          class="sa-btn sa-btn-primary"
                          (click)="saveUserMatrixRow(u)"
                        >
                          💾 حفظ الربط
                        </button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="4" class="sa-empty-cell">لا يوجد مستخدمون في هذه الشركة بعد.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- TAB 4: Health Check & Auto-Repair -->
      @if (activeTab() === 'health' && healthCheck(); as h) {
        <div class="sa-card">
          <div class="sa-card-header">
            <div>
              <h3>🩺 فحص جاهزية الشركة والإصلاح التلقائي ({{ h.companyName }})</h3>
              <p class="sa-hint">نسبة اكتمال البيانات التأسيسية الحالية: <strong>{{ h.healthScorePercent }}%</strong></p>
            </div>
            <button type="button" class="sa-btn sa-btn-repair" (click)="triggerCompanyAutoRepair()">
              🛠️ تشغيل الإصلاح التلقائي واستكمال النواقص الآن
            </button>
          </div>

          <div class="sa-checklist-grid">
            <div class="sa-check-box" [class.ok]="h.companyActive">
              <strong>1. حالة الشركة (core.companies)</strong>
              <span>{{ h.companyActive ? '✅ نشطة' : '❌ غير نشطة' }}</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasLanguages">
              <strong>2. لغات الشركة (shared.languages)</strong>
              <span>{{ h.hasLanguages ? '✅ (' + h.languagesCount + ' لغات)' : '❌ مفقودة' }}</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasDefaultBranch">
              <strong>3. الفرع الافتراضي (core.branches)</strong>
              <span>{{ h.hasDefaultBranch ? '✅ متوفر (' + h.branchesCount + ')' : '❌ مفقود' }}</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasDefaultStore">
              <strong>4. المخزن الافتراضي (core.stores)</strong>
              <span>{{ h.hasDefaultStore ? '✅ متوفر (' + h.storesCount + ')' : '❌ مفقود' }}</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasActiveUsers">
              <strong>5. المستخدمون النشطون (coreusers.users)</strong>
              <span>{{ h.hasActiveUsers ? '✅ (' + h.usersCount + ' مستخدم)' : '❌ لا يوجد' }}</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasUserBranchLinks && h.hasUserStoreLinks">
              <strong>6. ربط المستخدمين بالمخازن (users_stores)</strong>
              <span>{{ h.hasUserBranchLinks && h.hasUserStoreLinks ? '✅ مكتمل' : '❌ ناقص' }}</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasCompanyObjects">
              <strong>7. أوبجيكتس الشركة (companies_objects)</strong>
              <span>{{ h.companyObjectsCount }} / {{ h.totalSystemTablesCount }} جدول</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasActiveRole">
              <strong>8. الأدوار والصلاحيات (coreroles.roles)</strong>
              <span>{{ h.hasActiveRole ? '✅ مكتمل' : '❌ مفقود' }}</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasActiveSubscription">
              <strong>9. الاشتراك الفعال (subscriptions_companies)</strong>
              <span>{{ h.hasActiveSubscription ? '✅ فعال' : '❌ غير متوفر' }}</span>
            </div>
            <div class="sa-check-box" [class.ok]="h.hasWebProfile && h.hasActiveColorPalette">
              <strong>10. قالب الموقع وباليت الألوان</strong>
              <span>{{ h.hasWebProfile ? '✅ (' + h.webPagesCount + ' صفحات)' : '⚠️ غير منسوخ' }}</span>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .sa-page { padding: 20px; color: var(--text-primary, #f1f5f9); }
    .sa-page-header { margin-bottom: 16px; }
    .sa-super-badge {
      display: inline-block; padding: 3px 10px; border-radius: 999px;
      background: rgba(99, 102, 241, 0.2); color: #818cf8;
      font-size: 0.72rem; font-weight: 800; margin-bottom: 6px;
    }
    .sa-page-title { margin: 0 0 6px 0; font-size: 1.4rem; font-weight: 800; }
    .sa-page-subtitle { margin: 0; color: #94a3b8; font-size: 0.9rem; }

    .sa-tabs-bar {
      display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.2); padding-bottom: 10px;
    }
    .sa-tab-btn {
      padding: 10px 16px; border-radius: 10px; font-size: 0.86rem; font-weight: 700;
      background: rgba(15, 23, 42, 0.6); color: #94a3b8;
      border: 1px solid rgba(148, 163, 184, 0.2); cursor: pointer;
    }
    .sa-tab-btn.active {
      background: linear-gradient(135deg, #6366f1, #4f46e5); color: #fff; border-color: transparent;
    }

    .sa-two-col {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 18px;
    }
    .sa-card {
      background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 16px; padding: 20px;
    }
    .sa-card-header {
      display: flex; justify-content: space-between; align-items: center;
      flex-wrap: wrap; gap: 10px; margin-bottom: 16px;
    }
    .sa-card-header h3 { margin: 0; font-size: 1.08rem; font-weight: 800; }
    .sa-card-footer { margin-top: 18px; display: flex; justify-content: flex-end; }

    .sa-form-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px;
    }
    .sa-field { display: flex; flex-direction: column; gap: 5px; }
    .sa-field.full-width { grid-column: 1 / -1; }
    .sa-field label { font-size: 0.82rem; font-weight: 700; color: #cbd5e1; }
    .sa-input, .sa-select {
      padding: 9px 12px; border-radius: 9px;
      background: rgba(30, 41, 59, 0.9); color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.3); font-size: 0.86rem;
    }
    .sa-check-label {
      display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 0.85rem;
    }
    .sa-hint { font-size: 0.8rem; color: #94a3b8; margin: 0; }

    .sa-sub-form {
      padding: 14px; border-radius: 12px;
      background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(148, 163, 184, 0.18);
      margin-top: 14px;
    }
    .sa-sub-form h4 { margin: 0 0 10px 0; font-size: 0.92rem; color: #a5b4fc; }
    .sa-inline-inputs { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }

    .sa-table-wrap { overflow-x: auto; }
    .sa-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    .sa-table th, .sa-table td {
      padding: 10px 12px; text-align: right;
      border-bottom: 1px solid rgba(148, 163, 184, 0.15);
    }
    .sa-table th { color: #94a3b8; font-weight: 700; background: rgba(30, 41, 59, 0.4); }
    .sa-sub-text { font-size: 0.75rem; color: #94a3b8; }
    .sa-empty-cell { text-align: center !important; padding: 20px !important; color: #fbbf24; }

    .sa-badge-green {
      padding: 3px 8px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(16, 185, 129, 0.2); color: #34d399;
    }
    .sa-status-badge {
      padding: 4px 10px; border-radius: 999px; font-size: 0.76rem; font-weight: 700;
      background: rgba(239, 68, 68, 0.2); color: #f87171;
    }
    .sa-status-badge.active { background: rgba(16, 185, 129, 0.2); color: #34d399; }

    .sa-btn {
      padding: 9px 15px; border-radius: 9px; font-size: 0.84rem; font-weight: 700;
      cursor: pointer; border: none;
    }
    .sa-btn-primary { background: linear-gradient(135deg, #6366f1, #4f46e5); color: #fff; }
    .sa-btn-repair { background: linear-gradient(135deg, #10b981, #059669); color: #fff; }
    .sa-btn-outline-sm {
      padding: 6px 12px; border-radius: 8px; font-size: 0.78rem; font-weight: 600;
      background: rgba(255, 255, 255, 0.06); color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.28); cursor: pointer;
    }
    .sa-btn-danger-sm {
      padding: 4px 10px; border-radius: 6px; font-size: 0.75rem;
      background: rgba(239, 68, 68, 0.18); color: #fca5a5;
      border: 1px solid rgba(239, 68, 68, 0.3); cursor: pointer;
    }
    .sa-link-btn {
      background: transparent; border: none; color: #38bdf8;
      cursor: pointer; font-size: 0.8rem; font-weight: 600;
    }
    .sa-row-btns, .sa-btn-group { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }

    .sa-checks-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
    .sa-chip-check {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 5px 10px; border-radius: 8px; font-size: 0.8rem; cursor: pointer;
      background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(148, 163, 184, 0.25);
    }
    .sa-chip-check.checked {
      background: rgba(16, 185, 129, 0.16); border-color: #10b981; color: #d1fae5;
    }

    .sa-checklist-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;
    }
    .sa-check-box {
      display: flex; justify-content: space-between; align-items: center;
      padding: 12px 14px; border-radius: 10px;
      background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.28);
      font-size: 0.85rem;
    }
    .sa-check-box.ok {
      background: rgba(16, 185, 129, 0.1); border-color: rgba(16, 185, 129, 0.3);
    }
  `]
})
export class CompaniesBranchesStoresComponent implements OnInit {
  readonly sa = inject(SuperAdminService);

  activeTab = signal<'company' | 'branches-stores' | 'matrix' | 'health'>('company');

  currencies = signal<CurrencyLookupDto[]>([]);
  companyDetail = signal<CompanyDetailDto | null>(null);
  languages = signal<CompanyLanguageItemDto[]>([]);
  branches = signal<BranchItemDto[]>([]);
  stores = signal<StoreItemDto[]>([]);
  accessMatrix = signal<UserBranchStoreMatrixDto | null>(null);
  healthCheck = signal<CompanyHealthCheckDto | null>(null);

  compForm: SaveCompanyDto = {
    companyName: '',
    companySlug: '',
    companyDomain: '',
    companyLogo: '',
    companyLogoDark: '',
    businessDescription: '',
    taxNumber: '',
    contactPhone: '',
    companyAddress: '',
    currencyId: null,
    isActive: true,
    isTemplateSource: false,
  };

  newLang = {
    languageName: '',
    languageKey: '',
    isDefault: false,
  };

  editingBranchId = signal<string | null>(null);
  branchForm: SaveBranchDto = {
    companyId: '',
    branchName: '',
    branchAddress: '',
    branchPhone: '',
    isDefault: false,
    isActive: true,
  };

  editingStoreId = signal<string | null>(null);
  storeForm: SaveStoreDto = {
    companyId: '',
    branchId: '',
    storeName: '',
    storeAddress: '',
    storePhone: '',
    isDefault: false,
    isActive: true,
  };

  ngOnInit(): void {
    this.sa.getCurrencies().subscribe((res) => this.currencies.set(res?.data ?? []));
    if (this.sa.selectedCompanyId()) {
      this.loadAllForCompany(this.sa.selectedCompanyId());
    }
  }

  onCompanyChanged(companyId: string): void {
    this.loadAllForCompany(companyId);
  }

  loadAllForCompany(companyId: string): void {
    if (!companyId) return;

    this.sa.getCompanyDetail(companyId).subscribe((res) => {
      if (res?.data) {
        const d = res.data;
        this.companyDetail.set(d);
        this.languages.set(d.languages ?? []);
        this.compForm = {
          companyName: d.companyName,
          companySlug: d.companySlug,
          companyDomain: d.companyDomain,
          companyLogo: d.companyLogo,
          companyLogoDark: d.companyLogoDark,
          businessDescription: d.businessDescription,
          taxNumber: d.taxNumber,
          contactPhone: d.contactPhone,
          companyAddress: d.companyAddress,
          currencyId: d.currencyId,
          isActive: d.isActive,
          isTemplateSource: d.isTemplateSource,
        };
      }
    });

    this.loadBranchesAndStores(companyId);
    this.loadMatrix(companyId);
    this.loadHealth(companyId);
  }

  loadBranchesAndStores(companyId: string): void {
    this.sa.getBranchesAndStores(companyId).subscribe((res) => {
      if (res?.data) {
        this.branches.set(res.data.branches ?? []);
        this.stores.set(res.data.stores ?? []);
        this.resetBranchForm();
        this.resetStoreForm();
      }
    });
  }

  loadMatrix(companyId: string): void {
    this.sa.getUserAccessMatrix(companyId).subscribe((res) => {
      this.accessMatrix.set(res?.data ?? null);
    });
  }

  loadHealth(companyId: string): void {
    this.sa.getHealthCheck(companyId).subscribe((res) => {
      this.healthCheck.set(res?.data ?? null);
    });
  }

  saveCompanyChanges(): void {
    const id = this.sa.selectedCompanyId();
    if (!id) return;
    this.sa.updateCompany(id, this.compForm).subscribe({
      next: () => {
        this.sa.notify('تم حفظ بيانات الشركة بنجاح', 'success');
        this.sa.loadCompanies().subscribe();
        this.loadAllForCompany(id);
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ بيانات الشركة', 'error'),
    });
  }

  quickAddLanguage(name: string, key: string, isDefault: boolean): void {
    const dto: SaveCompanyLanguageDto = {
      companyId: this.sa.selectedCompanyId(),
      languageName: name,
      languageKey: key,
      isDefault,
      isActive: true,
    };
    this.sa.saveCompanyLanguage(dto).subscribe({
      next: () => {
        this.sa.notify(`تمت إضافة اللغة (${name}) بنجاح`, 'success');
        this.loadAllForCompany(this.sa.selectedCompanyId());
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ اللغة', 'error'),
    });
  }

  saveCustomLanguage(): void {
    if (!this.newLang.languageName.trim() || !this.newLang.languageKey.trim()) {
      this.sa.notify('يرجى إدخال اسم اللغة والكود الخاص بها', 'warning');
      return;
    }
    this.quickAddLanguage(
      this.newLang.languageName.trim(),
      this.newLang.languageKey.trim().toLowerCase(),
      this.newLang.isDefault
    );
    this.newLang = { languageName: '', languageKey: '', isDefault: false };
  }

  setLanguageDefault(lang: CompanyLanguageItemDto): void {
    this.sa
      .saveCompanyLanguage({
        id: lang.id,
        companyId: lang.companyId,
        languageName: lang.languageName,
        languageKey: lang.languageKey,
        isDefault: true,
        isActive: true,
      })
      .subscribe(() => {
        this.sa.notify(`تم تعيين (${lang.languageName}) كلغة افتراضية للشركة`, 'success');
        this.loadAllForCompany(this.sa.selectedCompanyId());
      });
  }

  removeLanguage(languageId: string): void {
    this.sa.deleteCompanyLanguage(languageId).subscribe({
      next: () => {
        this.sa.notify('تم حذف اللغة بنجاح', 'success');
        this.loadAllForCompany(this.sa.selectedCompanyId());
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حذف اللغة', 'error'),
    });
  }

  // Branches
  resetBranchForm(): void {
    this.editingBranchId.set(null);
    this.branchForm = {
      companyId: this.sa.selectedCompanyId(),
      branchName: '',
      branchAddress: '',
      branchPhone: '',
      isDefault: this.branches().length === 0,
      isActive: true,
    };
  }

  editBranch(b: BranchItemDto): void {
    this.editingBranchId.set(b.id);
    this.branchForm = {
      companyId: b.companyId,
      branchName: b.branchName,
      branchAddress: b.branchAddress,
      branchPhone: b.branchPhone,
      isDefault: b.isDefault,
      isActive: b.isActive,
    };
  }

  saveBranch(): void {
    if (!this.branchForm.branchName.trim()) {
      this.sa.notify('يرجى إدخال اسم الفرع', 'warning');
      return;
    }
    this.branchForm.companyId = this.sa.selectedCompanyId();
    const id = this.editingBranchId();
    const obs = id
      ? this.sa.updateBranch(id, this.branchForm)
      : this.sa.createBranch(this.branchForm);

    obs.subscribe({
      next: () => {
        this.sa.notify(id ? 'تم تحديث الفرع بنجاح' : 'تم إضافة الفرع بنجاح', 'success');
        this.loadBranchesAndStores(this.sa.selectedCompanyId());
        this.loadMatrix(this.sa.selectedCompanyId());
        this.loadHealth(this.sa.selectedCompanyId());
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ الفرع', 'error'),
    });
  }

  removeBranch(id: string): void {
    this.sa.deleteBranch(id).subscribe({
      next: () => {
        this.sa.notify('تم حذف الفرع بنجاح', 'success');
        this.loadBranchesAndStores(this.sa.selectedCompanyId());
        this.loadMatrix(this.sa.selectedCompanyId());
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حذف الفرع', 'error'),
    });
  }

  // Stores
  resetStoreForm(): void {
    this.editingStoreId.set(null);
    const defaultBranch = this.branches().find((b) => b.isDefault) || this.branches()[0];
    this.storeForm = {
      companyId: this.sa.selectedCompanyId(),
      branchId: defaultBranch?.id ?? '',
      storeName: '',
      storeAddress: '',
      storePhone: '',
      isDefault: this.stores().length === 0,
      isActive: true,
    };
  }

  editStore(s: StoreItemDto): void {
    this.editingStoreId.set(s.id);
    this.storeForm = {
      companyId: s.companyId,
      branchId: s.branchId,
      storeName: s.storeName,
      storeAddress: s.storeAddress,
      storePhone: s.storePhone,
      isDefault: s.isDefault,
      isActive: s.isActive,
    };
  }

  saveStore(): void {
    if (!this.storeForm.storeName.trim() || !this.storeForm.branchId) {
      this.sa.notify('يرجى إدخال اسم المخزن واختيار الفرع التابع له', 'warning');
      return;
    }
    this.storeForm.companyId = this.sa.selectedCompanyId();
    const id = this.editingStoreId();
    const obs = id
      ? this.sa.updateStore(id, this.storeForm)
      : this.sa.createStore(this.storeForm);

    obs.subscribe({
      next: () => {
        this.sa.notify(id ? 'تم تحديث المخزن بنجاح' : 'تم إضافة المخزن بنجاح', 'success');
        this.loadBranchesAndStores(this.sa.selectedCompanyId());
        this.loadMatrix(this.sa.selectedCompanyId());
        this.loadHealth(this.sa.selectedCompanyId());
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ المخزن', 'error'),
    });
  }

  removeStore(id: string): void {
    this.sa.deleteStore(id).subscribe({
      next: () => {
        this.sa.notify('تم حذف المخزن بنجاح', 'success');
        this.loadBranchesAndStores(this.sa.selectedCompanyId());
        this.loadMatrix(this.sa.selectedCompanyId());
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حذف المخزن', 'error'),
    });
  }

  // Matrix
  toggleUserBranch(u: UserAccessRowDto, branchId: string): void {
    if (u.branchIds.includes(branchId)) {
      u.branchIds = u.branchIds.filter((x) => x !== branchId);
    } else {
      u.branchIds = [...u.branchIds, branchId];
    }
  }

  toggleUserStore(u: UserAccessRowDto, storeId: string): void {
    if (u.storeIds.includes(storeId)) {
      u.storeIds = u.storeIds.filter((x) => x !== storeId);
    } else {
      u.storeIds = [...u.storeIds, storeId];
    }
  }

  selectAllForUser(u: UserAccessRowDto, mat: UserBranchStoreMatrixDto): void {
    u.branchIds = mat.branches.map((b) => b.id);
    u.storeIds = mat.stores.map((s) => s.id);
  }

  saveUserMatrixRow(u: UserAccessRowDto): void {
    this.sa
      .saveUserAccessMatrix({
        companyId: this.sa.selectedCompanyId(),
        userId: u.userId,
        branchIds: u.branchIds,
        storeIds: u.storeIds,
      })
      .subscribe({
        next: () => {
          this.sa.notify(`تم حفظ صلاحيات الفروع والمخازن للمستخدم (${u.fullName}) بنجاح`, 'success');
          this.loadBranchesAndStores(this.sa.selectedCompanyId());
          this.loadHealth(this.sa.selectedCompanyId());
        },
        error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ الربط', 'error'),
      });
  }

  triggerCompanyAutoRepair(): void {
    const id = this.sa.selectedCompanyId();
    if (!id) return;
    this.sa.autoRepairCompany(id).subscribe({
      next: (res) => {
        this.sa.notify(
          `تم إصلاح (${res?.data?.repairedItemsCount ?? 0}) من النواقص تلقائياً!`,
          'success'
        );
        this.sa.loadCompanies().subscribe();
        this.loadAllForCompany(id);
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر تنفيذ الإصلاح التلقائي', 'error'),
    });
  }
}
