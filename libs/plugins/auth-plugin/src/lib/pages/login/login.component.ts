import {
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { AuthService } from '@aliens-verse/auth-sdk';
import { LookupService } from '@aliens-verse/lookup-sdk';
import { ThemeService, AppLogoComponent } from '@aliens-verse/ui';
import { Router } from '@angular/router';
import {
  PublicContextService,
  TenantResolverService,
  UiI18nService,
} from '@aliens-verse/api-sdk';

// Local validator: allow either a valid email or a numeric phone string
const emailOrPhone: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const v = (control.value ?? '').toString().trim();
  if (!v) return null;
  const emailRe = /\S+@\S+\.\S+/;
  const phoneRe = /^\+?[0-9]{7,15}$/;
  return emailRe.test(v) || phoneRe.test(v) ? null : { emailOrPhone: true };
};

@Component({
  selector: 'av-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AppLogoComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly lookupService = inject(LookupService);
  private readonly themeService = inject(ThemeService);
  private readonly publicCtx = inject(PublicContextService);
  private readonly router = inject(Router);
  private readonly tenantResolver = inject(TenantResolverService);
  private readonly destroyRef = inject(DestroyRef);
  readonly i18n = inject(UiI18nService);

  readonly companyInfo = this.publicCtx.companyInfo;
  readonly isDark = computed(() => this.themeService.currentTheme() === 'dark');

  loginForm!: FormGroup;
  isLoading = signal(false);
  showPassword = signal(false);
  errorMessage = signal<string | null>(null);

  // Expose lookup signals to template
  readonly stores = this.lookupService.stores;
  readonly branches = this.lookupService.branches;
  readonly languages = this.lookupService.languages;

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, emailOrPhone]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      storeId: [null, Validators.required],
      branchId: [null, Validators.required],
      languageId: [null, Validators.required],
    });
  }

  get showLanguageDropdown() {
    return this.languages().length > 1;
  }

  get showStoreDropdown() {
    return this.stores().length >= 1;
  }

  get showBranchDropdown() {
    return this.branches().length > 1;
  }

  async ngOnInit() {
    this.isLoading.set(true);
    try {
      await this.publicCtx.initContext();
      this.setDefaultContext();
      this.updateContextValidators();

      // Live language/RTL switching when user changes Language dropdown on Login
      this.loginForm
        .get('languageId')
        ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((langId) => {
          this.publicCtx.setActiveLanguageById(langId);
        });
    } catch {
      this.errorMessage.set(this.i18n.t('configLoadFailed'));
    } finally {
      this.isLoading.set(false);
    }
  }

  private setDefaultContext() {
    const storeList = this.stores();
    const branchList = this.branches();
    const languageList = this.languages();

    const patch: Partial<{
      storeId: string;
      branchId: string;
      languageId: string;
    }> = {};

    const defaultStore =
      storeList.find((item) => item.isDefault) || storeList[0];
    const defaultBranch =
      branchList.find((item) => item.isDefault) || branchList[0];
    const defaultLanguage =
      this.publicCtx.currentLang() ||
      languageList.find((item) => item.isDefault) ||
      languageList[0];

    if (defaultStore) {
      patch.storeId = defaultStore.id;
    }
    if (defaultBranch) {
      patch.branchId = defaultBranch.id;
    }
    if (defaultLanguage) {
      patch.languageId = defaultLanguage.id;
    }

    if (Object.keys(patch).length > 0) {
      this.loginForm.patchValue(patch);
    }
  }

  private updateContextValidators() {
    const storeControl = this.loginForm.get('storeId');
    const branchControl = this.loginForm.get('branchId');
    const langControl = this.loginForm.get('languageId');

    // If there is more than one option, require selection. Otherwise clear validators.
    if (this.stores().length > 1) {
      storeControl?.setValidators([Validators.required]);
    } else {
      storeControl?.clearValidators();
    }

    if (this.branches().length > 1) {
      branchControl?.setValidators([Validators.required]);
    } else {
      branchControl?.clearValidators();
    }

    if (this.languages().length > 1) {
      langControl?.setValidators([Validators.required]);
    } else {
      langControl?.clearValidators();
    }

    storeControl?.updateValueAndValidity({ onlySelf: true });
    branchControl?.updateValueAndValidity({ onlySelf: true });
    langControl?.updateValueAndValidity({ onlySelf: true });
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  async onSubmit() {
    if (this.loginForm.invalid || this.isLoading()) {
      this.errorMessage.set(this.i18n.t('fillRequired'));
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      const credentials = this.loginForm.getRawValue();
      if (credentials.languageId) {
        this.publicCtx.setActiveLanguageById(credentials.languageId);
      }
      const success = await this.authService.login(credentials);

      if (success) {
        this.router.navigateByUrl(this.tenantResolver.buildUrl('erp'));
      } else {
        this.errorMessage.set(this.i18n.t('invalidCredentials'));
      }
    } catch (error: unknown) {
      console.error('Login Error:', error);
      const message =
        error instanceof Error
          ? error.message
          : this.i18n.t('authFailed');
      this.errorMessage.set(message);
    } finally {
      this.isLoading.set(false);
    }
  }
}
