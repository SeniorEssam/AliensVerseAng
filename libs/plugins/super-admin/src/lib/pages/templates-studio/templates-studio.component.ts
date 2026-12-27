import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SuperAdminService } from '../../services/super-admin.service';
import {
  CloneWebProfileRequestDto,
  CloneWebProfileResultDto,
  ColorPaletteDto,
  SaveMasterPaletteDto,
  SaveSectionLayoutDto,
  SaveSectionTypeDto,
  SectionLayoutDto,
  SectionTypeDto,
  TemplateSourceProfileDto,
} from '../../models/super-admin.models';
import { SaHintBannerComponent } from '../../components/hint-banner/hint-banner.component';

@Component({
  selector: 'av-templates-studio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SaHintBannerComponent],
  template: `
    <div class="sa-page" dir="rtl">
      <div class="sa-page-header">
        <div>
          <span class="sa-super-badge">TEMPLATES STUDIO, DEEP CLONER & MASTER COLOR PALETTES</span>
          <h1 class="sa-page-title">🎨 استوديو القوالب، ناسخ المواقع للشركات، وباليتات الألوان</h1>
          <p class="sa-page-subtitle">
            وداعاً لتشغيل ملفات SeedWebProfiles.sql و SeedMasterColorPalettes.sql يدوياً! أدر القوالب وانسخ المواقع كاملة لأي شركة بضغطة زر.
          </p>
        </div>
        <a routerLink="/erp/website-builder" class="sa-btn sa-btn-primary">
          🖌️ فتح مصمم المواقع المرئي (Website Builder)
        </a>
      </div>

      <av-sa-hint-banner
        title="كيف يعمل استوديو القوالب وناسخ المواقع العميق (Deep Web Profile Cloner)؟"
        summary="في السابق كنت تضطر لكتابة سكريبتات SQL طويلة لإنشاء companies_web_profiles ثم web_pages ثم companies_sections ثم page_sections ثم sections_setting وجداول المحتوى الفرعية (Hero, About, Services, Projects...). الآن يمكنك تصميم القالب على شركة AliensVerse ثم نسخه بالكامل مع صوره ونصوصه وإعداداته لأي شركة عميل في ثانية واحدة!"
        [dbTables]="[
          'web_profiles.companies_web_profiles',
          'web_profiles.web_pages',
          'web_profiles.companies_sections',
          'web_profiles.page_sections',
          'web_profiles.sections_setting',
          'web_profiles.sections_types',
          'web_profiles.sections_layouts',
          'web_profiles.color_palettes',
          'web_profiles.companies_color_palettes'
        ]"
        [tips]="[
          'من تبويب (ناسخ قوالب المواقع) يمكنك اختيار أي شركة مصدر (مثل AliensVerse) ونسخ موقعها بالكامل لأي شركة مستهدفة مع تحديد باليت الألوان.',
          'من تبويب (أنواع وتخطيطات الأقسام) يمكنك تسجيل أي كومبوننت تصميم جديد قمت ببرمجته في الأنجولار ليظهر فوراً في الـ Website Builder.',
          'من تبويب (باليتات الألوان الرئيسية) يمكنك إضافة وتعديل ثيمات الألوان القياسية المتاحة لكل الشركات.'
        ]"
      />

      <!-- Sub-tabs -->
      <div class="sa-tabs-bar">
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'cloner'"
          (click)="activeTab.set('cloner')"
        >
          1. ناسخ قوالب المواقع للشركات (Deep Profile Cloner)
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'layouts'"
          (click)="activeTab.set('layouts')"
        >
          2. أنواع وتخطيطات الأقسام ({{ sectionTypes().length }} نوع / {{ sectionLayouts().length }} تخطيط)
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'palettes'"
          (click)="activeTab.set('palettes')"
        >
          3. باليتات الألوان الرئيسية ({{ palettes().length }} باليت)
        </button>
      </div>

      <!-- TAB 1: Deep Web Profile Cloner -->
      @if (activeTab() === 'cloner') {
        <div class="sa-two-col">
          <!-- Clone Action Form -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>🚀 نسخ وتطبيق قالب موقع كامل لشركة</h3>
            </div>

            <div class="sa-form-grid">
              <div class="sa-field full-width">
                <label>1. اختر القالب المصدر (الشركة التي سيتم النسخ منها) *</label>
                <select class="sa-select" [(ngModel)]="cloneForm.sourceCompanyId">
                  @for (sp of sourceProfiles(); track sp.companyId) {
                    <option [ngValue]="sp.companyId">
                      {{ sp.companyName }} ({{ sp.companySlug }}) — {{ sp.pagesCount }} صفحات / {{ sp.sectionsCount }} قسم
                      {{ sp.isTemplateSource ? '★ [القالب الرئيسي]' : '' }}
                    </option>
                  }
                </select>
                <small class="sa-hint">💡 القالب الرسمي لشركة AliensVerse هو المصدر القياسي، أو يمكنك النسخ من أي شركة أخرى.</small>
              </div>

              <div class="sa-field full-width">
                <label>2. اختر الشركة المستهدفة (التي سيُنزل لها الموقع) *</label>
                <select class="sa-select" [(ngModel)]="cloneForm.targetCompanyId">
                  @for (c of sa.companies(); track c.id) {
                    <option [ngValue]="c.id">
                      {{ c.companyName }} ({{ c.companySlug }}) — {{ c.hasWebProfile ? 'لديها موقع حالي' : 'بدون موقع' }}
                    </option>
                  }
                </select>
              </div>

              <div class="sa-field full-width">
                <label>3. اختر باليت الألوان المبدئي للشركة المستهدفة</label>
                <select class="sa-select" [(ngModel)]="cloneForm.masterColorPaletteId">
                  <option [ngValue]="null">— الاحتفاظ بالباليت الحالي أو تطبيق الافتراضي —</option>
                  @for (pal of palettes(); track pal.id) {
                    <option [ngValue]="pal.id">
                      {{ pal.displayNameAr || pal.name }} ({{ pal.displayNameEn }}) — [{{ pal.category }}]
                    </option>
                  }
                </select>
              </div>

              <div class="sa-field full-width">
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="cloneForm.overwriteExisting" />
                  <span>استبدال الموقع القديم للشركة المستهدفة بالكامل إذا كان موجوداً (Overwrite Existing)</span>
                </label>
              </div>
            </div>

            <div class="sa-card-footer">
              <button
                type="button"
                class="sa-btn sa-btn-launch"
                [disabled]="cloning()"
                (click)="executeClone()"
              >
                {{ cloning() ? '⏳ جاري النسخ العميق للصفحات والأقسام والمحتوى...' : '🚀 نسخ وتنزيل القالب للشركة المستهدفة الآن' }}
              </button>
            </div>

            @if (cloneResult(); as cr) {
              <div class="sa-clone-result">
                <strong>✅ {{ cr.message }}</strong>
                <div class="sa-clone-stats">
                  <span>الصفحات المنسوخة: <b>{{ cr.pagesCloned }}</b></span>
                  <span>الأقسام المنسوخة: <b>{{ cr.sectionsCloned }}</b></span>
                  <span>الإعدادات (Settings): <b>{{ cr.settingsCloned }}</b></span>
                  <span>عناصر المحتوى الفرعية: <b>{{ cr.deepItemsCloned }}</b></span>
                </div>
              </div>
            }
          </div>

          <!-- Available Source Profiles Overview -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>📚 قوالب ومواقع الشركات المتاحة حالياً للنسخ ({{ sourceProfiles().length }})</h3>
            </div>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>الشركة</th>
                    <th>عنوان الموقع</th>
                    <th>الصفحات والأقسام</th>
                    <th>الباليت الفعال</th>
                    <th>اختيار كمصدر</th>
                  </tr>
                </thead>
                <tbody>
                  @for (sp of sourceProfiles(); track sp.companyId) {
                    <tr>
                      <td>
                        <strong>{{ sp.companyName }}</strong>
                        <div class="sa-sub-text" dir="ltr">{{ sp.companySlug }}</div>
                      </td>
                      <td>{{ sp.siteTitle || '—' }}</td>
                      <td>{{ sp.pagesCount }} صفحات / {{ sp.sectionsCount }} قسم</td>
                      <td>{{ sp.activePaletteName || 'افتراضي' }}</td>
                      <td>
                        <button
                          type="button"
                          class="sa-btn sa-btn-outline-sm"
                          (click)="cloneForm.sourceCompanyId = sp.companyId"
                        >
                          اختيار كمصدر نسخ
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

      <!-- TAB 2: Section Types & Section Layouts -->
      @if (activeTab() === 'layouts') {
        <div class="sa-two-col">
          <!-- Section Types -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>🧩 أنواع الأقسام (web_profiles.sections_types)</h3>
            </div>

            <div class="sa-sub-form" style="margin-bottom: 14px;">
              <h4>{{ editingTypeId() ? 'تعديل نوع القسم' : 'إضافة نوع قسم جديد' }}</h4>
              <div class="sa-form-grid">
                <div class="sa-field">
                  <label>مفتاح النوع (type_key) *</label>
                  <input type="text" dir="ltr" class="sa-input" placeholder="e.g. hero / services / faq" [(ngModel)]="typeForm.typeKey" />
                </div>
                <div class="sa-field">
                  <label>الاسم المعروض *</label>
                  <input type="text" class="sa-input" placeholder="مثال: قسم الواجهة Hero" [(ngModel)]="typeForm.displayName" />
                </div>
                <div class="sa-field">
                  <label>الأيقونة (Icon)</label>
                  <input type="text" dir="ltr" class="sa-input" placeholder="layout" [(ngModel)]="typeForm.icon" />
                </div>
                <div class="sa-field">
                  <label>الترتيب (Sort)</label>
                  <input type="number" class="sa-input" [(ngModel)]="typeForm.sortOrder" />
                </div>
              </div>
              <div class="sa-card-footer">
                @if (editingTypeId()) {
                  <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resetTypeForm()">إلغاء</button>
                }
                <button type="button" class="sa-btn sa-btn-primary" (click)="saveSectionType()">
                  {{ editingTypeId() ? '💾 تحديث النوع' : '+ إضافة نوع القسم' }}
                </button>
              </div>
            </div>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>الترتيب</th>
                    <th>المفتاح (type_key)</th>
                    <th>الاسم</th>
                    <th>التخطيطات</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  @for (t of sectionTypes(); track t.id) {
                    <tr>
                      <td>{{ t.sortOrder }}</td>
                      <td><code dir="ltr">{{ t.typeKey }}</code></td>
                      <td><strong>{{ t.displayName }}</strong></td>
                      <td>{{ t.layoutsCount }} تخطيط</td>
                      <td>
                        <button type="button" class="sa-btn sa-btn-outline-sm" (click)="editSectionType(t)">
                          ✏️ تعديل
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Section Layouts -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>📐 تخطيطات الأقسام (web_profiles.sections_layouts)</h3>
            </div>

            <div class="sa-sub-form" style="margin-bottom: 14px;">
              <h4>{{ editingLayoutId() ? 'تعديل تخطيط القسم' : 'إضافة تخطيط قسم جديد (Angular Layout)' }}</h4>
              <div class="sa-form-grid">
                <div class="sa-field">
                  <label>نوع القسم التابع له *</label>
                  <select class="sa-select" [(ngModel)]="layoutForm.sectionTypeId">
                    @for (t of sectionTypes(); track t.id) {
                      <option [ngValue]="t.id">{{ t.displayName }} ({{ t.typeKey }})</option>
                    }
                  </select>
                </div>
                <div class="sa-field">
                  <label>مفتاح التخطيط (layout_key) *</label>
                  <input type="text" dir="ltr" class="sa-input" placeholder="e.g. hero-builtup-v1" [(ngModel)]="layoutForm.layoutKey" />
                </div>
                <div class="sa-field">
                  <label>الاسم المعروض للتخطيط *</label>
                  <input type="text" class="sa-input" placeholder="مثال: Hero Builtup Modern" [(ngModel)]="layoutForm.displayName" />
                </div>
                <div class="sa-field">
                  <label>اسم الكومبوننت في الأنجولار (component_name) *</label>
                  <input type="text" dir="ltr" class="sa-input" placeholder="e.g. HeroBuiltupComponent" [(ngModel)]="layoutForm.componentName" />
                </div>
                <div class="sa-field full-width">
                  <label>رابط صورة المعاينة (preview_image)</label>
                  <input type="text" dir="ltr" class="sa-input" placeholder="/assets/builtup/hero-bg.jpg" [(ngModel)]="layoutForm.previewImage" />
                </div>
                <div class="sa-field full-width">
                  <label>الإعدادات الافتراضية (default_config_json)</label>
                  <textarea rows="2" dir="ltr" class="sa-input" [(ngModel)]="layoutForm.defaultConfigJson"></textarea>
                </div>
              </div>
              <div class="sa-card-footer">
                @if (editingLayoutId()) {
                  <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resetLayoutForm()">إلغاء</button>
                }
                <button type="button" class="sa-btn sa-btn-primary" (click)="saveSectionLayout()">
                  {{ editingLayoutId() ? '💾 تحديث التخطيط' : '+ تسجيل التخطيط في النظام' }}
                </button>
              </div>
            </div>

            <div class="sa-table-wrap" style="max-height: 440px; overflow-y: auto;">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>النوع</th>
                    <th>الاسم والمفتاح</th>
                    <th>Angular Component</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  @for (l of sectionLayouts(); track l.id) {
                    <tr>
                      <td><span class="sa-badge-green">{{ l.sectionTypeKey }}</span></td>
                      <td>
                        <strong>{{ l.displayName }}</strong>
                        <div class="sa-sub-text" dir="ltr">{{ l.layoutKey }}</div>
                      </td>
                      <td><code dir="ltr">{{ l.componentName }}</code></td>
                      <td>
                        <button type="button" class="sa-btn sa-btn-outline-sm" (click)="editSectionLayout(l)">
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

      <!-- TAB 3: Master Color Palettes -->
      @if (activeTab() === 'palettes') {
        <div class="sa-two-col">
          <!-- Palette Editor -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>{{ editingPaletteId() ? 'تعديل باليت الألوان' : 'إضافة باليت ألوان رئيسي جديد' }}</h3>
              @if (editingPaletteId()) {
                <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resetPaletteForm()">
                  + باليت جديد
                </button>
              }
            </div>

            <div class="sa-form-grid">
              <div class="sa-field">
                <label>المعرف البرمجي (name) *</label>
                <input type="text" dir="ltr" class="sa-input" placeholder="e.g. royal-gold" [(ngModel)]="paletteForm.name" />
              </div>
              <div class="sa-field">
                <label>الاسم بالعربية *</label>
                <input type="text" class="sa-input" placeholder="مثال: الذهبي الملكي" [(ngModel)]="paletteForm.displayNameAr" />
              </div>
              <div class="sa-field">
                <label>الاسم بالإنجليزية *</label>
                <input type="text" dir="ltr" class="sa-input" placeholder="Royal Gold" [(ngModel)]="paletteForm.displayNameEn" />
              </div>
              <div class="sa-field">
                <label>التصنيف (Category)</label>
                <input type="text" dir="ltr" class="sa-input" placeholder="corporate / luxury / modern" [(ngModel)]="paletteForm.category" />
              </div>
              <div class="sa-field full-width">
                <label>مصفوفة ألوان المعاينة السريعة (preview_swatches JSON)</label>
                <input type="text" dir="ltr" class="sa-input" [(ngModel)]="paletteForm.previewSwatches" />
              </div>
              <div class="sa-field full-width">
                <label>كائن متغيرات الألوان الكامل (palette_json JSON) *</label>
                <textarea rows="6" dir="ltr" class="sa-input" style="font-family: monospace;" [(ngModel)]="paletteForm.paletteJson"></textarea>
              </div>
            </div>

            <div class="sa-card-footer">
              <button type="button" class="sa-btn sa-btn-primary" (click)="saveMasterPalette()">
                {{ editingPaletteId() ? '💾 تحديث باليت الألوان' : '+ حفظ باليت الألوان في القاعدة' }}
              </button>
            </div>
          </div>

          <!-- Palettes List -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>🎨 باليتات الألوان الرئيسية المتاحة ({{ palettes().length }})</h3>
            </div>

            <div class="sa-palettes-grid">
              @for (pal of palettes(); track pal.id) {
                <div class="sa-palette-card">
                  <div class="sa-palette-top">
                    <div>
                      <strong>{{ pal.displayNameAr || pal.name }}</strong>
                      <div class="sa-sub-text">{{ pal.displayNameEn }} • [{{ pal.category }}]</div>
                    </div>
                    <button type="button" class="sa-btn sa-btn-outline-sm" (click)="editPalette(pal)">
                      ✏️ تعديل
                    </button>
                  </div>
                  <div class="sa-swatches-row">
                    @for (hex of extractSwatches(pal); track hex) {
                      <span class="sa-swatch" [style.background]="hex" [title]="hex"></span>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .sa-page { padding: 20px; color: var(--text-primary, #f1f5f9); }
    .sa-page-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      flex-wrap: wrap; gap: 14px; margin-bottom: 16px;
    }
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
    .sa-card-header h3 { margin: 0; font-size: 1.05rem; }
    .sa-card-footer { margin-top: 16px; display: flex; justify-content: flex-end; gap: 10px; }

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
    .sa-hint { font-size: 0.78rem; color: #94a3b8; }

    .sa-sub-form {
      padding: 14px; border-radius: 12px;
      background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(148, 163, 184, 0.18);
    }
    .sa-sub-form h4 { margin: 0 0 10px 0; font-size: 0.9rem; color: #a5b4fc; }

    .sa-table-wrap { overflow-x: auto; }
    .sa-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    .sa-table th, .sa-table td {
      padding: 10px 12px; text-align: right;
      border-bottom: 1px solid rgba(148, 163, 184, 0.15);
    }
    .sa-table th { color: #94a3b8; font-weight: 700; background: rgba(30, 41, 59, 0.4); }
    .sa-sub-text { font-size: 0.75rem; color: #94a3b8; }

    .sa-badge-green {
      padding: 3px 8px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(16, 185, 129, 0.2); color: #34d399;
    }
    .sa-btn {
      padding: 9px 15px; border-radius: 9px; font-size: 0.84rem; font-weight: 700;
      cursor: pointer; border: none; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
    }
    .sa-btn-primary { background: linear-gradient(135deg, #6366f1, #4f46e5); color: #fff; }
    .sa-btn-launch { background: linear-gradient(135deg, #10b981, #059669); color: #fff; padding: 11px 20px; }
    .sa-btn-outline-sm {
      padding: 6px 10px; border-radius: 8px; font-size: 0.76rem; font-weight: 600;
      background: rgba(255, 255, 255, 0.06); color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.28); cursor: pointer;
    }

    .sa-clone-result {
      margin-top: 16px; padding: 14px; border-radius: 12px;
      background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.35);
      color: #d1fae5; font-size: 0.86rem;
    }
    .sa-clone-stats {
      display: flex; flex-wrap: wrap; gap: 16px; margin-top: 8px; font-size: 0.82rem;
    }

    .sa-palettes-grid { display: flex; flex-direction: column; gap: 12px; }
    .sa-palette-card {
      padding: 14px; border-radius: 12px;
      background: rgba(30, 41, 59, 0.65); border: 1px solid rgba(148, 163, 184, 0.2);
    }
    .sa-palette-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .sa-swatches-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .sa-swatch {
      width: 34px; height: 24px; border-radius: 6px;
      border: 1px solid rgba(255, 255, 255, 0.25); display: inline-block;
    }
  `]
})
export class TemplatesStudioComponent implements OnInit {
  readonly sa = inject(SuperAdminService);

