import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SuperAdminService } from '../../services/super-admin.service';
import {
  BillingCycleItemDto,
  ColorPaletteDto,
  CurrencyLookupDto,
  FullCompanyProvisionRequestDto,
  FullCompanyProvisionResultDto,
  SubscriptionPlanDto,
  TemplateSourceProfileDto,
} from '../../models/super-admin.models';
import { SaHintBannerComponent } from '../../components/hint-banner/hint-banner.component';

@Component({
  selector: 'av-company-onboarding-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SaHintBannerComponent],
  template: `
    <div class="sa-page" dir="rtl">
      <div class="sa-page-header">
        <div>
          <span class="sa-super-badge">10-STEP ATOMIC PROVISIONING WIZARD</span>
          <h1 class="sa-page-title">🚀 معالج تأسيس شركة جديدة الشامل (من الصفر للتشغيل الفوري)</h1>
          <p class="sa-page-subtitle">
            يقوم هذا المعالج بإنشاء الشركة ولغاتها والفرع الرئيسي والمخزن الرئيسي وحساب المدير وربط المخازن ومزامنة الأوبجيكتس والاشتراك ونسخ قالب الموقع في عملية واحدة متكاملة.
          </p>
        </div>
        <a routerLink="/erp/dashboard" class="sa-btn sa-btn-outline">← العودة للوحة القيادة</a>
      </div>

      <av-sa-hint-banner
        title="ماذا يحدث خلف الكواليس عند الضغط على (تأسيس الشركة بالكامل)؟"
        summary="يتم فتح Transaction آمنة في قاعدة البيانات وتنفيذ 10 خطوات متتالية بالترتيب الصحيح، بحيث إذا حدث أي خطأ في أي خطوة يتم التراجع الكامل (Rollback) ولا تتبقى أي بيانات ناقصة."
        [dbTables]="[
          '1. core.companies',
          '2. shared.languages',
          '3. core.branches',
          '4. core.stores',
          '5. coreusers.users',
          '6. users_branches & users_stores',
          '7. companies_objects & columns',
          '8. coreroles.roles & roles_objects',
          '9. subscriptions_companies',
          '10. web_profiles & color_palettes'
        ]"
        [tips]="[
          'الـ Slug هو المعرف الفريد في الرابط مثل (/alqawmiya/login) وفي الهيدر X-Company-Slug، ويتم توليده تلقائياً بالحروف الإنجليزية الصغيرة.',
          'المخزن الرئيسي والفرع الرئيسي يتم ضبطهما تلقائياً كـ (is_default = true) وربطهما بالمدير العام حتى ينجح تسجيل الدخول من أول مرة.',
          'مزامنة الأوبجيكتس تقوم بتسجيل جميع جداول النظام وأعمدتها تلقائياً للشركة الجديدة بدلاً من تشغيل البروسيدجر يدوياً.'
        ]"
      />

      <!-- Result Handover View (After Successful Provisioning) -->
      @if (provisionResult(); as res) {
        <div class="sa-handover-card">
          <div class="sa-handover-header">
            <div>
              <span class="sa-ok-pill">🎉 تم التأسيس الكامل بنجاح (10/10 خطوات)</span>
              <h2>بطاقة تسليم العميل الجاهزة — {{ res.companyName }}</h2>
              <p>الشركة الآن جاهزة تماماً لتسجيل الدخول والعمل فوراً دون أي خطوة إضافية في الداتابيز.</p>
            </div>
            <div class="sa-handover-actions">
              <button type="button" class="sa-btn sa-btn-primary" (click)="copyHandoverCard(res)">
                📋 نسخ بطاقة بيانات العميل
              </button>
              <button type="button" class="sa-btn sa-btn-outline" (click)="goToManageCompany(res.companyId)">
                ⚙️ فتح ملف إدارة الشركة
              </button>
              <button type="button" class="sa-btn sa-btn-outline" (click)="resetWizard()">
                + تأسيس شركة أخرى
              </button>
            </div>
          </div>

          <div class="sa-credentials-grid">
            <div class="sa-cred-item">
              <span class="sa-cred-label">اسم الشركة</span>
              <strong>{{ res.companyName }}</strong>
            </div>
            <div class="sa-cred-item">
              <span class="sa-cred-label">معرف الرابط (Company Slug)</span>
              <strong dir="ltr">{{ res.companySlug }}</strong>
            </div>
            <div class="sa-cred-item">
              <span class="sa-cred-label">رابط دخول العميل (Multi-Tenant URL)</span>
              <strong dir="ltr">/{{ res.companySlug }}/login</strong>
            </div>
            <div class="sa-cred-item">
              <span class="sa-cred-label">البريد الإلكتروني للمدير العام</span>
              <strong dir="ltr">{{ res.adminEmail }}</strong>
            </div>
            <div class="sa-cred-item">
              <span class="sa-cred-label">كلمة المرور (مشفره BCrypt في القاعدة)</span>
              <strong dir="ltr" class="sa-pass-highlight">{{ res.adminPasswordPlain }}</strong>
            </div>
            <div class="sa-cred-item">
              <span class="sa-cred-label">الفرع والمخزن الافتراضي</span>
              <strong>{{ res.defaultBranchName }} / {{ res.defaultStoreName }}</strong>
            </div>
            <div class="sa-cred-item">
              <span class="sa-cred-label">الأوبجيكتس التي تمت مزامنتها</span>
              <strong>{{ res.syncedObjectsCount }} جدول نظام وصلاحية</strong>
            </div>
            <div class="sa-cred-item">
              <span class="sa-cred-label">Company GUID (للمرجعية)</span>
              <strong dir="ltr" style="font-size: 0.76rem;">{{ res.companyId }}</strong>
            </div>
          </div>

          <h3 style="margin: 20px 0 10px;">سجل تنفيذ الخطوات العشر في قاعدة البيانات:</h3>
          <div class="sa-steps-log">
            @for (st of res.stepsCompleted; track st.stepNumber) {
              <div class="sa-step-log-item">
                <div class="sa-step-log-num">{{ st.stepNumber }}</div>
                <div class="sa-step-log-content">
                  <div class="sa-step-log-top">
                    <strong>{{ st.stepTitleAr }}</strong>
                    <span class="sa-db-pill" dir="ltr">{{ st.tableName }}</span>
                  </div>
                  <p>{{ st.detailsAr }}</p>
                </div>
                <span class="sa-step-ok">✅ تم</span>
              </div>
            }
          </div>
        </div>
      } @else {
        <!-- Stepper Bar -->
        <div class="sa-stepper">
          @for (st of steps; track st.num) {
            <button
              type="button"
              class="sa-step-tab"
              [class.active]="currentStep() === st.num"
              [class.done]="currentStep() > st.num"
              (click)="currentStep.set(st.num)"
            >
              <span class="sa-step-circle">{{ currentStep() > st.num ? '✓' : st.num }}</span>
              <div class="sa-step-text">
                <strong>{{ st.title }}</strong>
                <span>{{ st.sub }}</span>
              </div>
            </button>
          }
        </div>

        <!-- Step 1: Company Identity & Languages -->
        @if (currentStep() === 1) {
          <div class="sa-form-card">
            <h2 class="sa-form-title">الخطوة 1: الهوية الأساسية للشركة وإعداد اللغات</h2>
            <p class="sa-form-desc">
              يتم الحفظ في جدول <code>core.companies</code> وجدول <code>shared.languages</code> (ضروري جداً لعمل شاشة اللوجن والـ Public Context).
            </p>

            <div class="sa-form-grid">
              <div class="sa-field">
                <label>اسم الشركة (بالعربية أو الإنجليزية) *</label>
                <input
                  type="text"
                  class="sa-input"
                  placeholder="مثال: شركة القومية للتجارة والتوزيع"
                  [(ngModel)]="form.companyName"
                  (ngModelChange)="onCompanyNameInput($event)"
                />
                <small class="sa-hint">💡 الاسم الرسمي الذي يظهر في الهيدر، الفواتير، وشاشة الدخول.</small>
              </div>

              <div class="sa-field">
                <label>معرف الرابط الفريد (Company Slug) *</label>
                <input
                  type="text"
                  dir="ltr"
                  class="sa-input"
                  placeholder="e.g. alqawmiya"
                  [(ngModel)]="form.companySlug"
                />
                <small class="sa-hint">
                  💡 يستخدم في الرابط <code>/{{ form.companySlug || 'company-slug' }}/login</code> وفي هيدر <code>X-Company-Slug</code>. أحرف إنجليزية صغيرة بدون مسافات.
                </small>
              </div>

              <div class="sa-field">
                <label>النطاق المخصص (Company Domain - اختياري)</label>
                <input
                  type="text"
                  dir="ltr"
                  class="sa-input"
                  placeholder="e.g. alqawmiya.com"
                  [(ngModel)]="form.companyDomain"
                />
                <small class="sa-hint">💡 إذا كان للعميل دومين خاص يربط على المنصة مستقبلاً.</small>
              </div>

              <div class="sa-field">
                <label>العملة الافتراضية للشركة</label>
                <select class="sa-select" [(ngModel)]="form.currencyId">
                  <option [ngValue]="null">— اختيار تلقائي للعملة الافتراضية —</option>
                  @for (cur of currencies(); track cur.id) {
                    <option [ngValue]="cur.id">
                      {{ cur.currencyName }} ({{ cur.currencySymbol || cur.currencyCode }})
                    </option>
                  }
                </select>
                <small class="sa-hint">💡 تحدد العملة الأساسية للحسابات والمخازن في <code>core.companies.currency_id</code>.</small>
              </div>

              <div class="sa-field">
                <label>الرقم الضريبي / السجل التجاري</label>
                <input type="text" class="sa-input" placeholder="مثال: 300125489600003" [(ngModel)]="form.taxNumber" />
                <small class="sa-hint">💡 يظهر في المطبوعات والملف التعريفي للشركة.</small>
              </div>

              <div class="sa-field">
                <label>هاتف التواصل الرئيسي</label>
                <input type="text" dir="ltr" class="sa-input" placeholder="+201000000000" [(ngModel)]="form.contactPhone" />
              </div>

              <div class="sa-field full-width">
                <label>عنوان الشركة الرئيسي</label>
                <input type="text" class="sa-input" placeholder="القاهرة - مدينة نصر - ..." [(ngModel)]="form.companyAddress" />
              </div>

              <div class="sa-field full-width">
                <label>وصف نشاط الشركة</label>
                <textarea rows="2" class="sa-input" placeholder="وصف مختصر لنشاط الشركة..." [(ngModel)]="form.businessDescription"></textarea>
              </div>
            </div>

            <div class="sa-sub-box">
              <h4>🌐 لغات الشركة التأسيسية (جدول <code>shared.languages</code>)</h4>
              <p class="sa-hint">
                ⚠️ تنبيه هام: في معمارية AliensVerse، جدول اللغات مربوط بـ <code>company_id</code>. بدون إضافة لغة واحدة على الأقل للشركة، لن تعمل شاشة اللوجن الخاصة بها!
              </p>
              <div class="sa-checkbox-row">
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="form.seedArabicLanguage" />
                  <span>إضافة اللغة العربية (ar) تلقائياً</span>
                </label>
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="form.seedEnglishLanguage" />
                  <span>إضافة اللغة الإنجليزية (en) تلقائياً</span>
                </label>
                <div class="sa-inline-select">
                  <span>اللغة الافتراضية:</span>
                  <select class="sa-select" [(ngModel)]="form.defaultLanguageKey">
                    <option value="ar">العربية (ar)</option>
                    <option value="en">English (en)</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="sa-wizard-nav">
              <span></span>
              <button type="button" class="sa-btn sa-btn-primary" (click)="nextStep()">
                التالي: الفرع والمخزن الرئيسي ←
              </button>
            </div>
          </div>
        }

        <!-- Step 2: Main Branch & Main Store -->
        @if (currentStep() === 2) {
          <div class="sa-form-card">
            <h2 class="sa-form-title">الخطوة 2: الفرع الرئيسي والمخزن الرئيسي</h2>
            <p class="sa-form-desc">
              يتم إنشاء الفرع الرئيسي في <code>core.branches</code> والمخزن الرئيسي في <code>core.stores</code> مع ضبط <code>is_default = true</code> لكليهما وربط المخزن بالفرع.
            </p>

            <div class="sa-form-grid">
              <div class="sa-field">
                <label>اسم الفرع الرئيسي *</label>
                <input type="text" class="sa-input" [(ngModel)]="form.mainBranchName" />
                <small class="sa-hint">💡 يتم ضبطه تلقائياً كفرع افتراضي <code>is_default = true</code>.</small>
              </div>
              <div class="sa-field">
                <label>هاتف الفرع الرئيسي</label>
                <input type="text" dir="ltr" class="sa-input" [(ngModel)]="form.mainBranchPhone" />
              </div>
              <div class="sa-field full-width">
                <label>عنوان الفرع الرئيسي</label>
                <input type="text" class="sa-input" [(ngModel)]="form.mainBranchAddress" />
              </div>

              <div class="sa-field">
                <label>اسم المخزن الرئيسي *</label>
                <input type="text" class="sa-input" [(ngModel)]="form.mainStoreName" />
                <small class="sa-hint">💡 يربط تلقائياً بالفرع الرئيسي أعلاه ويضبط كـ <code>is_default = true</code>.</small>
              </div>
              <div class="sa-field">
                <label>هاتف المخزن الرئيسي</label>
                <input type="text" dir="ltr" class="sa-input" [(ngModel)]="form.mainStorePhone" />
              </div>
              <div class="sa-field full-width">
                <label>عنوان المخزن الرئيسي</label>
                <input type="text" class="sa-input" [(ngModel)]="form.mainStoreAddress" />
              </div>
            </div>

            <div class="sa-wizard-nav">
              <button type="button" class="sa-btn sa-btn-outline" (click)="prevStep()">→ السابق</button>
              <button type="button" class="sa-btn sa-btn-primary" (click)="nextStep()">
                التالي: المدير العام والأوبجيكتس ←
              </button>
            </div>
          </div>
        }

        <!-- Step 3: Primary Admin User, User-Stores & Company Objects -->
        @if (currentStep() === 3) {
          <div class="sa-form-card">
            <h2 class="sa-form-title">الخطوة 3: حساب المدير العام وربط المخازن ومزامنة الأوبجيكتس</h2>
            <p class="sa-form-desc">
              ينشئ المستخدم في <code>coreusers.users</code> بتشفير BCrypt وحالة ACTIVE، ويربطه في <code>users_branches</code> و <code>users_stores</code>، ويزامن كل جداول <code>companies_objects</code>!
            </p>

            <div class="sa-form-grid">
              <div class="sa-field">
                <label>الاسم الكامل للمدير العام *</label>
                <input type="text" class="sa-input" placeholder="مثال: أحمد محمد (المدير العام)" [(ngModel)]="form.adminFullName" />
              </div>

              <div class="sa-field">
                <label>البريد الإلكتروني لتسجيل الدخول *</label>
                <input type="email" dir="ltr" class="sa-input" placeholder="admin@company.com" [(ngModel)]="form.adminEmail" />
                <small class="sa-hint">💡 سيستخدمه العميل في شاشة تسجيل الدخول.</small>
              </div>

              <div class="sa-field">
                <label>رقم الموبايل *</label>
                <input type="text" dir="ltr" class="sa-input" placeholder="01012345678" [(ngModel)]="form.adminPhone" />
                <small class="sa-hint">💡 يمكن للعميل تسجيل الدخول بالإيميل أو برقم الموبايل.</small>
              </div>

              <div class="sa-field">
                <label>كلمة المرور المبدئية (تُشفر بـ BCrypt تلقائياً) *</label>
                <div class="sa-pass-row">
                  <input type="text" dir="ltr" class="sa-input" [(ngModel)]="form.adminPassword" />
                  <button type="button" class="sa-btn sa-btn-outline-sm" (click)="generateStrongPassword()">
                    🎲 توليد باسورد قوي
                  </button>
                </div>
                <small class="sa-hint">💡 ستظهر لك في بطاقة تسليم العميل بعد الإنشاء لتنسخها وترسلها له.</small>
              </div>

              <div class="sa-field">
                <label>اسم الدور الإداري (Role Name)</label>
                <input type="text" class="sa-input" [(ngModel)]="form.roleName" />
              </div>

              <div class="sa-field">
                <label>خيارات الصلاحيات ومزامنة الجداول (Company Objects)</label>
                <div class="sa-checkbox-col">
                  <label class="sa-check-label">
                    <input type="checkbox" [(ngModel)]="form.isJokerRole" />
                    <span>منح صلاحية شاملة (Joker Role — يتخطى قيود الجداول)</span>
                  </label>
                  <label class="sa-check-label">
                    <input type="checkbox" [(ngModel)]="form.syncAllCompanyObjects" />
                    <span>مزامنة جميع جداول النظام وأعمدتها في <code>companies_objects</code> (بديل البروسيدجر اليدوي)</span>
                  </label>
                </div>
              </div>
            </div>

            <div class="sa-wizard-nav">
              <button type="button" class="sa-btn sa-btn-outline" (click)="prevStep()">→ السابق</button>
              <button type="button" class="sa-btn sa-btn-primary" (click)="nextStep()">
                التالي: باقة الاشتراك والترخيص ←
              </button>
            </div>
          </div>
        }

        <!-- Step 4: Subscription & Licensing -->
        @if (currentStep() === 4) {
          <div class="sa-form-card">
            <h2 class="sa-form-title">الخطوة 4: باقة الاشتراك وتفعيل الترخيص</h2>
            <p class="sa-form-desc">
              بدون سجل اشتراك فعال في <code>subscrip.subscriptions_companies</code>، ترفض خدمة <code>CompanySubscriptionService</code> السماح للمستخدمين بالدخول.
            </p>

            <div class="sa-form-grid">
              <div class="sa-field">
                <label>باقة الاشتراك (Subscription Plan)</label>
                <select class="sa-select" [(ngModel)]="form.subscriptionPlanId">
                  <option [ngValue]="null">— اختيار/إنشاء الباقة الافتراضية تلقائياً —</option>
                  @for (p of plans(); track p.id) {
                    <option [ngValue]="p.id">
                      {{ p.planName }} — السعر: {{ p.price }} (فروع: {{ p.maxBranches }} / مستخدمين: {{ p.maxUsers }})
                    </option>
                  }
                </select>
                <small class="sa-hint">💡 تحدد المميزات المسموحة للشركة في <code>FeatureFlagsService</code>.</small>
              </div>

              <div class="sa-field">
                <label>دورة الفوترة (Billing Cycle)</label>
                <select class="sa-select" [(ngModel)]="form.billingCycleId" (ngModelChange)="onCycleChange($event)">
                  <option [ngValue]="null">— اختيار تلقائي (سنوي 365 يوم) —</option>
                  @for (c of billingCycles(); track c.id) {
                    <option [ngValue]="c.id">{{ c.cycleName }} ({{ c.durationInDays }} يوم)</option>
                  }
                </select>
              </div>

              <div class="sa-field">
                <label>مدة الاشتراك بالأيام *</label>
                <input type="number" class="sa-input" [(ngModel)]="form.subscriptionDurationDays" />
                <small class="sa-hint">💡 مثال: 365 يوم لسنة كاملة، أو 30 يوم لشهر، أو 14 يوم لفترة تجريبية.</small>
              </div>

              <div class="sa-field">
                <label>نوع التفعيل والتجديد</label>
                <div class="sa-checkbox-col">
                  <label class="sa-check-label">
                    <input type="checkbox" [(ngModel)]="form.isTrial" />
                    <span>فترة تجريبية (Trial Subscription)</span>
                  </label>
                  <label class="sa-check-label">
                    <input type="checkbox" [(ngModel)]="form.autoRenew" />
                    <span>تجديد تلقائي (Auto-Renew)</span>
                  </label>
                </div>
              </div>
            </div>

            <div class="sa-wizard-nav">
              <button type="button" class="sa-btn sa-btn-outline" (click)="prevStep()">→ السابق</button>
              <button type="button" class="sa-btn sa-btn-primary" (click)="nextStep()">
                التالي: قالب الموقع والألوان والمراجعة ←
              </button>
            </div>
          </div>
        }

        <!-- Step 5: Website Template, Color Palette & Final Execution -->
        @if (currentStep() === 5) {
          <div class="sa-form-card">
            <h2 class="sa-form-title">الخطوة 5: قالب الموقع الإلكتروني وباليت الألوان والمراجعة النهائية</h2>
            <p class="sa-form-desc">
              يقوم بنسخ صفحات وأقسام ومحتويات الموقع التعريفي (Landing Page) وتطبيق باليت الألوان المختار للشركة الجديدة فوراً.
            </p>

            <div class="sa-form-grid">
              <div class="sa-field full-width">
                <label class="sa-check-label" style="font-size: 1rem; font-weight: 700;">
                  <input type="checkbox" [(ngModel)]="form.cloneWebProfile" />
                  <span>نسخ قالب موقع إلكتروني كامل (Pages + Sections + Content) للشركة الجديدة</span>
                </label>
              </div>

              @if (form.cloneWebProfile) {
                <div class="sa-field">
                  <label>الشركة المصدر لنسخ القالب منها (Template Source)</label>
                  <select class="sa-select" [(ngModel)]="form.sourceTemplateCompanyId">
                    <option [ngValue]="null">★ القالب الرسمي لشركة AliensVerse (الافتراضي)</option>
                    @for (sp of sourceProfiles(); track sp.companyId) {
                      <option [ngValue]="sp.companyId">
                        {{ sp.companyName }} ({{ sp.companySlug }}) — {{ sp.pagesCount }} صفحات / {{ sp.sectionsCount }} قسم
                      </option>
                    }
                  </select>
                  <small class="sa-hint">💡 يمكنك نسخ الموقع من شركة AliensVerse أو من أي شركة أخرى قمت بتصميمها مسبقاً!</small>
                </div>

                <div class="sa-field">
                  <label>باليت الألوان المبدئي للموقع (Master Color Palette)</label>
                  <select class="sa-select" [(ngModel)]="form.masterColorPaletteId">
                    <option [ngValue]="null">— الباليت الافتراضي الأول —</option>
                    @for (pal of palettes(); track pal.id) {
                      <option [ngValue]="pal.id">
                        {{ pal.displayNameAr || pal.name }} ({{ pal.displayNameEn }}) — [{{ pal.category }}]
                      </option>
                    }
                  </select>
                  <small class="sa-hint">💡 يسجل في <code>web_profiles.companies_color_palettes</code> ويمكن تغييره لاحقاً.</small>
                </div>
              }
            </div>

            <!-- Final Summary Box before Execution -->
            <div class="sa-summary-box">
              <h4>📋 ملخص التأسيس الشامل قبل التنفيذ:</h4>
              <div class="sa-summary-grid">
                <div><strong>الشركة والـ Slug:</strong> {{ form.companyName || '—' }} (<span dir="ltr">{{ form.companySlug || '—' }}</span>)</div>
                <div><strong>اللغات:</strong> {{ form.seedArabicLanguage ? 'العربية ' : '' }}{{ form.seedEnglishLanguage ? '+ الإنجليزية' : '' }}</div>
                <div><strong>الفرع والمخزن:</strong> {{ form.mainBranchName }} / {{ form.mainStoreName }}</div>
                <div><strong>المدير العام:</strong> {{ form.adminFullName }} (<span dir="ltr">{{ form.adminEmail }}</span>)</div>
                <div><strong>مزامنة الأوبجيكتس:</strong> {{ form.syncAllCompanyObjects ? 'نعم (كامل الجداول والأعمدة)' : 'لا' }}</div>
                <div><strong>مدة الاشتراك:</strong> {{ form.subscriptionDurationDays }} يوم</div>
              </div>
            </div>

            <div class="sa-wizard-nav">
              <button type="button" class="sa-btn sa-btn-outline" (click)="prevStep()">→ السابق</button>
              <button
                type="button"
                class="sa-btn sa-btn-launch"
                [disabled]="submitting()"
                (click)="submitProvisioning()"
              >
                {{
                  submitting()
                    ? '⏳ جاري تأسيس الشركة ومزامنة الأوبجيكتس ونسخ القالب...'
                    : '🚀 اعتماد وتأسيس الشركة بالكامل الآن (10 خطوات)'
                }}
              </button>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .sa-page { padding: 20px; color: var(--text-primary, #f1f5f9); }
    .sa-page-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      flex-wrap: wrap; gap: 14px; margin-bottom: 18px;
    }
    .sa-super-badge {
      display: inline-block; padding: 3px 10px; border-radius: 999px;
      background: rgba(99, 102, 241, 0.2); color: #818cf8;
      border: 1px solid rgba(99, 102, 241, 0.35);
      font-size: 0.72rem; font-weight: 800; margin-bottom: 6px;
    }
    .sa-page-title { margin: 0 0 6px 0; font-size: 1.45rem; font-weight: 800; }
    .sa-page-subtitle { margin: 0; color: #94a3b8; font-size: 0.9rem; max-width: 780px; }

    .sa-stepper {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 10px; margin-bottom: 20px;
    }
    .sa-step-tab {
      display: flex; align-items: center; gap: 10px; text-align: right;
      padding: 12px 14px; border-radius: 12px; cursor: pointer;
      background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(148, 163, 184, 0.2);
      color: #94a3b8; transition: all 0.2s;
    }
    .sa-step-tab.active {
      background: rgba(99, 102, 241, 0.18); border-color: #6366f1; color: #f8fafc;
    }
    .sa-step-tab.done {
      border-color: rgba(16, 185, 129, 0.45); color: #d1fae5;
    }
    .sa-step-circle {
      width: 30px; height: 30px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 0.85rem;
      background: rgba(255, 255, 255, 0.08); flex-shrink: 0;
    }
    .sa-step-tab.active .sa-step-circle { background: #6366f1; color: #fff; }
    .sa-step-tab.done .sa-step-circle { background: #10b981; color: #fff; }
    .sa-step-text { display: flex; flex-direction: column; gap: 2px; }
    .sa-step-text strong { font-size: 0.84rem; }
    .sa-step-text span { font-size: 0.72rem; opacity: 0.8; }

    .sa-form-card {
      background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 16px; padding: 24px;
    }
    .sa-form-title { margin: 0 0 6px 0; font-size: 1.2rem; font-weight: 800; color: #f8fafc; }
    .sa-form-desc { margin: 0 0 20px 0; font-size: 0.88rem; color: #94a3b8; }
    .sa-form-desc code, .sa-hint code {
      background: rgba(56, 189, 248, 0.12); color: #38bdf8;
      padding: 1px 6px; border-radius: 4px; font-family: monospace;
    }

    .sa-form-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 16px;
    }
    .sa-field { display: flex; flex-direction: column; gap: 6px; }
    .sa-field.full-width { grid-column: 1 / -1; }
    .sa-field label { font-size: 0.86rem; font-weight: 700; color: #e2e8f0; }
    .sa-input, .sa-select {
      padding: 10px 12px; border-radius: 10px;
      background: rgba(30, 41, 59, 0.9); color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.3); font-size: 0.9rem; outline: none;
    }
    .sa-input:focus, .sa-select:focus { border-color: #6366f1; }
    .sa-hint { font-size: 0.77rem; color: #94a3b8; line-height: 1.45; }

    .sa-pass-row { display: flex; gap: 8px; }
    .sa-pass-row .sa-input { flex: 1; }

    .sa-sub-box {
      margin-top: 20px; padding: 16px; border-radius: 12px;
      background: rgba(30, 41, 59, 0.55); border: 1px solid rgba(99, 102, 241, 0.25);
    }
    .sa-sub-box h4 { margin: 0 0 6px 0; font-size: 0.95rem; }
    .sa-checkbox-row {
      display: flex; align-items: center; flex-wrap: wrap; gap: 20px; margin-top: 12px;
    }
    .sa-checkbox-col { display: flex; flex-direction: column; gap: 10px; margin-top: 4px; }
    .sa-check-label {
      display: inline-flex; align-items: center; gap: 8px; cursor: pointer;
      font-size: 0.86rem; color: #e2e8f0;
    }
    .sa-inline-select { display: flex; align-items: center; gap: 8px; font-size: 0.86rem; }

    .sa-summary-box {
      margin-top: 20px; padding: 16px; border-radius: 12px;
      background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .sa-summary-box h4 { margin: 0 0 10px 0; color: #34d399; }
    .sa-summary-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 10px; font-size: 0.86rem;
    }

    .sa-wizard-nav {
      margin-top: 24px; padding-top: 16px; border-top: 1px solid rgba(148, 163, 184, 0.18);
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
    }
    .sa-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 10px 18px; border-radius: 10px; font-size: 0.9rem; font-weight: 700;
      cursor: pointer; border: none; text-decoration: none;
    }
    .sa-btn-primary { background: linear-gradient(135deg, #6366f1, #4f46e5); color: #fff; }
    .sa-btn-launch {
      background: linear-gradient(135deg, #10b981, #059669); color: #fff;
      padding: 12px 24px; font-size: 0.96rem;
      box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
    }
    .sa-btn-outline {
      background: rgba(255, 255, 255, 0.05); color: #f1f5f9;
      border: 1px solid rgba(148, 163, 184, 0.3);
    }
    .sa-btn-outline-sm {
      padding: 8px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: 600;
      background: rgba(99, 102, 241, 0.15); color: #a5b4fc;
      border: 1px solid rgba(99, 102, 241, 0.35); cursor: pointer; white-space: nowrap;
    }

    /* Handover Card */
    .sa-handover-card {
      background: rgba(15, 23, 42, 0.85); border: 2px solid #10b981;
      border-radius: 18px; padding: 24px;
    }
    .sa-handover-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      flex-wrap: wrap; gap: 16px; margin-bottom: 20px;
    }
    .sa-ok-pill {
      display: inline-block; padding: 4px 12px; border-radius: 999px;
      background: rgba(16, 185, 129, 0.2); color: #34d399; font-weight: 800; font-size: 0.8rem;
    }
    .sa-handover-header h2 { margin: 8px 0 4px; font-size: 1.4rem; }
    .sa-handover-header p { margin: 0; color: #94a3b8; font-size: 0.9rem; }
    .sa-handover-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    .sa-credentials-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px; padding: 16px; border-radius: 14px;
      background: rgba(30, 41, 59, 0.75); border: 1px solid rgba(148, 163, 184, 0.22);
    }
    .sa-cred-item { display: flex; flex-direction: column; gap: 4px; }
    .sa-cred-label { font-size: 0.76rem; color: #94a3b8; }
    .sa-pass-highlight { color: #fbbf24; font-family: monospace; font-size: 1rem; }

    .sa-steps-log { display: flex; flex-direction: column; gap: 8px; }
    .sa-step-log-item {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 14px; border-radius: 10px;
      background: rgba(30, 41, 59, 0.55); border: 1px solid rgba(16, 185, 129, 0.22);
    }
    .sa-step-log-num {
      width: 28px; height: 28px; border-radius: 50%;
      background: rgba(16, 185, 129, 0.2); color: #34d399;
      display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.82rem;
    }
    .sa-step-log-content { flex: 1; }
    .sa-step-log-top { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .sa-step-log-content p { margin: 3px 0 0 0; font-size: 0.82rem; color: #94a3b8; }
    .sa-db-pill {
      font-family: monospace; font-size: 0.72rem; padding: 2px 8px;
      border-radius: 6px; background: rgba(56, 189, 248, 0.15); color: #38bdf8;
    }
    .sa-step-ok { font-size: 0.82rem; font-weight: 700; color: #34d399; }
  `]
})
export class CompanyOnboardingWizardComponent implements OnInit {
  readonly sa = inject(SuperAdminService);
  private readonly router = inject(Router);

