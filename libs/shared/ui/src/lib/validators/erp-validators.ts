import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export interface ErpNumberValidatorOptions {
  allowZero?: boolean;
  allowNegative?: boolean;
  allowDecimal?: boolean;
  maxDecimals?: number;
  maxDigits?: number;
  min?: number;
  max?: number;
}

export function normalizeDigitsToAscii(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function toArabicIndicDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)));
}

function formatNumForLocale(value: number | string, isArabic: boolean): string {
  return isArabic ? toArabicIndicDigits(value) : String(value);
}

const NUMBER_PATTERN = /^-?(?:\d+\.?\d*|\.\d+)$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const E164_PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;
const EG_LOCAL_PHONE_PATTERN = /^01[0125]\d{8}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class ErpValidators {
  static number(opts: ErpNumberValidatorOptions = {}): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rawValue = control.value;
      if (rawValue === null || rawValue === undefined || rawValue === '') {
        return null;
      }

      const normalized = normalizeDigitsToAscii(String(rawValue)).trim();
      if (!normalized) {
        return null;
      }

      if (!NUMBER_PATTERN.test(normalized)) {
        return { erpInvalidNumber: true };
      }

      const num = Number(normalized);
      if (!Number.isFinite(num)) {
        return { erpInvalidNumber: true };
      }

      if (opts.allowNegative === false && (normalized.startsWith('-') || num < 0)) {
        return { erpNegativeNotAllowed: true };
      }

      if (opts.allowZero === false && num === 0) {
        return { erpZeroNotAllowed: true };
      }

      const hasDecimal = normalized.includes('.');
      if ((opts.allowDecimal === false || opts.maxDecimals === 0) && hasDecimal) {
        return { erpDecimalNotAllowed: true };
      }

      if (opts.maxDecimals !== undefined && opts.maxDecimals !== null && opts.maxDecimals > 0 && hasDecimal) {
        const fractional = normalized.split('.')[1] ?? '';
        if (fractional.length > opts.maxDecimals) {
          return { erpMaxDecimals: { max: opts.maxDecimals } };
        }
      }

      if (opts.maxDigits !== undefined && opts.maxDigits !== null && opts.maxDigits > 0) {
        const totalDigits = normalized.replace(/[-.]/g, '').length;
        if (totalDigits > opts.maxDigits) {
          return { erpMaxDigits: { max: opts.maxDigits } };
        }
      }

      if (opts.min !== undefined && opts.min !== null && num < opts.min) {
        return { erpMin: { min: opts.min } };
      }

      if (opts.max !== undefined && opts.max !== null && num > opts.max) {
        return { erpMax: { max: opts.max } };
      }

      return null;
    };
  }

  static email(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rawValue = control.value;
      if (rawValue === null || rawValue === undefined || rawValue === '') {
        return null;
      }
      const trimmed = String(rawValue).trim();
      if (!trimmed) {
        return null;
      }
      return EMAIL_PATTERN.test(trimmed) ? null : { erpEmail: true };
    };
  }

  static phone(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rawValue = control.value;
      if (rawValue === null || rawValue === undefined || rawValue === '') {
        return null;
      }
      const normalized = normalizeDigitsToAscii(String(rawValue))
        .trim()
        .replace(/[\s\-()]/g, '');
      if (!normalized) {
        return null;
      }
      if (E164_PHONE_PATTERN.test(normalized) || EG_LOCAL_PHONE_PATTERN.test(normalized)) {
        return null;
      }
      return { erpPhone: true };
    };
  }

  static dateRange(minIso?: string | null, maxIso?: string | null): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rawValue = control.value;
      if (rawValue === null || rawValue === undefined || rawValue === '') {
        return null;
      }
      const normalized = normalizeDigitsToAscii(String(rawValue)).trim().slice(0, 10);
      if (!normalized || !ISO_DATE_PATTERN.test(normalized)) {
        return null;
      }

      const minDate = minIso ? normalizeDigitsToAscii(minIso).trim().slice(0, 10) : null;
      const maxDate = maxIso ? normalizeDigitsToAscii(maxIso).trim().slice(0, 10) : null;

      if (minDate && ISO_DATE_PATTERN.test(minDate) && normalized < minDate) {
        return { erpMinDate: { min: minDate } };
      }
      if (maxDate && ISO_DATE_PATTERN.test(maxDate) && normalized > maxDate) {
        return { erpMaxDate: { max: maxDate } };
      }
      return null;
    };
  }
}

