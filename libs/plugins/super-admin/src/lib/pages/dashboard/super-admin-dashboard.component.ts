import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SuperAdminService } from '../../services/super-admin.service';
import {
  AutoRepairResultDto,
  CompanyHealthCheckDto,
  CompanyHealthSummaryDto,
  SuperAdminDashboardDto,
} from '../../models/super-admin.models';
import { SaHintBannerComponent } from '../../components/hint-banner/hint-banner.component';

@Component({
  selector: 'av-super-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SaHintBannerComponent],
  template: `
    <div class="sa-page" dir="rtl">
      <!-- Header -->
      <div class="sa-page-header">
        <div>
          <span class="sa-super-badge">SUPER ADMIN — ALIENSVERSE TENANT ONLY</span>
          <h1 class="sa-page-title">مركز القيادة والتحكم الشامل (Super AliensVerse Panel)</h1>
          <p class="sa-page-subtitle">
            إدارة وتأسيس الشركات، الفروع، المخازن، المستخدمين، الأوبجيكتس، الاشتراكات، وقوالب المواقع دون الحاجة لأي تدخل يدوي في قاعدة البيانات.
          </p>
        </div>
        <div class="sa-header-actions">
          <a routerLink="/erp/onboarding-wizard" class="sa-btn sa-btn-primary">
            🚀 تأسيس شركة جديدة بالكامل (10 خطوات بضغطة واحدة)
          </a>
          <button
            type="button"
            class="sa-btn sa-btn-secondary"
            [disabled]="syncingAll()"
            (click)="syncAllCompaniesObjects()"
            title="يقوم بمزامنة core.companies_objects و columns و roles_objects لكل الشركات"
          >
            {{ syncingAll() ? 'جاري المزامنة الشاملة...' : '🔄 مزامنة الأوبجيكتس والأعمدة لكل الشركات' }}
          </button>
          <button type="button" class="sa-btn sa-btn-outline" (click)="loadDashboard()">
            تحديث البيانات ↻
          </button>
        </div>
      </div>

      <av-sa-hint-banner
        title="كيف يغنيك مركز القيادة عن الدخول لقاعدة البيانات يدوياً؟"
        summary="في السابق كان تشغيل أي شركة جديدة يتطلب إنشاء سجلات يدوية في 10 جداول مترابطة وتشغيل البروسيدجر core.table_names_insert يدوياً. الآن يقوم رادار الجاهزية أدناه بفحص كل شركة لحظياً، ويمكنك بضغطة زر واحدة على (إصلاح النواقص تلقائياً) استكمال اللغات، الفرع الرئيسي، المخزن الرئيسي، ربط المستخدمين بالمخازن (users_stores)، مزامنة الأوبجيكتس، الصلاحيات، والاشتراك."
        [dbTables]="[
          'core.companies',
          'shared.languages',
          'core.branches',
          'core.stores',
          'coreusers.users_stores',
          'core.companies_objects',
          'coreroles.roles_objects',
          'subscrip.subscriptions_companies',
          'web_profiles.*'
        ]"
        [tips]="[
          'إذا كانت أي شركة تعاني من مشكلة في تسجيل الدخول، فغالباً ينقصها ربط المستخدم بالفرع/المخزن (users_stores) أو لغة افتراضية أو اشتراك فعال — اضغط (إصلاح النواقص تلقائياً) ليتم حلها فوراً.',
          'زر (مزامنة الأوبجيكتس لكل الشركات) يقوم بقراءة كل جداول الـ Entity Framework وإضافتها في companies_objects وأعمدتها ومنح صلاحياتها للأدوار الإدارية دون الحاجة لتشغيل أي Stored Procedure.',
          'لتأسيس عميل جديد من الصفر في أقل من دقيقة مع بطاقة تسليم جاهزة، استخدم (معالج تأسيس شركة جديدة).'
        ]"
      />

      @if (loading()) {
        <div class="sa-loading-box">جاري فحص الشركات وإحصائيات المنصة...</div>
      } @else if (dashboard(); as d) {
        <!-- KPI Grid -->
        <div class="sa-kpi-grid">
          <div class="sa-kpi-card">
            <span class="sa-kpi-label">إجمالي الشركات</span>
            <div class="sa-kpi-value">{{ d.totalCompanies }}</div>
            <span class="sa-kpi-foot">منها {{ d.activeCompanies }} شركة نشطة</span>
          </div>
          <div class="sa-kpi-card">
            <span class="sa-kpi-label">إجمالي المستخدمين</span>
            <div class="sa-kpi-value">{{ d.totalUsers }}</div>
            <span class="sa-kpi-foot">مستخدم عبر جميع الشركات</span>
          </div>
          <div class="sa-kpi-card">
            <span class="sa-kpi-label">الفروع والمخازن</span>
            <div class="sa-kpi-value">{{ d.totalBranches }} / {{ d.totalStores }}</div>
            <span class="sa-kpi-foot">{{ d.totalBranches }} فرع • {{ d.totalStores }} مخزن</span>
          </div>
          <div class="sa-kpi-card">
            <span class="sa-kpi-label">الاشتراكات الفعالة</span>
            <div class="sa-kpi-value">{{ d.activeSubscriptions }}</div>
            <span class="sa-kpi-foot" [class.warn-text]="d.expiringSoonSubscriptions > 0">
              {{ d.expiringSoonSubscriptions }} اشتراك ينتهي خلال 7 أيام
            </span>
          </div>
          <div class="sa-kpi-card">
            <span class="sa-kpi-label">قوالب وباليتات المواقع</span>
            <div class="sa-kpi-value">{{ d.totalRegisteredLayouts }} / {{ d.totalMasterPalettes }}</div>
            <span class="sa-kpi-foot">{{ d.totalRegisteredLayouts }} تخطيط قسم • {{ d.totalMasterPalettes }} باليت ألوان</span>
          </div>
        </div>

        <!-- Quick Navigation Cards -->
        <div class="sa-quick-nav-grid">
          <a routerLink="/erp/onboarding-wizard" class="sa-nav-card highlight">
            <div class="sa-nav-card-title">✨ معالج تأسيس شركة جديدة (10 خطوات)</div>
            <p>إنشاء الشركة + اللغات + الفرع والمخزن الرئيسي + المدير + ربط المخازن + الأوبجيكتس + الاشتراك + الموقع في معاملة واحدة.</p>
          </a>
          <a routerLink="/erp/companies" class="sa-nav-card">
            <div class="sa-nav-card-title">🏢 الشركات والفروع والمخازن واللغات</div>
            <p>تعديل بيانات الشركات، إضافة الفروع والمخازن، ومصفوفة ربط المستخدمين بالمخازن (users_stores).</p>
          </a>
          <a routerLink="/erp/users-objects" class="sa-nav-card">
            <div class="sa-nav-card-title">🔐 المستخدمون والأجهزة والأوبجيكتس والصلاحيات</div>
            <p>إدارة المستخدمين، تصفير الباسورد BCrypt، كشف كود OTP وتوثيق الأجهزة، ومزامنة جدول companies_objects.</p>
          </a>
          <a routerLink="/erp/subscriptions" class="sa-nav-card">
            <div class="sa-nav-card-title">💳 الباقات والاشتراكات والخصائص</div>
            <p>إدارة باقات الاشتراك، حدود الفروع والمستخدمين، وتفعيل أو تمديد اشتراكات الشركات.</p>
          </a>
          <a routerLink="/erp/templates-studio" class="sa-nav-card">
            <div class="sa-nav-card-title">🎨 استوديو القوالب والمواقع والألوان</div>
            <p>نسخ قوالب المواقع للشركات بضغطة زر، إدارة تخطيطات الأقسام (Layouts)، وباليتات الألوان الرئيسية.</p>
          </a>
        </div>

        <!-- Company Health Radar -->
        <div class="sa-section-card">
          <div class="sa-section-header">
            <div>
              <h2 class="sa-section-title">📡 رادار صحة وجاهزية الشركات (Company Health & Auto-Repair Radar)</h2>
              <p class="sa-section-desc">
                يفحص كل شركة للتأكد من اكتمال الـ 10 متطلبات الأساسية لتشغيل النظام بدون أخطاء.
              </p>
            </div>
            <div class="sa-filter-bar">
              <input
                type="text"
                class="sa-input"
                placeholder="بحث باسم الشركة أو الـ Slug..."
                [ngModel]="searchQuery()"
                (ngModelChange)="searchQuery.set($event)"
              />
              <select
                class="sa-select"
                [ngModel]="statusFilter()"
                (ngModelChange)="statusFilter.set($event)"
              >
                <option value="all">كل الشركات ({{ d.companiesHealth?.length ?? 0 }})</option>
                <option value="incomplete">شركات بها نواقص تحتاج إصلاح</option>
                <option value="healthy">شركات مكتملة الجاهزية (100%)</option>
              </select>
            </div>
          </div>

          <div class="sa-radar-grid">
            @for (comp of filteredCompanies(); track comp.companyId) {
              <div
                class="sa-radar-card"
                [class.healthy]="comp.isFullyProvisioned"
                [class.incomplete]="!comp.isFullyProvisioned"
              >
                <div class="sa-radar-top">
                  <div>
                    <div class="sa-radar-name-row">
                      <span class="sa-radar-name">{{ comp.companyName }}</span>
                      @if (comp.isTemplateSource) {
                        <span class="sa-tag-template">★ السوبر أدمن / مصدر القوالب</span>
                      }
                    </div>
                    <span class="sa-radar-slug" dir="ltr">slug: {{ comp.companySlug }}</span>
                  </div>
                  <div
                    class="sa-score-circle"
                    [class.good]="comp.healthScorePercent === 100"
                    [class.warn]="comp.healthScorePercent < 100 && comp.healthScorePercent >= 60"
                    [class.bad]="comp.healthScorePercent < 60"
                  >
                    {{ comp.healthScorePercent }}%
                  </div>
                </div>

                @if ((comp.missingRequirements?.length ?? 0) === 0) {
                  <div class="sa-ok-banner">
                    ✅ جميع البيانات التأسيسية والمخازن والأوبجيكتس والاشتراك مكتملة (10/10)
                  </div>
                } @else {
                  <div class="sa-missing-box">
                    <div class="sa-missing-title">⚠️ النواقص المكتشفة في قاعدة البيانات ({{ comp.missingRequirements?.length ?? 0 }}):</div>
                    <div class="sa-missing-tags">
                      @for (m of comp.missingRequirements; track m) {
                        <span class="sa-missing-tag">{{ m }}</span>
                      }
                    </div>
                  </div>
                }

                <div class="sa-radar-actions">
                  @if (!comp.isFullyProvisioned) {
                    <button
                      type="button"
                      class="sa-btn sa-btn-repair"
                      [disabled]="repairingCompanyId() === comp.companyId"
                      (click)="runAutoRepair(comp)"
                    >
                      {{
                        repairingCompanyId() === comp.companyId
                          ? 'جاري الإصلاح التلقائي...'
                          : '🛠️ إصلاح واستكمال النواقص تلقائياً'
                      }}
                    </button>
                  }
                  <button
                    type="button"
                    class="sa-btn sa-btn-outline-sm"
                    (click)="inspectHealthDetail(comp.companyId)"
                  >
                    🔍 تقرير الفحص التفصيلي
                  </button>
                  <button
                    type="button"
                    class="sa-btn sa-btn-outline-sm"
                    (click)="openCompanyWorkspace(comp.companyId)"
                  >
                    ⚙️ إدارة الشركة والمخازن
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Detailed Health Check Modal -->
      @if (detailedHealth(); as h) {
        <div class="sa-modal-backdrop" (click)="detailedHealth.set(null)">
          <div class="sa-modal" (click)="$event.stopPropagation()">
            <div class="sa-modal-header">
              <div>
                <h3>تقرير الفحص التفصيلي لشركة: {{ h.companyName }} ({{ h.companySlug }})</h3>
                <p class="sa-modal-sub">نسبة الجاهزية الحالية: {{ h.healthScorePercent }}%</p>
              </div>
              <button type="button" class="sa-close-btn" (click)="detailedHealth.set(null)">×</button>
            </div>

            <div class="sa-modal-body">
              @if (lastRepairResult(); as rep) {
                <div class="sa-repair-log">
                  <strong>✅ تم تنفيذ {{ rep.repairedItemsCount }} عملية إصلاح تلقائي بنجاح:</strong>
                  <ul>
                    @for (act of rep.repairedActions; track act) {
                      <li>{{ act }}</li>
                    }
                  </ul>
                </div>
              }

              <div class="sa-checklist-grid">
                <div class="sa-check-item" [class.ok]="h.companyActive">
                  <span>1. تفعيل الشركة (core.companies)</span>
                  <strong>{{ h.companyActive ? '✅ نشطة' : '❌ غير نشطة' }}</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasLanguages">
                  <span>2. لغات الشركة (shared.languages)</span>
                  <strong>{{ h.hasLanguages ? '✅ (' + h.languagesCount + ' لغات)' : '❌ مفقودة' }}</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasDefaultBranch">
                  <span>3. الفرع الرئيسي (core.branches)</span>
                  <strong>{{ h.hasDefaultBranch ? '✅ (' + h.branchesCount + ' فروع)' : '❌ لا يوجد فرع افتراضي' }}</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasDefaultStore">
                  <span>4. المخزن الرئيسي (core.stores)</span>
                  <strong>{{ h.hasDefaultStore ? '✅ (' + h.storesCount + ' مخازن)' : '❌ لا يوجد مخزن افتراضي' }}</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasActiveUsers">
                  <span>5. المستخدمون (coreusers.users)</span>
                  <strong>{{ h.hasActiveUsers ? '✅ (' + h.usersCount + ' مستخدم)' : '❌ لا يوجد مستخدم نشط' }}</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasUserBranchLinks && h.hasUserStoreLinks">
                  <span>6. ربط المستخدمين بالمخازن (users_stores)</span>
                  <strong>{{ h.hasUserBranchLinks && h.hasUserStoreLinks ? '✅ مربوط' : '❌ غير مربوط' }}</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasCompanyObjects">
                  <span>7. أوبجيكتس الشركة (companies_objects)</span>
                  <strong>{{ h.companyObjectsCount }} / {{ h.totalSystemTablesCount }} جدول</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasActiveRole">
                  <span>8. الأدوار والصلاحيات (coreroles.roles)</span>
                  <strong>{{ h.hasActiveRole ? '✅ متوفر' : '❌ مفقود' }}</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasActiveSubscription">
                  <span>9. الاشتراك الفعال (subscriptions_companies)</span>
                  <strong>{{ h.hasActiveSubscription ? '✅ ' + (h.subscriptionStatusName || 'فعال') : '❌ لا يوجد اشتراك' }}</strong>
                </div>
                <div class="sa-check-item" [class.ok]="h.hasWebProfile && h.hasActiveColorPalette">
                  <span>10. قالب الموقع والألوان (web_profiles)</span>
                  <strong>{{ h.hasWebProfile ? '✅ (' + h.webPagesCount + ' صفحات)' : '⚠️ غير منسوخ' }}</strong>
                </div>
              </div>

              @if ((h.issues?.length ?? 0) > 0) {
                <h4 style="margin: 16px 0 8px;">تفاصيل الملاحظات وكيفية معالجتها:</h4>
                <div class="sa-issues-list">
                  @for (iss of h.issues; track iss.code) {
                    <div class="sa-issue-row" [attr.data-sev]="iss.severity">
                      <div>
                        <strong>{{ iss.titleAr }}</strong>
                        <p>{{ iss.descriptionAr }}</p>
                      </div>
                      @if (iss.canAutoRepair) {
                        <span class="sa-auto-badge">يدعم الإصلاح التلقائي</span>
                      }
                    </div>
                  }
                </div>
              }
            </div>

            <div class="sa-modal-footer">
              <button
                type="button"
                class="sa-btn sa-btn-repair"
                [disabled]="repairingCompanyId() === h.companyId"
                (click)="runAutoRepairById(h.companyId)"
              >
                🛠️ تشغيل الإصلاح التلقائي الشامل الآن
              </button>
              <button type="button" class="sa-btn sa-btn-outline" (click)="detailedHealth.set(null)">
                إغلاق
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .sa-page { padding: 20px; color: var(--text-primary); }
    .sa-page-header {
      display: flex; align-items: flex-start; justify-content: space-between;
      flex-wrap: wrap; gap: 16px; margin-bottom: 18px;
    }
    .sa-super-badge {
      display: inline-block; padding: 3px 10px; border-radius: 4px;
      background: var(--brand-primary-tint); color: var(--brand-primary);
      border: 1px solid var(--brand-bracket);
      font-size: 0.72rem; font-weight: 700; letter-spacing: 0.04em; margin-bottom: 6px;
    }
    .sa-page-title { margin: 0 0 6px 0; font-size: 1.55rem; font-weight: 800; color: var(--text-primary); }
    .sa-page-subtitle { margin: 0; color: var(--text-secondary); font-size: 0.92rem; max-width: 760px; }
    .sa-header-actions { display: flex; flex-wrap: wrap; gap: 10px; }

    .sa-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 10px 16px; border-radius: 6px; font-size: 0.88rem; font-weight: 700;
      cursor: pointer; border: none; text-decoration: none; transition: all 0.15s;
    }
    .sa-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .sa-btn-primary { background: var(--brand-primary); color: var(--brand-on-primary); }
    .sa-btn-primary:hover:not(:disabled) { background: var(--brand-primary-hover); }
    .sa-btn-secondary { background: var(--surface-subtle); color: var(--text-primary); border: 1px solid var(--border-subtle); }
    .sa-btn-repair { background: var(--status-success); color: var(--brand-on-primary); }
    .sa-btn-outline {
      background: var(--surface-card); color: var(--text-primary);
      border: 1px solid var(--border-subtle);
    }
    .sa-btn-outline-sm {
      padding: 7px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600;
      background: var(--surface-card); color: var(--text-primary);
      border: 1px solid var(--border-subtle); cursor: pointer;
    }

    .sa-kpi-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px; margin-bottom: 20px;
    }
    .sa-kpi-card {
      background: var(--surface-card); border: 1px solid var(--border-subtle);
      border-radius: 4px; padding: 16px; box-shadow: var(--shadow-card);
    }
    .sa-kpi-label { font-size: 0.82rem; color: var(--text-secondary); font-weight: 600; }
    .sa-kpi-value { font-size: 1.75rem; font-weight: 800; margin: 6px 0; color: var(--text-primary); font-variant-numeric: tabular-nums; }
    .sa-kpi-foot { font-size: 0.78rem; color: var(--status-success); }
    .sa-kpi-foot.warn-text { color: var(--status-warning); }

    .sa-quick-nav-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 14px; margin-bottom: 24px;
    }
    .sa-nav-card {
      text-decoration: none; color: inherit;
      background: var(--surface-card); border: 1px solid var(--border-subtle);
      border-radius: 4px; padding: 16px; transition: transform 0.15s, border-color 0.15s;
    }
    .sa-nav-card:hover { transform: translateY(-2px); border-color: var(--brand-primary); }
    .sa-nav-card.highlight {
      background: var(--brand-primary-tint);
      border-color: var(--brand-bracket);
    }
    .sa-nav-card-title { font-weight: 800; font-size: 0.96rem; margin-bottom: 6px; color: var(--text-primary); }
    .sa-nav-card p { margin: 0; font-size: 0.82rem; color: var(--text-secondary); line-height: 1.5; }

    .sa-section-card {
      background: var(--surface-card); border: 1px solid var(--border-subtle);
      border-radius: 4px; padding: 20px;
    }
    .sa-section-header {
      display: flex; align-items: center; justify-content: space-between;
      flex-wrap: wrap; gap: 12px; margin-bottom: 18px;
    }
    .sa-section-title { margin: 0 0 4px 0; font-size: 1.2rem; font-weight: 800; color: var(--text-primary); }
    .sa-section-desc { margin: 0; font-size: 0.85rem; color: var(--text-secondary); }
    .sa-filter-bar { display: flex; gap: 10px; flex-wrap: wrap; }
    .sa-input, .sa-select {
      padding: 8px 12px; border-radius: 4px;
      background: var(--surface-input); color: var(--text-primary);
      border: 1px solid var(--border-subtle); font-size: 0.86rem;
    }

    .sa-radar-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 16px;
    }
    .sa-radar-card {
      background: var(--surface-card); border: 1px solid var(--border-subtle);
      border-radius: 6px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; gap: 12px;
    }
    .sa-radar-card.healthy { border-inline-start: 4px solid var(--status-success); }
    .sa-radar-card.incomplete { border-inline-start: 4px solid var(--status-warning); }
    .sa-radar-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .sa-radar-name-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .sa-radar-name { font-size: 1.05rem; font-weight: 800; color: var(--text-primary); }
    .sa-tag-template {
      font-size: 0.72rem; padding: 2px 8px; border-radius: 999px;
      background: var(--brand-primary-tint); color: var(--brand-primary);
      border: 1px solid var(--border-subtle);
    }
    .sa-radar-slug { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-secondary); }
    .sa-score-circle {
      min-width: 52px; height: 52px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 0.9rem; font-variant-numeric: tabular-nums;
    }
    .sa-score-circle.good { background: var(--status-success-bg); color: var(--status-success); border: 2px solid var(--status-success); }
    .sa-score-circle.warn { background: var(--status-warning-bg); color: var(--status-warning); border: 2px solid var(--status-warning); }
    .sa-score-circle.bad { background: var(--status-danger-bg); color: var(--status-danger); border: 2px solid var(--status-danger); }

    .sa-ok-banner {
      padding: 10px 12px; border-radius: 6px;
      background: var(--status-success-bg); color: var(--status-success);
      font-size: 0.83rem; font-weight: 600;
    }
    .sa-missing-box {
      padding: 10px 12px; border-radius: 6px;
      background: var(--status-warning-bg); border: 1px solid var(--border-subtle);
    }
    .sa-missing-title { font-size: 0.8rem; font-weight: 700; color: var(--status-warning); margin-bottom: 6px; }
    .sa-missing-tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .sa-missing-tag {
      font-size: 0.75rem; padding: 2px 8px; border-radius: 4px;
      background: var(--status-danger-bg); color: var(--status-danger);
    }
    .sa-radar-actions { display: flex; flex-wrap: wrap; gap: 8px; }

    .sa-loading-box {
      padding: 40px; text-align: center; border-radius: 6px;
      background: var(--surface-subtle); color: var(--text-secondary);
      border: 1px solid var(--border-subtle); font-weight: 600;
    }

    /* Modal */
    .sa-modal-backdrop {
      position: fixed; inset: 0; background: var(--surface-backdrop, rgba(2, 6, 23, 0.72));
      z-index: 9000; display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .sa-modal {
      background: var(--surface-card); color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: 8px; max-width: 780px; width: 100%; max-height: 90vh;
      display: flex; flex-direction: column; overflow: hidden;
      box-shadow: var(--shadow-lg, var(--shadow-card));
    }
    .sa-modal-header {
      padding: 16px 20px; border-bottom: 1px solid var(--border-subtle);
      display: flex; justify-content: space-between; align-items: center;
    }
    .sa-modal-header h3 { margin: 0; font-size: 1.1rem; color: var(--text-primary); }
    .sa-modal-sub { margin: 4px 0 0 0; font-size: 0.84rem; color: var(--status-success); }
    .sa-close-btn {
      background: transparent; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;
    }
    .sa-modal-body { padding: 18px 20px; overflow-y: auto; }
    .sa-modal-footer {
      padding: 14px 20px; border-top: 1px solid var(--border-subtle);
      display: flex; justify-content: flex-end; gap: 10px;
    }
    .sa-checklist-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 10px;
    }
    .sa-check-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 10px 12px; border-radius: 6px;
      background: var(--status-danger-bg); border: 1px solid var(--border-subtle);
      color: var(--text-primary); font-size: 0.84rem;
    }
    .sa-check-item.ok {
      background: var(--status-success-bg); border-color: var(--border-subtle);
    }
    .sa-repair-log {
      padding: 12px 14px; border-radius: 6px; margin-bottom: 14px;
      background: var(--status-success-bg); border: 1px solid var(--border-subtle);
      font-size: 0.85rem; color: var(--text-primary);
    }
    .sa-repair-log ul { margin: 6px 0 0 0; padding-inline-start: 18px; }
    .sa-issues-list { display: flex; flex-direction: column; gap: 8px; }
    .sa-issue-row {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      padding: 10px 12px; border-radius: 6px; background: var(--surface-subtle);
      border: 1px solid var(--border-subtle);
      border-inline-start: 4px solid var(--status-warning); font-size: 0.84rem; color: var(--text-primary);
    }
    .sa-issue-row[data-sev='critical'] { border-inline-start-color: var(--status-danger); }
    .sa-issue-row p { margin: 4px 0 0 0; color: var(--text-secondary); font-size: 0.8rem; }
    .sa-auto-badge {
      padding: 3px 8px; border-radius: 4px; font-size: 0.74rem;
      background: var(--status-success-bg); color: var(--status-success); white-space: nowrap;
    }
  `]
})
export class SuperAdminDashboardComponent implements OnInit {
  readonly sa = inject(SuperAdminService);
  private readonly router = inject(Router);