  currentStep = signal<number>(1);
  submitting = signal<boolean>(false);
  provisionResult = signal<FullCompanyProvisionResultDto | null>(null);

  currencies = signal<CurrencyLookupDto[]>([]);
  plans = signal<SubscriptionPlanDto[]>([]);
  billingCycles = signal<BillingCycleItemDto[]>([]);
  sourceProfiles = signal<TemplateSourceProfileDto[]>([]);
  palettes = signal<ColorPaletteDto[]>([]);

  readonly steps = [
    { num: 1, title: '1. هوية الشركة واللغات', sub: 'الاسم، الـ Slug، العملة، اللغات' },
    { num: 2, title: '2. الفرع والمخزن الرئيسي', sub: 'إنشاء وضبط الافتراضي' },
    { num: 3, title: '3. المدير والأوبجيكتس', sub: 'حساب الأدمن ومزامنة الجداول' },
    { num: 4, title: '4. الاشتراك والترخيص', sub: 'الباقة وفترة الصلاحية' },
    { num: 5, title: '5. قالب الموقع والتنفيذ', sub: 'نسخ الموقع وباليت الألوان' },
  ];

  form: FullCompanyProvisionRequestDto = this.createDefaultForm();

  ngOnInit(): void {
    this.generateStrongPassword();
    this.sa.getCurrencies().subscribe((res) => this.currencies.set(res?.data ?? []));
    this.sa.getSubscriptionLookups().subscribe((res) => {
      if (res?.data) {
        this.plans.set(res.data.plans ?? []);
        this.billingCycles.set(res.data.billingCycles ?? []);
        if (res.data.plans?.length) {
          this.form.subscriptionPlanId = res.data.plans[0].id;
        }
        if (res.data.billingCycles?.length) {
          this.form.billingCycleId = res.data.billingCycles[0].id;
          this.form.subscriptionDurationDays = res.data.billingCycles[0].durationInDays || 365;
        }
      }
    });
    this.sa.getSourceProfiles().subscribe((res) => this.sourceProfiles.set(res?.data ?? []));
    this.sa.getMasterPalettes().subscribe((res) => {
      const list = res?.data ?? [];
      this.palettes.set(list);
      if (list.length > 0) {
        this.form.masterColorPaletteId = list[0].id;
      }
    });
  }

