import { Component, inject, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'av-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (customLogoSrc(); as src) {
      <img [src]="src" [alt]="alt()" [class]="className()" />
    } @else {
      <!-- Exact AliensVerse Brand Vector Mark (Theme-aware currentColor, infinite DPI crispness) -->
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 120 132"
        fill="none"
        role="img"
        [attr.aria-label]="alt()"
        class="av-vector-mark"
        [class]="className()"
      >
        <path
          d="M60 8C34.5 8 18 26.5 18 51.5C18 73.5 41.5 96.5 55.5 103.5C58.4 104.9 61.6 104.9 64.5 103.5C78.5 96.5 102 73.5 102 51.5C102 26.5 85.5 8 60 8ZM44.5 72.5C32.5 70.5 26 57.5 28.5 47.5C29 45.5 31 44.5 33 45C46 48.5 54 57.5 54 68.5C54 71.5 49.5 73.3 44.5 72.5ZM75.5 72.5C70.5 73.3 66 71.5 66 68.5C66 57.5 74 48.5 87 45C89 44.5 91 45.5 91.5 47.5C94 57.5 87.5 70.5 75.5 72.5Z"
          fill="currentColor"
        />
        <rect x="57" y="101" width="6" height="25" rx="2" fill="currentColor" />
        <path d="M27 89V107L44 121V126" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M44 103V126" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" />
        <circle cx="27" cy="87" r="6.5" fill="currentColor" />
        <circle cx="44" cy="102" r="6" fill="currentColor" />
        <path d="M93 89V107L76 121V126" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M76 103V126" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" />
        <circle cx="93" cy="87" r="6.5" fill="currentColor" />
        <circle cx="76" cy="102" r="6" fill="currentColor" />
      </svg>
    }
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        color: var(--text-primary, currentColor);
      }
      img,
      .av-vector-mark {
        height: 32px;
        max-height: 100%;
        width: auto;
        max-width: 140px;
        display: block;
        object-fit: contain;
      }
    `,
  ],
})
export class AppLogoComponent {
  private readonly themeService = inject(ThemeService);

  readonly alt = input<string>('AliensVerse Logo');
  readonly className = input<string>('');

  // Custom Dynamic Tenant Logo Overrides (falls back to crisp AliensVerse Vector SVG)
  readonly companyLogo = input<string | null | undefined>(null);
  readonly companyLogoDark = input<string | null | undefined>(null);

  readonly forceDark = input<boolean>(false);

  readonly customLogoSrc = computed(() => {
    const isDark =
      this.forceDark() || this.themeService.currentTheme() === 'dark';

    const raw = isDark
      ? this.companyLogoDark() || this.companyLogo()
      : this.companyLogo();

    // Ignore legacy default PNG paths so the crisp AliensVerse Vector SVG renders by default
    if (
      !raw ||
      raw.includes('AliensVerse-DarkMode') ||
      raw.includes('AliensVerse-LightMode') ||
      raw.includes('AliensVerseLogo') ||
      raw === '/assets/logo.png'
    ) {
      return null;
    }

    return raw;
  });
}
