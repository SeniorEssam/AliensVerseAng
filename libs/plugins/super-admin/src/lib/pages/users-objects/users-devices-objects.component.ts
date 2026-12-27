import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SuperAdminService } from '../../services/super-admin.service';
import {
  BranchItemDto,
  CompanyObjectItemDto,
  CompanyObjectsOverviewDto,
  RoleItemDto,
  RoleObjectPermissionDto,
  SaveRoleDto,
  SaveSuperAdminUserDto,
  StoreItemDto,
  SuperAdminUserDto,
  UserDeviceManagementDto,
  UserStatusLookupDto,
} from '../../models/super-admin.models';
import { SaHintBannerComponent } from '../../components/hint-banner/hint-banner.component';
import { SaCompanySelectorBarComponent } from '../../components/company-selector-bar/company-selector-bar.component';

@Component({
  selector: 'av-users-devices-objects',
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
          <span class="sa-super-badge">USERS, DEVICES/OTP, COMPANY OBJECTS & ROLES</span>
          <h1 class="sa-page-title">🔐 إدارة المستخدمين، الأجهزة (OTP)، أوبجيكتس الشركة، والأدوار</h1>
          <p class="sa-page-subtitle">
            إنشاء المستخدمين، تصفير الباسورد بـ BCrypt، توثيق الأجهزة وكشف أكواد التفعيل، ومزامنة جداول وأعمدة النظام (companies_objects) بدون تشغيل أي Stored Procedure يدوياً.
          </p>
        </div>
      </div>

      <av-sa-company-selector-bar (companyChanged)="onCompanyChanged($event)" />

      <av-sa-hint-banner
        title="وداعاً لتشغيل البروسيدجر core.table_names_insert يدوياً من الداتابيز!"
        summary="في السابق كان يلزم الدخول لقاعدة البيانات وتشغيل البروسيدجر لتنزيل الجداول في core.companies_objects، وكان البروسيدجر القديم يعاني من مشكلة عدم الفلترة بـ company_id وعدم ملء جداول الأعمدة (companies_objects_columns). الآن زر (مزامنة الأوبجيكتس والأعمدة) يقرأ كل الجداول والأعمدة من النظام مباشرة ويضيفها للشركة ويمسح الكاش فوراً."
        [dbTables]="[
          'coreusers.users',
          'coreusers.users_devices',
          'devices_pending_activations',
          'core.companies_objects',
          'companies_objects_columns',
          'companies_objects_columns_search',
          'coreroles.roles_objects'
        ]"
        [tips]="[
          'عند إنشاء مستخدم جديد من هنا، يتم تشفير كلمة المرور بـ BCrypt وضبط حالته إلى ACTIVE وربطه تلقائياً بالفروع والمخازن والأدوار التي تحددها.',
          'إذا واجه عميل مشكلة في تفعيل جهازه (Device Verification OTP)، اضغط على زر (📱 الأجهزة والـ OTP) أمام اسمه لرؤية كود الـ OTP الحالي أو لتوثيق جهازه يدوياً بضغطة واحدة!',
          'أي تعديل على أعمدة أو صلاحيات جدول في (companies_objects) يقوم بمسح الـ MemoryCache تلقائياً ليظهر التعديل فوراً دون عمل Restart للـ API.'
        ]"
      />

      <!-- Sub-tabs -->
      <div class="sa-tabs-bar">
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'users'"
          (click)="activeTab.set('users')"
        >
          1. المستخدمون والأجهزة والـ OTP ({{ users().length }} مستخدم)
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'objects'"
          (click)="activeTab.set('objects')"
        >
          2. أوبجيكتس الشركة والأعمدة ({{ objectsOverview()?.syncedObjectsCount ?? 0 }} / {{ objectsOverview()?.totalSystemTablesCount ?? 0 }} جدول)
        </button>
        <button
          type="button"
          class="sa-tab-btn"
          [class.active]="activeTab() === 'roles'"
          (click)="activeTab.set('roles')"
        >
          3. الأدوار ومصفوفة صلاحيات الجداول ({{ roles().length }} دور)
        </button>
      </div>

      <!-- TAB 1: Users & Devices -->
      @if (activeTab() === 'users') {
        <div class="sa-two-col">
          <!-- User Form Card -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>{{ editingUserId() ? 'تعديل بيانات المستخدم' : 'إضافة مستخدم جديد للشركة' }}</h3>
              @if (editingUserId()) {
                <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resetUserForm()">
                  + مستخدم جديد
                </button>
              }
            </div>

            <div class="sa-form-grid">
              <div class="sa-field">
                <label>الاسم الكامل *</label>
                <input type="text" class="sa-input" placeholder="مثال: محمد حسن" [(ngModel)]="userForm.fullName" />
              </div>
              <div class="sa-field">
                <label>البريد الإلكتروني *</label>
                <input type="email" dir="ltr" class="sa-input" placeholder="user@company.com" [(ngModel)]="userForm.email" />
              </div>
              <div class="sa-field">
                <label>رقم الموبايل *</label>
                <input type="text" dir="ltr" class="sa-input" placeholder="01000000000" [(ngModel)]="userForm.phoneNumber" />
              </div>
              @if (!editingUserId()) {
                <div class="sa-field">
                  <label>كلمة المرور (تُشفر بـ BCrypt) *</label>
                  <input type="text" dir="ltr" class="sa-input" placeholder="كلمة المرور..." [(ngModel)]="userForm.passwordPlain" />
                </div>
              }
              <div class="sa-field">
                <label>حالة الحساب (users_status)</label>
                <select class="sa-select" [(ngModel)]="userForm.statusId">
                  <option [ngValue]="null">— ACTIVE (السماح بالدخول افتراضياً) —</option>
                  @for (st of statuses(); track st.id) {
                    <option [ngValue]="st.id">{{ st.name }} ({{ st.code }}) — {{ st.allowsLogin ? 'يسمح بالدخول' : 'موقوف' }}</option>
                  }
                </select>
              </div>
              <div class="sa-field">
                <label class="sa-check-label" style="margin-top: 24px;">
                  <input type="checkbox" [(ngModel)]="userForm.isActive" />
                  <span>الحساب مفعل ونشط (Active)</span>
                </label>
              </div>

              <!-- Branches Selection -->
              <div class="sa-field full-width">
                <label>الفروع المسموح للمستخدم العمل عليها (users_branches):</label>
                <div class="sa-checks-wrap">
                  @for (b of branches(); track b.id) {
                    <label class="sa-chip-check" [class.checked]="userForm.branchIds.includes(b.id)">
                      <input
                        type="checkbox"
                        [checked]="userForm.branchIds.includes(b.id)"
                        (change)="toggleFormBranch(b.id)"
                      />
                      <span>{{ b.branchName }}</span>
                    </label>
                  }
                </div>
              </div>

              <!-- Stores Selection -->
              <div class="sa-field full-width">
                <label>المخازن المسموح للمستخدم العمل عليها (users_stores):</label>
                <div class="sa-checks-wrap">
                  @for (s of stores(); track s.id) {
                    <label class="sa-chip-check" [class.checked]="userForm.storeIds.includes(s.id)">
                      <input
                        type="checkbox"
                        [checked]="userForm.storeIds.includes(s.id)"
                        (change)="toggleFormStore(s.id)"
                      />
                      <span>{{ s.storeName }} ({{ s.branchName }})</span>
                    </label>
                  }
                </div>
              </div>

              <!-- Roles Selection -->
              <div class="sa-field full-width">
                <label>الأدوار الوظيفية (users_roles):</label>
                <div class="sa-checks-wrap">
                  @for (r of roles(); track r.id) {
                    <label class="sa-chip-check" [class.checked]="userForm.roleIds.includes(r.id)">
                      <input
                        type="checkbox"
                        [checked]="userForm.roleIds.includes(r.id)"
                        (change)="toggleFormRole(r.id)"
                      />
                      <span>{{ r.roleName }} {{ r.isJoker ? '★ (Joker)' : '' }}</span>
                    </label>
                  }
                </div>
              </div>
            </div>

            <div class="sa-card-footer">
              <button type="button" class="sa-btn sa-btn-primary" (click)="saveUser()">
                {{ editingUserId() ? '💾 حفظ تعديلات المستخدم' : '+ إنشاء المستخدم وربط المخازن' }}
              </button>
            </div>
          </div>

          <!-- Users List Card -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>قائمة مستخدمي الشركة ({{ users().length }})</h3>
            </div>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>المستخدم</th>
                    <th>الفروع والمخازن</th>
                    <th>الأدوار والحالة</th>
                    <th>إجراءات الباسورد والأجهزة</th>
                  </tr>
                </thead>
                <tbody>
                  @for (u of users(); track u.id) {
                    <tr>
                      <td>
                        <strong>{{ u.fullName }}</strong>
                        <div class="sa-sub-text" dir="ltr">{{ u.email }}</div>
                        <div class="sa-sub-text" dir="ltr">{{ u.phoneNumber }}</div>
                      </td>
                      <td>
                        <div class="sa-sub-text">فروع: {{ u.branchNames.join('، ') || 'غير مربوط!' }}</div>
                        <div class="sa-sub-text">مخازن: {{ u.storeNames.join('، ') || 'غير مربوط!' }}</div>
                      </td>
                      <td>
                        <span class="sa-badge-green">{{ u.statusCode || (u.isActive ? 'ACTIVE' : 'INACTIVE') }}</span>
                        <div class="sa-sub-text">{{ u.roleNames.join('، ') || 'بدون دور' }}</div>
                      </td>
                      <td>
                        <div class="sa-row-btns">
                          <button type="button" class="sa-btn sa-btn-outline-sm" (click)="editUser(u)">
                            ✏️ تعديل
                          </button>
                          <button type="button" class="sa-btn sa-btn-outline-sm" (click)="openPasswordReset(u)">
                            🔑 باسورد
                          </button>
                          <button type="button" class="sa-btn sa-btn-outline-sm" (click)="openDeviceInspector(u)">
                            📱 الأجهزة والـ OTP ({{ u.verifiedDevicesCount }})
                          </button>
                          <button type="button" class="sa-btn sa-btn-outline-sm" (click)="unblockUser(u)">
                            🔓 فك الحظر
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="sa-empty-cell">لا يوجد مستخدمون في هذه الشركة.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: Company Objects & Columns -->
      @if (activeTab() === 'objects' && objectsOverview(); as ov) {
        <div class="sa-card">
          <div class="sa-card-header">
            <div>
              <h3>🗃️ أوبجيكتس وجداول الشركة (core.companies_objects & columns)</h3>
              <p class="sa-hint">
                المسجل حالياً لهذه الشركة: <strong>{{ ov.syncedObjectsCount }}</strong> من إجمالي <strong>{{ ov.totalSystemTablesCount }}</strong> جدول في النظام.
                @if (ov.missingTablesCount > 0) {
                  <span style="color: #fbbf24;"> (يوجد {{ ov.missingTablesCount }} جدول غير مزامن!)</span>
                }
              </p>
            </div>
            <div class="sa-row-btns">
              <input
                type="text"
                class="sa-input"
                placeholder="بحث باسم الجدول أو الاسم العربي..."
                [ngModel]="objectSearch()"
                (ngModelChange)="objectSearch.set($event)"
              />
              <button
                type="button"
                class="sa-btn sa-btn-repair"
                [disabled]="syncingObjects()"
                (click)="syncCurrentCompanyObjects()"
              >
                {{ syncingObjects() ? 'جاري المزامنة...' : '🔄 مزامنة الأوبجيكتس والأعمدة لهذه الشركة' }}
              </button>
            </div>
          </div>

          @if (ov.missingTablesCount > 0) {
            <div class="sa-missing-banner">
              <strong>⚠️ الجداول الناقصة التي ستتم إضافتها عند الضغط على (مزامنة الأوبجيكتس):</strong>
              <span dir="ltr">{{ ov.missingTableNames.slice(0, 12).join(', ') }}{{ ov.missingTableNames.length > 12 ? ' ...' : '' }}</span>
            </div>
          }

          <div class="sa-table-wrap">
            <table class="sa-table">
              <thead>
                <tr>
                  <th>اسم الجدول (object_name)</th>
                  <th>الاسم المعروض (Display Name)</th>
                  <th>الاسم بالعربية</th>
                  <th>اسم الفورم</th>
                  <th>ظاهر</th>
                  <th>الأعمدة والبحث</th>
                  <th>حفظ</th>
                </tr>
              </thead>
              <tbody>
                @for (obj of filteredObjects(); track obj.id) {
                  <tr>
                    <td><code dir="ltr">{{ obj.objectName }}</code></td>
                    <td>
                      <input type="text" class="sa-input-sm" [(ngModel)]="obj.displayName" />
                    </td>
                    <td>
                      <input type="text" class="sa-input-sm" [(ngModel)]="obj.arabicName" />
                    </td>
                    <td>
                      <input type="text" class="sa-input-sm" [(ngModel)]="obj.formName" />
                    </td>
                    <td>
                      <input type="checkbox" [(ngModel)]="obj.isVisible" />
                    </td>
                    <td>
                      <button type="button" class="sa-btn sa-btn-outline-sm" (click)="selectedObjectForColumns.set(obj)">
                        ⚙️ الأعمدة ({{ obj.columnsCount }} / بحث: {{ obj.searchableColumnsCount }})
                      </button>
                    </td>
                    <td>
                      <button type="button" class="sa-btn sa-btn-primary" (click)="saveObjectRow(obj)">
                        💾 حفظ
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- TAB 3: Roles & Role Permissions Matrix -->
      @if (activeTab() === 'roles') {
        <div class="sa-two-col">
          <!-- Roles List & Create -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>🛡️ الأدوار الوظيفية (coreroles.roles)</h3>
            </div>

            <div class="sa-sub-form" style="margin-bottom: 14px;">
              <h4>إضافة دور جديد للشركة:</h4>
              <div class="sa-inline-inputs">
                <input type="text" class="sa-input" placeholder="اسم الدور (مثال: محاسب / مدير مخزن)" [(ngModel)]="newRole.roleName" />
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="newRole.isJoker" />
                  <span>صلاحية شاملة (is_joker)</span>
                </label>
                <label class="sa-check-label">
                  <input type="checkbox" [(ngModel)]="newRole.grantAllObjectsFullAccess" />
                  <span>منح كل الجداول مبدئياً</span>
                </label>
                <button type="button" class="sa-btn sa-btn-primary" (click)="createNewRole()">
                  + إنشاء الدور
                </button>
              </div>
            </div>

            <div class="sa-table-wrap">
              <table class="sa-table">
                <thead>
                  <tr>
                    <th>اسم الدور</th>
                    <th>النوع</th>
                    <th>المستخدمون</th>
                    <th>الصلاحيات</th>
                  </tr>
                </thead>
                <tbody>
                  @for (r of roles(); track r.id) {
                    <tr [class.selected-row]="selectedRoleId() === r.id">
                      <td><strong>{{ r.roleName }}</strong></td>
                      <td>
                        @if (r.isJoker) {
                          <span class="sa-badge-green">★ Joker (شامل)</span>
                        } @else {
                          <span>مخصص</span>
                        }
                      </td>
                      <td>{{ r.assignedUsersCount }} مستخدم</td>
                      <td>
                        <button type="button" class="sa-btn sa-btn-outline-sm" (click)="selectRoleForPermissions(r.id)">
                          ⚙️ تعديل مصفوفة الصلاحيات ({{ r.permissionsCount }})
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Role Permissions Matrix -->
          <div class="sa-card">
            <div class="sa-card-header">
              <h3>مصفوفة صلاحيات الجداول للدور (coreroles.roles_objects)</h3>
              @if (rolePermissions().length > 0) {
                <div class="sa-row-btns">
                  <button type="button" class="sa-btn sa-btn-outline-sm" (click)="grantAllRolePermissions(true)">
                    تفعيل الكل
                  </button>
                  <button type="button" class="sa-btn sa-btn-primary" (click)="saveRolePermissionsMatrix()">
                    💾 حفظ مصفوفة الصلاحيات
                  </button>
                </div>
              }
            </div>

            @if (rolePermissions().length === 0) {
              <div class="sa-empty-cell">اختر دوراً من القائمة على اليمين لعرض وتعديل صلاحياته على الجداول.</div>
            } @else {
              <div class="sa-table-wrap" style="max-height: 520px; overflow-y: auto;">
                <table class="sa-table">
                  <thead>
                    <tr>
                      <th>الجدول (Object)</th>
                      <th>عرض (View)</th>
                      <th>إضافة (Insert)</th>
                      <th>تعديل (Update)</th>
                      <th>حذف (Delete)</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (p of rolePermissions(); track p.companyObjectId) {
                      <tr>
                        <td>
                          <strong>{{ p.displayName || p.objectName }}</strong>
                          <div class="sa-sub-text" dir="ltr">{{ p.objectName }}</div>
                        </td>
                        <td><input type="checkbox" [(ngModel)]="p.canView" /></td>
                        <td><input type="checkbox" [(ngModel)]="p.canInsert" /></td>
                        <td><input type="checkbox" [(ngModel)]="p.canUpdate" /></td>
                        <td><input type="checkbox" [(ngModel)]="p.canDelete" /></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>
      }

      <!-- Password Reset Modal -->
      @if (resettingUser(); as ru) {
        <div class="sa-modal-backdrop" (click)="resettingUser.set(null)">
          <div class="sa-modal-sm" (click)="$event.stopPropagation()">
            <h3>🔑 إعادة تعيين كلمة المرور بـ BCrypt</h3>
            <p class="sa-hint">المستخدم: <strong>{{ ru.fullName }}</strong> ({{ ru.email }})</p>
            <div class="sa-field" style="margin: 14px 0;">
              <label>كلمة المرور الجديدة *</label>
              <input type="text" dir="ltr" class="sa-input" [(ngModel)]="newPasswordInput" />
            </div>
            <div class="sa-row-btns" style="justify-content: flex-end;">
              <button type="button" class="sa-btn sa-btn-primary" (click)="confirmPasswordReset()">
                تشفير وحفظ كلمة المرور
              </button>
              <button type="button" class="sa-btn sa-btn-outline-sm" (click)="resettingUser.set(null)">
                إلغاء
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Device & OTP Inspector Modal -->
      @if (inspectedDevices(); as dev) {
        <div class="sa-modal-backdrop" (click)="inspectedDevices.set(null)">
          <div class="sa-modal" (click)="$event.stopPropagation()">
            <div class="sa-modal-header">
              <div>
                <h3>📱 فاحص الأجهزة وأكواد التفعيل (OTP) — {{ dev.fullName }}</h3>
                <p class="sa-hint" dir="ltr">{{ dev.userEmail }}</p>
              </div>
              <button type="button" class="sa-close-btn" (click)="inspectedDevices.set(null)">×</button>
            </div>

            <div class="sa-modal-body">
              <h4>1. طلبات تفعيل الأجهزة المعلقة وأكواد الـ OTP الحالية (devices_pending_activations):</h4>
              <div class="sa-table-wrap" style="margin-bottom: 16px;">
                <table class="sa-table">
                  <thead>
                    <tr>
                      <th>معرف الجهاز (Device Identifier)</th>
                      <th>كود الـ OTP الأخير</th>
                      <th>حالة الحظر</th>
                      <th>إجراء السوبر أدمن الفوري</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (pa of dev.pendingActivations; track pa.id) {
                      <tr>
                        <td><code dir="ltr">{{ pa.deviceIdentifier }}</code></td>
                        <td>
                          <strong style="color: #fbbf24; font-size: 1rem;" dir="ltr">
                            {{ pa.lastOtpCode || '—' }}
                          </strong>
                        </td>
                        <td>{{ pa.isBlocked ? '🚫 محظور مؤقتاً' : 'متاح' }} (محاولات: {{ pa.failedAttempts }})</td>
                        <td>
                          <button
                            type="button"
                            class="sa-btn sa-btn-repair"
                            (click)="trustDeviceNow(dev.userId, pa.deviceIdentifier)"
                          >
                            ✅ توثيق الجهاز فوراً بدون OTP
                          </button>
                        </td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="4" class="sa-empty-cell">لا توجد طلبات تفعيل معلقة حالياً.</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <h4>2. الأجهزة الموثقة حالياً للمستخدم (coreusers.users_devices):</h4>
              <div class="sa-table-wrap" style="margin-bottom: 16px;">
                <table class="sa-table">
                  <thead>
                    <tr>
                      <th>معرف الجهاز</th>
                      <th>اسم الجهاز</th>
                      <th>تاريخ التوثيق</th>
                      <th>إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (vd of dev.verifiedDevices; track vd.id) {
                      <tr>
                        <td><code dir="ltr">{{ vd.deviceId }}</code></td>
                        <td>{{ vd.deviceName || 'جهاز موثق' }}</td>
                        <td dir="ltr">{{ vd.verifiedAt | date:'short' }}</td>
                        <td>
                          <button type="button" class="sa-btn-danger-sm" (click)="deleteTrustedDevice(vd.id, dev.userId)">
                            إلغاء التوثيق
                          </button>
                        </td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="4" class="sa-empty-cell">لا توجد أجهزة موثقة بعد.</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <div class="sa-sub-form">
                <h4>توثيق جهاز يدوياً بمعرف الجهاز (Device Fingerprint / ID):</h4>
                <div class="sa-inline-inputs">
                  <input type="text" dir="ltr" class="sa-input" placeholder="Device Identifier..." [(ngModel)]="manualDeviceId" />
                  <input type="text" class="sa-input" placeholder="وصف الجهاز (مثلاً: لابتوب المكتب)" [(ngModel)]="manualDeviceName" />
                  <button type="button" class="sa-btn sa-btn-primary" (click)="trustDeviceNow(dev.userId, manualDeviceId, manualDeviceName)">
                    + توثيق الجهاز يدوياً
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Object Columns Modal -->
      @if (selectedObjectForColumns(); as objCol) {
        <div class="sa-modal-backdrop" (click)="selectedObjectForColumns.set(null)">
          <div class="sa-modal" (click)="$event.stopPropagation()">
            <div class="sa-modal-header">
              <div>
                <h3>⚙️ أعمدة الجدول وإعدادات البحث: <code dir="ltr">{{ objCol.objectName }}</code></h3>
                <p class="sa-hint">يحدث جدولي <code>companies_objects_columns</code> و <code>companies_objects_columns_search</code> ويمسح الكاش.</p>
              </div>
              <button type="button" class="sa-close-btn" (click)="selectedObjectForColumns.set(null)">×</button>
            </div>
            <div class="sa-modal-body">
              <div class="sa-table-wrap">
                <table class="sa-table">
                  <thead>
                    <tr>
                      <th>اسم العمود (Column Name)</th>
                      <th>ظاهر في الاستعلامات (is_Visable)</th>
                      <th>مفعل في البحث السريع (Searchable)</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (c of objCol.columns; track c.columnName) {
                      <tr>
                        <td><code dir="ltr">{{ c.columnName }}</code></td>
                        <td><input type="checkbox" [(ngModel)]="c.isVisible" /></td>
                        <td><input type="checkbox" [(ngModel)]="c.isSearchable" /></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
            <div class="sa-modal-footer">
              <button type="button" class="sa-btn sa-btn-primary" (click)="saveObjectRow(objCol); selectedObjectForColumns.set(null)">
                💾 حفظ إعدادات الأعمدة والبحث
              </button>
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
      display: grid; grid-template-columns: repeat(auto-fit, minmax(430px, 1fr)); gap: 18px;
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
    .sa-input-sm {
      padding: 6px 8px; border-radius: 7px; width: 140px;
      background: rgba(30, 41, 59, 0.9); color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.25); font-size: 0.82rem;
    }
    .sa-check-label { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 0.85rem; }
    .sa-hint { font-size: 0.8rem; color: #94a3b8; margin: 0; }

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
    .selected-row { background: rgba(99, 102, 241, 0.12); }

    .sa-missing-banner {
      padding: 10px 14px; border-radius: 10px; margin-bottom: 14px;
      background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.3);
      font-size: 0.82rem; color: #fde68a; display: flex; flex-direction: column; gap: 4px;
    }

    .sa-badge-green {
      padding: 3px 8px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
      background: rgba(16, 185, 129, 0.2); color: #34d399;
    }
    .sa-btn {
      padding: 9px 15px; border-radius: 9px; font-size: 0.84rem; font-weight: 700;
      cursor: pointer; border: none;
    }
    .sa-btn-primary { background: linear-gradient(135deg, #6366f1, #4f46e5); color: #fff; }
    .sa-btn-repair { background: linear-gradient(135deg, #10b981, #059669); color: #fff; }
    .sa-btn-outline-sm {
      padding: 6px 10px; border-radius: 8px; font-size: 0.76rem; font-weight: 600;
      background: rgba(255, 255, 255, 0.06); color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.28); cursor: pointer;
    }
    .sa-btn-danger-sm {
      padding: 4px 10px; border-radius: 6px; font-size: 0.75rem;
      background: rgba(239, 68, 68, 0.18); color: #fca5a5;
      border: 1px solid rgba(239, 68, 68, 0.3); cursor: pointer;
    }
    .sa-row-btns, .sa-inline-inputs { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .sa-sub-form {
      padding: 14px; border-radius: 12px;
      background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(148, 163, 184, 0.18);
    }
    .sa-sub-form h4 { margin: 0 0 10px 0; font-size: 0.9rem; color: #a5b4fc; }

    /* Modals */
    .sa-modal-backdrop {
      position: fixed; inset: 0; background: rgba(2, 6, 23, 0.78);
      z-index: 9000; display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .sa-modal {
      background: #0f172a; border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 16px; max-width: 820px; width: 100%; max-height: 88vh;
      display: flex; flex-direction: column; overflow: hidden;
    }
    .sa-modal-sm {
      background: #0f172a; border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 16px; max-width: 440px; width: 100%; padding: 20px;
    }
    .sa-modal-header {
      padding: 16px 20px; border-bottom: 1px solid rgba(148, 163, 184, 0.18);
      display: flex; justify-content: space-between; align-items: center;
    }
    .sa-modal-header h3 { margin: 0; font-size: 1.05rem; }
    .sa-close-btn { background: transparent; border: none; color: #94a3b8; font-size: 1.5rem; cursor: pointer; }
    .sa-modal-body { padding: 18px 20px; overflow-y: auto; }
    .sa-modal-footer {
      padding: 14px 20px; border-top: 1px solid rgba(148, 163, 184, 0.18);
      display: flex; justify-content: flex-end; gap: 10px;
    }
  `]
})
export class UsersDevicesObjectsComponent implements OnInit {
  readonly sa = inject(SuperAdminService);

  activeTab = signal<'users' | 'objects' | 'roles'>('users');

  users = signal<SuperAdminUserDto[]>([]);
  statuses = signal<UserStatusLookupDto[]>([]);
  branches = signal<BranchItemDto[]>([]);
  stores = signal<StoreItemDto[]>([]);
  objectsOverview = signal<CompanyObjectsOverviewDto | null>(null);
  roles = signal<RoleItemDto[]>([]);

  editingUserId = signal<string | null>(null);
  userForm: SaveSuperAdminUserDto = {
    companyId: '',
    fullName: '',
    email: '',
    phoneNumber: '',
    passwordPlain: 'Av@123456',
    statusId: null,
    isActive: true,
    branchIds: [],
    storeIds: [],
    roleIds: [],
  };

  resettingUser = signal<SuperAdminUserDto | null>(null);
  newPasswordInput = 'Av@123456';

  inspectedDevices = signal<UserDeviceManagementDto | null>(null);
  manualDeviceId = '';
  manualDeviceName = '';

  syncingObjects = signal<boolean>(false);
  objectSearch = signal<string>('');
  selectedObjectForColumns = signal<CompanyObjectItemDto | null>(null);

  filteredObjects = computed(() => {
    const list = this.objectsOverview()?.objects ?? [];
    const q = this.objectSearch().trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (o) =>
        o.objectName.toLowerCase().includes(q) ||
        (o.displayName ?? '').toLowerCase().includes(q) ||
        (o.arabicName ?? '').toLowerCase().includes(q)
    );
  });

  newRole = {
    roleName: '',
    isJoker: false,
    grantAllObjectsFullAccess: true,
  };
  selectedRoleId = signal<string | null>(null);
  rolePermissions = signal<RoleObjectPermissionDto[]>([]);

  ngOnInit(): void {
    this.sa.getUserStatuses().subscribe((res) => this.statuses.set(res?.data ?? []));
    if (this.sa.selectedCompanyId()) {
      this.loadAllForCompany(this.sa.selectedCompanyId());
    }
  }

  onCompanyChanged(companyId: string): void {
    this.loadAllForCompany(companyId);
  }

  loadAllForCompany(companyId: string): void {
    if (!companyId) return;

    this.sa.getBranchesAndStores(companyId).subscribe((res) => {
      if (res?.data) {
        this.branches.set(res.data.branches ?? []);
        this.stores.set(res.data.stores ?? []);
        this.resetUserForm();
      }
    });

    this.sa.getCompanyUsers(companyId).subscribe((res) => {
      this.users.set(res?.data ?? []);
    });

    this.loadObjectsAndRoles(companyId);
  }

  loadObjectsAndRoles(companyId: string): void {
    this.sa.getCompanyObjectsOverview(companyId).subscribe((res) => {
      if (res?.data) {
        this.objectsOverview.set(res.data);
        this.roles.set(res.data.roles ?? []);
        if (this.userForm.roleIds.length === 0 && res.data.roles?.length) {
          this.userForm.roleIds = [res.data.roles[0].id];
        }
      }
    });
  }

  resetUserForm(): void {
    this.editingUserId.set(null);
    this.userForm = {
      companyId: this.sa.selectedCompanyId(),
      fullName: '',
      email: '',
      phoneNumber: '',
      passwordPlain: 'Av@123456',
      statusId: null,
      isActive: true,
      branchIds: this.branches().map((b) => b.id),
      storeIds: this.stores().map((s) => s.id),
      roleIds: this.roles().length > 0 ? [this.roles()[0].id] : [],
    };
  }

  editUser(u: SuperAdminUserDto): void {
    this.editingUserId.set(u.id);
    this.userForm = {
      companyId: u.companyId,
      fullName: u.fullName,
      email: u.email,
      phoneNumber: u.phoneNumber,
      passwordPlain: '',
      statusId: u.statusId,
      isActive: u.isActive,
      branchIds: [...u.branchIds],
      storeIds: [...u.storeIds],
      roleIds: [...u.roleIds],
    };
  }

  toggleFormBranch(id: string): void {
    this.userForm.branchIds = this.userForm.branchIds.includes(id)
      ? this.userForm.branchIds.filter((x) => x !== id)
      : [...this.userForm.branchIds, id];
  }

  toggleFormStore(id: string): void {
    this.userForm.storeIds = this.userForm.storeIds.includes(id)
      ? this.userForm.storeIds.filter((x) => x !== id)
      : [...this.userForm.storeIds, id];
  }

  toggleFormRole(id: string): void {
    this.userForm.roleIds = this.userForm.roleIds.includes(id)
      ? this.userForm.roleIds.filter((x) => x !== id)
      : [...this.userForm.roleIds, id];
  }

  saveUser(): void {
    if (!this.userForm.fullName.trim() || !this.userForm.email.trim()) {
      this.sa.notify('يرجى إدخال اسم المستخدم والبريد الإلكتروني', 'warning');
      return;
    }
    this.userForm.companyId = this.sa.selectedCompanyId();
    const id = this.editingUserId();
    const obs = id
      ? this.sa.updateUser(id, this.userForm)
      : this.sa.createUser(this.userForm);

    obs.subscribe({
      next: () => {
        this.sa.notify(
          id ? 'تم تحديث بيانات المستخدم بنجاح' : 'تم إنشاء المستخدم وربط المخازن بنجاح',
          'success'
        );
        this.loadAllForCompany(this.sa.selectedCompanyId());
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ المستخدم', 'error'),
    });
  }

  openPasswordReset(u: SuperAdminUserDto): void {
    this.resettingUser.set(u);
    this.newPasswordInput = 'Av@123456';
  }

  confirmPasswordReset(): void {
    const u = this.resettingUser();
    if (!u || !this.newPasswordInput.trim()) return;
    this.sa.resetUserPassword(u.id, this.newPasswordInput.trim()).subscribe({
      next: () => {
        this.sa.notify(`تم تغيير كلمة المرور للمستخدم (${u.fullName}) بتشفير BCrypt`, 'success');
        this.resettingUser.set(null);
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر تغيير كلمة المرور', 'error'),
    });
  }

  openDeviceInspector(u: SuperAdminUserDto): void {
    this.sa.getUserDevices(u.id).subscribe({
      next: (res) => {
        if (res?.data) {
          this.inspectedDevices.set(res.data);
        }
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر جلب أجهزة المستخدم', 'error'),
    });
  }

  trustDeviceNow(userId: string, deviceIdentifier: string, deviceName?: string): void {
    if (!deviceIdentifier?.trim()) {
      this.sa.notify('يرجى إدخال معرف الجهاز (Device Identifier)', 'warning');
      return;
    }
    this.sa
      .manualTrustDevice(userId, {
        deviceIdentifier: deviceIdentifier.trim(),
        deviceName: deviceName || 'توثيق يدوي من السوبر أدمن',
      })
      .subscribe({
        next: () => {
          this.sa.notify('تم توثيق الجهاز للمستخدم بنجاح!', 'success');
          this.manualDeviceId = '';
          this.manualDeviceName = '';
          this.sa.getUserDevices(userId).subscribe((res) => {
            if (res?.data) this.inspectedDevices.set(res.data);
          });
          this.loadAllForCompany(this.sa.selectedCompanyId());
        },
        error: (err) => this.sa.notify(err?.error?.message || 'تعذر توثيق الجهاز', 'error'),
      });
  }

  deleteTrustedDevice(deviceId: string, userId: string): void {
    this.sa.removeVerifiedDevice(deviceId).subscribe({
      next: () => {
        this.sa.notify('تم إلغاء توثيق الجهاز بنجاح', 'success');
        this.sa.getUserDevices(userId).subscribe((res) => {
          if (res?.data) this.inspectedDevices.set(res.data);
        });
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر حذف الجهاز', 'error'),
    });
  }

  unblockUser(u: SuperAdminUserDto): void {
    this.sa.unblockUserSessions(u.id).subscribe({
      next: () => {
        this.sa.notify(`تم فك حظر الجلسات وتفعيل حساب (${u.fullName}) بنجاح`, 'success');
        this.loadAllForCompany(this.sa.selectedCompanyId());
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر فك الحظر', 'error'),
    });
  }

  // Company Objects
  syncCurrentCompanyObjects(): void {
    const companyId = this.sa.selectedCompanyId();
    if (!companyId) return;
    this.syncingObjects.set(true);
    this.sa.syncCompanyObjects(companyId).subscribe({
      next: (res) => {
        this.syncingObjects.set(false);
        this.sa.notify(res?.data?.message || 'تمت مزامنة الأوبجيكتس والأعمدة بنجاح', 'success');
        this.loadObjectsAndRoles(companyId);
      },
      error: (err) => {
        this.syncingObjects.set(false);
        this.sa.notify(err?.error?.message || 'تعذر مزامنة الأوبجيكتس', 'error');
      },
    });
  }

  saveObjectRow(obj: CompanyObjectItemDto): void {
    const companyId = this.sa.selectedCompanyId();
    this.sa
      .updateCompanyObject(companyId, obj.id, {
        displayName: obj.displayName,
        arabicName: obj.arabicName,
        formName: obj.formName,
        sortOrder: obj.sortOrder,
        isVisible: obj.isVisible,
        isActive: obj.isActive,
        columns: obj.columns.map((c) => ({
          columnName: c.columnName,
          isVisible: c.isVisible,
          isSearchable: c.isSearchable,
        })),
      })
      .subscribe({
        next: () => {
          this.sa.notify(`تم حفظ إعدادات وأعمدة الجدول (${obj.objectName}) ومسح الكاش`, 'success');
          this.loadObjectsAndRoles(companyId);
        },
        error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ الجدول', 'error'),
      });
  }

  // Roles & Permissions
  createNewRole(): void {
    if (!this.newRole.roleName.trim()) {
      this.sa.notify('يرجى إدخال اسم الدور', 'warning');
      return;
    }
    const dto: SaveRoleDto = {
      companyId: this.sa.selectedCompanyId(),
      roleName: this.newRole.roleName.trim(),
      isJoker: this.newRole.isJoker,
      isActive: true,
      grantAllObjectsFullAccess: this.newRole.grantAllObjectsFullAccess,
    };
    this.sa.createRole(dto).subscribe({
      next: (res) => {
        this.sa.notify('تم إنشاء الدور بنجاح', 'success');
        this.newRole.roleName = '';
        this.loadObjectsAndRoles(this.sa.selectedCompanyId());
        if (res?.data?.id) {
          this.selectRoleForPermissions(res.data.id);
        }
      },
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر إنشاء الدور', 'error'),
    });
  }

  selectRoleForPermissions(roleId: string): void {
    this.selectedRoleId.set(roleId);
    this.sa.getRolePermissions(this.sa.selectedCompanyId(), roleId).subscribe({
      next: (res) => this.rolePermissions.set(res?.data ?? []),
      error: (err) => this.sa.notify(err?.error?.message || 'تعذر جلب صلاحيات الدور', 'error'),
    });
  }

  grantAllRolePermissions(val: boolean): void {
    this.rolePermissions.update((list) =>
      list.map((p) => ({
        ...p,
        canView: val,
        canInsert: val,
        canUpdate: val,
        canDelete: val,
      }))
    );
  }

  saveRolePermissionsMatrix(): void {
    const roleId = this.selectedRoleId();
    if (!roleId) return;
    this.sa
      .saveRolePermissions({
        companyId: this.sa.selectedCompanyId(),
        roleId,
        permissions: this.rolePermissions().map((p) => ({
          companyObjectId: p.companyObjectId,
          canView: p.canView,
          canInsert: p.canInsert,
          canUpdate: p.canUpdate,
          canDelete: p.canDelete,
        })),
      })
      .subscribe({
        next: () => {
          this.sa.notify('تم حفظ مصفوفة صلاحيات الدور ومسح الكاش بنجاح', 'success');
          this.loadObjectsAndRoles(this.sa.selectedCompanyId());
        },
        error: (err) => this.sa.notify(err?.error?.message || 'تعذر حفظ صلاحيات الدور', 'error'),
      });
  }
}