export function resolveErpErrorMessage(
  errors: ValidationErrors | null | undefined,
  locale = 'en-US',
): string {
  if (!errors) {
    return '';
  }

  const isArabic = locale.toLowerCase().startsWith('ar');

  if (errors['required']) {
    return isArabic ? 'هذا الحقل مطلوب.' : 'This field is required.';
  }

  if (errors['erpInvalidNumber']) {
    return isArabic ? 'من فضلك أدخل رقماً صحيحاً.' : 'Please enter a valid number.';
  }

  if (errors['erpNegativeNotAllowed']) {
    return isArabic ? 'غير مسموح بالأرقام السالبة.' : 'Negative numbers are not allowed.';
  }

  if (errors['erpZeroNotAllowed']) {
    return isArabic ? 'القيمة يجب أن تكون أكبر من صفر.' : 'Value cannot be zero.';
  }

  if (errors['erpDecimalNotAllowed']) {
    return isArabic ? 'مسموح بالأرقام الصحيحة فقط بدون كسور.' : 'Whole numbers only; decimals are not allowed.';
  }

  if (errors['erpMaxDecimals']) {
    const max = errors['erpMaxDecimals']?.max ?? 2;
    const formatted = formatNumForLocale(max, isArabic);
    return isArabic
      ? `الحد الأقصى للكسور العشرية هو ${formatted} أرقام.`
      : `Maximum ${formatted} decimal places allowed.`;
  }

  if (errors['erpMaxDigits']) {
    const max = errors['erpMaxDigits']?.max ?? 10;
    const formatted = formatNumForLocale(max, isArabic);
    return isArabic
      ? `الحد الأقصى هو ${formatted} أرقام.`
      : `Maximum ${formatted} digits allowed.`;
  }

  if (errors['erpMin']) {
    const min = errors['erpMin']?.min;
    const formatted = formatNumForLocale(min, isArabic);
    return isArabic
      ? `القيمة يجب ألا تقل عن ${formatted}.`
      : `Value must be at least ${formatted}.`;
  }

  if (errors['erpMax']) {
    const max = errors['erpMax']?.max;
    const formatted = formatNumForLocale(max, isArabic);
    return isArabic
      ? `القيمة يجب ألا تزيد عن ${formatted}.`
      : `Value must not exceed ${formatted}.`;
  }

  if (errors['erpEmail'] || errors['email']) {
    return isArabic ? 'من فضلك أدخل بريد إلكتروني صحيح.' : 'Please enter a valid email address.';
  }

  if (errors['erpPhone']) {
    return isArabic
      ? 'من فضلك أدخل رقم هاتف صحيح (مثال: ٠١٠١٢٣٤٥٦٧٨ أو +201012345678).'
      : 'Please enter a valid phone number (e.g. +201012345678 or 01012345678).';
  }

  if (errors['erpMinDate']) {
    const min = errors['erpMinDate']?.min ?? '';
    const formatted = formatNumForLocale(min, isArabic);
    return isArabic
      ? `التاريخ يجب ألا يقل عن ${formatted}.`
      : `Date must be on or after ${formatted}.`;
  }

  if (errors['erpMaxDate']) {
    const max = errors['erpMaxDate']?.max ?? '';
    const formatted = formatNumForLocale(max, isArabic);
    return isArabic
      ? `التاريخ يجب ألا يتجاوز ${formatted}.`
      : `Date must be on or before ${formatted}.`;
  }

  if (errors['minlength']) {
    const requiredLength = errors['minlength']?.requiredLength ?? 0;
    const formatted = formatNumForLocale(requiredLength, isArabic);
    return isArabic
      ? `الحد الأدنى هو ${formatted} أحرف.`
      : `Minimum length is ${formatted} characters.`;
  }

  if (errors['maxlength']) {
    const requiredLength = errors['maxlength']?.requiredLength ?? 0;
    const formatted = formatNumForLocale(requiredLength, isArabic);
    return isArabic
      ? `الحد الأقصى هو ${formatted} أحرف.`
      : `Maximum length is ${formatted} characters.`;
  }

  if (errors['min']) {
    const min = errors['min']?.min;
    const formatted = formatNumForLocale(min, isArabic);
    return isArabic
      ? `القيمة يجب ألا تقل عن ${formatted}.`
      : `Value must be at least ${formatted}.`;
  }

  if (errors['max']) {
    const max = errors['max']?.max;
    const formatted = formatNumForLocale(max, isArabic);
    return isArabic
      ? `القيمة يجب ألا تزيد عن ${formatted}.`
      : `Value must not exceed ${formatted}.`;
  }

  if (errors['pattern']) {
    return isArabic ? 'الصيغة المدخلة غير صحيحة.' : 'Invalid format.';
  }

  return '';
}
