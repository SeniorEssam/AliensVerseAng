import { Component, Input, OnInit, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeroSectionData } from '@aliens-verse/api-sdk';
import { BuiltupStyleService } from '../builtup-style.service';
import { Router } from '@angular/router';
import { TenantResolverService } from '@aliens-verse/api-sdk';

@Component({
  selector: 'av-builtup-hero-static',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <div class="elementor elementor-10 builtup-section builtup-hero-static-scope" [id]="settings['anchorKey'] || 'home'">
      <div
        class="elementor-element elementor-element-70b33d8 e-con-full hero-shape-1 e-flex e-con e-parent"
        data-id="70b33d8"
        data-element_type="container"
        data-e-type="container"
      >
        <div
          data-ekitparallax='{"ekit_section_parallax_bg":"yes","ekit_section_parallax_bg_speed":0.5,"elementor_lazy_load":"1"}'
          class="elementor-element elementor-element-fe91c30 e-flex e-con-boxed e-con e-child"
          data-id="fe91c30"
          data-element_type="container"
          data-e-type="container"
          data-settings='{"background_background":"classic"}'
          [style.background-image]="
            settings['hero_bg'] ? 'url(' + settings['hero_bg'] + ')' : null
          "
        >
          <div class="e-con-inner">
            <div
              class="elementor-element elementor-element-5f24818 e-con-full e-flex e-con e-child"
              data-id="5f24818"
              data-element_type="container"
              data-e-type="container"
            >
              <div
                class="elementor-element elementor-element-17ea61f at-heading-animation at-animation-heading-none elementor-widget elementor-widget-heading animated fadeInUp"
                data-id="17ea61f"
                data-element_type="widget"
                data-e-type="widget"
                data-settings='{"_animation":"fadeInUp","ekit_we_effect_on":"none"}'
                data-widget_type="heading.default"
              >
                <div class="elementor-widget-container">
                  <h3 class="elementor-heading-title elementor-size-default">
                    {{ settings['tag'] || 'Welcome to builtup' }}
                  </h3>
                </div>
              </div>
              <div
                class="elementor-element elementor-element-f3f7de9 at-heading-animation at-animation-heading-style-3 elementor-widget elementor-widget-heading"
                data-id="f3f7de9"
                data-element_type="widget"
                data-e-type="widget"
                data-settings='{"ekit_we_effect_on":"none"}'
                data-widget_type="heading.default"
              >
                <div class="elementor-widget-container">
                  <h1 class="elementor-heading-title elementor-size-default">
                    {{
                      settings['title'] ||
                        'Building dreams with precision and excellence'
                    }}
                  </h1>
                </div>
              </div>
              <div
                class="elementor-element elementor-element-09bd4ae elementor-widget elementor-widget-text-editor animated fadeInUp"
                data-id="09bd4ae"
                data-element_type="widget"
                data-e-type="widget"
                data-settings='{"_animation":"fadeInUp","_animation_delay":100,"ekit_we_effect_on":"none"}'
                data-widget_type="text-editor.default"
              >
                <div class="elementor-widget-container">
                  <p>
                    {{
                      settings['description'] ||
                        'we specialize in turning visions into reality with exceptional craftsmanship and meticulous attention to detail. With years of experience and a commitment to quality.'
                    }}
                  </p>
                </div>
              </div>
              <div
                class="elementor-element elementor-element-f877922 e-con-full e-flex e-con e-child animated fadeInUp"
                data-id="f877922"
                data-element_type="container"
                data-e-type="container"
                data-settings='{"animation":"fadeInUp","animation_delay":200}'
              >
                <div
                  class="elementor-element elementor-element-bbaeda4 elementor-widget elementor-widget-button"
                  data-id="bbaeda4"
                  data-element_type="widget"
                  data-e-type="widget"
                  data-settings='{"ekit_we_effect_on":"none"}'
                  data-widget_type="button.default"
                >
                  <div class="elementor-widget-container">
                    <div class="elementor-button-wrapper">
                      <a
                        class="elementor-button elementor-button-link elementor-size-sm"
                        [href]="
                          buildLink(
                            settings['primary_btn_url'] || 'contact-us/'
                          )
                        "
                      >
                        <span class="elementor-button-content-wrapper">
                          <span class="elementor-button-icon">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                            >
                              <path
                                d="M12.75 15L15.75 12M15.75 12L12.75 9M15.75 12H8.25M21 12C21 13.1819 20.7672 14.3522 20.3149 15.4442C19.8626 16.5361 19.1997 17.5282 18.364 18.364C17.5282 19.1997 16.5361 19.8626 15.4442 20.3149C14.3522 20.7672 13.1819 21 12 21C10.8181 21 9.64778 20.7672 8.55585 20.3149C7.46392 19.8626 6.47177 19.1997 5.63604 18.364C4.80031 17.5282 4.13738 16.5361 3.68508 15.4442C3.23279 14.3522 3 13.1819 3 12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.3869 3 16.6761 3.94821 18.364 5.63604C20.0518 7.32387 21 9.61305 21 12Z"
                                stroke="white"
                                stroke-width="1.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              ></path>
                            </svg>
                          </span>
                          <span class="elementor-button-text">{{
                            settings['primary_btn_text'] || 'get started'
                          }}</span>
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
                <div
                  class="elementor-element elementor-element-1f6da57 btn-highlighted elementor-widget elementor-widget-button"
                  data-id="1f6da57"
                  data-element_type="widget"
                  data-e-type="widget"
                  data-settings='{"ekit_we_effect_on":"none"}'
                  data-widget_type="button.default"
                >
                  <div class="elementor-widget-container">
                    <div class="elementor-button-wrapper">
                      <a
                        class="elementor-button elementor-button-link elementor-size-xl"
                        [href]="
                          buildLink(
                            settings['secondary_btn_url'] || 'projects/'
                          )
                        "
                      >
                        <span class="elementor-button-content-wrapper">
                          <span class="elementor-button-icon">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                            >
                              <path
                                d="M12.75 15L15.75 12M15.75 12L12.75 9M15.75 12H8.25M21 12C21 13.1819 20.7672 14.3522 20.3149 15.4442C19.8626 16.5361 19.1997 17.5282 18.364 18.364C17.5282 19.1997 16.5361 19.8626 15.4442 20.3149C14.3522 20.7672 13.1819 21 12 21C10.8181 21 9.64778 20.7672 8.55585 20.3149C7.46392 19.8626 6.47177 19.1997 5.63604 18.364C4.80031 17.5282 4.13738 16.5361 3.68508 15.4442C3.23279 14.3522 3 13.1819 3 12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.3869 3 16.6761 3.94821 18.364 5.63604C20.0518 7.32387 21 9.61305 21 12Z"
                                stroke="white"
                                stroke-width="1.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              ></path>
                            </svg>
                          </span>
                          <span class="elementor-button-text">{{
                            settings['secondary_btn_text'] || 'view Projects'
                          }}</span>
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
    `,
  ],
})
export class BuiltupHeroStaticComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data!: HeroSectionData | any;

  private styleService = inject(BuiltupStyleService);
  private elementRef = inject(ElementRef);
  private router = inject(Router);
  private tenantResolver = inject(TenantResolverService);

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }

  buildLink(url: string): string {
    if (!url) return '#';
    if (url.startsWith('#')) {
      return this.router.url.split('#')[0] + url;
    }
    const cleanUrl = url.replace(/\/$/, '');
    return cleanUrl === ''
      ? this.tenantResolver.buildUrl('')
      : this.tenantResolver.buildUrl(cleanUrl);
  }
}
