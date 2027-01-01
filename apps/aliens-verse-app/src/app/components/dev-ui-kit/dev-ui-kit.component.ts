import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  BadgeComponent,
  ButtonComponent,
  CardComponent,
  CommandItem,
  CommandPaletteComponent,
  DatePickerComponent,
  DateRangeValue,
  DrawerComponent,
  EmptyStateComponent,
  ErpValidators,
  FieldInfoComponent,
  FileUploadComponent,
  InputComponent,
  LocaleDatePipe,
  LocaleNumberPipe,
  ModalComponent,
  MultiSelectComponent,
  SelectComponent,
  SelectOption,
  SkeletonComponent,
  TableColumn,
  TableComponent,
  TableSortEvent,
  ThemeService,
  ToggleComponent,
  UnsavedChangesService,
  WorkspaceBranchOption,
  WorkspaceLanguageOption,
  WorkspaceStoreOption,
  WorkspaceSwitchPayload,
  WorkspaceSwitcherModalComponent,
} from '@aliens-verse/ui';

interface RawInvoiceRow {
  id: string;
  invoiceNo: string;
  customerEn: string;
  customerAr: string;
  status: 'paid' | 'pending' | 'overdue';
  amount: number;
  date: string;
}

interface InvoiceRow extends RawInvoiceRow {
  [key: string]: unknown;
  customer: string;
}

