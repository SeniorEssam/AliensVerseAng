import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SuperAdminService } from '../../services/super-admin.service';
import {
  BillingCycleItemDto,
  CompanySubscriptionItemDto,
  SaveBillingCycleDto,
  SaveCompanySubscriptionDto,
  SaveFeatureDto,
  SavePlanFeatureInputDto,
  SaveSubscriptionPlanDto,
  SaveSubscriptionStatusDto,
  SubscriptionFeatureItemDto,
  SubscriptionPlanDto,
  SubscriptionStatusItemDto,
} from '../../models/super-admin.models';
import { SaHintBannerComponent } from '../../components/hint-banner/hint-banner.component';

@Component({
  selector: 'av-subscriptions-plans',
  standalone: true,
  imports: [CommonModule, FormsModule, SaHintBannerComponent],
  template: `
    <div class="sa-page" dir="rtl">
      <div class="sa-page-header">
        <div>
          <span class="sa-super-badge">SUBSCRIPTIONS, PLANS & FEATURE FLAGS ENGINE</span>
          <h1 class="sa-page-title">💳 إدارة الاشتراكات، الباقات، حدود الفروع والمستخدمين، والخصائص</h1>
          <p class="sa-page-subtitle">
            تفعيل وتجديد اشتراكات الشركات، تصميم باقات الأسعار، وربط الخصائص (Feature Flags) بكل باقة.
          </p>
        </div>
      </div>

      <av-sa-hint-banner
        title="كيف يتحقق النظام من اشتراك الشركة والـ Feature Flags؟"
        summary="عند كل تسجيل دخول، تقوم خدمة CompanySubscriptionService بفحص جدول subscrip.subscriptions_companies للتأكد من وجود اشتراك نشط (Active أو Trial) وأن تاريخ end_date لم ينتهِ بعد. كما يتم إرسال الخصائص المربوطة بالباقة (subscriptions_plans_features) للفرونت إند لتفعيل أو إخفاء القوائم مثل (website_builder)."
        [dbTables]="[
          'subscrip.subscriptions_companies',
          'subscrip.subscriptions_plans',
          'subscrip.subscriptions_plans_features',
          'subscrip.subscriptions_features',
          'subscrip.subscriptions_billing_cycles',
          'subscrip.subscriptions_status'
        ]"
        [tips]="[
          'لتفعيل ميزة مصمم المواقع لشركة، تأكد أن باقتها تحتوي على الميزة ذات الكود (website_builder).',
          'يمكنك تمديد اشتراك أي شركة فوراً بضغطة زر (+30 يوم أو +365 يوم) من جدول اشتراكات الشركات أدناه.',
          'تغيير حالة الاشتراك إلى Suspended يوقف دخول مستخدمي الشركة فوراً دون حذف أي من بياناتهم.'
        ]"
      />

      <!-- Sub-tabs -->
      <div class="sa-tabs-bar">
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'company-subs'"
          (click)="activeTab.set('company-subs')"
        >
          1. اشتراكات الشركات ({{ companySubs().length }})
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'plans'"
          (click)="activeTab.set('plans')"
        >
          2. باقات الاشتراك ومميزاتها ({{ plans().length }} باقة)
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'lookups'"
          (click)="activeTab.set('lookups')"
        >
          3. الخصائص ودورات الفوترة وحالات الاشتراك
        </button>
      </div>

      <!-- TAB 1: Company Subscriptions -->
      @if (activeTab() === 'company-subs') {
        <div class="sa-two-col">
          <!-- Form Card -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>{{ editingSubId() ? 'تعديل اشتراك الشركة' : 'تفعيل اشتراك جديد لشركة' }}</h3>
              @if (editingSubId()) {
                <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resetSubForm()">
                  + اشتراك جديد
                </button>
              }
            </div>

            <div class="sa-form-grid">
              <div class="sa-field full-width">
                <label>الشركة المستهدفة *</label>
                <select class="sa-select" [(ngModel)]="subForm.companyId">
                  @for (c of sa.companies(); track c.id) {
                    <option [ngValue]="c.id">{{ c.companyName }} ({{ c.companySlug }})</option>
                  }
                </select>
              </div>

              <div class="sa-field">
                <label>باقة الاشتراك (Plan) *</label>
                <select class="sa-select" [(ngModel)]="subForm.planId">
                  @for (p of plans(); track p.id) {
                    <option [ngValue]="p.id">
                      {{ p.planName }} — السعر: {{ p.price }} ({{ p.maxBranches }} فرع / {{ p.maxUsers }} مستخدم)
                    </option>
                  }
                </select>
              </div>

              <div class="sa-field">
                <label>دورة الفوترة (Billing Cycle) *</label>
                <select class="sa-select" [(ngModel)]="subForm.billingCycleId" (ngModelChange)="onCycleSelect($event)">
                  @for (bc of billingCycles(); track bc.id) {
                    <option [ngValue]="bc.id">{{ bc.cycleName }} ({{ bc.durationInDays }} يوم)</option>
                  }
                </select>
              </div>

              <div class="sa-field">
                <label>حالة الاشتراك (Status) *</label>
                <select class="sa-select" [(ngModel)]="subForm.statusId">
                  @for (st of statuses(); track st.id) {
                    <option [ngValue]="st.id">{{ st.statusName }}</option>
                  }
                </select>
              </div>

              <div class="sa-field">
                <label>تاريخ بداية الاشتراك *</label>
                <input type="date" class="sa-input" [(ngModel)]="subForm.startDate" />
              </div>

              <div class="sa-field">
                <label>تاريخ نهاية الاشتراك *</label>
                <input type="date" class="sa-input" [(ngModel)]="subForm.endDate" />
              </div>

              <div class="sa-field full-width">
                <div class="sa-row-btns">
                  <button type="button" class="sa-btn sa-btn-outline-sm" (click)="addDaysToSubForm(30)">
                    + تمديد 30 يوم
                  </button>
                  <button type="button" class="sa-btn sa-btn-outline-sm" (click)="addDaysToSubForm(90)">
                    + تمديد 90 يوم
                  </button>
                  <button type="button" class="sa-btn sa-btn-outline-sm" (click)="addDaysToSubForm(365)">
                    + تمديد سنة (365 يوم)
                  </button>
                </div>
              </div>

              <div class="sa-field">
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="subForm.autoRenew" />
                  <span>تجديد تلقائي (auto_renew)</span>
                </label>
              </div>

              <div class="sa-field">
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="subForm.isActive" />
                  <span>السجل نشط (active)</span>
                </label>
              </div>
            </div>

            <div class="sa-card-footer">
              <button type="button" class="sa-btn sa-btn-primary" (click)="saveCompanySubscription()">
                {{ editingSubId() ? '💾 تحديث الاشتراك' : '✅ تفعيل وحفظ الاشتراك للشركة' }}
              </button>
            </div>
          </div>

          <!-- Subscriptions Table Card -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>سجل اشتراكات الشركات ({{ companySubs().length }})</h3>
            </div>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>الشركة</th>
                    <th>الباقة والدورة</th>
                    <th>الحالة</th>
                    <th>الصلاحية والأيام المتبقية</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of companySubs(); track s.id) {
                    <tr>
                      <td>
                        <strong>{{ s.companyName }}</strong>
                        <div class="sa-sub-text" dir="ltr">{{ s.companySlug }}</div>
                      </td>
                      <td>
                        <strong>{{ s.planName }}</strong>
                        <div class="sa-sub-text">{{ s.billingCycleName }}</div>
                      </td>
                      <td>
                        <span
                          class="sa-badge"
                          [class.good]="!s.isExpired && s.isActive"
                          [class.bad]="s.isExpired || !s.isActive"
                        >
                          {{ s.statusName }}
                        </span>
                      </td>
                      <td>
                        <div dir="ltr" class="sa-sub-text">
                          {{ s.startDate | date:'yyyy-MM-dd' }} → {{ s.endDate | date:'yyyy-MM-dd' }}
                        </div>
                        <strong [style.color]="s.daysRemaining > 7 ? '#34d399' : '#f87171'">
                          {{ s.isExpired ? 'منتهي' : 'متبقي ' + s.daysRemaining + ' يوم' }}
                        </strong>
                      </td>
                      <td>
                        <div class="sa-row-btns">
                          <button type="button" class="sa-btn sa-btn-outline-sm" (click)="editCompanySub(s)">
                            ✏️ تعديل / تجديد
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="sa-empty-cell">لا توجد اشتراكات مسجلة بعد.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: Subscription Plans & Features -->
      @if (activeTab() === 'plans') {
        <div class="sa-two-col">
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>{{ editingPlanId() ? 'تعديل باقة الاشتراك' : 'إنشاء باقة اشتراك جديدة' }}</h3>
              @if (editingPlanId()) {
                <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resetPlanForm()">
                  + باقة جديدة
                </button>
              }
            </div>

            <div class="sa-form-grid">
              <div class="sa-field">
                <label>اسم الباقة (Plan Name) *</label>
                <input type="text" class="sa-input" placeholder="مثال: الباقة الاحترافية Enterprise" [(ngModel)]="planForm.planName" />
              </div>
              <div class="sa-field">
                <label>السعر *</label>
                <input type="number" class="sa-input" [(ngModel)]="planForm.price" />
              </div>
              <div class="sa-field">
                <label>الحد الأقصى للفروع (max_branches)</label>
                <input type="number" class="sa-input" [(ngModel)]="planForm.maxBranches" />
              </div>
              <div class="sa-field">
                <label>الحد الأقصى للمستخدمين (max_users)</label>
                <input type="number" class="sa-input" [(ngModel)]="planForm.maxUsers" />
              </div>
              <div class="sa-field full-width">
                <label>وصف الباقة</label>
                <input type="text" class="sa-input" [(ngModel)]="planForm.description" />
              </div>
              <div class="sa-field">
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="planForm.isTrial" />
                  <span>باقة تجريبية (is_trial)</span>
                </label>
              </div>
              <div class="sa-field">
                <label>عدد أيام التجربة (trial_days)</label>
                <input type="number" class="sa-input" [(ngModel)]="planForm.trialDays" />
              </div>
            </div>

            <div class="sa-sub-form" style="margin-top: 16px;">
              <h4>✨ الخصائص والمميزات المشمولة في هذه الباقة (subscriptions_plans_features):</h4>
              <div class="sa-checks-wrap">
                @for (feat of features(); track feat.id) {
                  <label class="sa-chip-check" [class.checked]="isFeatureSelectedInPlan(feat.id)">
                    <input
                      type="checkbox"
                      [checked]="isFeatureSelectedInPlan(feat.id)"
                      (change)="togglePlanFeature(feat.id)"
                    />
                    <span>{{ feat.featureName }} (<code dir="ltr">{{ feat.featureCode }}</code>)</span>
                  </label>
                }
              </div>
            </div>

            <div class="sa-card-footer">
              <button type="button" class="sa-btn sa-btn-primary" (click)="savePlan()">
                {{ editingPlanId() ? '💾 حفظ تعديلات الباقة' : '+ إنشاء الباقة' }}
              </button>
            </div>
          </div>

          <div class="sa-card">
            <div class="sa-card-header">
              <h3>الباقات المتاحة في المنصة ({{ plans().length }})</h3>
            </div>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>اسم الباقة</th>
                    <th>السعر</th>
                    <th>الحدود (فروع / مستخدمين)</th>
                    <th>الخصائص المفعلة</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of plans(); track p.id) {
                    <tr>
                      <td>
                        <strong>{{ p.planName }}</strong>
                        <div class="sa-sub-text">{{ p.description }}</div>
                      </td>
                      <td><strong>{{ p.price }}</strong></td>
                      <td>{{ p.maxBranches }} فرع / {{ p.maxUsers }} مستخدم</td>
                      <td>{{ p.planFeatures.length }} ميزة</td>
                      <td>
                        <button type="button" class="sa-btn sa-btn-outline-sm" (click)="editPlan(p)">
                          ✏️ تعديل
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 3: Features, Billing Cycles & Statuses -->
      @if (activeTab() === 'lookups') {
        <div class="sa-three-col">
          <!-- Features -->
          <div class="sa-card">
            <h3>✨ خصائص النظام (subscriptions_features)</h3>
            <div class="sa-sub-form" style="margin-bottom: 12px;">
              <div class="sa-field">
                <label>كود الميزة (feature_code) *</label>
                <input type="text" dir="ltr" class="sa-input" placeholder="e.g. website_builder" [(ngModel)]="newFeature.featureCode" />
              </div>
              <div class="sa-field" style="margin-top: 8px;">
                <label>اسم الميزة *</label>
                <input type="text" class="sa-input" placeholder="مثال: مصمم المواقع" [(ngModel)]="newFeature.featureName" />
              </div>
              <button type="button" class="sa-btn sa-btn-primary" style="margin-top: 10px; width: 100%;" (click)="addFeature()">
                + إضافة الميزة
              </button>
            </div>
            <ul class="sa-simple-list">
              @for (f of features(); track f.id) {
                <li>
                  <strong>{{ f.featureName }}</strong>
                  <code dir="ltr">{{ f.featureCode }}</code>
                </li>
              }
            </ul>
          </div>

          <!-- Billing Cycles -->
          <div class="sa-card">
            <h3>🗓️ دورات الفوترة (billing_cycles)</h3>
            <div class="sa-sub-form" style="margin-bottom: 12px;">
              <div class="sa-field">
                <label>اسم الدورة *</label>
                <input type="text" class="sa-input" placeholder="مثال: اشتراك سنوي" [(ngModel)]="newCycle.cycleName" />
              </div>
              <div class="sa-field" style="margin-top: 8px;">
                <label>المدة بالأيام *</label>
                <input type="number" class="sa-input" [(ngModel)]="newCycle.durationInDays" />
              </div>
              <button type="button" class="sa-btn sa-btn-primary" style="margin-top: 10px; width: 100%;" (click)="addCycle()">
                + إضافة دورة الفوترة
              </button>
            </div>
            <ul class="sa-simple-list">
              @for (c of billingCycles(); track c.id) {
                <li>
                  <strong>{{ c.cycleName }}</strong>
                  <span>{{ c.durationInDays }} يوم</span>
                </li>
              }
            </ul>
          </div>

          <!-- Statuses -->
          <div class="sa-card">
            <h3>🚦 حالات الاشتراك (subscriptions_status)</h3>
            <div class="sa-sub-form" style="margin-bottom: 12px;">
              <div class="sa-field">
                <label>اسم الحالة (Active / Trial / Suspended) *</label>
                <input type="text" dir="ltr" class="sa-input" placeholder="Active" [(ngModel)]="newStatus.statusName" />
              </div>
              <div class="sa-field" style="margin-top: 8px;">
                <label>الوصف</label>
                <input type="text" class="sa-input" [(ngModel)]="newStatus.description" />
              </div>
              <button type="button" class="sa-btn sa-btn-primary" style="margin-top: 10px; width: 100%;" (click)="addStatus()">
                + إضافة حالة اشتراك
              </button>
            </div>
            <ul class="sa-simple-list">
              @for (s of statuses(); track s.id) {
                <li>
                  <strong>{{ s.statusName }}</strong>
                  <span>{{ s.description }}</span>
                </li>
              }
            </ul>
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
    .sa-three-col {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px;
    }
    .sa-card {
      background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 16px; padding: 20px;
    }
    .sa-card h3 { margin: 0 0 12px 0; font-size: 1.05rem; }
    .sa-card-header {
      display: flex; justify-content: space-between; align-items: center;
      flex-wrap: wrap; gap: 10px; margin-bottom: 16px;
    }
    .sa-card-footer { margin-top: 18px; display: flex; justify-content: flex-end; }

    .sa-form-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;
    }
    .sa-field { display: flex; flex-direction: column; gap: 5px; }
    .sa-field.full-width { grid-column: 1 / -1; }
    .sa-field label { font-size: 0.82rem; font-weight: 700; color: #cbd5e1; }
    .sa-input, .sa-select {
      padding: 9px 12px; border-radius: 9px;
      background: rgba(30, 41, 59, 0.9); color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.3); font-size: 0.86rem;
    }
    .sa-check-label { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 0.85rem; }

    .sa-sub-form {
      padding: 14px; border-radius: 12px;
      background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(148, 163, 184, 0.18);
    }
    .sa-sub-form h4 { margin: 0 0 10px 0; font-size: 0.9rem; color: #a5b4fc; }

    .sa-checks-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
    .sa-chip-check {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 5px 10px; border-radius: 8px; font-size: 0.8rem; cursor: pointer;
      background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(148, 163, 184, 0.25);
    }
    .sa-chip-check.checked {
      background: rgba(16, 185, 129, 0.16); border-color: #10b981; color: #d1fae5;
    }

    .sa-table-wrap { overflow-x: auto; }
    .sa-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    .sa-table th, .sa-table td {
      padding: 10px 12px; text-align: right;
      border-bottom: 1px solid rgba(148, 163, 184, 0.15);
    }
    .sa-table th { color: #94a3b8; font-weight: 700; background: rgba(30, 41, 59, 0.4); }
    .sa-sub-text { font-size: 0.75rem; color: #94a3b8; }
    .sa-empty-cell { text-align: center !important; padding: 20px !important; color: #fbbf24; }

    .sa-badge {
      padding: 3px 8px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
    }
    .sa-badge.good { background: rgba(16, 185, 129, 0.2); color: #34d399; }
    .sa-badge.bad { background: rgba(239, 68, 68, 0.2); color: #f87171; }

    .sa-btn {
      padding: 9px 15px; border-radius: 9px; font-size: 0.84rem; font-weight: 700;
      cursor: pointer; border: none;
    }
    .sa-btn-primary { background: linear-gradient(135deg, #6366f1, #4f46e5); color: #fff; }
    .sa-btn-outline-sm {
      padding: 6px 10px; border-radius: 8px; font-size: 0.76rem; font-weight: 600;
      background: rgba(255, 255, 255, 0.06); color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.28); cursor: pointer;
    }
    .sa-row-btns { display: flex; gap: 8px; flex-wrap: wrap; }

    .sa-simple-list {
      list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px;
    }
    .sa-simple-list li {
      display: flex; justify-content: space-between; align-items: center;
      padding: 8px 12px; border-radius: 8px; background: rgba(30, 41, 59, 0.5); font-size: 0.84rem;
    }
  `]
})
export class SubscriptionsPlansComponent implements OnInit {
  readonly sa = inject(SuperAdminService);