  dashboard = signal<SuperAdminDashboardDto | null>(null);
  loading = signal<boolean>(false);
  syncingAll = signal<boolean>(false);
  repairingCompanyId = signal<string | null>(null);

  searchQuery = signal<string>('');
  statusFilter = signal<'all' | 'incomplete' | 'healthy'>('all');

  detailedHealth = signal<CompanyHealthCheckDto | null>(null);
  lastRepairResult = signal<AutoRepairResultDto | null>(null);

  filteredCompanies = computed(() => {
    const list = this.dashboard()?.companiesHealth ?? [];
    const q = this.searchQuery().trim().toLowerCase();
    const filter = this.statusFilter();

    return list.filter((c) => {
      const matchesQ =
        !q ||
        c.companyName.toLowerCase().includes(q) ||
        c.companySlug.toLowerCase().includes(q);
      const matchesStatus =
        filter === 'all' ||
        (filter === 'healthy' && c.isFullyProvisioned) ||
        (filter === 'incomplete' && !c.isFullyProvisioned);
      return matchesQ && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.loadDashboard();
    this.sa.loadCompanies().subscribe();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.sa.getDashboard().subscribe({
      next: (res) => {
        this.dashboard.set(res?.data ?? null);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.sa.notify(err?.error?.message || 'تعذر تحميل بيانات لوحة التحكم', 'error');
      }
    });
  }

  syncAllCompaniesObjects(): void {
    this.syncingAll.set(true);
    this.sa.syncAllCompaniesObjects().subscribe({
      next: (res) => {
        this.syncingAll.set(false);
        this.sa.notify(
          res?.data?.message || 'تمت مزامنة الأوبجيكتس والأعمدة لجميع الشركات بنجاح',
          'success'
        );
        this.loadDashboard();
      },
      error: (err) => {
        this.syncingAll.set(false);
        this.sa.notify(err?.error?.message || 'حدث خطأ أثناء المزامنة الشاملة', 'error');
      }
    });
  }

  runAutoRepair(comp: CompanyHealthSummaryDto): void {
    this.runAutoRepairById(comp.companyId);
  }

  runAutoRepairById(companyId: string): void {
    this.repairingCompanyId.set(companyId);
    this.lastRepairResult.set(null);
    this.sa.autoRepairCompany(companyId).subscribe({
      next: (res) => {
        this.repairingCompanyId.set(null);
        if (res?.data) {
          this.lastRepairResult.set(res.data);
          this.detailedHealth.set(res.data.updatedHealth);
          this.sa.notify(
            `تم إصلاح واستكمال (${res.data.repairedItemsCount}) من النواقص تلقائياً!`,
            'success'
          );
        }
        this.loadDashboard();
        this.sa.loadCompanies().subscribe();
      },
      error: (err) => {
        this.repairingCompanyId.set(null);
        this.sa.notify(err?.error?.message || 'تعذر تنفيذ الإصلاح التلقائي', 'error');
      }
    });
  }

  inspectHealthDetail(companyId: string): void {
    this.lastRepairResult.set(null);
    this.sa.getHealthCheck(companyId).subscribe({
      next: (res) => {
        if (res?.data) {
          this.detailedHealth.set(res.data);
        }
      },
      error: (err) => {
        this.sa.notify(err?.error?.message || 'تعذر جلب التقرير التفصيلي', 'error');
      }
    });
  }

  openCompanyWorkspace(companyId: string): void {
    this.sa.selectCompany(companyId);
    this.router.navigate(['/erp/companies']);
  }
}
