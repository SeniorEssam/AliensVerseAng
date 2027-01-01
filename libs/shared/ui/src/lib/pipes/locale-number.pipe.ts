import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';

export interface LocaleNumberOptions {
  style?: 'decimal' | 'currency' | 'percent';
  currency?: string;
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  useGrouping?: boolean;
}

@Pipe({
  name: 'localeNumber',
  standalone: true,
  pure: true,
})
export class LocaleNumberPipe implements PipeTransform {
  private readonly defaultLocale = inject(LOCALE_ID, { optional: true }) ?? 'en-US';

  transform(
    value: number | string | null | undefined,
    options?: LocaleNumberOptions | 'decimal' | 'currency' | 'percent',
    locale?: string,
  ): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    const numericValue = typeof value === 'string' ? Number(value) : value;
    if (!Number.isFinite(numericValue)) {
      return '';
    }

    const resolvedLocale = (locale || this.defaultLocale || 'en-US').trim();
    const isArabic = resolvedLocale.toLowerCase().startsWith('ar');

    const normalizedOpts: LocaleNumberOptions =
      typeof options === 'string' ? { style: options } : (options ?? {});

    const formatOptions: Intl.NumberFormatOptions = {
      style: normalizedOpts.style ?? 'decimal',
      numberingSystem: isArabic ? 'arab' : 'latn',
      useGrouping: normalizedOpts.useGrouping ?? true,
    };

    if (formatOptions.style === 'currency') {
      formatOptions.currency = normalizedOpts.currency ?? 'EGP';
      if (normalizedOpts.currencyDisplay) {
        formatOptions.currencyDisplay = normalizedOpts.currencyDisplay;
      }
    }

    if (normalizedOpts.minimumFractionDigits !== undefined) {
      formatOptions.minimumFractionDigits = normalizedOpts.minimumFractionDigits;
    }

    if (normalizedOpts.maximumFractionDigits !== undefined) {
      formatOptions.maximumFractionDigits = normalizedOpts.maximumFractionDigits;
    }

    try {
      return new Intl.NumberFormat(resolvedLocale, formatOptions).format(numericValue);
    } catch {
      return new Intl.NumberFormat('en-US', {
        ...formatOptions,
        numberingSystem: isArabic ? 'arab' : 'latn',
      }).format(numericValue);
    }
  }
}
