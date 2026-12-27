import { Component, Input, OnInit, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServicesSectionData } from '@aliens-verse/api-sdk';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-services',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <section
      class="builtup-services-section builtup-section builtup-services-scope"
      [id]="settings['anchorKey'] || 'services'"
    >
      <div
        class="elementor-element elementor-element-22383b9 e-con-full e-flex e-con e-parent"
        data-id="22383b9"
        data-element_type="container"
        data-e-type="container"
        data-settings='{"background_background":"classic"}'
      >
        <div
          class="elementor-element elementor-element-4e96ca5 e-flex e-con-boxed e-con e-child"
          data-id="4e96ca5"
          data-element_type="container"
          data-e-type="container"
        >
          <div class="e-con-inner">
            <div
              class="elementor-element elementor-element-1cba059 e-con-full e-flex e-con e-child"
              data-id="1cba059"
              data-element_type="container"
              data-e-type="container"
            >
              <div
                class="elementor-element elementor-element-8fe3355 at-heading-animation at-animation-heading-none elementor-widget elementor-widget-heading"
                data-id="8fe3355"
                data-element_type="widget"
                data-e-type="widget"
                data-widget_type="heading.default"
              >
                <div class="elementor-widget-container">
                  <h3 class="elementor-heading-title elementor-size-default">
                    {{ settings['tag'] || 'Our services' }}
                  </h3>
                </div>
              </div>
              <div
                class="elementor-element elementor-element-8281ce8 at-heading-animation at-animation-heading-style-3 elementor-widget elementor-widget-heading"
                data-id="8281ce8"
                data-element_type="widget"
                data-e-type="widget"
                data-widget_type="heading.default"
              >
                <div class="elementor-widget-container">
                  <h2 class="elementor-heading-title elementor-size-default">
                    {{ settings['title'] || 'Our construction services' }}
                  </h2>
                </div>
              </div>
              <div
                class="elementor-element elementor-element-3b44d86 elementor-widget__width-initial elementor-widget elementor-widget-text-editor"
                data-id="3b44d86"
                data-element_type="widget"
                data-e-type="widget"
                data-widget_type="text-editor.default"
              >
                <div class="elementor-widget-container">
                  <p>
                    {{
                      settings['subtitle'] ||
                        'We specialize in a wide range of construction services, including residential, commercial, and industrial projects.'
                    }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          class="elementor-element elementor-element-4748a3f e-con-full e-flex e-con e-child"
          data-id="4748a3f"
          data-element_type="container"
          data-e-type="container"
        >
          <!-- Service Grid Loop here -->
          @if (data.items && data.items.length) {
            @for (service of data.items; track service.title) {
              <div
                class="elementor-element elementor-element-355dfec e-con-full e-flex e-con e-child"
                data-id="355dfec"
                data-element_type="container"
                data-e-type="container"
              >
                <div
                  class="elementor-element elementor-element-1456859 service-item ekit-equal-height-disable elementor-widget elementor-widget-elementskit-image-box"
                  data-id="1456859"
                  data-element_type="widget"
                  data-e-type="widget"
                  data-widget_type="elementskit-image-box.default"
                >
                  <div class="elementor-widget-container">
                    <div class="ekit-wid-con">
                      <div
                        class="elementskit-info-image-box ekit-image-box text-left simple-card"
                      >
                        <a [href]="settings['service_btn_url'] || '#contact'">
                          <div
                            class="elementskit-box-header image-box-img-left"
                          >
                            <img
                              decoding="async"
                              width="1200"
                              height="800"
                              [src]="service.imageUrl"
                              class="attachment-full size-full"
                              [alt]="service.title"
                            />
                          </div>
                        </a>
                        <div class="elementskit-box-body ekit-image-box-body">
                          <div
                            class="elementskit-box-content ekit-image-box-body-inner"
                          >
                            <h3 class="elementskit-info-box-title">
                              {{ service.title }}
                            </h3>
                            <div class="elementskit-box-style-content">
                              {{ service.shortDescription }}
                            </div>
                          </div>
                          <div class="elementskit-box-footer">
                            <div class="box-footer">
                              <div class="btn-wraper">
                                <a
                                  [href]="
                                    settings['service_btn_url'] || '#contact'
                                  "
                                  class="elementskit-btn whitespace--normal"
                                >
                                  {{
                                    settings['service_btn_text'] || 'View More'
                                  }}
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
            }
          }
        </div>
        <div
          class="elementor-element elementor-element-97891ae e-flex e-con-boxed e-con e-child"
          data-id="97891ae"
          data-element_type="container"
          data-e-type="container"
        >
          <div class="e-con-inner">
            <div
              class="elementor-element elementor-element-55792ef e-con-full e-flex e-con e-child"
              data-id="55792ef"
              data-element_type="container"
              data-e-type="container"
            >
              <div
                class="elementor-element elementor-element-c5fa780 elementor-widget elementor-widget-button"
                data-id="c5fa780"
                data-element_type="widget"
                data-e-type="widget"
                data-widget_type="button.default"
              >
                <div class="elementor-widget-container">
                  <div class="elementor-button-wrapper">
                    <a
                      class="elementor-button elementor-button-link elementor-size-sm"
                      [href]="settings['view_all_url'] || '#services'"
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
                          settings['view_all_text'] || 'view all services'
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
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        font-family: 'DM Sans', 'Manrope', system-ui, sans-serif;
      }

      /* Original elementor CSS overrides */
      .elementor-element-355dfec {
        flex: 1 1 300px;
      }
    `,
  ],
})
export class BuiltupServicesComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data!: ServicesSectionData;

  private readonly styleService = inject(BuiltupStyleService);
  private readonly elementRef = inject(ElementRef);

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }
}
