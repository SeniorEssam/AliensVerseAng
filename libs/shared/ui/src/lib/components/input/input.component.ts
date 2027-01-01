import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl, ValidationErrors } from '@angular/forms';
import {
  normalizeDigitsToAscii,
  resolveErpErrorMessage,
  toArabicIndicDigits,
} from '../../validators/erp-validators';

export type InputType = 'text' | 'email' | 'tel' | 'password' | 'search' | 'number';
export type InputSize = 'sm' | 'md';

let nextInputId = 0;

function sanitizeNumericInput(
  raw: string,
  opts: {
    allowNegative: boolean;
    allowDecimal: boolean;
    maxDecimals: number | null;
    maxDigits: number | null;
  },
): string {
  const normalized = normalizeDigitsToAscii(raw).replace(/٫/g, '.');
  const decimalsAllowed = opts.allowDecimal && opts.maxDecimals !== 0;

  let sign = '';
  let body = normalized;

  if (body.startsWith('-')) {
    if (opts.allowNegative) {
      sign = '-';
    }
    body = body.slice(1);
  }

  let result = '';
  let seenDot = false;
  let decimalCount = 0;
  let digitCount = 0;

  for (const ch of body) {
    if (ch >= '0' && ch <= '9') {
      if (opts.maxDigits !== null && opts.maxDigits > 0 && digitCount >= opts.maxDigits) {
        continue;
      }
      if (seenDot && opts.maxDecimals !== null && opts.maxDecimals > 0 && decimalCount >= opts.maxDecimals) {
        continue;
      }
      result += ch;
      digitCount++;
      if (seenDot) {
        decimalCount++;
      }
    } else if (ch === '.' && decimalsAllowed && !seenDot) {
      seenDot = true;
      result += '.';
    }
  }

  return sign + result;
}

