import { Component, Input, OnInit, ElementRef, ViewEncapsulation, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-faqs',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <section class="builtup-faqs-section builtup-section builtup-faqs-scope" [id]="settings['anchorKey'] || 'faqs'">
      <div class="container">
        <!-- Section Header -->
        <div class="section-header-center">
          @if (settings['tag']) {
            <div class="section-tag-badge">
              <span class="tag-icon">❓</span>
              <span class="tag-text">{{ settings['tag'] }}</span>
            </div>
          }
          @if (settings['title']) {
            <h2 class="section-title">{{ settings['title'] }}</h2>
          }
          @if (settings['subtitle']) {
            <p class="section-subtitle">{{ settings['subtitle'] }}</p>
          }
        </div>

        <div class="faqs-layout-grid">
          <!-- Accordion List -->
          <div class="faqs-accordion-col" *ngIf="data?.items?.length">
            @for (faq of data.items; track $index) {
              <div 
                class="faq-accordion-item" 
                [class.open]="openFaqIndex() === $index">
                <button 
                  class="faq-question-btn" 
                  (click)="toggleFaq($index)"
                  [attr.aria-expanded]="openFaqIndex() === $index">
                  <span class="faq-q-text">{{ faq.question || faq.title }}</span>
                  <span class="faq-icon-toggle">
                    {{ openFaqIndex() === $index ? '−' : '+' }}
                  </span>
                </button>

                @if (openFaqIndex() === $index) {
                  <div class="faq-answer-box">
                    <p>{{ faq.answer || faq.description }}</p>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Help / Consultation Card Column -->
          <div class="faqs-side-card" *ngIf="settings['help_title'] || settings['help_phone']">
            <div class="help-card-inner">
              <div class="help-icon-circle">💬</div>
              <h3 class="help-title">{{ settings['help_title'] || 'هل لديك استفسار آخر؟' }}</h3>
              <p class="help-desc">
                {{ settings['help_desc'] || 'مهندسونا ومستشارونا جاهزون للإجابة على كافة تفاصيل وتكاليف مشروعك.' }}
              </p>

              @if (settings['help_phone']) {
                <div class="help-phone-row">
                  <span class="phone-icon">📞</span>
                  <strong class="ltr-dir">{{ settings['help_phone'] }}</strong>
                </div>
              }

              @if (settings['help_btn_text']) {
                <a [href]="settings['help_btn_url'] || '#contact'" class="btn-help-action">
                  {{ settings['help_btn_text'] }}
                </a>
              }
            </div>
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

    .builtup-faqs-section {
      padding: 100px 0;
      background: #F8FAFC;
      color: #12223B;
      position: relative;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .section-header-center {
      text-align: center;
      max-width: 750px;
      margin: 0 auto 60px auto;
    }

    .section-tag-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 16px;
      background: #E9F7FE;
      border-radius: 30px;
      margin-bottom: 16px;
    }

    .tag-icon { font-size: 0.95rem; }
    .tag-text {
      color: #0284C7;
      font-size: 0.9rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .section-title {
      font-size: clamp(1.8rem, 3.2vw, 2.5rem);
      font-weight: 800;
      line-height: 1.3;
      color: #12223B;
      margin: 0 0 16px 0;
    }

    .section-subtitle {
      font-size: 1.05rem;
      line-height: 1.7;
      color: #64748B;
      margin: 0;
    }

    .faqs-layout-grid {
      display: grid;
      grid-template-columns: 1.3fr 0.7fr;
      gap: 40px;
      align-items: flex-start;
    }

    .faqs-accordion-col {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .faq-accordion-item {
      background: #FFFFFF;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .faq-accordion-item.open {
      border-color: #FFB703;
      box-shadow: 0 8px 25px rgba(18, 34, 59, 0.08);
    }

    .faq-question-btn {
      width: 100%;
      padding: 20px 24px;
      background: transparent;
      border: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
      text-align: right;
      cursor: pointer;
      font-size: 1.08rem;
      font-weight: 700;
      color: #12223B;
      gap: 16px;
    }

    .faq-q-text { flex-grow: 1; }

    .faq-icon-toggle {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #F1F5F9;
      color: #12223B;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      font-weight: 700;
      flex-shrink: 0;
      transition: all 0.3s;
    }

    .faq-accordion-item.open .faq-icon-toggle {
      background: #FFB703;
      color: #12223B;
    }

    .faq-answer-box {
      padding: 0 24px 22px 24px;
      color: #64748B;
      font-size: 0.98rem;
      line-height: 1.7;
      border-top: 1px solid #F1F5F9;
      padding-top: 16px;
    }

    .faq-answer-box p { margin: 0; }

    /* Side Help Card */
    .faqs-side-card {
      background: #12223B;
      color: #ffffff;
      padding: 35px 28px;
      border-radius: 16px;
      box-shadow: 0 15px 35px rgba(18, 34, 59, 0.15);
    }

    .help-icon-circle {
      font-size: 2.2rem;
      margin-bottom: 16px;
    }

    .help-title {
      font-size: 1.3rem;
      font-weight: 800;
      color: #ffffff;
      margin: 0 0 12px 0;
    }

    .help-desc {
      font-size: 0.95rem;
      color: #94A3B8;
      line-height: 1.6;
      margin: 0 0 24px 0;
    }

    .help-phone-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.2rem;
      color: var(--av-color-accent, #FFB703);
      margin-bottom: 24px;
    }

    .btn-help-action {
      display: block;
      text-align: center;
      padding: 12px 20px;
      background: var(--av-color-accent, #FFB703);
      color: var(--av-color-primary, #12223B);
      font-weight: 700;
      border-radius: 8px;
      text-decoration: none;
      transition: all 0.3s;
    }

    .btn-help-action:hover {
      background: var(--av-color-accent, #FFB703);
      filter: brightness(0.9);
      transform: translateY(-2px);
    }

    .ltr-dir {
      direction: ltr;
      display: inline-block;
    }

    @media (max-width: 992px) {
      .faqs-layout-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class BuiltupFaqsComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data: any;

  private styleService = inject(BuiltupStyleService);
  private elementRef = inject(ElementRef);

  openFaqIndex = signal<number | null>(0);

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }

  toggleFaq(index: number) {
    if (this.openFaqIndex() === index) {
      this.openFaqIndex.set(null);
    } else {
      this.openFaqIndex.set(index);
    }
  }
}
