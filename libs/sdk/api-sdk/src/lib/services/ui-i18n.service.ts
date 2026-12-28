import { Injectable, computed, effect, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PublicContextService } from './public-context.service';
import { EN_US } from '../i18n/en-US';
import { AR_EG } from '../i18n/ar-EG';

/**
 * Alias map bridging legacy DB codes (e.g. "egy-ar") to canonical BCP-47 locale keys ("ar-eg").
 */
const LOCALE_ALIASES: Record<string, string> = {
  'egy-ar': 'ar-eg',
  'ar_eg': 'ar-eg',
  'en_us': 'en-us',
  'ar_sa': 'ar-sa',
  'ar_kw': 'ar-kw',
  'fr_fr': 'fr-fr',
  'it_it': 'it-it',
};

const BUILTIN_LOCALES: Record<string, Record<string, string>> = {
  'en-us': EN_US,
  'en': EN_US,
  'ar-eg': AR_EG,
  'ar': AR_EG,
};

function normalizeLocaleCode(raw: string | null | undefined): string {
  if (!raw) return 'en-us';
  const cleaned = raw.trim().toLowerCase().replace('_', '-');
  return LOCALE_ALIASES[cleaned] ?? cleaned;
}

@Injectable({ providedIn: 'root' })
export class UiI18nService {
  private readonly publicCtx = inject(PublicContextService);
  private readonly platformId = inject(PLATFORM_ID);

  /** Runtime registry allowing DB/API or future locale bundles (ar-SA, ar-KW, fr-FR, it-IT) to register dynamically. */
  private readonly customLocales = signal<Record<string, Record<string, string>>>({});

  readonly localeCode = computed<string>(() => {
    const lang = this.publicCtx.currentLang();
    return normalizeLocaleCode(lang?.code);
  });

  readonly isRtl = computed<boolean>(() => {
    const lang = this.publicCtx.currentLang();
    if (!lang) return false;
    const code = this.localeCode();
    const name = (lang.name || '').toLowerCase();
    return Boolean(
      lang.isRTL ||
        code.startsWith('ar') ||
        code.startsWith('he') ||
        code.startsWith('fa') ||
        code.startsWith('ur') ||
        name.includes('arab') ||
        name.includes('عرب'),
    );
  });

  constructor() {
    effect(() => {
      const rtl = this.isRtl();
      const loc = this.localeCode();
      if (isPlatformBrowser(this.platformId)) {
        const html = document.documentElement;
        html.setAttribute('dir', rtl ? 'rtl' : 'ltr');
        html.setAttribute('lang', loc);
      }
    });
  }

  /** Register or override translations for any locale (e.g. 'ar-SA', 'ar-KW', 'fr-FR', or tenant DB overrides). */
  registerLocale(localeCode: string, translations: Record<string, string>): void {
    const key = normalizeLocaleCode(localeCode);
    this.customLocales.update((curr) => ({
      ...curr,
      [key]: { ...(curr[key] ?? {}), ...translations },
    }));
  }

  /**
   * Resolves key with multi-locale fallback chain:
   * 1. Runtime/DB override for exact locale (e.g. ar-eg / ar-sa)
   * 2. Built-in exact locale bundle (e.g. ar-eg)
   * 3. Base language bundle (e.g. ar)
   * 4. Default en-us bundle
   */
  t(key: string): string {
    const loc = this.localeCode();
    const baseLang = loc.split('-')[0];
    const custom = this.customLocales();

    return (
      custom[loc]?.[key] ??
      BUILTIN_LOCALES[loc]?.[key] ??
      custom[baseLang]?.[key] ??
      BUILTIN_LOCALES[baseLang]?.[key] ??
      EN_US[key] ??
      key
    );
  }
}