@Component({
  selector: 'ui-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-field" [class.ui-field--error]="hasError()" [class.ui-field--disabled]="isDisabled()">
      @if (label()) {
        <div class="ui-field__label-row">
          <label class="ui-field__label" [attr.for]="inputId">
            {{ label() }}
            @if (required()) {
              <span class="ui-field__req" aria-hidden="true">*</span>
            }
          </label>
          <ng-content select="[uiFieldInfo]" />
        </div>
      }

      <div
        class="ui-input__wrap"
        [class.ui-input__wrap--sm]="size() === 'sm'"
        [class.ui-input__wrap--focused]="isFocused()"
        [class.ui-input__wrap--error]="hasError()"
        [class.ui-input__wrap--disabled]="isDisabled()"
      >
        <span class="ui-input__affix ui-input__affix--prefix">
          <ng-content select="[uiPrefix]" />
        </span>

        <input
          class="ui-input__control"
          [id]="inputId"
          [attr.type]="effectiveType()"
          [attr.dir]="isLtr() ? 'ltr' : null"
          [attr.inputmode]="inputMode()"
          [attr.placeholder]="placeholder() || null"
          [attr.maxlength]="type() !== 'number' ? maxLength() : null"
          [attr.minlength]="type() !== 'number' ? minLength() : null"
          [attr.aria-invalid]="hasError() ? 'true' : null"
          [attr.aria-describedby]="describedById()"
          [required]="required()"
          [disabled]="isDisabled()"
          [readOnly]="readonly()"
          [value]="value() ?? ''"
          (input)="onInput($event)"
          (focus)="isFocused.set(true)"
          (blur)="onBlur()"
        />

        @if (type() === 'password') {
          <button
            type="button"
            class="ui-input__eye"
            [disabled]="isDisabled()"
            [attr.aria-label]="passwordToggleLabel()"
            [attr.aria-pressed]="showPassword()"
            (click)="togglePassword()"
          >
            @if (showPassword()) {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            } @else {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            }
          </button>
        }

        <span class="ui-input__affix ui-input__affix--suffix">
          <ng-content select="[uiSuffix]" />
        </span>
      </div>

      @if (resolvedError() || hint() || showCounter()) {
        <div class="ui-field__footer">
          <div class="ui-field__msg-slot">
            @if (resolvedError()) {
              <p class="ui-field__msg ui-field__msg--error" [id]="errorId" role="alert">
                {{ resolvedError() }}
              </p>
            } @else if (hint()) {
              <p class="ui-field__msg ui-field__msg--hint" [id]="hintId">{{ hint() }}</p>
            }
          </div>

          @if (showCounter()) {
            <span class="ui-field__counter" [class.ui-field__counter--error]="hasError()">
              {{ counterText() }}
            </span>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .ui-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 100%;
      }

      .ui-field__label-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .ui-field__label {
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary);
        line-height: 1.3;
      }

      .ui-field__req {
        color: var(--status-danger);
        margin-inline-start: 2px;
      }

      .ui-input__wrap {
        display: flex;
        align-items: center;
        width: 100%;
        height: 40px;
        padding-inline: 12px;
        gap: 8px;
        background: var(--surface-input);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        transition:
          border-color 0.15s ease,
          box-shadow 0.15s ease,
          background-color 0.15s ease;
      }

      .ui-input__wrap--sm {
        height: 34px;
        padding-inline: 10px;
      }

      .ui-input__wrap:hover:not(.ui-input__wrap--disabled):not(.ui-input__wrap--focused) {
        border-color: var(--border-strong);
      }

      .ui-input__wrap--focused {
        border-color: var(--brand-primary);
        box-shadow: 0 0 0 3px var(--brand-primary-tint);
      }

      .ui-input__wrap--error {
        border-color: var(--status-danger);
      }

      .ui-input__wrap--error.ui-input__wrap--focused {
        box-shadow: 0 0 0 3px var(--status-danger-bg);
      }

      .ui-input__wrap--disabled {
        background: var(--surface-subtle);
        opacity: 0.65;
        cursor: not-allowed;
      }

      .ui-input__control {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: none;
        outline: none;
        background: transparent;
        color: var(--text-primary);
        font-family: inherit;
        font-size: 13.5px;
        line-height: 1.4;
      }

      .ui-input__control::placeholder {
        color: var(--text-muted);
      }

      .ui-input__control:disabled {
        cursor: not-allowed;
      }

      .ui-input__affix {
        display: inline-flex;
        align-items: center;
        color: var(--text-muted);
        flex-shrink: 0;
      }

      .ui-input__affix:empty {
        display: none;
      }

      .ui-input__eye {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: none;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--text-secondary);
        cursor: pointer;
        flex-shrink: 0;
        transition: color 0.15s ease, background-color 0.15s ease;
      }

      .ui-input__eye:hover:not(:disabled) {
        color: var(--brand-primary);
        background: var(--brand-primary-tint);
      }

      .ui-input__eye:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      .ui-input__eye:disabled {
        cursor: not-allowed;
        opacity: 0.5;
      }

      .ui-field__footer {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }

      .ui-field__msg-slot {
        min-width: 0;
        flex: 1;
      }

      .ui-field__msg {
        margin: 0;
        font-size: 12px;
        line-height: 1.4;
      }

      .ui-field__msg--hint {
        color: var(--text-muted);
      }

      .ui-field__msg--error {
        color: var(--status-danger);
      }

      .ui-field__counter {
        font-size: 11.5px;
        line-height: 1.4;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        flex-shrink: 0;
      }

      .ui-field__counter--error {
        color: var(--status-danger);
      }

      @media (pointer: coarse), (max-width: 768px) {
        .ui-input__wrap:not(.ui-input__wrap--sm) {
          height: 44px;
        }
      }
    `,
  ],
})
export class InputComponent implements ControlValueAccessor, OnInit {
  readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly destroyRef = inject(DestroyRef);

  readonly type = input<InputType>('text');
  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly required = input(false);
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly forceLtr = input(false);
  readonly size = input<InputSize>('md');
  readonly locale = input<string>('en-US');
  readonly allowZero = input<boolean>(true);
  readonly allowNegative = input<boolean>(true);
  readonly allowDecimal = input<boolean>(true);
  readonly maxDecimals = input<number | null>(null);
  readonly maxDigits = input<number | null>(null);
  readonly min = input<number | null>(null);
  readonly max = input<number | null>(null);
  readonly minLength = input<number | null>(null);
  readonly maxLength = input<number | null>(null);
  readonly showCounter = input<boolean>(false);
  readonly value = model<string | null>('');

  readonly isInvalid = signal(false);
  readonly controlErrors = signal<ValidationErrors | null>(null);
  protected readonly cvaDisabled = signal(false);
  protected readonly isFocused = signal(false);
  protected readonly isInteracted = signal(false);
  protected readonly showPassword = signal(false);

  protected readonly inputId = `ui-input-${++nextInputId}`;
  protected readonly hintId = `${this.inputId}-hint`;
  protected readonly errorId = `${this.inputId}-error`;

  protected readonly isArabic = computed(() => this.locale().toLowerCase().startsWith('ar'));
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  protected readonly declarativeError = computed(() => {
    if (!this.isInteracted()) {
      return '';
    }
    const raw = (this.value() ?? '').trim();
    const loc = this.locale();

    if (!raw) {
      if (this.required() && !this.ngControl) {
        return resolveErpErrorMessage({ required: true }, loc);
      }
      return '';
    }

    if (this.type() === 'number') {
      const normalized = normalizeDigitsToAscii(raw);
      if (normalized === '-' || normalized === '.' || normalized === '-.') {
        return resolveErpErrorMessage({ erpInvalidNumber: true }, loc);
      }
      const num = Number(normalized);
      if (!Number.isFinite(num)) {
        return resolveErpErrorMessage({ erpInvalidNumber: true }, loc);
      }
      if (!this.allowNegative() && num < 0) {
        return resolveErpErrorMessage({ erpNegativeNotAllowed: true }, loc);
      }
      if (!this.allowZero() && num === 0) {
        return resolveErpErrorMessage({ erpZeroNotAllowed: true }, loc);
      }
      if ((!this.allowDecimal() || this.maxDecimals() === 0) && normalized.includes('.')) {
        return resolveErpErrorMessage({ erpDecimalNotAllowed: true }, loc);
      }
      const maxDec = this.maxDecimals();
      if (maxDec !== null && maxDec > 0 && normalized.includes('.')) {
        const frac = normalized.split('.')[1] ?? '';
        if (frac.length > maxDec) {
          return resolveErpErrorMessage({ erpMaxDecimals: { max: maxDec } }, loc);
        }
      }
      const maxDig = this.maxDigits();
      if (maxDig !== null && maxDig > 0) {
        const digits = normalized.replace(/[-.]/g, '').length;
        if (digits > maxDig) {
          return resolveErpErrorMessage({ erpMaxDigits: { max: maxDig } }, loc);
        }
      }
      const minVal = this.min();
      if (minVal !== null && num < minVal) {
        return resolveErpErrorMessage({ erpMin: { min: minVal } }, loc);
      }
      const maxVal = this.max();
      if (maxVal !== null && num > maxVal) {
        return resolveErpErrorMessage({ erpMax: { max: maxVal } }, loc);
      }
      return '';
    }

    const minLen = this.minLength();
    if (minLen !== null && raw.length < minLen) {
      return resolveErpErrorMessage({ minlength: { requiredLength: minLen, actualLength: raw.length } }, loc);
    }

    const maxLen = this.maxLength();
    if (maxLen !== null && raw.length > maxLen) {
      return resolveErpErrorMessage({ maxlength: { requiredLength: maxLen, actualLength: raw.length } }, loc);
    }

    return '';
  });

  protected readonly resolvedError = computed(
    () =>
      this.error() ||
      this.declarativeError() ||
      resolveErpErrorMessage(this.controlErrors(), this.locale()),
  );

  protected readonly hasError = computed(() => Boolean(this.resolvedError()) || this.isInvalid());

  protected readonly isLtr = computed(() => {
    if (this.forceLtr()) return true;
    const t = this.type();
    return t === 'email' || t === 'tel' || t === 'password' || t === 'number';
  });

  protected readonly effectiveType = computed(() => {
    const t = this.type();
    if (t === 'password') {
      return this.showPassword() ? 'text' : 'password';
    }
    if (t === 'number') {
      return 'text';
    }
    return t;
  });

  protected readonly inputMode = computed(() => {
    const t = this.type();
    if (t === 'number') {
      return this.allowDecimal() && this.maxDecimals() !== 0 ? 'decimal' : 'numeric';
    }
    if (t === 'tel') return 'tel';
    if (t === 'email') return 'email';
    if (t === 'search') return 'search';
    return null;
  });

  protected readonly passwordToggleLabel = computed(() => {
    if (this.isArabic()) {
      return this.showPassword() ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور';
    }
    return this.showPassword() ? 'Hide password' : 'Show password';
  });

  protected readonly counterText = computed(() => {
    const len = (this.value() ?? '').length;
    const maxLen = this.maxLength();
    const fmt = (n: number) => (this.isArabic() ? toArabicIndicDigits(n) : String(n));
    return maxLen !== null ? `${fmt(len)} / ${fmt(maxLen)}` : fmt(len);
  });

  protected readonly describedById = computed(() => {
    if (this.resolvedError()) return this.errorId;
    if (this.hint()) return this.hintId;
    return null;
  });

  private onChange: (value: string | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  ngOnInit(): void {
    const control = this.ngControl?.control;
    if (control) {
      this.syncInvalidState();
      control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
        this.syncInvalidState();
      });
    }
  }

  writeValue(v: string | null): void {
    this.value.set(v ?? '');
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    let next = target.value;
    const t = this.type();

    if (t === 'number') {
      const sanitized = sanitizeNumericInput(next, {
        allowNegative: this.allowNegative(),
        allowDecimal: this.allowDecimal(),
        maxDecimals: this.maxDecimals(),
        maxDigits: this.maxDigits(),
      });
      if (sanitized !== next) {
        next = sanitized;
        target.value = sanitized;
      }
    } else if (t === 'tel') {
      const normalized = normalizeDigitsToAscii(next);
      if (normalized !== next) {
        next = normalized;
        target.value = normalized;
      }
    }

    if (t !== 'number') {
      const maxLen = this.maxLength();
      if (maxLen !== null && next.length > maxLen) {
        next = next.slice(0, maxLen);
        target.value = next;
      }
    }

    this.isInteracted.set(true);
    this.value.set(next);
    this.onChange(next);
  }

  protected onBlur(): void {
    this.isFocused.set(false);
    this.isInteracted.set(true);
    this.onTouched();
    this.syncInvalidState();
  }

  protected togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  private syncInvalidState(): void {
    const c = this.ngControl?.control;
    const showErrors = Boolean(c && c.invalid && (c.touched || c.dirty));
    this.isInvalid.set(showErrors);
    this.controlErrors.set(showErrors ? c?.errors ?? null : null);
    if (c && (c.touched || c.dirty)) {
      this.isInteracted.set(true);
    }
  }
}