  activeTab = signal<'cloner' | 'layouts' | 'palettes'>('cloner');

  sourceProfiles = signal<TemplateSourceProfileDto[]>([]);
  sectionTypes = signal<SectionTypeDto[]>([]);
  sectionLayouts = signal<SectionLayoutDto[]>([]);
  palettes = signal<ColorPaletteDto[]>([]);

  cloning = signal<boolean>(false);
  cloneResult = signal<CloneWebProfileResultDto | null>(null);
  cloneForm: CloneWebProfileRequestDto = {
    sourceCompanyId: '0f01cf6d-f844-4156-8901-edb658f9e501',
    targetCompanyId: '',
    overwriteExisting: true,
    masterColorPaletteId: null,
  };

  editingTypeId = signal<string | null>(null);
  typeForm: SaveSectionTypeDto = {
    typeKey: '',
    displayName: '',
    icon: 'layout',
    sortOrder: 1,
    isActive: true,
  };

  editingLayoutId = signal<string | null>(null);
  layoutForm: SaveSectionLayoutDto = {
    sectionTypeId: '',
    layoutKey: '',
    displayName: '',
    componentName: '',
    previewImage: '',
    defaultConfigJson: '{}',
    sortOrder: 1,
    isActive: true,
  };

  editingPaletteId = signal<string | null>(null);
  paletteForm: SaveMasterPaletteDto = {
    name: '',
    displayNameAr: '',
    displayNameEn: '',
    category: 'corporate',
    isDarkAllowed: true,
    sortOrder: 1,
    previewSwatches: '["#0F172A","#1E293B","#F59E0B","#10B981","#F8FAFC"]',
    paletteJson: JSON.stringify(
      {
        primary: '#F59E0B',
        secondary: '#1E293B',
        accent: '#10B981',
        background: '#0F172A',
        surface: '#1E293B',
        textPrimary: '#F8FAFC',
        textSecondary: '#94A3B8',
      },
      null,
      2
    ),
    isActive: true,
  };

