import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  ElementRef,
  ViewEncapsulation,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  PublicContextService,
  TenantResolverService,
} from '@aliens-verse/api-sdk';
import { Router } from '@angular/router';
import { BuiltupStyleService } from '../builtup-style.service';

interface BuiltupMenuItem {
  label: string;
  url: string;
}

@Component({
  selector: 'av-builtup-header',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <div
      class="ekit-template-content-markup ekit-template-content-header ekit-template-content-theme-support builtup-section builtup-header-scope"
      [class.scrolled]="isScrolled"
    >
      <div
        data-elementor-type="wp-post"
        data-elementor-id="225"
        class="elementor elementor-225"
      >
        <div
          class="elementor-element elementor-element-3c0e001 e-con-full e-flex e-con e-parent"
          data-id="3c0e001"
          data-element_type="container"
          data-e-type="container"
        >
          <div
            class="elementor-element elementor-element-159e7cf e-con-full e-flex e-con e-child"
            data-id="159e7cf"
            data-element_type="container"
            data-e-type="container"
          >
            <!-- Logo -->
            <div
              class="elementor-element elementor-element-08aa86c e-con-full e-flex e-con e-child"
              data-id="08aa86c"
              data-element_type="container"
              data-e-type="container"
            >
              <div
                class="elementor-element elementor-element-d7183c8 elementor-widget elementor-widget-builtup-site-logo"
                data-id="d7183c8"
                data-element_type="widget"
                data-e-type="widget"
                data-settings='{"align":"left","ekit_we_effect_on":"none"}'
                data-widget_type="builtup-site-logo.default"
              >
                <div class="elementor-widget-container">
                  <div class="ata-site-logo">
                    <a class="elementor-clickable" [href]="buildLink('/')">
                      <div class="ata-site-logo-set">
                        <div class="ata-site-logo-container">
                          @if (logoUrl) {
                            <img
                              class="ata-site-logo-img elementor-animation-"
                              [src]="settings['logo_url'] || logoUrl"
                              [alt]="companyInfo()?.company_name || 'Logo'"
                            />
                          } @else {
                            <span
                              style="color: white; font-weight: bold; font-size: 1.5rem;"
                              >{{
                                companyInfo()?.company_name || 'BuiltUp'
                              }}</span
                            >
                          }
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- Menu -->
            <div
              class="elementor-element elementor-element-d936ea6 e-con-full e-flex e-con e-child"
              data-id="d936ea6"
              data-element_type="container"
              data-e-type="container"
            >
              <div
                class="elementor-element elementor-element-d67d018 header-menu elementor-widget elementor-widget-ekit-nav-menu"
                data-id="d67d018"
                data-element_type="widget"
                data-e-type="widget"
                data-settings='{"ekit_we_effect_on":"none"}'
                data-widget_type="ekit-nav-menu.default"
              >
                <div class="elementor-widget-container">
                  <nav
                    class="ekit-wid-con ekit_menu_responsive_tablet"
                    data-hamburger-icon="icon icon-menu-11"
                    data-hamburger-icon-type="icon"
                    data-responsive-breakpoint="1024"
                    data-close-on-anchor="no"
                  >
                    <button
                      class="elementskit-menu-hamburger elementskit-menu-toggler"
                      type="button"
                      aria-label="hamburger-icon"
                      (click)="toggleMobileMenu()"
                    >
                      <i
                        aria-hidden="true"
                        class="ekit-menu-icon icon icon-menu-11"
                      ></i>
                    </button>
                    <div
                      id="ekit-megamenu-header-menu"
                      class="elementskit-menu-container elementskit-menu-offcanvas-elements elementskit-navbar-nav-default ekit-nav-menu-one-page- ekit-nav-dropdown-hover"
                      [class.active]="isMobileMenuOpen"
                    >
                      <ul
                        id="menu-header-menu"
                        class="elementskit-navbar-nav elementskit-menu-po-center submenu-click-on-icon"
                      >
                        @for (item of sectionItems; track item.url) {
                          <li
                            class="menu-item nav-item elementskit-mobile-builder-content"
                          >
                            <a
                              [href]="buildLink(item.url)"
                              class="ekit-menu-nav-link"
                              [class.active]="
                                activeSection === item.url.substring(1)
                              "
                              (click)="
                                scrollToSection($event, item.url);
                                isMobileMenuOpen = false
                              "
                            >
                              {{ item.label }}
                            </a>
                          </li>
                        }
                        @for (page of pageItems; track page.url) {
                          <li
                            class="menu-item nav-item elementskit-mobile-builder-content"
                          >
                            <a
                              [href]="buildLink(page.url)"
                              class="ekit-menu-nav-link"
                              (click)="
                                scrollToSection($event, page.url);
                                isMobileMenuOpen = false
                              "
                            >
                              {{ page.label }}
                            </a>
                          </li>
                        }
                      </ul>
                      <div class="elementskit-nav-identity-panel">
                        <button
                          class="elementskit-menu-close elementskit-menu-toggler"
                          type="button"
                          (click)="isMobileMenuOpen = false"
                        >
                          X
                        </button>
                      </div>
                    </div>
                    <div
                      class="elementskit-menu-overlay elementskit-menu-offcanvas-elements elementskit-menu-toggler ekit-nav-menu--overlay"
                      [class.active]="isMobileMenuOpen"
                      (click)="isMobileMenuOpen = false"
                    ></div>
                  </nav>
                </div>
              </div>
            </div>

            <!-- CTA -->
            <div
              class="elementor-element elementor-element-1380be6 e-con-full elementor-hidden-tablet elementor-hidden-mobile e-flex e-con e-child"
              data-id="1380be6"
              data-element_type="container"
              data-e-type="container"
            >
              <div
                class="elementor-element elementor-element-a57c1c9 btn-bg-whiter elementor-widget elementor-widget-button"
                data-id="a57c1c9"
                data-element_type="widget"
                data-e-type="widget"
                data-settings='{"ekit_we_effect_on":"none"}'
                data-widget_type="button.default"
              >
                <div class="elementor-widget-container">
                  <div class="elementor-button-wrapper">
                    <a
                      class="elementor-button elementor-button-link elementor-size-lg"
                      [href]="settings['cta_url'] || '#contact'"
                    >
                      <span class="elementor-button-content-wrapper">
                        <span class="elementor-button-text">{{
                          settings['cta_text'] || 'Contact Us'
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
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        position: sticky;
        top: 0;
        z-index: 1000;
        font-family: 'DM Sans', 'Manrope', system-ui, sans-serif;
      }

      .ekit-template-content-header {
        width: 100%;
        background: transparent;
        transition: all 0.3s ease;
      }

      .ekit-template-content-header.scrolled {
        background: var(--av-color-primary, #12223b);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      }

      .elementskit-menu-container {
        transition: all 0.3s ease;
      }

      .elementskit-menu-container.active {
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        transform: translateX(0) !important;
      }

      .elementskit-menu-overlay.active {
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
      }

      .ekit-menu-nav-link.active {
        color: var(--e-global-color-accent, #ffb703) !important;
      }
    `,
  ],
})
export class BuiltupHeaderComponent implements OnInit, OnDestroy {
  @Input() settings: Record<string, string> = {};
  @Input() data: any;

  private readonly publicCtx = inject(PublicContextService);
  private readonly tenantResolver = inject(TenantResolverService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly styleService = inject(BuiltupStyleService);
  private readonly elementRef = inject(ElementRef);

  readonly companyInfo = this.publicCtx.companyInfo;
  isScrolled = false;
  isMobileMenuOpen = false;
  activeSection = '';

  private onScroll = () => {
    this.isScrolled = window.scrollY > 30;

    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section) => {
      const sectionTop = (section as HTMLElement).offsetTop;
      if (window.scrollY >= sectionTop - 160) {
        this.activeSection = section.getAttribute('id') || '';
      }
    });
  };

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
    if (this.isBrowser) {
      window.addEventListener('scroll', this.onScroll);
    }
  }

  ngOnDestroy() {
    if (this.isBrowser) {
      window.removeEventListener('scroll', this.onScroll);
    }
  }

  get logoUrl(): string {
    const info = this.companyInfo();
    return info?.company_logo_dark || info?.company_logo || '';
  }

  get sectionItems(): BuiltupMenuItem[] {
    return this.publicCtx
      .sections()
      .filter((s) => s.isVisible && s.showInMenu && s.menuTitle)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((s) => ({
        label: s.menuTitle!,
        url: s.anchorKey
          ? `#${s.anchorKey}`
          : `#${s.menuTitle!.toLowerCase().replace(/\s+/g, '-')}`,
      }));
  }

  get pageItems(): BuiltupMenuItem[] {
    return this.publicCtx
      .pages()
      .filter((p: any) => p.isInNavHeader && !p.isHomePage)
      .sort((a: any, b: any) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((p: any) => ({
        label: p.navLabel || p.name,
        url: `/${p.slug}`,
      }));
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  buildLink(url: string): string {
    if (url.startsWith('#')) {
      return this.router.url.split('#')[0] + url;
    }
    return url === '/'
      ? this.tenantResolver.buildUrl('')
      : this.tenantResolver.buildUrl(url.substring(1));
  }

  scrollToSection(event: Event, url: string) {
    if (url.startsWith('#')) {
      if (this.isBrowser) {
        event.preventDefault();
        const id = url.substring(1);
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } else {
      const mouseEvent = event as MouseEvent;
      if (mouseEvent.ctrlKey || mouseEvent.metaKey || mouseEvent.button === 1)
        return;
      event.preventDefault();
      const path =
        url === '/'
          ? this.tenantResolver.buildUrl('')
          : this.tenantResolver.buildUrl(url.substring(1));
      this.router.navigateByUrl(path);
    }
  }
}
