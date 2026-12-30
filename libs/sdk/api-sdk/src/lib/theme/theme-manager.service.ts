import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ThemeManagerService {
  private activeThemeJson: any = null;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.injectDefaultAliases();
    }
  }

  /**
   * Computes WCAG-AA compliant foreground ink (#03050a or #ffffff) for any tenant brand hex.
   */
  computeWcagOnColor(hex: string): string {
    const clean = (hex || '').replace('#', '').trim();
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) {
      return '#ffffff';
    }
    const r = parseInt(full.slice(0, 2), 16) / 255;
    const g = parseInt(full.slice(2, 4), 16) / 255;
    const b = parseInt(full.slice(4, 6), 16) / 255;
    const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    return luminance > 0.184 ? '#03050a' : '#ffffff';
  }

  /**
   * Applies a single tenant brand primary hex to the ERP semantic tokens with automatic WCAG contrast.
   */
  applyTenantBrandColor(primaryHex: string | null | undefined): void {
    if (!primaryHex || !isPlatformBrowser(this.platformId)) return;
    const trimmed = primaryHex.trim();
    if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) return;
    const root = this.document.documentElement;
    root.style.setProperty('--brand-primary', trimmed);
    root.style.setProperty('--brand-on-primary', this.computeWcagOnColor(trimmed));
  }

  /**
   * Checks if the active theme is AliensVerse Tech.
   * Disabled by default per DESIGN.md v2.0 (no animated starfields inside ERP workspaces).
   */
  isAliensTechDarkTheme(): boolean {
    return false;
  }

  /**
   * Applies raw theme JSON object or string (e.g. from backend API).
   */
  applyTheme(themeInput: any): void {
    if (!themeInput) return;

    let parsed: any = themeInput;
    if (typeof themeInput === 'string') {
      try {
        parsed = JSON.parse(themeInput);
      } catch (e) {
        console.warn('Failed to parse theme JSON string', e);
        return;
      }
    }

    this.activeThemeJson = parsed;

    if (!isPlatformBrowser(this.platformId)) return;

    const root = this.document.documentElement;

    // Detect if theme uses dual mode schema { light: {...}, dark: {...} } or legacy flat schema
    const lightTokens = parsed.light || parsed;
    const darkTokens = parsed.dark || null;

    // 1. Inject canonical light mode --av-* properties on :root
    this.injectTokensToElement(lightTokens, root);

    // 2. Inject template alias mappings on :root
    this.injectDefaultAliases();

    // 3. Inject dark mode overrides into <style id="av-theme-dark-overrides">
    if (darkTokens) {
      this.injectDarkModeStyles(darkTokens);
    }
  }

  private injectTokensToElement(tokens: Record<string, any>, target: HTMLElement): void {
    for (const [key, value] of Object.entries(tokens)) {
      if (typeof value === 'string' || typeof value === 'number') {
        const varName = key.startsWith('--') ? key : `--av-${this.toKebabCase(key)}`;
        target.style.setProperty(varName, String(value));
      }
    }
  }

  private injectDarkModeStyles(darkTokens: Record<string, any>): void {
    let styleEl = this.document.getElementById('av-theme-dark-overrides') as HTMLStyleElement;
    if (!styleEl) {
      styleEl = this.document.createElement('style');
      styleEl.id = 'av-theme-dark-overrides';
      this.document.head.appendChild(styleEl);
    }

    const rules: string[] = [];
    for (const [key, value] of Object.entries(darkTokens)) {
      if (typeof value === 'string' || typeof value === 'number') {
        const varName = key.startsWith('--') ? key : `--av-${this.toKebabCase(key)}`;
        rules.push(`${varName}: ${value};`);
      }
    }

    styleEl.textContent = `
      html.dark, body.dark, .landing-root.dark {
        ${rules.join('\n        ')}
      }
    `;
  }

  private injectDefaultAliases(): void {
    const root = this.document.documentElement;
    const aliases: Record<string, string> = {
      // ── Clean Enterprise Semantic Aliases (Zero AI Neon Gradients & Zero Self-Referencing Cycles) ──
      '--bg-primary': 'var(--surface-page, #eef2f7)',
      '--bg-secondary': 'var(--surface-subtle, #f4f6fa)',
      '--bg-card': 'var(--surface-card, #ffffff)',
      '--bg-card-hover': 'var(--surface-subtle, #f4f6fa)',
      '--border': 'var(--border-subtle, #cbd5e1)',
      '--accent': 'var(--brand-primary, #0369a1)',
      '--accent-2': 'var(--brand-primary-hover, #075985)',
      '--navbar-bg': 'var(--surface-card, #ffffff)',
      '--navbar-border': 'var(--border-subtle, #cbd5e1)',
      '--shadow': 'var(--shadow-card, 0 2px 12px rgba(9, 13, 22, 0.05))',
      '--shadow-lg': 'var(--shadow-card, 0 8px 28px rgba(0, 0, 0, 0.12))',
      '--footer-bg': 'var(--surface-card, #090e1a)',
      '--footer-text': 'var(--text-secondary, #8b9bb4)',

      // ── Clean Solid Enterprise Fallbacks (Retiring Legacy Neon Gradients) ──
      '--primary-gradient': 'var(--brand-primary, #0369a1)',
      '--accent-gradient': 'var(--brand-primary, #0369a1)',
      '--hero-gradient': 'var(--surface-page, #eef2f7)',

      // ── BuiltUp Construction Template Aliases ──
      '--primary-color': 'var(--av-color-primary, #12223B)',
      '--secondary-color': 'var(--av-color-secondary, #E9F7FE)',
      '--text-color': 'var(--av-text-secondary, #667282)',
      '--accent-color': 'var(--av-color-accent, #FFB703)',
      '--white-color': 'var(--av-bg-card, #FFFFFF)',
      '--divider-color': 'var(--av-border-default, rgba(18, 34, 59, 0.12))',
      '--Dark-divider-color': 'var(--av-border-dark, rgba(255, 255, 255, 0.2))',
      '--e-global-color-primary': 'var(--av-color-primary, #12223B)',
      '--e-global-color-secondary': 'var(--av-color-secondary, #E9F7FE)',
      '--e-global-color-text': 'var(--av-text-secondary, #667282)',
      '--e-global-color-accent': 'var(--av-color-accent, #FFB703)',
      '--e-global-typography-primary-font-family': 'var(--av-font-heading, "Manrope", sans-serif)',
      '--e-global-typography-secondary-font-family': 'var(--av-font-heading, "Manrope", sans-serif)',
      '--e-global-typography-text-font-family': 'var(--av-font-body, "DM Sans", sans-serif)',
      '--e-global-typography-accent-font-family': 'var(--av-font-heading, "Manrope", sans-serif)',
      '--default-font': 'var(--av-font-body, "DM Sans", sans-serif)',
      '--accent-font': 'var(--av-font-heading, "Manrope", sans-serif)'
    };

    for (const [alias, value] of Object.entries(aliases)) {
      root.style.setProperty(alias, value);
    }
  }

  private toKebabCase(str: string): string {
    return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  }
}
