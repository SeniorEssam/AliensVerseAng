import { Component, OnInit, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SvgIconComponent } from '@aliens-verse/ui';
import { WebsiteBuilderService } from '../../../../services/website-builder.service';
import { ThemeManagerService } from '@aliens-verse/api-sdk';

export interface MasterPalette {
  id: string;
  paletteName: string;
  displayName: string;
  description?: string;
  paletteJson: string;
  previewImage?: string;
}

export interface CompanyPalette {
  id: string;
  basePaletteId: string;
  basePaletteName: string;
  basePaletteDisplayName: string;
  paletteSource: string; // "selected" | "custom"
  effectivePaletteJson: string;
  customPaletteJson?: string;
}

export interface ThemeTokensGroup {
  primary: string;
  secondary: string;
  accent: string;
  primaryGradient?: string;
  accentGradient?: string;
  bgDefault: string;
  bgSurface: string;
  bgCard: string;
  textPrimary: string;
  textSecondary: string;
  fontHeading: string;
  fontBody: string;
  radiusMd: string;
  shadowMd: string;
}

@Component({
  selector: 'av-palette-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, SvgIconComponent],
  templateUrl: './palette-manager.component.html',
  styleUrl: './palette-manager.component.scss',
})
export class PaletteManagerComponent implements OnInit {
  private builderService = inject(WebsiteBuilderService);
  private themeManager = inject(ThemeManagerService);

  close = output<void>();

  masterPalettes = signal<MasterPalette[]>([]);
  activeCompanyPalette = signal<CompanyPalette | null>(null);
  loading = signal(true);
  saving = signal(false);

  activeTab = signal<'presets' | 'custom'>('presets');
  modeTab = signal<'light' | 'dark'>('light');

  // Available font options
  availableFonts = [
    { label: 'Outfit (Modern Tech)', value: "'Outfit', 'Inter', sans-serif" },
    { label: 'Manrope (Corporate & Construction)', value: "'Manrope', sans-serif" },
    { label: 'Inter (Clean Minimalist)', value: "'Inter', system-ui, sans-serif" },
    { label: 'Playfair Display (Luxury & Elegance)', value: "'Playfair Display', Georgia, serif" },
    { label: 'DM Sans (Friendly Tech)', value: "'DM Sans', sans-serif" },
    { label: 'Roboto (Universal)', value: "'Roboto', sans-serif" }
  ];

  // Available border radius presets
  availableRadiuses = [
    { label: 'Sharp Corner (0px)', value: '0px' },
    { label: 'Subtle Rounded (4px)', value: '0.25rem' },
    { label: 'Smooth Rounded (8px)', value: '0.5rem' },
    { label: 'Pill / Extra Soft (16px)', value: '1rem' }
  ];

  // Full design token model for editing (plain mutable objects for ngModel binding)
  lightTokens: ThemeTokensGroup = {
    primary: '#3b82f6',
    secondary: '#ec4899',
    accent: '#06b6d4',
    primaryGradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    accentGradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    bgDefault: '#ffffff',
    bgSurface: '#f8fafc',
    bgCard: '#ffffff',
    textPrimary: '#0f172a',
    textSecondary: '#475569',
    fontHeading: "'Outfit', 'Inter', sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    radiusMd: '0.5rem',
    shadowMd: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
  };