  activeTab = signal<'company-subs' | 'plans' | 'lookups'>('company-subs');

  plans = signal<SubscriptionPlanDto[]>([]);
  features = signal<SubscriptionFeatureItemDto[]>([]);
  billingCycles = signal<BillingCycleItemDto[]>([]);
  statuses = signal<SubscriptionStatusItemDto[]>([]);
  companySubs = signal<CompanySubscriptionItemDto[]>([]);

  editingSubId = signal<string | null>(null);
  subForm: SaveCompanySubscriptionDto = {
    companyId: '',
    planId: '',
    billingCycleId: '',
    statusId: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
    trialEndsAt: null,
    autoRenew: true,
    isActive: true,
  };

  editingPlanId = signal<string | null>(null);
  planForm: SaveSubscriptionPlanDto = {
    planName: '',
    description: '',
    price: 0,
    maxBranches: 5,
    maxUsers: 25,
    isTrial: false,
    trialDays: 14,
    isActive: true,
    features: [],
  };

  newFeature: SaveFeatureDto = {
    featureCode: '',
    featureName: '',
    description: '',
    isBoolean: true,
  };

  newCycle: SaveBillingCycleDto = {
    cycleName: '',
    durationInDays: 365,
  };

  newStatus: SaveSubscriptionStatusDto = {
    statusName: '',
    description: '',
  };

