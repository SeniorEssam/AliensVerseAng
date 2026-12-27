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
   * Checks if the active theme is AliensVerse Tech.
   * Canvas starfield is restricted to AliensVerse Tech in Dark Mode only.
   */
  isAliensTechDarkTheme(): boolean {
    if (!this.activeThemeJson) return true; // Default theme is AliensVerse Tech
    const name = String(this.activeThemeJson.name || '').toLowerCase();
    const code = String(this.activeThemeJson.code || '').toLowerCase();
    return name.includes('aliens') || code.includes('aliens') || code === 'pal_tech' || code === 'aliens_tech_dark';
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
      // ── AliensVerse / Standard Landing Page Aliases ──
      '--bg-primary': 'var(--av-bg-default, #0f172a)',
      '--bg-secondary': 'var(--av-bg-surface, #1e293b)',
      '--bg-card': 'var(--av-bg-card, #1e293b)',
      '--bg-card-hover': 'var(--av-bg-surface, #334155)',
      '--border': 'var(--av-border-default, rgba(255, 255, 255, 0.1))',
      '--text-primary': 'var(--av-text-primary, #ffffff)',
      '--text-secondary': 'var(--av-text-secondary, #94a3b8)',
      '--text-muted': 'var(--av-text-muted, #64748b)',
      '--accent': 'var(--av-color-accent, #3b82f6)',
      '--accent-2': 'var(--av-color-secondary, #ec4899)',
      '--navbar-bg': 'var(--av-bg-surface, rgba(15, 23, 42, 0.8))',
      '--navbar-border': 'var(--av-border-default, rgba(255, 255, 255, 0.1))',
      '--shadow': 'var(--av-shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1))',
      '--shadow-lg': 'var(--av-shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1))',
      '--footer-bg': 'var(--av-bg-dark, #0b0f19)',
      '--footer-text': 'var(--av-text-secondary, #94a3b8)',

      // ── Dynamic Gradients ──
      '--primary-gradient': 'var(--av-primary-gradient, linear-gradient(135deg, var(--av-color-primary) 0%, var(--av-color-secondary) 100%))',
      '--accent-gradient': 'var(--av-accent-gradient, linear-gradient(135deg, var(--av-color-accent) 0%, var(--av-color-primary) 100%))',
      '--hero-gradient': 'var(--av-hero-gradient, radial-gradient(ellipse at top, var(--av-bg-surface) 0%, var(--av-bg-default) 100%))',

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
