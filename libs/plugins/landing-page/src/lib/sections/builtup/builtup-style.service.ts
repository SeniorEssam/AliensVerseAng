import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class BuiltupStyleService {
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  loadStyles(targetRoot?: ShadowRoot | HTMLElement | null) {
    if (!isPlatformBrowser(this.platformId) || !targetRoot) {
      return;
    }

    const styles = [
      '/assets/builtup-template/wp-content/themes/builtup/assets/css/bootstrap.min.css',
      '/assets/builtup-template/wp-content/themes/builtup/assets/css/css-variable.css',
      '/assets/builtup-template/wp-content/themes/builtup/assets/css/all.min.css',
      '/assets/builtup-template/wp-content/plugins/elementor/assets/css/frontend.min.css',
      '/assets/builtup-template/wp-content/plugins/elementor/assets/css/widget-heading.min.css',
      '/assets/builtup-template/wp-content/plugins/elementor/assets/css/widget-image.min.css',
      '/assets/builtup-template/wp-content/plugins/elementor/assets/css/widget-icon-list.min.css',
      '/assets/builtup-template/wp-content/plugins/elementor/assets/css/widget-icon-box.min.css',
      '/assets/builtup-template/wp-content/plugins/elementor/assets/css/widget-counter.min.css',
      '/assets/builtup-template/wp-content/plugins/elementor/assets/lib/swiper/v8/css/swiper.min.css',
      '/assets/builtup-template/wp-content/plugins/elementor/assets/lib/animations/styles/fadeInUp.min.css',
      '/assets/builtup-template/wp-content/uploads/elementor/css/post-7.css',
      '/assets/builtup-template/wp-content/uploads/elementor/css/post-10.css',
      '/assets/builtup-template/wp-content/uploads/elementor/css/post-225.css',
      '/assets/builtup-template/wp-content/uploads/elementor/css/post-1688.css',
      '/assets/builtup-template/wp-content/plugins/elementskit-lite/widgets/init/assets/css/widget-styles.css',
      '/assets/builtup-template/wp-content/plugins/elementskit/widgets/init/assets/css/widget-styles-pro.css',
      '/assets/builtup-template/wp-content/plugins/elementskit-lite/widgets/init/assets/css/responsive.css',
      '/assets/builtup-template/wp-content/plugins/elementskit-lite/modules/elementskit-icon-pack/assets/css/ekiticons.css',
      '/assets/builtup-template/wp-content/plugins/contact-form-7/includes/css/styles.css',
      '/assets/builtup-template/wp-content/themes/builtup/style.css',
      '/assets/builtup-template/wp-content/uploads/elementor/google-fonts/css/manrope.css',
      '/assets/builtup-template/wp-content/uploads/elementor/google-fonts/css/dmsans.css',
    ];

    styles.forEach((href) => {
      if (!targetRoot.querySelector(`link[href="${href}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        targetRoot.appendChild(link);
      }
    });

    if (!targetRoot.querySelector('#builtup-custom-overrides')) {
      const style = document.createElement('style');
      style.id = 'builtup-custom-overrides';
      style.textContent = `
        :host {
          display: block;
          width: 100%;
          --e-global-color-primary: var(--av-color-primary, #12223B);
          --e-global-color-secondary: var(--av-color-secondary, #E9F7FE);
          --e-global-color-text: var(--av-text-secondary, #667282);
          --e-global-color-accent: var(--av-color-accent, #FFB703);
          --e-global-color-4271826: var(--av-bg-card, #FFFFFF);
          --e-global-color-17c0fac: var(--av-border-default, rgba(18, 34, 59, 0.12));
          --e-global-color-f6d07ed: var(--av-border-dark, rgba(255, 255, 255, 0.2));
          --e-global-typography-primary-font-family: var(--av-font-heading, "Manrope", sans-serif);
          --e-global-typography-primary-font-size: 56px;
          --e-global-typography-primary-font-weight: 800;
          --e-global-typography-primary-line-height: 1.1em;
          --e-global-typography-primary-letter-spacing: -0.03em;
          --e-global-typography-secondary-font-family: var(--av-font-heading, "Manrope", sans-serif);
          --e-global-typography-secondary-font-size: 56px;
          --e-global-typography-secondary-font-weight: 800;
          --e-global-typography-secondary-line-height: 1.1em;
          --e-global-typography-secondary-letter-spacing: -0.03em;
          --e-global-typography-text-font-family: var(--av-font-body, "DM Sans", sans-serif);
          --e-global-typography-text-font-size: 18px;
          --e-global-typography-text-font-weight: 400;
          --e-global-typography-text-line-height: 1.6em;
          --e-global-typography-accent-font-family: var(--av-font-heading, "Manrope", sans-serif);
          --e-global-typography-accent-font-size: 18px;
          --e-global-typography-accent-font-weight: 800;
          --e-global-typography-accent-text-transform: capitalize;
          --e-global-typography-accent-line-height: 1.3em;
          
          --primary-color: var(--av-color-primary, #12223B);
          --secondary-color: var(--av-color-secondary, #E9F7FE);
          --text-color: var(--av-text-secondary, #667282);
          --accent-color: var(--av-color-accent, #FFB703);
          --white-color: var(--av-bg-card, #FFFFFF);
          --divider-color: var(--av-border-default, rgba(18, 34, 59, 0.12));
          --Dark-divider-color: var(--av-border-dark, rgba(255, 255, 255, 0.2));
          --default-font: var(--av-font-body, "DM Sans", sans-serif);
          --accent-font: var(--av-font-heading, "Manrope", sans-serif);
        }

        .elementor-invisible {
          visibility: visible !important;
          opacity: 1 !important;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translate3d(0, 30px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        .animated {
          animation-duration: 0.8s;
          animation-fill-mode: both;
        }

        .fadeInUp {
          animation-name: fadeInUp;
        }

        /* Builtup Buttons Universal Styling - Scoped strictly to Shadow DOM host */
        .elementor-widget-button .elementor-button,
        .btn-default,
        .ekit-wid-con .elementskit-btn {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          font-family: var(--av-font-heading, "Manrope", sans-serif) !important;
          font-size: 18px !important;
          font-weight: 800 !important;
          line-height: 1.3em !important;
          text-transform: capitalize !important;
          border-radius: var(--av-radius-lg, 12px) !important;
          padding: 18px 30px !important;
          position: relative !important;
          overflow: hidden !important;
          z-index: 1 !important;
          text-decoration: none !important;
          transition: all 0.3s ease-in-out !important;
          background-color: var(--av-color-accent, #FFB703) !important;
          color: var(--av-color-primary, #12223B) !important;
        }

        .elementor-widget-button .elementor-button-content-wrapper {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 10px !important;
          position: relative !important;
          z-index: 2 !important;
        }

        .elementor-widget-button .elementor-button-icon {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          line-height: 0 !important;
          transition: transform 0.3s ease-in-out !important;
        }

        .elementor-widget-button .elementor-button:hover .elementor-button-icon {
          transform: translateX(4px) !important;
        }

        .elementor-widget-button .elementor-button::after,
        .btn-default::after,
        .ekit-wid-con .elementskit-btn::after {
          content: '' !important;
          display: block !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          bottom: 0 !important;
          width: 0 !important;
          height: 106% !important;
          background: var(--av-color-primary, #12223B) !important;
          border-radius: var(--av-radius-lg, 12px) !important;
          transition: width 0.4s ease-in-out !important;
          z-index: 1 !important;
        }

        .elementor-widget-button .elementor-button:hover::after,
        .elementor-widget-button .elementor-button:focus::after,
        .btn-default:hover::after,
        .ekit-wid-con .elementskit-btn:hover::after {
          width: 106% !important;
        }

        /* Transparent Outline Hero Buttons */
        .elementor-widget-button.btn-highlighted .elementor-button,
        .elementor-element-1f6da57 .elementor-button {
          background-color: transparent !important;
          border: 1px solid var(--av-border-default, rgba(255, 255, 255, 0.4)) !important;
          color: var(--av-text-primary, #ffffff) !important;
        }

        .elementor-widget-button.btn-highlighted .elementor-button:hover,
        .elementor-element-1f6da57 .elementor-button:hover {
          border-color: var(--av-color-accent, #FFB703) !important;
        }

        .elementor-widget-button.btn-highlighted .elementor-button::after,
        .elementor-element-1f6da57 .elementor-button::after {
          background: var(--av-color-accent, #FFB703) !important;
        }
      `;
      targetRoot.appendChild(style);
    }
  }
}
