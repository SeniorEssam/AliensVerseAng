import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { describe, it, expect, beforeEach } from 'vitest';
import { ThemeManagerService } from './theme-manager.service';

describe('ThemeManagerService (ESS-13 WCAG Contrast & SSR Safety)', () => {
  let service: ThemeManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ThemeManagerService,
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });
    service = TestBed.inject(ThemeManagerService);
  });

  it('picks dark ink for bright tenant colors (e.g. cyan/yellow) and white ink for dark colors', () => {
    expect(service.computeWcagOnColor('#00e5ff')).toBe('#03050a');
    expect(service.computeWcagOnColor('#ffff00')).toBe('#03050a');
    expect(service.computeWcagOnColor('#0284c7')).toBe('#03050a');
    expect(service.computeWcagOnColor('#0369a1')).toBe('#ffffff');
    expect(service.computeWcagOnColor('#0a0e1a')).toBe('#ffffff');
  });

  it('disables legacy animated starfield theme per DESIGN.md v2.0', () => {
    expect(service.isAliensTechDarkTheme()).toBe(false);
  });

  it('applies valid tenant brand hex safely onto :root', () => {
    const doc = TestBed.inject(DOCUMENT);
    service.applyTenantBrandColor('#00e5ff');
    expect(doc.documentElement.style.getPropertyValue('--brand-primary')).toBe('#00e5ff');
    expect(doc.documentElement.style.getPropertyValue('--brand-on-primary')).toBe('#03050a');
  });
});