  ngOnInit(): void {
    this.sa.loadCompanies().subscribe((res) => {
      const list = res?.data ?? [];
      const nonSource = list.find((c) => !c.isTemplateSource) || list[0];
      if (nonSource && !this.cloneForm.targetCompanyId) {
        this.cloneForm.targetCompanyId = nonSource.id;
      }
    });
    this.loadAllStudioData();
  }

  loadAllStudioData(): void {
    this.sa.getSourceProfiles().subscribe((res) => {
      const list = res?.data ?? [];
      this.sourceProfiles.set(list);
      if (list.length > 0 && !this.cloneForm.sourceCompanyId) {
        this.cloneForm.sourceCompanyId = list[0].companyId;
      }
    });

    this.sa.getSectionTypes().subscribe((res) => {
      const types = res?.data ?? [];
      this.sectionTypes.set(types);
      if (types.length > 0 && !this.layoutForm.sectionTypeId) {
        this.layoutForm.sectionTypeId = types[0].id;
      }
    });

    this.sa.getSectionLayouts().subscribe((res) => {
      this.sectionLayouts.set(res?.data ?? []);
    });

    this.sa.getMasterPalettes().subscribe((res) => {
      this.palettes.set(res?.data ?? []);
    });
  }

  executeClone(): void {
    if (!this.cloneForm.sourceCompanyId || !this.cloneForm.targetCompanyId) {
      this.sa.notify('يرجى اختيار الشركة المصدر والشركة المستهدفة', 'warning');
      return;
    }
    this.cloning.set(true);
    this.cloneResult.set(null);
    this.sa.cloneWebProfile(this.cloneForm).subscribe({
      next: (res) => {
        this.cloning.set(false);
        if (res?.data) {
          this.cloneResult.set(res.data);
          this.sa.notify(res.data.message || 'تم نسخ قالب الموقع بنجاح!', 'success');
          this.loadAllStudioData();
          this.sa.loadCompanies().subscribe();
        }
      },
      error: (err) => {
        this.cloning.set(false);
        this.sa.notify(err?.error?.message || 'تعذر نسخ قالب الموقع', 'error');
      },
    });
  }

