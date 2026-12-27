import { Component, Input, OnInit, ElementRef, ViewEncapsulation, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectsSectionData } from '@aliens-verse/api-sdk';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-projects',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <section class="builtup-projects-section builtup-section builtup-projects-scope" [id]="settings['anchorKey'] || 'projects'">
      <div class="elementor-element elementor-element-a2545d6 e-con-full e-flex e-con e-parent" data-id="a2545d6" data-element_type="container" data-e-type="container" data-settings="{&quot;background_background&quot;:&quot;classic&quot;}">
        <div class="elementor-element elementor-element-128d785 e-flex e-con-boxed e-con e-child" data-id="128d785" data-element_type="container" data-e-type="container">
          <div class="e-con-inner">
            <div class="elementor-element elementor-element-ab5180f e-con-full e-flex e-con e-child" data-id="ab5180f" data-element_type="container" data-e-type="container">
              <div class="elementor-element elementor-element-762e6d9 at-heading-animation at-animation-heading-none elementor-widget elementor-widget-heading" data-id="762e6d9" data-element_type="widget" data-e-type="widget" data-widget_type="heading.default">
                <div class="elementor-widget-container">
                  <h3 class="elementor-heading-title elementor-size-default">{{ settings['tag'] || 'Our projects' }}</h3>				
                </div>
              </div>
              <div class="elementor-element elementor-element-8e04e0a at-heading-animation at-animation-heading-style-3 elementor-widget elementor-widget-heading" data-id="8e04e0a" data-element_type="widget" data-e-type="widget" data-widget_type="heading.default">
                <div class="elementor-widget-container">
                  <h2 class="elementor-heading-title elementor-size-default">{{ settings['title'] || 'Explore our diverse range of projects' }}</h2>				
                </div>
              </div>
              <div class="elementor-element elementor-element-c61dc47 elementor-widget__width-initial elementor-widget-tablet__width-inherit elementor-widget-mobile__width-inherit elementor-widget elementor-widget-text-editor" data-id="c61dc47" data-element_type="widget" data-e-type="widget" data-widget_type="text-editor.default">
                <div class="elementor-widget-container">
                  <p>{{ settings['subtitle'] || 'We specialize in a wide range of construction services, including residential, commercial, and industrial projects.' }}</p>								
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="elementor-element elementor-element-cf3dc23 e-con-full e-flex e-con e-child" data-id="cf3dc23" data-element_type="container" data-e-type="container">
          <div class="elementor-element elementor-element-f5e48a0 elementor-grid-4 elementor-grid-tablet-2 elementor-grid-mobile-1 awaiken-portfolio-gutter-30 elementor-widget elementor-widget-builtup-portfolio-grid" data-id="f5e48a0" data-element_type="widget" data-e-type="widget" data-widget_type="builtup-portfolio-grid.default">
            <div class="elementor-widget-container">
              <div id="awaiken-portfolio-f5e48a0">
                <div class="awaiken-portfolio-grid elementor-grid awaiken-portfolio-layout-grid awaiken-portfolio-item-design-1">
                  @for (project of filteredProjects(); track project.title) {
                    <article class="awaiken-portfolio-grid-item awaiken-portfolio type-awaiken-portfolio status-publish has-post-thumbnail hentry">
                      <div class="awaiken-portfolio-grid-item__wrapper">
                        <a class="awaiken-portfolio-grid-item__link" href="projects/aspen-heights/index.htm">
                          <div class="awaiken-portfolio-grid-item__img">
                            <img loading="lazy" decoding="async" width="1200" height="800" [src]="project.imageUrl" class="attachment-post-thumbnail size-post-thumbnail wp-post-image" [alt]="project.title">			
                          </div>
                        </a>
                        <div class="awaiken-portfolio-grid-item__content">
                          <div class="awaiken-portfolio-grid-title__wrap">
                            <a class="awaiken-portfolio-grid-item__link" href="projects/aspen-heights/index.htm">
                              <h4 class="awaiken-portfolio-grid-item__title">{{ project.title }}</h4>
                            </a>
                            <div class="awaiken-portfolio-grid-item__excerpt">
                              <p>{{ project.shortDescription }}</p>
                            </div>
                          </div>

                          <div class="awaiken-portfolio-grid-item__readmore">
                            <a class="awaiken-portfolio-grid-item__link btn-default" href="projects/aspen-heights/index.htm">view more</a>
                          </div>
                        </div>
                      </div>
                    </article>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="elementor-element elementor-element-4c529fc e-flex e-con-boxed e-con e-child" data-id="4c529fc" data-element_type="container" data-e-type="container">
          <div class="e-con-inner">
            <div class="elementor-element elementor-element-20ac1c8 e-con-full e-flex e-con e-child" data-id="20ac1c8" data-element_type="container" data-e-type="container">
              <div class="elementor-element elementor-element-e2a73b9 elementor-widget elementor-widget-button" data-id="e2a73b9" data-element_type="widget" data-e-type="widget" data-widget_type="button.default">
                <div class="elementor-widget-container">
                  <div class="elementor-button-wrapper">
                    <a class="elementor-button elementor-button-link elementor-size-sm" [href]="settings['view_all_url'] || '#projects'">
                      <span class="elementor-button-content-wrapper">
                        <span class="elementor-button-icon">
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12.75 15L15.75 12M15.75 12L12.75 9M15.75 12H8.25M21 12C21 13.1819 20.7672 14.3522 20.3149 15.4442C19.8626 16.5361 19.1997 17.5282 18.364 18.364C17.5282 19.1997 16.5361 19.8626 15.4442 20.3149C14.3522 20.7672 13.1819 21 12 21C10.8181 21 9.64778 20.7672 8.55585 20.3149C7.46392 19.8626 6.47177 19.1997 5.63604 18.364C4.80031 17.5282 4.13738 16.5361 3.68508 15.4442C3.23279 14.3522 3 13.1819 3 12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.3869 3 16.6761 3.94821 18.364 5.63604C20.0518 7.32387 21 9.61305 21 12Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>			
                        </span>
                        <span class="elementor-button-text">{{ settings['view_all_text'] || 'view all projects' }}</span>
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
  styles: [`
    :host {
      display: block;
      width: 100%;
      font-family: 'DM Sans', 'Manrope', system-ui, sans-serif;
    }
  `]
})
export class BuiltupProjectsComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data!: ProjectsSectionData;

  private readonly styleService = inject(BuiltupStyleService);
  private readonly elementRef = inject(ElementRef);

  activeCategory = signal<string>('الكل');

  readonly categories = computed(() => {
    const items = this.data?.items;
    if (!items || !items.length) return [];
    const set = new Set<string>();
    set.add('الكل');
    for (const item of items) {
      if (item.projectTypeName) {
        set.add(item.projectTypeName);
      }
    }
    return Array.from(set);
  });

  readonly filteredProjects = computed(() => {
    const items = this.data?.items;
    if (!items) return [];
    const cat = this.activeCategory();
    if (cat === 'الكل') return items;
    return items.filter(p => p.projectTypeName === cat);
  });

  setCategory(slug: string) {
    this.activeCategory.set(slug);
  }

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }
}
