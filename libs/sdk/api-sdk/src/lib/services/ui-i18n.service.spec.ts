import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID, signal } from '@angular/core';
import { describe, it, expect, beforeEach } from 'vitest';
import { UiI18nService } from './ui-i18n.service';
import { PublicContextService } from './public-context.service';

describe('UiI18nService (Multi-Locale AR-EG / EN-US & RTL)', () => {
  let service: UiI18nService;
  let currentLangSignal: ReturnType<typeof signal<any>>;

  beforeEach(() => {
    currentLangSignal = signal<any>({ id: 'l1', code: 'en-us', name: 'English', isRTL: false });

    TestBed.configureTestingModule({
      providers: [
        UiI18nService,
        { provide: PublicContextService, useValue: { currentLang: currentLangSignal } },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(UiI18nService);
  });

  it('resolves en-us as LTR and maps legacy egy-ar to ar-eg RTL', () => {
    expect(service.localeCode()).toBe('en-us');
    expect(service.isRtl()).toBe(false);

    currentLangSignal.set({ id: 'l2', code: 'egy-ar', name: 'العربية (مصر)', isRTL: true });
    expect(service.localeCode()).toBe('ar-eg');
    expect(service.isRtl()).toBe(true);
  });

  it('supports runtime registerLocale overrides for future dialects (e.g. ar-SA)', () => {
    service.registerLocale('ar_SA', { 'nav.dashboard': 'لوحة التحكم السعودية' });
    currentLangSignal.set({ id: 'l3', code: 'ar-SA', name: 'Arabic (SA)', isRTL: true });

    expect(service.localeCode()).toBe('ar-sa');
    expect(service.isRtl()).toBe(true);
    expect(service.t('nav.dashboard')).toBe('لوحة التحكم السعودية');
  });
});
