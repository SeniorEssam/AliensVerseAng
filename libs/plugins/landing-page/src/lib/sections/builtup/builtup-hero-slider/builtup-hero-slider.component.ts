import { Component, Input, OnInit, OnDestroy, PLATFORM_ID, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HeroSectionData } from '@aliens-verse/api-sdk';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-hero-slider',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <section class="builtup-hero builtup-section" [id]="settings['anchorKey'] || 'home'">
      <div class="hero-carousel">
        @if (data?.items?.length) {
          @for (slide of data.items; track $index) {
            <div 
              class="hero-slide-item" 
              [class.active]="activeSlideIndex === $index"
              [style.background-image]="'url(' + (slide.heroImage || slide.image || settings['hero_bg'] || '') + ')'">
              <div class="hero-overlay"></div>
              
              <div class="container hero-container">
                <div class="hero-content">
                  <!-- Section Tag / Badge -->
                  @if (slide.subTitle || settings['tag']) {
                    <div class="hero-tag-badge">
                      <span class="tag-icon">🏗️</span>
                      <span class="tag-text">{{ slide.subTitle || settings['tag'] }}</span>
                    </div>
                  }

                  <!-- Main Title -->
                  @if (slide.title || settings['title']) {
                    <h1 class="hero-title">
                      {{ slide.title || settings['title'] }}
                    </h1>
                  }

                  <!-- Description -->
                  @if (slide.description || settings['subtitle']) {
                    <p class="hero-description">
                      {{ slide.description || settings['subtitle'] }}
                    </p>
                  }

                  <!-- Actions -->
                  <div class="hero-actions" *ngIf="slide.buttonText || settings['primary_btn_text']">
                    @if (slide.buttonText || settings['primary_btn_text']) {
                      <a 
                        [href]="slide.buttonLink || settings['primary_btn_url'] || '#contact'" 
                        class="btn btn-primary-gold">
                        <span>{{ slide.buttonText || settings['primary_btn_text'] }}</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M5 12h14M12 5l7 7-7 7"/>
                        </svg>
                      </a>
                    }

                    @if (settings['secondary_btn_text']) {
                      <a 
                        [href]="settings['secondary_btn_url'] || '#projects'" 
                        class="btn btn-outline-white">
                        <span>{{ settings['secondary_btn_text'] }}</span>
                      </a>
                    }
                  </div>

                  <!-- Floating Experience Badge -->
                  @if (settings['badge_text']) {
                    <div class="hero-experience-badge">
                      <div class="badge-icon-box">🏆</div>
                      <div class="badge-text-box">
                        <strong>{{ settings['badge_text'] }}</strong>
                        <span>{{ settings['badge_sub'] || 'ريادة وضمان' }}</span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>
          }
        } @else if (settings && settings['title']) {
          <!-- Single Slide from Settings -->
          <div 
            class="hero-slide-item active"
            [style.background-image]="'url(' + (settings['hero_bg'] || settings['heroImage'] || '') + ')'">
            <div class="hero-overlay"></div>
            
            <div class="container hero-container">
              <div class="hero-content">
                @if (settings['tag']) {
                  <div class="hero-tag-badge">
                    <span class="tag-icon">🏗️</span>
                    <span class="tag-text">{{ settings['tag'] }}</span>
                  </div>
                }

                <h1 class="hero-title">{{ settings['title'] }}</h1>

                @if (settings['subtitle']) {
                  <p class="hero-description">{{ settings['subtitle'] }}</p>
                }

                <div class="hero-actions" *ngIf="settings['primary_btn_text']">
                  <a [href]="settings['primary_btn_url'] || '#contact'" class="btn btn-primary-gold">
                    <span>{{ settings['primary_btn_text'] }}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Slider Controls -->
        @if (data?.items?.length > 1) {
          <div class="hero-slider-dots">
            @for (slide of data.items; track $index) {
              <button 
                class="dot-btn" 
                [class.active]="activeSlideIndex === $index"
                (click)="goToSlide($index)"
                [attr.aria-label]="'Slide ' + ($index + 1)">
              </button>
            }
          </div>

          <button class="slider-arrow prev-arrow" (click)="prevSlide()" aria-label="Previous Slide">‹</button>
          <button class="slider-arrow next-arrow" (click)="nextSlide()" aria-label="Next Slide">›</button>
        }
      </div>

      <!-- Stats Bar -->
      @if (data?.stats?.length) {
        <div class="hero-stats-bar">
          <div class="container">
            <div class="stats-grid">
              @for (stat of data.stats; track $index) {
                <div class="stat-card">
                  <div class="stat-icon-wrapper" *ngIf="stat.icon">
                    <span class="stat-icon">{{ stat.icon }}</span>
                  </div>
                  <div class="stat-info">
                    <h3 class="stat-value">{{ stat.value }}</h3>
                    <p class="stat-label">{{ stat.label }}</p>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      font-family: var(--av-font-body, 'DM Sans', 'Manrope', system-ui, sans-serif);
    }

    .builtup-hero {
      position: relative;
      width: 100%;
      background: var(--av-bg-dark, #12223B);
      color: var(--av-text-primary, #ffffff);
      overflow: hidden;
    }

    .hero-carousel {
      position: relative;
      width: 100%;
      min-height: 85vh;
      display: flex;
      align-items: center;
    }

    .hero-slide-item {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      background-size: cover;
      background-position: center;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.8s ease-in-out, transform 1.2s ease-out;
      transform: scale(1.05);
      display: flex;
      align-items: center;
    }

    .hero-slide-item.active {
      opacity: 1;
      visibility: visible;
      transform: scale(1);
      z-index: 1;
    }

    .hero-overlay {
      position: absolute;
      inset: 0;
      background: var(--av-hero-gradient, linear-gradient(
        135deg,
        rgba(18, 34, 59, 0.92) 0%,
        rgba(18, 34, 59, 0.75) 50%,
        rgba(18, 34, 59, 0.85) 100%
      ));
      z-index: 2;
    }

    .hero-container {
      position: relative;
      z-index: 3;
      max-width: 1200px;
      margin: 0 auto;
      padding: 100px 24px 80px 24px;
    }

    .hero-content {
      max-width: 750px;
    }

    .hero-tag-badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 18px;
      background: var(--av-color-accent, #FFB703);
      color: var(--av-text-inverse, #12223B);
      border-radius: var(--av-radius-full, 50px);
      margin-bottom: 24px;
      font-weight: 700;
      box-shadow: var(--av-shadow-sm);
    }

    .tag-icon { font-size: 1.1rem; }
    .tag-text {
      font-size: 0.95rem;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .hero-title {
      font-size: clamp(2.2rem, 5vw, 3.8rem);
      font-weight: 800;
      line-height: 1.2;
      margin: 0 0 20px 0;
      color: var(--av-text-primary, #ffffff);
      font-family: var(--av-font-heading, 'Manrope', sans-serif);
      text-shadow: 0 2px 10px rgba(0,0,0,0.3);
    }

    .hero-description {
      font-size: clamp(1rem, 2vw, 1.25rem);
      line-height: 1.7;
      color: var(--av-text-secondary, #E2E8F0);
      margin: 0 0 35px 0;
      max-width: 650px;
    }

    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
      margin-bottom: 30px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 14px 28px;
      font-size: 1rem;
      font-weight: 700;
      border-radius: var(--av-radius-md, 8px);
      text-decoration: none;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .btn-primary-gold {
      background: var(--av-accent-gradient, var(--av-color-accent, #FFB703));
      color: var(--av-text-inverse, #12223B);
      box-shadow: var(--av-shadow-md);
      border: none;
    }

    .btn-primary-gold:hover {
      opacity: 0.9;
      transform: translateY(-2px);
      box-shadow: var(--av-shadow-lg);
    }

    .btn-outline-white {
      background: rgba(255, 255, 255, 0.1);
      color: var(--av-text-primary, #ffffff);
      border: 1px solid var(--av-border-default, rgba(255, 255, 255, 0.3));
      backdrop-filter: blur(6px);
    }

    .btn-outline-white:hover {
      background: rgba(255, 255, 255, 0.25);
      border-color: var(--av-color-accent, #ffffff);
      transform: translateY(-2px);
    }

    .hero-experience-badge {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      padding: 12px 20px;
      background: var(--av-bg-surface, rgba(18, 34, 59, 0.85));
      border: 1px solid var(--av-border-default, rgba(255, 183, 3, 0.5));
      border-radius: var(--av-radius-md, 12px);
      box-shadow: var(--av-shadow-card);
      backdrop-filter: blur(10px);
    }

    .badge-icon-box { font-size: 1.8rem; }
    .badge-text-box strong {
      display: block;
      color: var(--av-color-accent, #FFB703);
      font-size: 1.05rem;
    }
    .badge-text-box span {
      font-size: 0.85rem;
      color: var(--av-text-secondary, #CBD5E1);
    }

    /* Slider Controls */
    .hero-slider-dots {
      position: absolute;
      bottom: 25px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 4;
      display: flex;
      gap: 10px;
    }

    .dot-btn {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.4);
      border: none;
      cursor: pointer;
      transition: all 0.3s;
    }

    .dot-btn.active {
      width: 32px;
      border-radius: 6px;
      background: var(--av-color-accent, #FFB703);
    }

    .slider-arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      z-index: 4;
      width: 48px;
      height: 48px;
      background: var(--av-bg-surface, rgba(18, 34, 59, 0.6));
      border: 1px solid var(--av-border-default, rgba(255, 255, 255, 0.2));
      border-radius: 50%;
      color: var(--av-text-primary, #ffffff);
      font-size: 1.8rem;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s;
      backdrop-filter: blur(4px);
    }

    .slider-arrow:hover {
      background: var(--av-color-accent, #FFB703);
      color: var(--av-text-inverse, #12223B);
      border-color: var(--av-color-accent, #FFB703);
    }

    .prev-arrow { left: 24px; }
    .next-arrow { right: 24px; }

    /* Stats Bar */
    .hero-stats-bar {
      position: relative;
      z-index: 4;
      background: var(--av-bg-dark, #0D192B);
      border-top: 1px solid var(--av-border-default, rgba(255, 255, 255, 0.08));
      padding: 30px 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 24px;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px 20px;
      background: var(--av-bg-surface, rgba(255, 255, 255, 0.03));
      border-radius: var(--av-radius-md, 12px);
      border: 1px solid var(--av-border-default, rgba(255, 255, 255, 0.05));
      transition: transform 0.3s;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      border-color: var(--av-color-accent, #FFB703);
    }

    .stat-icon-wrapper {
      width: 52px;
      height: 52px;
      border-radius: var(--av-radius-sm, 10px);
      background: rgba(255, 183, 3, 0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .stat-value {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--av-color-accent, #FFB703);
      margin: 0;
    }

    .stat-label {
      font-size: 0.9rem;
      color: var(--av-text-secondary, #94A3B8);
      margin: 2px 0 0 0;
    }

    @media (max-width: 768px) {
      .hero-carousel { min-height: 75vh; }
      .slider-arrow { display: none; }
      .hero-actions { flex-direction: column; align-items: stretch; }
      .btn { justify-content: center; }
    }
  `]
})
export class BuiltupHeroSliderComponent implements OnInit, OnDestroy {
  @Input() settings: Record<string, string> = {};
  @Input() data!: HeroSectionData | any;

  activeSlideIndex = 0;
  private intervalId: any;
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly styleService = inject(BuiltupStyleService);
  private readonly elementRef = inject(ElementRef);

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
    if (this.isBrowser && this.data?.items?.length > 1) {
      this.intervalId = setInterval(() => {
        this.nextSlide();
      }, 6000);
    }
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  goToSlide(index: number) {
    this.activeSlideIndex = index;
  }

  nextSlide() {
    if (!this.data?.items?.length) return;
    this.activeSlideIndex = (this.activeSlideIndex + 1) % this.data.items.length;
  }

  prevSlide() {
    if (!this.data?.items?.length) return;
    this.activeSlideIndex = (this.activeSlideIndex - 1 + this.data.items.length) % this.data.items.length;
  }
}
