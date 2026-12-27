import { Component, Input, OnInit, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-cta',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <section class="builtup-cta-section builtup-section builtup-cta-scope" [id]="settings['anchorKey'] || 'cta'">
      <div class="cta-overlay" [style.background-image]="settings['cta_bg'] ? 'url(' + settings['cta_bg'] + ')' : ''"></div>

      <div class="container cta-container">
        <div class="cta-content-center">
          @if (settings['tag']) {
            <div class="cta-tag-badge">
              <span class="tag-icon">⚡</span>
              <span class="tag-text">{{ settings['tag'] }}</span>
            </div>
          }

          <h2 class="cta-title" *ngIf="settings['title']">
            {{ settings['title'] }}
          </h2>

          <p class="cta-subtitle" *ngIf="settings['subtitle'] || settings['description']">
            {{ settings['subtitle'] || settings['description'] }}
          </p>

          <div class="cta-actions-row">
            @if (settings['primary_btn_text']) {
              <a [href]="settings['primary_btn_url'] || '#contact'" class="btn-cta-gold">
                <span>{{ settings['primary_btn_text'] }}</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
            }

            @if (settings['phone']) {
              <a [href]="'tel:' + settings['phone']" class="btn-cta-phone">
                <span class="phone-icon-box">📞</span>
                <div class="phone-info">
                  <span class="phone-label">{{ settings['phone_label'] || 'اتصل بنا مباشرة' }}</span>
                  <strong class="phone-number ltr-dir">{{ settings['phone'] }}</strong>
                </div>
              </a>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      font-family: 'DM Sans', 'Manrope', system-ui, sans-serif;
    }

    .builtup-cta-section {
      position: relative;
      padding: 100px 0;
      background: var(--av-color-primary, #12223B);
      color: #ffffff;
      overflow: hidden;
      text-align: center;
    }

    .cta-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        135deg,
        rgba(18, 34, 59, 0.95) 0%,
        rgba(18, 34, 59, 0.85) 100%
      );
      background-size: cover;
      background-position: center;
      z-index: 1;
    }

    .cta-container {
      position: relative;
      z-index: 2;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .cta-content-center {
      max-width: 800px;
      margin: 0 auto;
    }

    .cta-tag-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 18px;
      background: rgba(255, 183, 3, 0.15);
      border: 1px solid var(--av-color-accent, #FFB703);
      border-radius: 30px;
      margin-bottom: 20px;
    }

    .tag-icon { font-size: 0.95rem; }
    .tag-text {
      color: var(--av-color-accent, #FFB703);
      font-size: 0.9rem;
      font-weight: 700;
    }

    .cta-title {
      font-size: clamp(2rem, 4vw, 3.2rem);
      font-weight: 800;
      line-height: 1.25;
      color: #ffffff;
      margin: 0 0 20px 0;
    }

    .cta-subtitle {
      font-size: clamp(1rem, 2vw, 1.2rem);
      line-height: 1.7;
      color: #CBD5E1;
      margin: 0 0 40px 0;
    }

    .cta-actions-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 24px;
    }

    .btn-cta-gold {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 16px 36px;
      font-size: 1.05rem;
      font-weight: 700;
      border-radius: 8px;
      background: var(--av-color-accent, #FFB703);
      color: var(--av-color-primary, #12223B);
      text-decoration: none;
      box-shadow: 0 8px 25px rgba(255, 183, 3, 0.4);
      transition: all 0.3s;
    }

    .btn-cta-gold:hover {
      background: var(--av-color-accent, #FFB703);
      filter: brightness(0.9);
      transform: translateY(-2px);
    }

    .btn-cta-phone {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      padding: 12px 24px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 8px;
      color: #ffffff;
      text-decoration: none;
      transition: all 0.3s;
      text-align: right;
    }

    .btn-cta-phone:hover {
      background: rgba(255, 255, 255, 0.15);
      border-color: var(--av-color-accent, #FFB703);
    }

    .phone-icon-box {
      font-size: 1.5rem;
      color: var(--av-color-accent, #FFB703);
    }

    .phone-label {
      display: block;
      font-size: 0.8rem;
      color: #94A3B8;
    }

    .phone-number {
      display: block;
      font-size: 1.1rem;
      color: var(--av-color-accent, #FFB703);
    }

    .ltr-dir {
      direction: ltr;
      display: inline-block;
    }
  `]
})
export class BuiltupCtaComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data: any;

  private styleService = inject(BuiltupStyleService);
  private elementRef = inject(ElementRef);

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }
}