  ngOnInit(): void {
    this.sa.loadCompanies().subscribe(() => {
      if (!this.subForm.companyId && this.sa.selectedCompanyId()) {
        this.subForm.companyId = this.sa.selectedCompanyId();
      }
    });
    this.loadLookupsAndSubs();
  }

  loadLookupsAndSubs(): void {
    this.sa.getSubscriptionLookups().subscribe((res) => {
      if (res?.data) {
        this.plans.set(res.data.plans ?? []);
        this.features.set(res.data.features ?? []);
        this.billingCycles.set(res.data.billingCycles ?? []);
        this.statuses.set(res.data.statuses ?? []);
        this.resetSubForm();
      }
    });

    this.sa.getCompanySubscriptions().subscribe((res) => {
      this.companySubs.set(res?.data ?? []);
    });
  }

  resetSubForm(): void {
    this.editingSubId.set(null);
    const activeStatus =
      this.statuses().find((s) => s.statusName.toLowerCase() === 'active') || this.statuses()[0];
    this.subForm = {
      companyId: this.sa.selectedCompanyId() || (this.sa.companies()[0]?.id ?? ''),
      planId: this.plans()[0]?.id ?? '',
      billingCycleId: this.billingCycles()[0]?.id ?? '',
      statusId: activeStatus?.id ?? '',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      trialEndsAt: null,
      autoRenew: true,
      isActive: true,
    };
  }