@Component({
  selector: 'av-dev-ui-kit',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ButtonComponent,
    BadgeComponent,
    InputComponent,
    SelectComponent,
    MultiSelectComponent,
    ToggleComponent,
    DatePickerComponent,
    FileUploadComponent,
    CardComponent,
    FieldInfoComponent,
    EmptyStateComponent,
    SkeletonComponent,
    ModalComponent,
    DrawerComponent,
    TableComponent,
    CommandPaletteComponent,
    WorkspaceSwitcherModalComponent,
    LocaleDatePipe,
    LocaleNumberPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="showcase-page" [attr.dir]="isRtl() ? 'rtl' : 'ltr'">
      <!-- Sticky Dev Header -->
      <header class="showcase-header">
        <div class="showcase-header__title-wrap">
          <h1 class="showcase-title">
            {{ isRtl() ? 'معرض مكونات نظام التصميم' : 'ESS-9 UI Kit — Live Showcase' }}
          </h1>
          <ui-badge variant="info" [dot]="true">
            {{ isRtl() ? '١٧ مكون' : '17 Components' }}
          </ui-badge>
          @if (unsavedChanges.hasUnsavedChanges()) {
            <ui-badge variant="warning" [dot]="true">
              {{ isRtl() ? 'تعديلات غير محفوظة' : 'Unsaved Dirty' }}
            </ui-badge>
          }
        </div>

        <div class="showcase-controls">
          <ui-button variant="secondary" size="sm" (click)="toggleTheme()">
            {{ isRtl() ? (isDark() ? 'الوضع الفاتح' : 'الوضع الغامق') : (isDark() ? 'Light 5B' : 'Dark 5A') }}
          </ui-button>

          <ui-button variant="secondary" size="sm" (click)="toggleLocale()">
            {{ isRtl() ? 'التبديل للإنجليزية' : 'عربي (ar-EG)' }}
          </ui-button>

          <ui-button
            [variant]="unsavedChanges.hasUnsavedChanges() ? 'warning' : 'secondary'"
            size="sm"
            (click)="toggleDirtyState()"
          >
            {{
              isRtl()
                ? (unsavedChanges.hasUnsavedChanges() ? 'مسح حالة التعديل' : 'تفعيل تعديلات غير محفوظة')
                : (unsavedChanges.hasUnsavedChanges() ? 'Mark Clean' : 'Mark Form Dirty')
            }}
          </ui-button>
        </div>
      </header>

      <main class="showcase-main">
        <!-- 1. Buttons & Badges -->
        <section class="showcase-section">
          <h2 class="section-heading">
            {{ isRtl() ? '١. الأزرار والشارات' : '1. Buttons & Badges' }}
          </h2>
          <ui-card>
            <div class="row-wrap">
              <ui-button variant="primary">
                {{ isRtl() ? 'زر أساسي مشطوف' : 'Primary Chamfer' }}
              </ui-button>
              <ui-button variant="secondary">
                {{ isRtl() ? 'زر ثانوي' : 'Secondary' }}
              </ui-button>
              <ui-button variant="warning">
                {{ isRtl() ? 'تحذير مشطوف' : 'Warning Chamfer' }}
              </ui-button>
              <ui-button variant="danger">
                {{ isRtl() ? 'حذف نهائي' : 'Danger' }}
              </ui-button>
              <ui-button variant="ghost">
                {{ isRtl() ? 'إجراء شفاف' : 'Ghost' }}
              </ui-button>
              <ui-button
                variant="icon"
                [ariaLabel]="isRtl() ? 'فتح البحث السريع' : 'Search action'"
                (click)="commandPaletteOpen.set(true)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </ui-button>
              <ui-button variant="primary" [loading]="true">
                {{ isRtl() ? 'جاري الحفظ...' : 'Saving...' }}
              </ui-button>
              <ui-button variant="primary" [disabled]="true">
                {{ isRtl() ? 'غير مفعل' : 'Disabled' }}
              </ui-button>
            </div>

            <div class="divider"></div>

            <div class="row-wrap">
              <ui-badge variant="success" [dot]="true">{{ isRtl() ? 'مدفوعة' : 'Paid' }}</ui-badge>
              <ui-badge variant="warning" [dot]="true">{{ isRtl() ? 'قيد الانتظار' : 'Pending' }}</ui-badge>
              <ui-badge variant="danger" [dot]="true">{{ isRtl() ? 'متأخرة' : 'Overdue' }}</ui-badge>
              <ui-badge variant="info" [dot]="true">{{ isRtl() ? 'مُزامن' : 'Synced' }}</ui-badge>
              <ui-badge variant="neutral">{{ isRtl() ? 'مسودة' : 'Draft' }}</ui-badge>
            </div>
          </ui-card>
        </section>

        <!-- 2. Reactive Form -->
        <section class="showcase-section">
          <h2 class="section-heading">
            {{ isRtl() ? '٢. حقول النماذج التفاعلية' : '2. Reactive Form Primitives (Zoneless CVA)' }}
          </h2>
          <ui-card>
            <form [formGroup]="demoForm" class="form-grid" (ngSubmit)="onFormSubmit()">
              <ui-input
                formControlName="customerName"
                [label]="isRtl() ? 'اسم العميل' : 'Customer Name'"
                [placeholder]="isRtl() ? 'اكتب اسم العميل' : 'Enter customer name'"
                [locale]="activeLocale()"
                [required]="true"
                [hint]="isRtl() ? 'حقل مطلوب — اضغط «تحقق من الحقول» لاختبار حالة الخطأ.' : 'Required field — click Mark All Touched to verify error border.'"
              >
                <ui-field-info
                  uiFieldInfo
                  [locale]="activeLocale()"
                  [title]="isRtl() ? 'اسم العميل' : 'Customer Name'"
                  [content]="isRtl() ? 'الاسم القانوني للشركة أو الفرد كما يظهر في الفاتورة الضريبية.' : 'Legal company or individual name printed on tax invoices.'"
                />
              </ui-input>

              <ui-input
                formControlName="workEmail"
                type="email"
                [label]="isRtl() ? 'البريد الإلكتروني للعمل' : 'Work Email'"
                placeholder="finance@company.com"
                [locale]="activeLocale()"
                [required]="true"
                [hint]="isRtl() ? 'يتحقق تلقائياً بصيغة البريد الإلكتروني.' : 'Validated automatically via ErpValidators.email().'"
              />

              <ui-input
                formControlName="phone"
                type="tel"
                [label]="isRtl() ? 'رقم الموبايل' : 'Phone'"
                placeholder="+201121225377"
                [locale]="activeLocale()"
                [required]="true"
                [hint]="isRtl() ? 'جرب تكتب أرقام عربية زي +٢٠١١٠١٢٣ وهتتحول تلقائياً.' : 'Try typing Eastern Arabic digits: +٢٠١١٠١٢٣'"
              />

              <ui-input
                formControlName="password"
                type="password"
                [label]="isRtl() ? 'كلمة المرور' : 'Password'"
                placeholder="••••••••"
                [locale]="activeLocale()"
                [required]="true"
              />

              <ui-input
                formControlName="invoiceAmount"
                type="number"
                [allowZero]="false"
                [allowNegative]="false"
                [maxDecimals]="2"
                [locale]="activeLocale()"
                [label]="isRtl() ? 'قيمة الفاتورة (رقم موجب، حد أقصى رقمين عشريين)' : 'Invoice Amount (> 0, max 2 decimals)'"
                placeholder="1250.50"
                [required]="true"
                [hint]="isRtl() ? 'لا يقبل الصفر أو الأرقام السالبة — جرّب كتابة ٠ أو -٥.' : 'Rejects zero & negatives — try typing 0 or -5.'"
              />

              <ui-input
                formControlName="quantity"
                type="number"
                [allowZero]="false"
                [allowNegative]="false"
                [allowDecimal]="false"
                [maxDigits]="3"
                [locale]="activeLocale()"
                [label]="isRtl() ? 'الكمية (أعداد صحيحة، بحد أقصى ٣ أرقام)' : 'Quantity (Integer > 0, max 3 digits)'"
                placeholder="25"
                [required]="true"
                [hint]="isRtl() ? 'يمنع الكسور العشرية وأكثر من ٣ أرقام.' : 'Blocks decimals and more than 3 digits.'"
              />

              <ui-date-picker
                formControlName="invoiceDate"
                mode="date"
                [label]="isRtl() ? 'تاريخ الفاتورة (تاريخ فقط)' : 'Invoice Date (Date mode)'"
                [locale]="activeLocale()"
                [required]="true"
                [hint]="isRtl() ? 'اكتب مباشرةً (مثل ٢٠/٠٥/٢٠٢٠) أو اضغط أيقونة التقويم.' : 'Type directly (e.g. 20/05/2020) or click the calendar icon.'"
              />

              <ui-date-picker
                formControlName="scheduledAt"
                mode="datetime"
                [label]="isRtl() ? 'موعد التسليم (تاريخ + وقت)' : 'Scheduled Delivery (Date & Time)'"
                [locale]="activeLocale()"
                [required]="true"
                [hint]="isRtl() ? 'يحفظ بصيغة ISO-8601 ويُعرض بالأرقام العربية.' : 'Emits ISO-8601 YYYY-MM-DDTHH:mm for backend APIs.'"
              />

              <ui-date-picker
                formControlName="shiftTime"
                mode="time"
                [label]="isRtl() ? 'وقت الوردية (وقت فقط)' : 'Shift Start Time (Time mode)'"
                [locale]="activeLocale()"
                [required]="true"
              />

              <ui-date-picker
                formControlName="reportPeriod"
                selectionMode="range"
                [disabledDaysOfWeek]="[5]"
                [label]="isRtl() ? 'فترة التقرير (الجمعة معطلة)' : 'Report Period (Fridays disabled)'"
                [locale]="activeLocale()"
                [hint]="isRtl() ? 'اختر تاريخ البداية والنهاية — أيام الجمعة معطلة تلقائياً.' : 'Select start and end dates — Fridays are disabled.'"
              />

              <ui-date-picker
                formControlName="deliveryDates"
                selectionMode="multiple"
                [maxVisibleChips]="2"
                [label]="isRtl() ? 'تواريخ التسليم (اختيار متعدد)' : 'Delivery Dates (Multi-Select)'"
                [locale]="activeLocale()"
                [hint]="isRtl() ? 'مرّر الماوس أو اضغط على +٢ لعرض وإزالة التواريخ المختارة.' : 'Hover or click +2 to inspect and remove selected dates.'"
              />

              <div class="iso-readout form-full">
                <span class="iso-readout__label">
                  {{ isRtl() ? 'القيم المحفوظة في قاعدة البيانات (ISO-8601):' : 'Emitted ISO-8601 DB Values:' }}
                </span>
                <code dir="ltr">
                  date={{ demoForm.controls.invoiceDate.value ?? 'null' }} · datetime={{ demoForm.controls.scheduledAt.value ?? 'null' }} · time={{ demoForm.controls.shiftTime.value ?? 'null' }} · range={{ rangeJson() }} · multiple={{ multipleDatesJson() }}
                </code>
              </div>

              <ui-select
                formControlName="branchId"
                [label]="isRtl() ? 'الفرع' : 'Branch'"
                [options]="branchSelectOptions()"
                [locale]="activeLocale()"
                [required]="true"
                (selectionChange)="onFormBranchChange($event)"
              />

              <ui-select
                formControlName="storeId"
                [label]="isRtl() ? 'المخزن (متفرع من الفرع)' : 'Store (Cascaded)'"
                [options]="formStoreOptions()"
                [locale]="activeLocale()"
                [indented]="true"
                [required]="true"
              />

              <ui-select
                formControlName="languageId"
                [label]="isRtl() ? 'اللغة (٦ لغات مع بحث تلقائي)' : 'Language (6 locales, auto-searchable)'"
                [options]="languageSelectOptions"
                [locale]="activeLocale()"
                [required]="true"
              />

              <ui-multi-select
                formControlName="tags"
                [label]="isRtl() ? 'التصنيفات (ترتيب ذكي + نافذة +٢)' : 'Tags (Smart Sort + +2 Overflow Box)'"
                [options]="tagOptions()"
                [maxVisibleChips]="3"
                [locale]="activeLocale()"
                [placeholder]="isRtl() ? 'اختر التصنيفات...' : 'Select tags...'"
                [hint]="isRtl() ? 'مرّر الماوس أو اضغط على +٢ لعرض القائمة المختارة ومسح العناصر.' : 'Hover or click +2 to inspect all selected items or clear all.'"
              />

              <ui-multi-select
                formControlName="priorityTags"
                [label]="isRtl() ? 'أولويات محددة (بحد أقصى ٣ بدون تحديد الكل)' : 'Priority Tags (Max 3, No Select All)'"
                [options]="tagOptions()"
                [showSelectAll]="false"
                [maxSelections]="3"
                [locale]="activeLocale()"
                [placeholder]="isRtl() ? 'اختر حتى ٣ أولويات...' : 'Pick up to 3 priorities...'"
              />

              <div class="form-toggles">
                <ui-toggle
                  formControlName="autoPost"
                  variant="switch"
                  [label]="isRtl() ? 'ترحيل تلقائي للقيود' : 'Auto-post ledger entry'"
                  [description]="isRtl() ? 'يرحّل القيد المحاسبي فوراً بمجرد تأكيد الفاتورة.' : 'Posts journal entry immediately upon confirmation.'"
                />
                <ui-toggle
                  formControlName="acceptTerms"
                  variant="checkbox"
                  [label]="isRtl() ? 'إرسال الفاتورة بالبريد فوراً' : 'Send instant invoice email'"
                />
              </div>

              <div class="form-full">
                <ui-file-upload
                  formControlName="attachments"
                  [label]="isRtl() ? 'مرفقات الفاتورة' : 'Attachments'"
                  [locale]="activeLocale()"
                  accept="image/*,.pdf"
                  [maxSizeMb]="5"
                  [multiple]="true"
                  [hint]="isRtl() ? 'يدعم صور PNG أو JPG أو ملفات PDF بحد أقصى ٥ ميجابايت.' : 'Supports PNG, JPG, or PDF up to 5 MB.'"
                />
              </div>

              <div class="form-actions form-full">
                <ui-button type="button" variant="secondary" (click)="markAllTouched()">
                  {{ isRtl() ? 'تحقق من الحقول' : 'Mark All Touched' }}
                </ui-button>
                <ui-button type="button" variant="ghost" (click)="resetForm()">
                  {{ isRtl() ? 'إعادة ضبط' : 'Reset' }}
                </ui-button>
                <ui-button type="submit" variant="primary">
                  {{ isRtl() ? 'حفظ والتحقق' : 'Validate Form' }}
                </ui-button>
              </div>
            </form>

            <pre class="state-readout" dir="ltr">{{ formSnapshot() }}</pre>
          </ui-card>
        </section>

        <!-- 3. Surfaces, Data & Feedback -->
        <section class="showcase-section">
          <h2 class="section-heading">
            {{ isRtl() ? '٣. البطاقات والجدول وتنسيق الأرقام' : '3. Surfaces, Table, LocaleNumberPipe & Feedback' }}
          </h2>

          <div class="two-col">
            <ui-card>
              <div class="kpi-label">
                {{ isRtl() ? 'إجمالي المبيعات الشهرية' : 'Gross Revenue (LocaleNumberPipe)' }}
              </div>
              <div class="kpi-value av-num">
                {{ 1428500 | localeNumber: { style: 'currency', currency: 'EGP' } : activeLocale() }}
              </div>
              <div class="kpi-meta">
                {{ isRtl() ? 'نسبة التحصيل:' : 'Collection rate:' }}
                <strong>{{ 0.942 | localeNumber: { style: 'percent', maximumFractionDigits: 1 } : activeLocale() }}</strong>
              </div>
            </ui-card>

            <ui-card variant="danger">
              <div class="kpi-label">
                {{ isRtl() ? 'مستحقات متأخرة (تنبيه خطير)' : 'Danger Card Variant' }}
              </div>
              <div class="kpi-value av-num">
                {{ 42500 | localeNumber: 'decimal' : activeLocale() }}
              </div>
              <div class="kpi-meta">
                {{ isRtl() ? 'فواتير متأخرة عن السداد تتطلب مراجعة سريعة.' : 'Overdue receivables requiring review.' }}
              </div>
            </ui-card>
          </div>

          <ui-card>
            <div class="table-toolbar">
              <div class="row-wrap">
                <ui-button variant="secondary" size="sm" (click)="tableLoading.set(!tableLoading())">
                  {{
                    isRtl()
                      ? (tableLoading() ? 'إيقاف التحميل' : 'عرض هيكل التحميل')
                      : (tableLoading() ? 'Stop Loading' : 'Toggle Loading Skeleton')
                  }}
                </ui-button>
                <ui-button variant="secondary" size="sm" (click)="tableEmpty.set(!tableEmpty())">
                  {{
                    isRtl()
                      ? (tableEmpty() ? 'استرجاع الصفوف' : 'عرض الحالة الفارغة')
                      : (tableEmpty() ? 'Restore Rows' : 'Toggle Empty State')
                  }}
                </ui-button>
              </div>
              @if (lastClickedRow()) {
                <span class="muted-meta">
                  {{ isRtl() ? 'الفاتورة المختارة:' : 'Selected:' }}
                  <span dir="ltr">{{ lastClickedRow() }}</span>
                </span>
              }
            </div>

            <ng-template #cellTpl let-value let-row="row" let-col="column">
              @if (col.key === 'invoiceNo') {
                <span dir="ltr">{{ value }}</span>
              } @else if (col.key === 'date') {
                <span [attr.dir]="isRtl() ? 'rtl' : 'ltr'">{{ value | localeDate: 'date' : activeLocale() }}</span>
              } @else if (col.key === 'amount') {
                <span class="av-num">
                  {{ value | localeNumber: { style: 'currency', currency: 'EGP' } : activeLocale() }}
                </span>
              } @else if (col.key === 'status') {
                <ui-badge
                  [variant]="value === 'paid' ? 'success' : value === 'pending' ? 'warning' : 'danger'"
                  [dot]="true"
                >
                  {{ formatStatus(value) }}
                </ui-badge>
              } @else {
                {{ value }}
              }
            </ng-template>

            <ui-table
              [columns]="tableColumns()"
              [rows]="displayedRows()"
              [loading]="tableLoading()"
              [rowClickable]="true"
              [defaultSort]="'auto'"
              [page]="tablePage()"
              [pageSize]="tablePageSize()"
              [pageSizeOptions]="[3, 5, 10]"
              [locale]="activeLocale()"
              [totalItems]="tableEmpty() ? 0 : sortedRows().length"
              [cellTemplate]="cellTpl"
              [emptyTitle]="isRtl() ? 'لا توجد فواتير حالياً' : 'No invoices yet'"
              [emptyDescription]="isRtl() ? 'ابدأ بإنشاء أول فاتورة أو استرجع البيانات التجريبية.' : 'Create your first invoice or restore sample rows.'"
              [emptyActionLabel]="isRtl() ? 'استرجاع الصفوف' : 'Restore Rows'"
              (sortChange)="onSortChange($event)"
              (pageChange)="tablePage.set($event)"
              (pageSizeChange)="onPageSizeChange($event)"
              (rowClick)="onRowClick($event)"
              (emptyAction)="tableEmpty.set(false)"
            />
          </ui-card>

          <div class="two-col">
            <ui-card>
              <h3 class="sub-heading">
                {{ isRtl() ? 'هياكل التحميل' : 'Skeleton Variants' }}
              </h3>
              <div class="stack-sm">
                <ui-skeleton variant="kpi" [locale]="activeLocale()" />
                <ui-skeleton variant="text" [rows]="3" [locale]="activeLocale()" />
              </div>
            </ui-card>

            <ui-card>
              <h3 class="sub-heading">
                {{ isRtl() ? 'حالة فارغة مستقلة' : 'Standalone Empty State' }}
              </h3>
              <ui-empty-state
                [title]="isRtl() ? 'لا توجد حركات مخزنية' : 'No stock movements'"
                [description]="isRtl() ? 'ابدأ بإضافة أول إذن صرف أو استلام.' : 'Start by recording your first stock transfer.'"
                [actionLabel]="isRtl() ? 'إضافة حركة' : 'Add Movement'"
                (actionClick)="lastOverlayEvent.set(isRtl() ? 'تم الضغط على زر إضافة حركة' : 'EmptyState CTA clicked')"
              />
            </ui-card>
          </div>
        </section>

        <!-- 4. Overlays & Shell Composites -->
        <section class="showcase-section">
          <h2 class="section-heading">
            {{ isRtl() ? '٤. النوافذ المنبثقة ومبدّل مساحة العمل' : '4. Overlays & Shell Composites' }}
          </h2>
          <ui-card>
            <div class="row-wrap">
              <ui-button variant="primary" (click)="workspaceModalOpen.set(true)">
                {{ isRtl() ? 'تبديل الفرع والمخزن واللغة' : 'Open Workspace Switcher Modal' }}
              </ui-button>
              <ui-button variant="secondary" (click)="modalOpen.set(true)">
                {{ isRtl() ? 'فتح نافذة تأكيد' : 'Open Modal' }}
              </ui-button>
              <ui-button variant="secondary" (click)="drawerOpen.set(true)">
                {{ isRtl() ? 'فتح اللوحة الجانبية' : 'Open Drawer' }}
              </ui-button>
              <ui-button variant="secondary" (click)="commandPaletteOpen.set(true)">
                {{ isRtl() ? 'فتح البحث السريع (Ctrl+K)' : 'Open Command Palette (Ctrl+K)' }}
              </ui-button>
            </div>

            <div class="workspace-readout">
              <span>{{ isRtl() ? 'السياق الحالي:' : 'Active Context:' }}</span>
              <strong>{{ activeBranchName() }}</strong>
              <span>/</span>
              <strong>{{ activeStoreName() }}</strong>
              <span>/</span>
              <strong>{{ activeLanguageName() }}</strong>
              @if (lastOverlayEvent()) {
                <span>· {{ isRtl() ? 'آخر إجراء:' : 'Last Event:' }} {{ lastOverlayEvent() }}</span>
              }
            </div>
          </ui-card>
        </section>
      </main>

      <!-- Modal -->
      <ui-modal
        [open]="modalOpen()"
        [locale]="activeLocale()"
        [title]="isRtl() ? 'تأكيد ترحيل القيود' : 'Confirm Posting'"
        [subtitle]="isRtl() ? 'ترحيل القيود المحاسبية يغلق الفترة المحاسبية المختارة.' : 'Posted journal entries lock the accounting period.'"
        size="sm"
        (closed)="modalOpen.set(false)"
      >
        <p style="margin: 0;">
          {{
            isRtl()
              ? 'هل أنت متأكد من ترحيل ٣ فواتير مسودة محددة الآن؟'
              : 'Are you sure you want to post 3 selected draft invoices?'
          }}
        </p>
        <ng-container uiModalFooter>
          <ui-button variant="secondary" (click)="modalOpen.set(false)">
            {{ isRtl() ? 'إلغاء' : 'Cancel' }}
          </ui-button>
          <ui-button variant="primary" (click)="confirmModal()">
            {{ isRtl() ? 'ترحيل القيود' : 'Post Entries' }}
          </ui-button>
        </ng-container>
      </ui-modal>

      <!-- Drawer -->
      <ui-drawer
        [open]="drawerOpen()"
        [locale]="activeLocale()"
        [title]="isRtl() ? 'فاتورة #INV-2026-0041' : 'Invoice #INV-2026-0041'"
        [subtitle]="isRtl() ? 'العميل: شركة الدلتا للخدمات اللوجستية' : 'Customer: Delta Logistics LLC'"
        [badge]="isRtl() ? 'مدفوعة' : 'Paid'"
        (closed)="drawerOpen.set(false)"
      >
        <p style="margin: 0 0 12px;">
          {{
            isRtl()
              ? 'لوحة جانبية متجاوبة تدعم الاتجاه العربي والإنجليزي تلقائياً.'
              : 'Slide-over inspector supporting logical RTL/LTR edges.'
          }}
        </p>
        <ui-skeleton variant="text" [rows]="4" />
        <ng-container uiDrawerFooter>
          <ui-button variant="secondary" (click)="drawerOpen.set(false)">
            {{ isRtl() ? 'إغلاق' : 'Close' }}
          </ui-button>
        </ng-container>
      </ui-drawer>

      <!-- Command Palette -->
      <ui-command-palette
        [open]="commandPaletteOpen()"
        [items]="commandItems()"
        [placeholder]="isRtl() ? 'ابحث عن شاشة أو إجراء سريع...' : 'Jump to screen or action...'"
        [emptyText]="isRtl() ? 'لا توجد نتائج مطابقة' : 'No matching results'"
        [cancelLabel]="isRtl() ? 'إلغاء' : 'Cancel'"
        (openChange)="commandPaletteOpen.set($event)"
        (selectItem)="onCommandSelected($event)"
      />

      <!-- Atomic Workspace Switcher Modal -->
      <ui-workspace-switcher-modal
        [open]="workspaceModalOpen()"
        [branches]="workspaceBranches()"
        [stores]="workspaceStores()"
        [languages]="workspaceLanguages"
        [selectedBranchId]="activeBranchId()"
        [selectedStoreId]="activeStoreId()"
        [selectedLanguageId]="activeLanguageId()"
        [hasUnsavedChanges]="unsavedChanges.hasUnsavedChanges()"
        [locale]="activeLocale()"
        [title]="isRtl() ? 'الفرع والمخزن واللغة' : 'Branch, Store & Language'"
        [subtitle]="isRtl() ? 'غيّر الفرع والمخزن ولغة الواجهة في خطوة واحدة.' : 'Switch your active branch, store, and interface language in one step.'"
        [branchLabel]="isRtl() ? 'الفرع' : 'Branch'"
        [storeLabel]="isRtl() ? 'المخزن' : 'Store'"
        [languageLabel]="isRtl() ? 'اللغة' : 'Language'"
        [unsavedWarning]="isRtl() ? 'عندك تعديلات لسه متحفظتش. لو غيرت مساحة العمل هتروح عليك.' : 'You have unsaved changes. Switching workspace will discard them.'"
        [cancelLabel]="isRtl() ? 'إلغاء' : 'Cancel'"
        [saveLabel]="isRtl() ? 'حفظ وتبديل' : 'Save & Switch'"
        [discardLabel]="isRtl() ? 'تجاهل التعديلات وتبديل' : 'Discard & Switch'"
        [searchPlaceholder]="isRtl() ? 'ابحث...' : 'Search...'"
        (apply)="onWorkspaceApply($event)"
        (closed)="onWorkspaceCancel()"
      />
    </div>
  `,
  styles: [
    `
      .showcase-page {
        min-height: 100vh;
        background: var(--surface-page);
        color: var(--text-primary);
        font-family: var(--font-sans);
      }

      .showcase-page[dir='rtl'] {
        font-family: var(--font-arabic);
      }

      .showcase-header {
        position: sticky;
        top: 0;
        z-index: 30;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 24px;
        background: var(--surface-card);
        border-bottom: 1px solid var(--border-subtle);
      }

      .showcase-header__title-wrap {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
      }

      .showcase-title {
        margin: 0;
        font-family: inherit;
        font-size: 18px;
        font-weight: 700;
      }

      .showcase-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .showcase-main {
        max-width: 1200px;
        margin: 0 auto;
        padding: 24px 20px 64px;
        display: flex;
        flex-direction: column;
        gap: 28px;
      }

      .showcase-section {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .section-heading {
        margin: 0;
        font-family: inherit;
        font-size: 15px;
        font-weight: 600;
        color: var(--text-secondary);
      }

      .sub-heading {
        margin: 0 0 12px;
        font-size: 14px;
        font-weight: 600;
      }

      .row-wrap {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
      }

      .divider {
        height: 1px;
        background: var(--border-subtle);
        margin: 16px 0;
      }

      .form-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .form-toggles {
        grid-column: 1 / -1;
        display: flex;
        flex-wrap: wrap;
        gap: 20px;
        padding-top: 4px;
      }

      .form-full {
        grid-column: 1 / -1;
      }

      .form-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 10px;
      }

      .state-readout {
        margin: 16px 0 0;
        padding: 12px;
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
        border: 1px solid var(--border-subtle);
        font-family: var(--font-mono);
        font-size: 12px;
        color: var(--text-secondary);
        overflow-x: auto;
      }

      .two-col {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .kpi-label {
        font-size: 12.5px;
        color: var(--text-secondary);
      }

      .kpi-value {
        margin: 6px 0;
        font-size: 26px;
        font-weight: 700;
      }

      .kpi-meta {
        font-size: 12.5px;
        color: var(--text-muted);
      }

      .table-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
      }

      .muted-meta {
        font-size: 12px;
        color: var(--text-muted);
      }

      .stack-sm {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .workspace-readout {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 14px;
        padding: 10px 12px;
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
        border: 1px solid var(--border-subtle);
        font-size: 12.5px;
        color: var(--text-secondary);
        overflow-x: auto;
      }

      .iso-readout {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 4px;
        padding: 10px 12px;
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
        border: 1px solid var(--border-subtle);
        font-size: 12px;
        color: var(--text-secondary);
      }

      .iso-readout code {
        font-family: var(--font-mono);
        color: var(--brand-primary);
        font-size: 12px;
        word-break: break-all;
      }

      @media (max-width: 768px) {
        .showcase-header {
          padding: 12px 16px;
        }
        .showcase-main {
          padding: 16px 12px 48px;
        }
        .form-grid,
        .two-col {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class DevUiKitComponent {
  readonly themeService = inject(ThemeService);
  readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly isDark = computed(() => this.themeService.currentTheme() === 'dark');
  readonly activeLocale = signal<'en-US' | 'ar-EG'>('en-US');
  readonly isRtl = computed(() => this.activeLocale() === 'ar-EG');

  // Overlay states
  readonly modalOpen = signal(false);
  readonly drawerOpen = signal(false);
  readonly commandPaletteOpen = signal(false);
  readonly workspaceModalOpen = signal(false);
  readonly lastOverlayEvent = signal<string>('');

  // Localized Branches & Stores
  readonly workspaceBranches = computed<WorkspaceBranchOption[]>(() =>
    this.isRtl()
      ? [
          { id: 'b-cairo', name: 'المقر الرئيسي — القاهرة' },
          { id: 'b-alex', name: 'فرع الإسكندرية' },
          { id: 'b-riyadh', name: 'الفرع الإقليمي — الرياض' },
        ]
      : [
          { id: 'b-cairo', name: 'Cairo HQ' },
          { id: 'b-alex', name: 'Alexandria Branch' },
          { id: 'b-riyadh', name: 'Riyadh Regional' },
        ],
  );

  readonly workspaceStores = computed<WorkspaceStoreOption[]>(() =>
    this.isRtl()
      ? [
          { id: 's-cairo-main', name: 'مخزن القاهرة الرئيسي', branchId: 'b-cairo' },
          { id: 's-cairo-pos', name: 'متجر المعادي للتجزئة', branchId: 'b-cairo' },
          { id: 's-alex-port', name: 'مستودع ميناء الإسكندرية', branchId: 'b-alex' },
          { id: 's-riyadh-1', name: 'مركز شمال الرياض', branchId: 'b-riyadh' },
        ]
      : [
          { id: 's-cairo-main', name: 'Cairo Main Warehouse', branchId: 'b-cairo' },
          { id: 's-cairo-pos', name: 'Maadi Retail Store', branchId: 'b-cairo' },
          { id: 's-alex-port', name: 'Alexandria Port Depot', branchId: 'b-alex' },
          { id: 's-riyadh-1', name: 'Riyadh North Hub', branchId: 'b-riyadh' },
        ],
  );

  readonly workspaceLanguages: WorkspaceLanguageOption[] = [
    { id: 'l-en', name: 'English (US)', code: 'en-US' },
    { id: 'l-ar', name: 'العربية (مصر)', code: 'ar-EG' },
    { id: 'l-ar-sa', name: 'العربية (السعودية)', code: 'ar-SA' },
    { id: 'l-fr', name: 'Français', code: 'fr-FR' },
    { id: 'l-de', name: 'Deutsch', code: 'de-DE' },
    { id: 'l-tr', name: 'Türkçe', code: 'tr-TR' },
  ];

  readonly activeBranchId = signal<string>('b-cairo');
  readonly activeStoreId = signal<string>('s-cairo-main');
  readonly activeLanguageId = signal<string>('l-en');

  readonly activeBranchName = computed(
    () => this.workspaceBranches().find((b) => b.id === this.activeBranchId())?.name ?? '',
  );
  readonly activeStoreName = computed(
    () => this.workspaceStores().find((s) => s.id === this.activeStoreId())?.name ?? '',
  );
  readonly activeLanguageName = computed(
    () => this.workspaceLanguages.find((l) => l.id === this.activeLanguageId())?.name ?? '',
  );

  // Form options
  readonly branchSelectOptions = computed<SelectOption<string>[]>(() =>
    this.workspaceBranches().map((b) => ({ value: b.id, label: b.name })),
  );

  readonly languageSelectOptions: SelectOption<string>[] = this.workspaceLanguages.map((l) => ({
    value: l.id,
    label: l.name,
    sublabel: l.code,
  }));

  readonly tagOptions = computed<SelectOption<string>[]>(() =>
    this.isRtl()
      ? [
          { value: 'vip', label: 'VIP عميل مميز' },
          { value: 'tax-exempt', label: 'معفى ضريبياً' },
          { value: 'wholesale', label: 'مبيعات جملة' },
          { value: 'net-30', label: 'آجل ٣٠ يوم' },
          { value: 'priority', label: 'أولوية شحن' },
          { value: 'export', label: 'Export تصدير' },
          { value: 'retail', label: 'تجزئة' },
        ]
      : [
          { value: 'vip', label: 'VIP Account' },
          { value: 'tax-exempt', label: 'Tax Exempt' },
          { value: 'wholesale', label: 'Wholesale' },
          { value: 'net-30', label: 'Net 30' },
          { value: 'priority', label: 'Priority Dispatch' },
          { value: 'export', label: 'تصدير Export' },
          { value: 'retail', label: 'Retail' },
        ],
  );

  readonly selectedFormBranch = signal<string | null>('b-cairo');
  readonly formStoreOptions = computed<SelectOption<string>[]>(() => {
    const b = this.selectedFormBranch();
    const stores = this.workspaceStores();
    const list = b ? stores.filter((s) => s.branchId === b) : stores;
    return list.map((s) => ({ value: s.id, label: s.name }));
  });

  readonly demoForm = new FormGroup({
    customerName: new FormControl('', { validators: [Validators.required] }),
    workEmail: new FormControl('', { validators: [Validators.required, ErpValidators.email()] }),
    phone: new FormControl('', { validators: [Validators.required, ErpValidators.phone()] }),
    password: new FormControl('Secret123!', { validators: [Validators.required] }),
    invoiceAmount: new FormControl('1250.50', {
      validators: [
        Validators.required,
        ErpValidators.number({ allowZero: false, allowNegative: false, maxDecimals: 2 }),
      ],
    }),
    quantity: new FormControl('25', {
      validators: [
        Validators.required,
        ErpValidators.number({
          allowZero: false,
          allowNegative: false,
          allowDecimal: false,
          maxDigits: 3,
        }),
      ],
    }),
    invoiceDate: new FormControl<string | null>('2026-04-02', { validators: [Validators.required] }),
    scheduledAt: new FormControl<string | null>('2026-04-02T14:30', { validators: [Validators.required] }),
    shiftTime: new FormControl<string | null>('09:00', { validators: [Validators.required] }),
    reportPeriod: new FormControl<DateRangeValue | null>({ start: '2026-04-02', end: '2026-04-12' }),
    deliveryDates: new FormControl<string[]>(['2026-04-02', '2026-04-05', '2026-04-09', '2026-04-14']),
    branchId: new FormControl<string | null>('b-cairo', { validators: [Validators.required] }),
    storeId: new FormControl<string | null>('s-cairo-main', { validators: [Validators.required] }),
    languageId: new FormControl<string | null>('l-en', { validators: [Validators.required] }),
    tags: new FormControl<string[]>(['vip', 'net-30', 'wholesale', 'priority', 'tax-exempt']),
    priorityTags: new FormControl<string[]>(['vip', 'priority']),
    autoPost: new FormControl<boolean>(true),
    acceptTerms: new FormControl<boolean>(false),
    attachments: new FormControl<File[]>([]),
  });

  readonly formTick = signal(0);

  readonly rangeJson = computed(() => {
    this.formTick();
    return JSON.stringify(this.demoForm.controls.reportPeriod.value);
  });

  readonly multipleDatesJson = computed(() => {
    this.formTick();
    return JSON.stringify(this.demoForm.controls.deliveryDates.value);
  });

  readonly formSnapshot = computed(() => {
    this.formTick();
    const raw = this.demoForm.getRawValue();
    return JSON.stringify(
      {
        valid: this.demoForm.valid,
        customerName: raw.customerName,
        workEmail: raw.workEmail,
        phone: raw.phone,
        invoiceAmount: raw.invoiceAmount,
        quantity: raw.quantity,
        invoiceDate: raw.invoiceDate,
        scheduledAt: raw.scheduledAt,
        shiftTime: raw.shiftTime,
        reportPeriod: raw.reportPeriod,
        deliveryDates: raw.deliveryDates,
        branchId: raw.branchId,
        storeId: raw.storeId,
        languageId: raw.languageId,
        tags: raw.tags,
        priorityTags: raw.priorityTags,
        autoPost: raw.autoPost,
        filesCount: raw.attachments?.length ?? 0,
      },
      null,
      2,
    );
  });

  // Table columns & 8 sample rows for live pageSize + pagination verification
  readonly tableColumns = computed<TableColumn[]>(() =>
    this.isRtl()
      ? [
          { key: 'invoiceNo', label: 'رقم الفاتورة', mono: true, sortable: true },
          { key: 'customer', label: 'العميل', sortable: true },
          { key: 'status', label: 'الحالة', align: 'center' },
          { key: 'amount', label: 'المبلغ', numeric: true, sortable: true },
          { key: 'date', label: 'التاريخ', mono: true, align: 'end' },
        ]
      : [
          { key: 'invoiceNo', label: 'Invoice #', mono: true, sortable: true },
          { key: 'customer', label: 'Customer', sortable: true },
          { key: 'status', label: 'Status', align: 'center' },
          { key: 'amount', label: 'Amount', numeric: true, sortable: true },
          { key: 'date', label: 'Date', mono: true, align: 'end' },
        ],
  );

  private readonly rawRows: RawInvoiceRow[] = [
    { id: '1', invoiceNo: 'INV-2026-0041', customerEn: 'Delta Logistics LLC', customerAr: 'شركة الدلتا للخدمات اللوجستية', status: 'paid', amount: 425000, date: '2026-04-02' },
    { id: '2', invoiceNo: 'INV-2026-0042', customerEn: 'Nile Pharma Group', customerAr: 'مجموعة النيل للأدوية', status: 'pending', amount: 185400, date: '2026-04-06' },
    { id: '3', invoiceNo: 'INV-2026-0043', customerEn: 'Al-Futtaim Trading', customerAr: 'الفطيم للتجارة والتوزيع', status: 'overdue', amount: 612000, date: '2026-03-19' },
    { id: '4', invoiceNo: 'INV-2026-0044', customerEn: 'Red Sea Freight', customerAr: 'البحر الأحمر للشحن', status: 'paid', amount: 206100, date: '2026-04-11' },
    { id: '5', invoiceNo: 'INV-2026-0045', customerEn: 'Giza Agri-Tech', customerAr: 'الجيزة للتقنية الزراعية', status: 'paid', amount: 94250, date: '2026-04-12' },
    { id: '6', invoiceNo: 'INV-2026-0046', customerEn: 'Alexandria Marine Supply', customerAr: 'الإسكندرية للتوريدات البحرية', status: 'pending', amount: 318000, date: '2026-04-13' },
    { id: '7', invoiceNo: 'INV-2026-0047', customerEn: 'Heliopolis Medical', customerAr: 'مصر الجديدة للمستلزمات الطبية', status: 'overdue', amount: 147800, date: '2026-03-25' },
    { id: '8', invoiceNo: 'INV-2026-0048', customerEn: 'Upper Egypt Foods', customerAr: 'صعيد مصر للصناعات الغذائية', status: 'paid', amount: 530900, date: '2026-04-14' },
  ];

  readonly tableLoading = signal(false);
  readonly tableEmpty = signal(false);
  readonly tablePage = signal(1);
  readonly tablePageSize = signal(3);
  readonly tableSort = signal<TableSortEvent>({ key: '', direction: null });
  readonly lastClickedRow = signal<string>('');

  readonly localizedRows = computed<InvoiceRow[]>(() => {
    const ar = this.isRtl();
    return this.rawRows.map((r) => ({
      ...r,
      customer: ar ? r.customerAr : r.customerEn,
    }));
  });

  readonly sortedRows = computed<InvoiceRow[]>(() => {
    const { key, direction } = this.tableSort();
    const copy = [...this.localizedRows()];
    if (!key || !direction) return copy;
    return copy.sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (typeof av === 'number' && typeof bv === 'number') {
        return direction === 'asc' ? av - bv : bv - av;
      }
      return direction === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  });

  readonly displayedRows = computed<InvoiceRow[]>(() => {
    if (this.tableEmpty()) return [];
    const size = this.tablePageSize();
    const start = (this.tablePage() - 1) * size;
    return this.sortedRows().slice(start, start + size);
  });

  // Localized Command Palette items
  readonly commandItems = computed<CommandItem[]>(() =>
    this.isRtl()
      ? [
          { id: 'cmd-ws', label: 'تبديل الفرع والمخزن واللغة', group: 'اختصارات سريعة', shortcut: 'W' },
          { id: 'cmd-theme', label: 'تبديل الوضع الفاتح / الغامق', group: 'اختصارات سريعة', shortcut: 'T' },
          { id: 'cmd-dir', label: 'تبديل اللغة العربية / الإنجليزية', group: 'اختصارات سريعة', shortcut: 'L' },
          { id: 'cmd-inv', label: 'فواتير المبيعات', group: 'الشاشات والموديولات', description: 'إدارة الفواتير والترحيلات المحاسبية' },
          { id: 'cmd-stock', label: 'تحويلات المخازن', group: 'الشاشات والموديولات', description: 'حركات النقل بين المخازن والفروع' },
        ]
      : [
          { id: 'cmd-ws', label: 'Branch, Store & Language', group: 'Quick Actions', shortcut: 'W' },
          { id: 'cmd-theme', label: 'Toggle Light / Dark Theme', group: 'Quick Actions', shortcut: 'T' },
          { id: 'cmd-dir', label: 'Switch EN (LTR) / AR (RTL)', group: 'Quick Actions', shortcut: 'L' },
          { id: 'cmd-inv', label: 'Sales Invoices', group: 'Screens & Modules', description: 'Manage receivables & postings' },
          { id: 'cmd-stock', label: 'Inventory Transfers', group: 'Screens & Modules', description: 'Inter-warehouse stock moves' },
        ],
  );

  constructor() {
    this.demoForm.valueChanges.subscribe(() => {
      this.formTick.update((v) => v + 1);
    });
  }

  formatStatus(status: unknown): string {
    if (!this.isRtl()) return String(status ?? '');
    if (status === 'paid') return 'مدفوعة';
    if (status === 'pending') return 'قيد الانتظار';
    if (status === 'overdue') return 'متأخرة';
    return String(status ?? '');
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleLocale(): void {
    const next = this.activeLocale() === 'en-US' ? 'ar-EG' : 'en-US';
    this.activeLocale.set(next);
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.dir = next === 'ar-EG' ? 'rtl' : 'ltr';
      document.documentElement.lang = next;
    }
  }

  toggleDirtyState(): void {
    if (this.unsavedChanges.hasUnsavedChanges()) {
      this.unsavedChanges.clearAll();
    } else {
      this.unsavedChanges.markDirty('dev-ui-kit-form');
    }
  }

  onFormBranchChange(branchId: string | null): void {
    this.selectedFormBranch.set(branchId);
    const firstStore = this.formStoreOptions()[0]?.value ?? null;
    this.demoForm.controls.storeId.setValue(firstStore);
  }

  markAllTouched(): void {
    this.demoForm.markAllAsTouched();
    this.formTick.update((v) => v + 1);
  }

  resetForm(): void {
    this.demoForm.reset({
      customerName: '',
      workEmail: '',
      phone: '',
      password: 'Secret123!',
      invoiceAmount: '1250.50',
      quantity: '25',
      invoiceDate: '2026-04-02',
      scheduledAt: '2026-04-02T14:30',
      shiftTime: '09:00',
      reportPeriod: { start: '2026-04-02', end: '2026-04-12' },
      deliveryDates: ['2026-04-02', '2026-04-05', '2026-04-09', '2026-04-14'],
      branchId: 'b-cairo',
      storeId: 's-cairo-main',
      languageId: 'l-en',
      tags: ['vip', 'net-30', 'wholesale', 'priority', 'tax-exempt'],
      priorityTags: ['vip', 'priority'],
      autoPost: true,
      acceptTerms: false,
      attachments: [],
    });
    this.selectedFormBranch.set('b-cairo');
    this.formTick.update((v) => v + 1);
  }

  onFormSubmit(): void {
    this.demoForm.markAllAsTouched();
    this.formTick.update((v) => v + 1);
  }

  onSortChange(event: TableSortEvent): void {
    this.tableSort.set(event);
    this.tablePage.set(1);
  }

  onPageSizeChange(size: number): void {
    this.tablePageSize.set(size);
    this.tablePage.set(1);
  }

  onRowClick(row: Record<string, unknown>): void {
    this.lastClickedRow.set(String(row['invoiceNo'] ?? ''));
  }

  confirmModal(): void {
    this.lastOverlayEvent.set(this.isRtl() ? 'تم تأكيد الترحيل' : 'Modal confirmed');
    this.modalOpen.set(false);
  }

  onCommandSelected(item: CommandItem): void {
    this.lastOverlayEvent.set(
      this.isRtl() ? `أمر سريع: ${item.label}` : `Command: ${item.label}`,
    );
    if (item.id === 'cmd-ws') {
      this.workspaceModalOpen.set(true);
    } else if (item.id === 'cmd-theme') {
      this.toggleTheme();
    } else if (item.id === 'cmd-dir') {
      this.toggleLocale();
    }
  }

  onWorkspaceApply(payload: WorkspaceSwitchPayload): void {
    this.activeBranchId.set(payload.branchId);
    this.activeStoreId.set(payload.storeId);
    this.activeLanguageId.set(payload.languageId);
    this.unsavedChanges.clearAll();
    this.workspaceModalOpen.set(false);
    this.lastOverlayEvent.set(
      this.isRtl()
        ? `تم التبديل بنجاح (${this.activeBranchName()} / ${this.activeStoreName()})`
        : `Workspace switched -> ${payload.branchId} / ${payload.storeId} / ${payload.languageId}`,
    );
  }

  onWorkspaceCancel(): void {
    this.workspaceModalOpen.set(false);
    this.lastOverlayEvent.set(
      this.isRtl()
        ? 'تم إلغاء التبديل واسترجاع السياق السابق'
        : 'Workspace switch cancelled (drafts rolled back)',
    );
  }
}
