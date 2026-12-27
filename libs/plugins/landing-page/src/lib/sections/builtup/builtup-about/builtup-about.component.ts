import { Component, Input, OnInit, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AboutSectionData } from '@aliens-verse/api-sdk';
import { BuiltupStyleService } from '../builtup-style.service';
import { Router } from '@angular/router';
import { TenantResolverService } from '@aliens-verse/api-sdk';

@Component({
  selector: 'av-builtup-about',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <div class="elementor elementor-10 builtup-section builtup-about-scope" [id]="settings['anchorKey'] || 'about'">
      <div class="elementor-element elementor-element-be7fc9d e-con-full e-flex e-con e-parent" data-id="be7fc9d" data-element_type="container" data-e-type="container">
        <div class="elementor-element elementor-element-ec381d2 e-con-full e-flex e-con e-child" data-id="ec381d2" data-element_type="container" data-e-type="container">
          <div class="elementor-element elementor-element-5791a6a at-image-animation at-animation-image-style-1 elementor-widget elementor-widget-image" data-id="5791a6a" data-element_type="widget" data-e-type="widget" data-settings="{&quot;ekit_we_effect_on&quot;:&quot;none&quot;}" data-widget_type="image.default">
            <div class="elementor-widget-container">
              <img fetchpriority="high" decoding="async" width="574" height="659" [src]="data?.aboutImage || settings['image_main'] || 'assets/builtup-template/wp-content/uploads/2024/06/about-us-img.png'" class="attachment-full size-full wp-image-872" [alt]="data?.title || 'About Us'">															
            </div>
          </div>
        </div>
        <div class="elementor-element elementor-element-a54d303 e-con-full e-flex e-con e-child" data-id="a54d303" data-element_type="container" data-e-type="container">
          <div class="elementor-element elementor-element-11fc39c at-heading-animation at-animation-heading-none elementor-widget elementor-widget-heading animated fadeInUp" data-id="11fc39c" data-element_type="widget" data-e-type="widget" data-settings="{&quot;_animation&quot;:&quot;fadeInUp&quot;,&quot;ekit_we_effect_on&quot;:&quot;none&quot;}" data-widget_type="heading.default">
            <div class="elementor-widget-container">
              <h3 class="elementor-heading-title elementor-size-default">{{ data?.shortDescription || settings['subtitle'] || 'About Us' }}</h3>				
            </div>
          </div>
          <div class="elementor-element elementor-element-2261fd2 at-heading-animation at-animation-heading-style-3 elementor-widget elementor-widget-heading" data-id="2261fd2" data-element_type="widget" data-e-type="widget" data-settings="{&quot;ekit_we_effect_on&quot;:&quot;none&quot;}" data-widget_type="heading.default">
            <div class="elementor-widget-container">
              <h2 class="elementor-heading-title elementor-size-default">{{ data?.title || settings['title'] || 'Crafting structures that last a lifetime' }}</h2>				
            </div>
          </div>
          <div class="elementor-element elementor-element-8fbf117 elementor-widget elementor-widget-text-editor animated fadeInUp" data-id="8fbf117" data-element_type="widget" data-e-type="widget" data-settings="{&quot;_animation&quot;:&quot;fadeInUp&quot;,&quot;_animation_delay&quot;:100,&quot;ekit_we_effect_on&quot;:&quot;none&quot;}" data-widget_type="text-editor.default">
            <div class="elementor-widget-container">
              <p>{{ data?.longDescription || settings['description'] || 'Crafting structures that last a lifetime requires a holistic approach that integrates advanced materials, resilient design, regular maintenance, and sustainability practices. By learning from historical examples and leveraging modern technology.' }}</p>								
            </div>
          </div>
          <div class="elementor-element elementor-element-b3ae5c3 e-con-full e-flex e-con e-child animated fadeInUp" data-id="b3ae5c3" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;,&quot;animation&quot;:&quot;fadeInUp&quot;,&quot;animation_delay&quot;:200}">
            <div class="elementor-element elementor-element-2b502a2 elementor-align-start elementor-icon-list--layout-traditional elementor-list-item-link-full_width elementor-widget elementor-widget-icon-list" data-id="2b502a2" data-element_type="widget" data-e-type="widget" data-settings="{&quot;ekit_we_effect_on&quot;:&quot;none&quot;}" data-widget_type="icon-list.default">
              <div class="elementor-widget-container">
                <ul class="elementor-icon-list-items">
                  <li class="elementor-icon-list-item" *ngFor="let feat of data?.highlights || [
                    {title: 'Comprehensive Services'},
                    {title: 'Advanced Technology'},
                    {title: 'Transparent Communication'}
                  ]">
                    <span class="elementor-icon-list-icon">
                      <svg aria-hidden="true" class="e-font-icon-svg e-fas-check-circle" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path d="M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.249-16.379-6.249-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.249 16.379 6.249 22.628.001z"></path></svg>						
                    </span>
                    <span class="elementor-icon-list-text">{{ feat.title }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="elementor-element elementor-element-096a792 e-con-full e-flex e-con e-child animated fadeInUp" data-id="096a792" data-element_type="container" data-e-type="container" data-settings="{&quot;animation&quot;:&quot;fadeInUp&quot;,&quot;animation_delay&quot;:300}">
            <div class="elementor-element elementor-element-e62f738 elementor-widget elementor-widget-button" data-id="e62f738" data-element_type="widget" data-e-type="widget" data-settings="{&quot;ekit_we_effect_on&quot;:&quot;none&quot;}" data-widget_type="button.default">
              <div class="elementor-widget-container">
                <div class="elementor-button-wrapper">
                  <a class="elementor-button elementor-button-link elementor-size-sm" [href]="buildLink(settings['btn_url'] || 'contact-us/')">
                    <span class="elementor-button-content-wrapper">
                      <span class="elementor-button-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12.75 15L15.75 12M15.75 12L12.75 9M15.75 12H8.25M21 12C21 13.1819 20.7672 14.3522 20.3149 15.4442C19.8626 16.5361 19.1997 17.5282 18.364 18.364C17.5282 19.1997 16.5361 19.8626 15.4442 20.3149C14.3522 20.7672 13.1819 21 12 21C10.8181 21 9.64778 20.7672 8.55585 20.3149C7.46392 19.8626 6.47177 19.1997 5.63604 18.364C4.80031 17.5282 4.13738 16.5361 3.68508 15.4442C3.23279 14.3522 3 13.1819 3 12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.3869 3 16.6761 3.94821 18.364 5.63604C20.0518 7.32387 21 9.61305 21 12Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>			
                      </span>
                      <span class="elementor-button-text">{{ settings['btn_text'] || 'Get Free Quote' }}</span>
                    </span>
                  </a>
                </div>
              </div>
            </div>
            <div class="elementor-element elementor-element-2614ad9 elementor-position-inline-start elementor-mobile-position-inline-start about-us-contact-support elementor-view-default elementor-widget elementor-widget-icon-box" data-id="2614ad9" data-element_type="widget" data-e-type="widget" data-settings="{&quot;ekit_we_effect_on&quot;:&quot;none&quot;}" data-widget_type="icon-box.default">
              <div class="elementor-widget-container">
                <div class="elementor-icon-box-wrapper">
                  <div class="elementor-icon-box-icon">
                    <a [href]="'tel:' + (settings['phone'] || '+1 809 120 6705')" class="elementor-icon" tabindex="-1" aria-label="call support center 24X7">
                      <svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70" fill="none"><g clip-path="url(#clip0_389_16083)"><path d="M68.5417 32.0833C67.7367 32.0833 67.0833 31.43 67.0833 30.625C67.0833 15.3475 54.6525 2.91667 39.375 2.91667C38.57 2.91667 37.9167 2.26333 37.9167 1.45833C37.9167 0.653333 38.57 0 39.375 0C56.2625 0 70 13.7375 70 30.625C70 31.43 69.3467 32.0833 68.5417 32.0833ZM58.3333 30.625C58.3333 20.1717 49.8283 11.6667 39.375 11.6667C38.57 11.6667 37.9167 12.32 37.9167 13.125C37.9167 13.93 38.57 14.5833 39.375 14.5833C48.2213 14.5833 55.4167 21.7788 55.4167 30.625C55.4167 31.43 56.07 32.0833 56.875 32.0833C57.68 32.0833 58.3333 31.43 58.3333 30.625ZM64.8492 64.9571L67.7017 61.6758C69.1833 60.1942 70 58.2225 70 56.1283C70 54.0342 69.1833 52.0596 67.5588 50.4554L60.4246 44.9925C57.3679 41.9358 52.395 41.9329 49.3325 44.9838L44.8642 49.3413C34.1308 44.9692 25.3867 36.2163 20.6733 25.1242L25.0133 20.6763C28.0729 17.6167 28.0729 12.6379 25.1388 9.72125L19.425 2.30417C16.4587 -0.662083 11.2204 -0.592083 8.4 2.23708L4.97583 5.22375C1.76458 8.4175 0 12.7546 0 17.43C0 40.0312 29.9688 70 52.57 70C57.2454 70 61.5796 68.2354 64.8492 64.9571ZM17.2346 4.2175L22.9483 11.6346C24.8704 13.5567 24.8704 16.6863 22.9367 18.6229L17.9142 23.7738C17.5117 24.1879 17.3892 24.8004 17.605 25.3371C22.6479 37.8933 32.5179 47.7604 44.6892 52.4037C45.22 52.6079 45.8208 52.4825 46.2262 52.0887L51.3771 47.0662C51.3771 47.0662 51.3858 47.0575 51.3887 47.0517C53.2525 45.185 56.3588 45.0654 58.5054 47.1771L65.6396 52.64C67.5617 54.5621 67.5617 57.6888 65.5725 59.6867L62.7171 62.9679C60.0688 65.6221 56.4638 67.0833 52.57 67.0833C31.6867 67.0833 2.91667 38.3133 2.91667 17.43C2.91667 13.5363 4.37792 9.93125 6.96208 7.35L10.3892 4.36042C11.3692 3.38042 12.6613 2.90208 13.9329 2.90208C15.155 2.90208 16.3567 3.34542 17.2375 4.22042L17.2346 4.2175Z" style="fill: var(--av-color-accent, #FFB703)"></path></g><defs><clipPath id="clip0_389_16083"><rect width="70" height="70" fill="white"></rect></clipPath></defs></svg>				
                    </a>
                  </div>
                  <div class="elementor-icon-box-content">
                    <h3 class="elementor-icon-box-title">
                      <a [href]="'tel:' + (settings['phone'] || '+1 809 120 6705')">
                        {{ settings['phone_label'] || 'call support center 24X7' }}						
                      </a>
                    </h3>
                    <p class="elementor-icon-box-description">
                      {{ settings['phone'] || '+1 809 120 6705' }}					
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class BuiltupAboutComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data!: AboutSectionData | any;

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
    return cleanUrl === '' ? this.tenantResolver.buildUrl('') : this.tenantResolver.buildUrl(cleanUrl);
  }
}