  editCompanySub(s: CompanySubscriptionItemDto): void {
    this.editingSubId.set(s.id);
    this.subForm = {
      companyId: s.companyId,
      planId: s.planId,
      billingCycleId: s.billingCycleId,
      statusId: s.statusId,
      startDate: s.startDate ? s.startDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
      endDate: s.endDate ? s.endDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
      trialEndsAt: s.trialEndsAt ? s.trialEndsAt.slice(0, 10) : null,
      autoRenew: s.autoRenew,
      isActive: s.isActive,
    };
  }

  onCycleSelect(cycleId: string): void {
    const cycle = this.billingCycles().find((c) => c.id === cycleId);
    if (cycle && cycle.durationInDays > 0) {
      const start = this.subForm.startDate ? new Date(this.subForm.startDate) : new Date();
      const end = new Date(start.getTime() + cycle.durationInDays * 86400000);
      this.subForm.endDate = end.toISOString().slice(0, 10);
    }
  }

  addDaysToSubForm(days: number): void {
    const currentEnd = this.subForm.endDate ? new Date(this.subForm.endDate) : new Date();
    const base = currentEnd.getTime() > Date.now() ? currentEnd : new Date();
    const next = new Date(base.getTime() + days * 86400000);
    this.subForm.endDate = next.toISOString().slice(0, 10);
  }