  // Section Types
  resetTypeForm(): void {
    this.editingTypeId.set(null);
    this.typeForm = {
      typeKey: '',
      displayName: '',
      icon: 'layout',
      sortOrder: this.sectionTypes().length + 1,
      isActive: true,
    };
  }

  editSectionType(t: SectionTypeDto): void {
    this.editingTypeId.set(t.id);
    this.typeForm = {
      typeKey: t.typeKey,
      displayName: t.displayName,
      icon: t.icon,
      sortOrder: t.sortOrder,
      isActive: t.isActive,
    };
  }

  saveSectionType(): void {
    if (!this.typeForm.typeKey.trim() || !this.typeForm.displayName.trim()) return;
    const id = this.editingTypeId();
    const obs = id
      ? this.sa.updateSectionType(id, this.typeForm)
      : this.sa.createSectionType(this.typeForm);

    obs.subscribe({
      next: () => {
        this.sa.notify('تم حفظ نوع القسم بنجاح', 'success');
        this.resetTypeForm();
        this.loadAllStudioData();
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ نوع القسم', 'error'),
    });
  }

  // Section Layouts
  resetLayoutForm(): void {
    this.editingLayoutId.set(null);
    this.layoutForm = {
      sectionTypeId: this.sectionTypes()[0]?.id ?? '',
      layoutKey: '',
      displayName: '',
      componentName: '',
      previewImage: '',
      defaultConfigJson: '{}',
      sortOrder: this.sectionLayouts().length + 1,
      isActive: true,
    };
  }

  editSectionLayout(l: SectionLayoutDto): void {
    this.editingLayoutId.set(l.id);
    this.layoutForm = {
      sectionTypeId: l.sectionTypeId,
      layoutKey: l.layoutKey,
      displayName: l.displayName,
      componentName: l.componentName,
      previewImage: l.previewImage,
      defaultConfigJson: l.defaultConfigJson || '{}',
      sortOrder: l.sortOrder,
      isActive: l.isActive,
    };
  }

  saveSectionLayout(): void {
    if (
      !this.layoutForm.sectionTypeId ||
      !this.layoutForm.layoutKey.trim() ||
      !this.layoutForm.componentName.trim()
    ) {
      this.sa.notify('يرجى إدخال نوع القسم ومفتاح التخطيط واسم الكومبوننت', 'warning');
      return;
    }
    const id = this.editingLayoutId();
    const obs = id
      ? this.sa.updateSectionLayout(id, this.layoutForm)
      : this.sa.createSectionLayout(this.layoutForm);

    obs.subscribe({
      next: () => {
        this.sa.notify('تم حفظ تخطيط القسم بنجاح', 'success');
        this.resetLayoutForm();
        this.loadAllStudioData();
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ التخطيط', 'error'),
    });
  }

  // Master Color Palettes
  resetPaletteForm(): void {
    this.editingPaletteId.set(null);
    this.paletteForm = {
      name: '',
      displayNameAr: '',
      displayNameEn: '',
      category: 'corporate',
      isDarkAllowed: true,
      sortOrder: this.palettes().length + 1,
      previewSwatches: '["#0F172A","#1E293B","#F59E0B","#10B981","#F8FAFC"]',
      paletteJson: JSON.stringify(
        {
          primary: '#F59E0B',
          secondary: '#1E293B',
          accent: '#10B981',
          background: '#0F172A',
          surface: '#1E293B',
          textPrimary: '#F8FAFC',
          textSecondary: '#94A3B8',
        },
        null,
        2
      ),
      isActive: true,
    };
  }

  editPalette(pal: ColorPaletteDto): void {
    this.editingPaletteId.set(pal.id);
    this.paletteForm = {
      name: pal.name,
      displayNameAr: pal.displayNameAr,
      displayNameEn: pal.displayNameEn,
      category: pal.category,
      isDarkAllowed: pal.isDarkAllowed,
      sortOrder: pal.sortOrder,
      previewSwatches:
        typeof pal.previewSwatches === 'string'
          ? pal.previewSwatches
          : JSON.stringify(pal.previewSwatches ?? []),
      paletteJson:
        typeof pal.paletteJson === 'string'
          ? pal.paletteJson
          : JSON.stringify(pal.paletteJson ?? {}, null, 2),
      isActive: true,
    };
  }

  saveMasterPalette(): void {
    if (!this.paletteForm.name.trim() || !this.paletteForm.displayNameAr.trim()) {
      this.sa.notify('يرجى إدخال اسم الباليت', 'warning');
      return;
    }
    const id = this.editingPaletteId();
    const obs = id
      ? this.sa.updateMasterPalette(id, this.paletteForm)
      : this.sa.createMasterPalette(this.paletteForm);

    obs.subscribe({
      next: () => {
        this.sa.notify('تم حفظ باليت الألوان بنجاح', 'success');
        this.resetPaletteForm();
        this.loadAllStudioData();
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ باليت الألوان', 'error'),
    });
  }

  extractSwatches(pal: ColorPaletteDto): string[] {
    if (Array.isArray(pal.previewSwatches)) {
      return pal.previewSwatches;
    }
    if (typeof pal.previewSwatches === 'string') {
      try {
        const parsed = JSON.parse(pal.previewSwatches);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // ignore
      }
    }
    return ['#6366f1', '#10b981', '#f59e0b', '#0f172a'];
  }
}
