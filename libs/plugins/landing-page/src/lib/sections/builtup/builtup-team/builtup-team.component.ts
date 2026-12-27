import { Component, Input, OnInit, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-team',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <section class="builtup-team-section builtup-section builtup-team-scope" [id]="settings['anchorKey'] || 'team'">
      <div class="elementor-element elementor-element-28b133e e-con-full e-flex e-con e-parent" data-id="28b133e" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;}">
        <div class="elementor-element elementor-element-dbe44a9 e-con-full e-flex e-con e-child" data-id="dbe44a9" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;}">
          <div class="elementor-element elementor-element-f104660 e-flex e-con-boxed e-con e-child" data-id="f104660" data-element_type="container" data-e-type="container">
            <div class="e-con-inner">
              <div class="elementor-element elementor-element-864c4b5 at-heading-animation at-animation-heading-style-3 elementor-widget elementor-widget-heading" data-id="864c4b5" data-element_type="widget" data-e-type="widget" data-widget_type="heading.default">
                <div class="elementor-widget-container">
                  <h1 class="elementor-heading-title elementor-size-default">{{ settings['title'] || 'Our Team' }}</h1>				
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="elementor-element elementor-element-eaa52d3 e-flex e-con-boxed e-con e-parent" data-id="eaa52d3" data-element_type="container" data-e-type="container">
        <div class="e-con-inner">
          <div class="elementor-element elementor-element-32bf61a e-con-full e-flex e-con e-child" data-id="32bf61a" data-element_type="container" data-e-type="container" style="flex-direction: row; flex-wrap: wrap; justify-content: center;">
            
            @for (member of data?.items; track $index) {
              <div class="elementor-element elementor-element-9d02418 e-con-full e-flex e-con e-child" data-element_type="container" data-e-type="container" style="width: 33.333%; padding: 10px;">
                <div class="elementor-element elementor-element-c462683 team-member-item elementor-widget elementor-widget-elementskit-team" data-element_type="widget" data-e-type="widget" data-widget_type="elementskit-team.default">
                  <div class="elementor-widget-container">
                    <div class="ekit-wid-con">								
                      <div class="profile-card elementor-animation- text-left ekit-team-style-default">
                        <a aria-label="profile" href="javascript:void(0)" class="ekit-team-popup">
                          <div class="profile-header ekit-team-img ekit-img-overlay ekit-team-img-block">
                            <img fetchpriority="high" decoding="async" width="412" height="379" [src]="member.image || member.imageUrl" class="attachment-full size-full" [alt]="member.name">				
                          </div>
                        </a>
                        <div class="profile-body">
                          <h2 class="profile-title">
                            <a aria-label="profile" href="javascript:void(0)" class="ekit-team-popup">
                              {{ member.name }}						
                            </a>
                          </h2>
                          <p class="profile-designation">{{ member.role || member.position }}</p>
                          @if (member.bio || member.description) {
                            <p class="profile-designation" style="font-size: 0.9em; margin-top: 10px; color: #666;">{{ member.bio || member.description }}</p>
                          }
                        </div>
                        <div class="profile-footer">
                          <ul class="ekit-team-social-list">
                            @if (member.facebookUrl) {
                              <li>
                                <a [href]="member.facebookUrl" aria-label="Facebook">
                                  <i aria-hidden="true" class="icon icon-facebook"></i>			
                                </a>
                              </li>
                            }
                            @if (member.twitterUrl) {
                              <li>
                                <a [href]="member.twitterUrl" aria-label="twitter">
                                  <i aria-hidden="true" class="icon icon-x-twitter"></i>			
                                </a>
                              </li>
                            }
                            @if (member.instagramUrl) {
                              <li>
                                <a [href]="member.instagramUrl" aria-label="instagram">
                                  <i aria-hidden="true" class="icon icon-instagram-1"></i>			
                                </a>
                              </li>
                            }
                          </ul>
                        </div>
                      </div>
                    </div>				
                  </div>
                </div>
              </div>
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
  `]
})
export class BuiltupTeamComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data: any;

  private readonly styleService = inject(BuiltupStyleService);
  private readonly elementRef = inject(ElementRef);

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }
}
