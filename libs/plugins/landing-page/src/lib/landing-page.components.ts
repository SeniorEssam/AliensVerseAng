import { ComponentRegistration } from '@aliens-verse/api-sdk';

export const LANDING_PAGE_COMPONENTS: ComponentRegistration[] = [
  // Legacy / Default Core Components
  {
    id: 'HeroV1Component',
    category: 'hero',
    loadComponent: () => import('./sections/hero-v1/hero-v1.component').then(m => m.HeroV1Component),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'HeroV2Component',
    category: 'hero',
    loadComponent: () => import('./sections/hero-v2/hero-v2.component').then(m => m.HeroV2Component),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'HeroV3Component',
    category: 'hero',
    loadComponent: () => import('./sections/hero-v3/hero-v3.component').then(m => m.HeroV3Component),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'HeroDarkComponent',
    category: 'hero',
    loadComponent: () => import('./sections/hero-dark/hero-dark.component').then(m => m.HeroDarkComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'AboutV1Component',
    category: 'about',
    loadComponent: () => import('./sections/about-v1/about-v1.component').then(m => m.AboutV1Component),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'AboutSplitComponent',
    category: 'about',
    loadComponent: () => import('./sections/about-split/about-split.component').then(m => m.AboutSplitComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'ServicesGridComponent',
    category: 'services',
    loadComponent: () => import('./sections/services-grid/services-grid.component').then(m => m.ServicesGridComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'ServicesCardsComponent',
    category: 'services',
    loadComponent: () => import('./sections/services-cards/services-cards.component').then(m => m.ServicesCardsComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'ServicesV1Component',
    category: 'services',
    loadComponent: () => import('./sections/services-v1/services-v1.component').then(m => m.ServicesV1Component),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'PricingV1Component',
    category: 'pricing',
    loadComponent: () => import('./sections/pricing-v1/pricing-v1.component').then(m => m.PricingV1Component),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'ContactV1Component',
    category: 'contact',
    loadComponent: () => import('./sections/contact-v1/contact-v1.component').then(m => m.ContactV1Component),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'HeaderV1Component',
    category: 'header',
    loadComponent: () => import('./sections/header-v1/header-v1.component').then(m => m.HeaderV1Component),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'FooterV1Component',
    category: 'footer',
    loadComponent: () => import('./sections/footer-v1/footer-v1.component').then(m => m.FooterV1Component),
    capabilities: { supportsMobile: true }
  },

  // -------------------------------------------------------------
  // Builtup Theme Components (Construction & Engineering Template)
  // -------------------------------------------------------------
  {
    id: 'BuiltupHeroSliderComponent',
    category: 'hero',
    loadComponent: () => import('./sections/builtup/builtup-hero-slider/builtup-hero-slider.component').then(m => m.BuiltupHeroSliderComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_hero_slider',
    category: 'hero',
    loadComponent: () => import('./sections/builtup/builtup-hero-slider/builtup-hero-slider.component').then(m => m.BuiltupHeroSliderComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupHeroVideoComponent',
    category: 'hero',
    loadComponent: () => import('./sections/builtup/builtup-hero-video/builtup-hero-video.component').then(m => m.BuiltupHeroVideoComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_hero_video',
    category: 'hero',
    loadComponent: () => import('./sections/builtup/builtup-hero-video/builtup-hero-video.component').then(m => m.BuiltupHeroVideoComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupHeroStaticComponent',
    category: 'hero',
    loadComponent: () => import('./sections/builtup/builtup-hero-static/builtup-hero-static.component').then(m => m.BuiltupHeroStaticComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_hero_static',
    category: 'hero',
    loadComponent: () => import('./sections/builtup/builtup-hero-static/builtup-hero-static.component').then(m => m.BuiltupHeroStaticComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupHeaderComponent',
    category: 'header',
    loadComponent: () => import('./sections/builtup/builtup-header/builtup-header.component').then(m => m.BuiltupHeaderComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_header',
    category: 'header',
    loadComponent: () => import('./sections/builtup/builtup-header/builtup-header.component').then(m => m.BuiltupHeaderComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupAboutComponent',
    category: 'about',
    loadComponent: () => import('./sections/builtup/builtup-about/builtup-about.component').then(m => m.BuiltupAboutComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_about',
    category: 'about',
    loadComponent: () => import('./sections/builtup/builtup-about/builtup-about.component').then(m => m.BuiltupAboutComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupServicesComponent',
    category: 'services',
    loadComponent: () => import('./sections/builtup/builtup-services/builtup-services.component').then(m => m.BuiltupServicesComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_services',
    category: 'services',
    loadComponent: () => import('./sections/builtup/builtup-services/builtup-services.component').then(m => m.BuiltupServicesComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupProjectsComponent',
    category: 'projects',
    loadComponent: () => import('./sections/builtup/builtup-projects/builtup-projects.component').then(m => m.BuiltupProjectsComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_projects',
    category: 'projects',
    loadComponent: () => import('./sections/builtup/builtup-projects/builtup-projects.component').then(m => m.BuiltupProjectsComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupTestimonialsComponent',
    category: 'testimonials',
    loadComponent: () => import('./sections/builtup/builtup-testimonials/builtup-testimonials.component').then(m => m.BuiltupTestimonialsComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_testimonials',
    category: 'testimonials',
    loadComponent: () => import('./sections/builtup/builtup-testimonials/builtup-testimonials.component').then(m => m.BuiltupTestimonialsComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupFaqsComponent',
    category: 'faqs',
    loadComponent: () => import('./sections/builtup/builtup-faqs/builtup-faqs.component').then(m => m.BuiltupFaqsComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_faqs',
    category: 'faqs',
    loadComponent: () => import('./sections/builtup/builtup-faqs/builtup-faqs.component').then(m => m.BuiltupFaqsComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupTeamComponent',
    category: 'team',
    loadComponent: () => import('./sections/builtup/builtup-team/builtup-team.component').then(m => m.BuiltupTeamComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_team',
    category: 'team',
    loadComponent: () => import('./sections/builtup/builtup-team/builtup-team.component').then(m => m.BuiltupTeamComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupCtaComponent',
    category: 'cta',
    loadComponent: () => import('./sections/builtup/builtup-cta/builtup-cta.component').then(m => m.BuiltupCtaComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_cta',
    category: 'cta',
    loadComponent: () => import('./sections/builtup/builtup-cta/builtup-cta.component').then(m => m.BuiltupCtaComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupContactComponent',
    category: 'contact',
    loadComponent: () => import('./sections/builtup/builtup-contact/builtup-contact.component').then(m => m.BuiltupContactComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_contact',
    category: 'contact',
    loadComponent: () => import('./sections/builtup/builtup-contact/builtup-contact.component').then(m => m.BuiltupContactComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'BuiltupFooterComponent',
    category: 'footer',
    loadComponent: () => import('./sections/builtup/builtup-footer/builtup-footer.component').then(m => m.BuiltupFooterComponent),
    capabilities: { supportsMobile: true }
  },
  {
    id: 'builtup_footer',
    category: 'footer',
    loadComponent: () => import('./sections/builtup/builtup-footer/builtup-footer.component').then(m => m.BuiltupFooterComponent),
    capabilities: { supportsMobile: true }
  }
];