  saveCompanySubscription(): void {
    if (!this.subForm.companyId || !this.subForm.planId || !this.subForm.statusId) {
      this.sa.notify('يرجى اختيار الشركة والباقة وحالة الاشتراك', 'warning');
      return;
    }
    const id = this.editingSubId();
    const obs = id
      ? this.sa.updateCompanySubscription(id, this.subForm)
      : this.sa.createCompanySubscription(this.subForm);

    obs.subscribe({
      next: () => {
        this.sa.notify('تم حفظ اشتراك الشركة بنجاح', 'success');
        this.loadLookupsAndSubs();
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ الاشتراك', 'error'),
    });
  }

  // Plans
  resetPlanForm(): void {
    this.editingPlanId.set(null);
    this.planForm = {
      planName: '',
      description: '',
      price: 0,
      maxBranches: 5,
      maxUsers: 25,
      isTrial: false,
      trialDays: 14,
      isActive: true,
      features: this.features().map((f) => ({
        featureId: f.id,
        limitValue: null,
        isActive: true,
      })),
    };
  }

  editPlan(p: SubscriptionPlanDto): void {
    this.editingPlanId.set(p.id);
    this.planForm = {
      planName: p.planName,
      description: p.description,
      price: p.price,
      maxBranches: p.maxBranches,
      maxUsers: p.maxUsers,
      isTrial: p.isTrial,
      trialDays: p.trialDays,
      isActive: p.isActive,
      features: p.planFeatures.map((pf) => ({
        featureId: pf.featureId,
        limitValue: pf.limitValue,
        isActive: pf.isActive,
      })),
    };
  }

  isFeatureSelectedInPlan(featureId: string): boolean {
    return this.planForm.features.some((f) => f.featureId === featureId && f.isActive);
  }

  togglePlanFeature(featureId: string): void {
    const existing = this.planForm.features.find((f) => f.featureId === featureId);
    if (existing) {
      this.planForm.features = this.planForm.features.filter((f) => f.featureId !== featureId);
    } else {
      const item: SavePlanFeatureInputDto = {
        featureId,
        limitValue: null,
        isActive: true,
      };
      this.planForm.features = [...this.planForm.features, item];
    }
  }

  savePlan(): void {
    if (!this.planForm.planName.trim()) {
      this.sa.notify('يرجى إدخال اسم الباقة', 'warning');
      return;
    }
    const id = this.editingPlanId();
    const obs = id
      ? this.sa.updatePlan(id, this.planForm)
      : this.sa.createPlan(this.planForm);

    obs.subscribe({
      next: () => {
        this.sa.notify('تم حفظ باقة الاشتراك بنجاح', 'success');
        this.loadLookupsAndSubs();
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ الباقة', 'error'),
    });
  }

  // Lookups
  addFeature(): void {
    if (!this.newFeature.featureCode.trim() || !this.newFeature.featureName.trim()) return;
    this.sa.createFeature(this.newFeature).subscribe(() => {
      this.sa.notify('تمت إضافة الميزة بنجاح', 'success');
      this.newFeature = { featureCode: '', featureName: '', description: '', isBoolean: true };
      this.loadLookupsAndSubs();
    });
  }

  addCycle(): void {
    if (!this.newCycle.cycleName.trim()) return;
    this.sa.createBillingCycle(this.newCycle).subscribe(() => {
      this.sa.notify('تمت إضافة دورة الفوترة بنجاح', 'success');
      this.newCycle = { cycleName: '', durationInDays: 365 };
      this.loadLookupsAndSubs();
    });
  }

  addStatus(): void {
    if (!this.newStatus.statusName.trim()) return;
    this.sa.createSubscriptionStatus(this.newStatus).subscribe(() => {
      this.sa.notify('تمت إضافة حالة الاشتراك بنجاح', 'success');
      this.newStatus = { statusName: '', description: '' };
      this.loadLookupsAndSubs();
    });
  }
}
