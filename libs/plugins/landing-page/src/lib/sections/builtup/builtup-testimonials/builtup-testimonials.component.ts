import { Component, Input, OnInit, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TestimonialsSectionData } from '@aliens-verse/api-sdk';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-testimonials',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <section class="builtup-testimonials-section builtup-section builtup-testimonials-scope" [id]="settings['anchorKey'] || 'testimonials'">
      <div class="elementor-element elementor-element-7bb9273 e-flex e-con-boxed e-con e-parent" data-id="7bb9273" data-element_type="container" data-e-type="container">
        <div class="e-con-inner">
          <div class="elementor-element elementor-element-256f3db e-con-full e-flex e-con e-child" data-id="256f3db" data-element_type="container" data-e-type="container">
            <div class="elementor-element elementor-element-08bb083 at-heading-animation at-animation-heading-none elementor-widget elementor-widget-heading" data-id="08bb083" data-element_type="widget" data-e-type="widget" data-widget_type="heading.default">
              <div class="elementor-widget-container">
                <h3 class="elementor-heading-title elementor-size-default">{{ settings['tag'] || 'Testimonials' }}</h3>				
              </div>
            </div>
            <div class="elementor-element elementor-element-92123f7 at-heading-animation at-animation-heading-style-3 elementor-widget elementor-widget-heading" data-id="92123f7" data-element_type="widget" data-e-type="widget" data-widget_type="heading.default">
              <div class="elementor-widget-container">
                <h2 class="elementor-heading-title elementor-size-default">{{ settings['title'] || 'What people are saying about us' }}</h2>				
              </div>
            </div>
            <div class="elementor-element elementor-element-6d86cde elementor-widget__width-initial elementor-widget elementor-widget-text-editor" data-id="6d86cde" data-element_type="widget" data-e-type="widget" data-widget_type="text-editor.default">
              <div class="elementor-widget-container">
                <p>{{ settings['subtitle'] || 'We specialize in a wide range of construction services, including residential, commercial, and industrial projects.' }}</p>								
              </div>
            </div>
          </div>
          <div class="elementor-element elementor-element-f869698 e-con-full e-flex e-con e-child" data-id="f869698" data-element_type="container" data-e-type="container">
            <div class="elementor-element elementor-element-65aa66b testimonial-item elementor-widget elementor-widget-elementskit-testimonial" data-id="65aa66b" data-element_type="widget" data-e-type="widget" data-widget_type="elementskit-testimonial.default">
              <div class="elementor-widget-container">
                <div class="ekit-wid-con">
                  <div class="elementskit-testimonial-slider ekit_testimonial_style_5 arrow_inside slider-dotted">
                    <div class="ekit-main-swiper swiper">
                      <div class="swiper-wrapper" style="display: flex; flex-wrap: wrap; justify-content: center;">
                        @for (item of data?.items; track $index) {
                          <div class="swiper-slide" style="width: 33.333%; padding: 15px; box-sizing: border-box;">
                            <div class="swiper-slide-inner">
                              <div class="elementskit-single-testimonial-slider elementskit-testimonial-slider-block-style elementskit-testimonial-slider-block-style-two">
                                <div class="elementskit-commentor-header">
                                  <ul class="elementskit-stars">
                                    @for (star of getStars(item.rating); track $index) {
                                      <li><a><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512" style="width: 16px; height: 16px;"><path d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z" style="fill: var(--av-color-accent, #FFB703)"></path></svg></a></li>
                                    }
                                  </ul>
                                  <div class="elementskit-icon-content elementskit-watermark-icon"></div>
                                </div>
                                <div class="elementskit-commentor-content">
                                  <p>{{ item.content || item.shortDescription || item.feedback }}</p>
                                </div>
                                <div class="elementskit-commentor-bio">
                                  <div class="elementkit-commentor-details client_left">
                                    <div class="elementskit-commentor-image ekit-testimonial--avatar">
                                      <img loading="lazy" decoding="async" width="65" height="65" [src]="item.imageUrl" class="attachment-full size-full" [alt]="item.clientName">										
                                    </div>
                                    <div class="elementskit-profile-info">
                                      <strong class="elementskit-author-name">{{ item.clientName }}</strong>
                                      <span class="elementskit-author-des">{{ item.clientPosition }} {{ item.clientCompany ? '- ' + item.clientCompany : '' }}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        }
                      </div>
                      <div class="swiper-pagination"></div>
                    </div>
                  </div>
                </div>
              </div>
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
  `]
})
export class BuiltupTestimonialsComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data!: TestimonialsSectionData | any;

  private readonly styleService = inject(BuiltupStyleService);
  private readonly elementRef = inject(ElementRef);

  getStars(count: number): number[] {
    return Array(Math.min(5, Math.max(1, count || 5))).fill(0);
  }

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }
}