  darkTokens: ThemeTokensGroup = {
    primary: '#3b82f6',
    secondary: '#ec4899',
    accent: '#06b6d4',
    primaryGradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    accentGradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    bgDefault: '#0b0f19',
    bgSurface: '#111827',
    bgCard: '#1f2937',
    textPrimary: '#f8fafc',
    textSecondary: '#cbd5e1',
    fontHeading: "'Outfit', 'Inter', sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
    radiusMd: '0.5rem',
    shadowMd: '0 4px 6px -1px rgba(0, 0, 0, 0.4)'
  };

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.builderService.loadMasterPalettes().subscribe({
      next: (res) => {
        this.masterPalettes.set(res?.data ?? []);
        this.loadActivePalette();
      },
      error: () => this.loading.set(false),
    });
  }

  loadActivePalette(): void {
    this.builderService.getActivePalette().subscribe({
      next: (res) => {
        const cp = res?.data ?? null;
        this.activeCompanyPalette.set(cp);
        if (cp) {
          if (cp.paletteSource === 'custom') {
            this.activeTab.set('custom');
          }
          this.parseEffectiveTokens(cp.effectivePaletteJson);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  private normalizeFontFamily(raw: string | undefined, fallback: string): string {
    if (!raw) return fallback;
    const cleanFont = raw.replace(/['"]/g, '').split(',')[0].trim().toLowerCase();
    const found = this.availableFonts.find(f => {
      const optionClean = f.value.replace(/['"]/g, '').split(',')[0].trim().toLowerCase();
      return optionClean === cleanFont;
    });
    return found ? found.value : raw;
  }

  parseEffectiveTokens(jsonStr: string): void {
    try {
      const parsed = JSON.parse(jsonStr);

      const light = parsed.light || parsed;
      const dark = parsed.dark || parsed;

      const lightPrimary = light.primary || light.primaryColor || '#3b82f6';
      const lightSecondary = light.secondary || light.secondaryColor || '#ec4899';
      const lightAccent = light.accent || light.accentColor || '#06b6d4';

      const darkPrimary = dark.primary || dark.primaryColor || '#3b82f6';
      const darkSecondary = dark.secondary || dark.secondaryColor || '#ec4899';
      const darkAccent = dark.accent || dark.accentColor || '#06b6d4';

      this.lightTokens = {
        primary: lightPrimary,
        secondary: lightSecondary,
        accent: lightAccent,
        primaryGradient: light.primaryGradient || `linear-gradient(135deg, ${lightPrimary} 0%, ${lightSecondary} 100%)`,
        accentGradient: light.accentGradient || `linear-gradient(135deg, ${lightAccent} 0%, ${lightPrimary} 100%)`,
        bgDefault: light.bgDefault || light.bgColor || '#ffffff',
        bgSurface: light.bgSurface || '#f8fafc',
        bgCard: light.bgCard || '#ffffff',
        textPrimary: light.textPrimary || light.textColor || '#0f172a',
        textSecondary: light.textSecondary || '#475569',
        fontHeading: this.normalizeFontFamily(light.fontHeading, "'Outfit', 'Inter', sans-serif"),
        fontBody: this.normalizeFontFamily(light.fontBody, "'Inter', system-ui, sans-serif"),
        radiusMd: light.radiusMd || '0.5rem',
        shadowMd: light.shadowMd || '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      };

      this.darkTokens = {
        primary: darkPrimary,
        secondary: darkSecondary,
        accent: darkAccent,
        primaryGradient: dark.primaryGradient || `linear-gradient(135deg, ${darkPrimary} 0%, ${darkSecondary} 100%)`,
        accentGradient: dark.accentGradient || `linear-gradient(135deg, ${darkAccent} 0%, ${darkPrimary} 100%)`,
        bgDefault: dark.bgDefault || dark.bgColor || '#0b0f19',
        bgSurface: dark.bgSurface || '#111827',
        bgCard: dark.bgCard || '#1f2937',
        textPrimary: dark.textPrimary || dark.textColor || '#f8fafc',
        textSecondary: dark.textSecondary || '#cbd5e1',
        fontHeading: this.normalizeFontFamily(dark.fontHeading, "'Outfit', 'Inter', sans-serif"),
        fontBody: this.normalizeFontFamily(dark.fontBody, "'Inter', system-ui, sans-serif"),
        radiusMd: dark.radiusMd || '0.5rem',
        shadowMd: dark.shadowMd || '0 4px 6px -1px rgba(0, 0, 0, 0.4)'
      };
    } catch {
      // keep default values
    }
  }

  selectPreset(palette: MasterPalette): void {
    this.saving.set(true);
    this.builderService.selectPalette(palette.id).subscribe({
      next: (res) => {
        const cp = res?.data ?? null;
        this.activeCompanyPalette.set(cp);
        if (cp?.effectivePaletteJson) {
          this.parseEffectiveTokens(cp.effectivePaletteJson);
          this.themeManager.applyTheme(cp.effectivePaletteJson);
        }
        this.saving.set(false);
      },
      error: (err) => {
        this.saving.set(false);
        alert(err.error?.message || 'Failed to select palette.');
      },
    });
  }

  startCustomizing(): void {
    const cp = this.activeCompanyPalette();
    const baseId = cp?.basePaletteId || this.masterPalettes()[0]?.id;
    if (!baseId) return;

    this.saving.set(true);
    this.builderService.startCustomizePalette(baseId).subscribe({
      next: (res) => {
        const cpData = res?.data ?? null;
        this.activeCompanyPalette.set(cpData);
        if (cpData?.effectivePaletteJson) {
          this.parseEffectiveTokens(cpData.effectivePaletteJson);
        }
        this.activeTab.set('custom');
        this.saving.set(false);
      },
      error: (err) => {
        this.saving.set(false);
        alert(err.error?.message || 'Failed to start customizing palette.');
      },
    });
  }

  saveCustomTokens(): void {
    this.saving.set(true);
    const themeJsonObj = {
      name: 'Custom Theme',
      light: this.lightTokens,
      dark: this.darkTokens
    };
    this.builderService.saveCustomPalette(themeJsonObj).subscribe({
      next: (res) => {
        const cpData = res?.data ?? null;
        this.activeCompanyPalette.set(cpData);
        this.themeManager.applyTheme(themeJsonObj);
        this.saving.set(false);
      },
      error: (err) => {
        this.saving.set(false);
        alert(err.error?.message || 'Failed to save custom palette.');
      },
    });
  }

  resetToDefault(): void {
    if (!confirm('Are you sure you want to reset your palette back to the base template? All custom color & font tweaks will be restored.')) return;

    this.saving.set(true);
    this.builderService.resetPalette().subscribe({
      next: (res) => {
        const cpData = res?.data ?? null;
        this.activeCompanyPalette.set(cpData);
        if (cpData?.effectivePaletteJson) {
          this.parseEffectiveTokens(cpData.effectivePaletteJson);
          this.themeManager.applyTheme(cpData.effectivePaletteJson);
        }
        this.activeTab.set('presets');
        this.saving.set(false);
      },
      error: (err) => {
        this.saving.set(false);
        alert(err.error?.message || 'Failed to reset palette.');
      },
    });
  }
}