  createDefaultForm(): FullCompanyProvisionRequestDto {
    return {
      companyName: '',
      companySlug: '',
      companyDomain: '',
      businessDescription: '',
      taxNumber: '',
      contactPhone: '',
      companyAddress: '',
      currencyId: null,
      seedArabicLanguage: true,
      seedEnglishLanguage: true,
      defaultLanguageKey: 'ar',
      mainBranchName: 'الفرع الرئيسي',
      mainBranchAddress: 'المقر الرئيسي',
      mainBranchPhone: '',
      mainStoreName: 'المخزن الرئيسي',
      mainStoreAddress: 'المقر الرئيسي',
      mainStorePhone: '',
      adminFullName: 'المدير العام',
      adminEmail: '',
      adminPhone: '',
      adminPassword: '',
      roleName: 'Super Admin',
      isJokerRole: true,
      syncAllCompanyObjects: true,
      subscriptionPlanId: null,
      billingCycleId: null,
      subscriptionDurationDays: 365,
      isTrial: false,
      autoRenew: true,
      cloneWebProfile: true,
      sourceTemplateCompanyId: null,
      masterColorPaletteId: null,
    };
  }

  onCompanyNameInput(name: string): void {
    if (!this.form.companySlug || this.form.companySlug.length < 3) {
      const clean = name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      if (clean) {
        this.form.companySlug = clean;
      }
    }
  }

  onCycleChange(cycleId: string | null): void {
    const found = this.billingCycles().find((c) => c.id === cycleId);
    if (found && found.durationInDays > 0) {
      this.form.subscriptionDurationDays = found.durationInDays;
    }
  }

  generateStrongPassword(): void {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$';
    let pass = 'Av@';
    for (let i = 0; i < 9; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.form.adminPassword = pass;
  }

  nextStep(): void {
    if (this.currentStep() === 1) {
      if (!this.form.companyName.trim() || !this.form.companySlug.trim()) {
        this.sa.notify('يرجى إدخال اسم الشركة والـ Company Slug أولاً', 'warning');
        return;
      }
    }
    if (this.currentStep() === 3) {
      if (!this.form.adminEmail.trim() || !this.form.adminPassword.trim()) {
        this.sa.notify('يرجى إدخال البريد الإلكتروني وكلمة المرور للمدير العام', 'warning');
        return;
      }
    }
    if (this.currentStep() < 5) {
      this.currentStep.update((s) => s + 1);
    }
  }

  prevStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update((s) => s - 1);
    }
  }

  submitProvisioning(): void {
    if (!this.form.companyName.trim() || !this.form.companySlug.trim()) {
      this.sa.notify('بيانات اسم الشركة والـ Slug مطلوبة', 'error');
      this.currentStep.set(1);
      return;
    }
    if (!this.form.adminEmail.trim() || !this.form.adminPassword.trim()) {
      this.sa.notify('بيانات حساب المدير العام مطلوبة', 'error');
      this.currentStep.set(3);
      return;
    }

    this.submitting.set(true);
    this.sa.provisionFullCompany(this.form).subscribe({
      next: (res) => {
        this.submitting.set(false);
        if (res?.data) {
          this.provisionResult.set(res.data);
          this.sa.notify('🎉 تم تأسيس الشركة بجميع خطواتها العشر بنجاح!', 'success');
          this.sa.loadCompanies().subscribe();
        }
      },
      error: (err) => {
        this.submitting.set(false);
        this.sa.notify(err?.error?.message || 'حدث خطأ أثناء تأسيس الشركة', 'error');
      }
    });
  }

  copyHandoverCard(res: FullCompanyProvisionResultDto): void {
    const text = [
      `=== بطاقة تسليم حساب شركة: ${res.companyName} ===`,
      `معرف الشركة (Company Slug): ${res.companySlug}`,
      `رابط تسجيل الدخول: /${res.companySlug}/login`,
      `البريد الإلكتروني للمدير: ${res.adminEmail}`,
      `كلمة المرور: ${res.adminPasswordPlain}`,
      `الفرع الافتراضي: ${res.defaultBranchName}`,
      `المخزن الافتراضي: ${res.defaultStoreName}`,
      `عدد جداول النظام المفعلة: ${res.syncedObjectsCount}`,
    ].join('\n');

    navigator.clipboard?.writeText(text);
    this.sa.notify('تم نسخ بطاقة تسليم العميل إلى الحافظة بنجاح 📋', 'success');
  }

  goToManageCompany(companyId: string): void {
    this.sa.selectCompany(companyId);
    this.router.navigate(['/erp/companies']);
  }

  resetWizard(): void {
    this.provisionResult.set(null);
    this.form = this.createDefaultForm();
    this.generateStrongPassword();
    this.currentStep.set(1);
  }
}
