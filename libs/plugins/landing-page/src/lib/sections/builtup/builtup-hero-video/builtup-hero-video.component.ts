import { Component, Input, OnInit, ElementRef, ViewEncapsulation, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeroSectionData } from '@aliens-verse/api-sdk';
import { BuiltupStyleService } from '../builtup-style.service';

@Component({
  selector: 'av-builtup-hero-video',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  template: `
    <section class="builtup-hero-video builtup-section builtup-hero-video-scope" [id]="settings['anchorKey'] || 'home'">
      <!-- Video Background -->
      <div class="video-bg-container" *ngIf="settings['video_url']">
        <video 
          [src]="settings['video_url']" 
          autoplay 
          muted 
          loop 
          playsinline 
          class="video-element"
          [poster]="settings['hero_bg'] || ''">
        </video>
      </div>

      <!-- Hero Overlay -->
      <div class="hero-overlay" [style.background-image]="!settings['video_url'] && settings['hero_bg'] ? 'url(' + settings['hero_bg'] + ')' : ''"></div>

      <div class="container hero-container">
        <div class="hero-content">
          <!-- Tag / Badge -->
          @if (settings['tag']) {
            <div class="hero-tag-badge">
              <span class="tag-icon">🎥</span>
              <span class="tag-text">{{ settings['tag'] }}</span>
            </div>
          }

          <!-- Main Title -->
          <h1 class="hero-title" *ngIf="settings['title']">
            {{ settings['title'] }}
          </h1>

          <!-- Subtitle / Description -->
          <p class="hero-description" *ngIf="settings['subtitle'] || settings['description']">
            {{ settings['subtitle'] || settings['description'] }}
          </p>

          <!-- Actions & Play Button -->
          <div class="hero-action-group">
            @if (settings['primary_btn_text']) {
              <a [href]="settings['primary_btn_url'] || '#contact'" class="btn-gold">
                <span>{{ settings['primary_btn_text'] }}</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
            }

            @if (settings['popup_video_url']) {
              <button class="btn-play-video" (click)="openVideoPopup()">
                <span class="play-icon-circle">▶</span>
                <span class="play-text">{{ settings['popup_video_text'] || 'شاهد بروفايل الشركة' }}</span>
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Stats Bar if present in data -->
      @if (data?.stats?.length) {
        <div class="hero-stats-bar">
          <div class="container">
            <div class="stats-grid">
              @for (stat of data.stats; track $index) {
                <div class="stat-card">
                  <div class="stat-icon-wrapper" *ngIf="stat.icon">
                    <span>{{ stat.icon }}</span>
                  </div>
                  <div class="stat-info">
                    <h3 class="stat-value">{{ stat.value }}</h3>
                    <p class="stat-label">{{ stat.label }}</p>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- Video Modal Popup -->
      @if (isVideoModalOpen()) {
        <div class="video-modal-backdrop" (click)="closeVideoPopup()">
          <div class="video-modal-dialog" (click)="$event.stopPropagation()">
            <button class="close-modal-btn" (click)="closeVideoPopup()">✕</button>
            <div class="video-iframe-container">
              <iframe 
                [src]="settings['popup_video_url']" 
                title="Company Video" 
                frameborder="0" 
                allow="autoplay; encrypted-media" 
                allowfullscreen>
              </iframe>
            </div>
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      font-family: 'DM Sans', 'Manrope', system-ui, sans-serif;
    }

    .builtup-hero-video {
      position: relative;
      width: 100%;
      min-height: 85vh;
      background: var(--av-color-primary, #12223B);
      color: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: center;
      overflow: hidden;
    }

    .video-bg-container {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      overflow: hidden;
    }

    .video-element {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        135deg,
        rgba(18, 34, 59, 0.9) 0%,
        rgba(18, 34, 59, 0.75) 50%,
        rgba(18, 34, 59, 0.85) 100%
      );
      background-size: cover;
      background-position: center;
      z-index: 2;
    }

    .hero-container {
      position: relative;
      z-index: 3;
      max-width: 1200px;
      margin: 0 auto;
      padding: 120px 24px 80px 24px;
      flex-grow: 1;
      display: flex;
      align-items: center;
    }

    .hero-content {
      max-width: 800px;
    }

    .hero-tag-badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 18px;
      background: rgba(255, 183, 3, 0.15);
      border: 1px solid var(--av-color-accent, #FFB703);
      border-radius: 50px;
      margin-bottom: 24px;
      backdrop-filter: blur(8px);
    }

    .tag-icon { font-size: 1.1rem; }
    .tag-text {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--av-color-accent, #FFB703);
    }

    .hero-title {
      font-size: clamp(2.2rem, 5vw, 4rem);
      font-weight: 800;
      line-height: 1.2;
      margin: 0 0 20px 0;
      color: #ffffff;
    }

    .hero-description {
      font-size: clamp(1rem, 2vw, 1.25rem);
      line-height: 1.7;
      color: #E2E8F0;
      margin: 0 0 40px 0;
    }

    .hero-action-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 24px;
    }

    .btn-gold {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 15px 32px;
      font-size: 1rem;
      font-weight: 700;
      border-radius: 8px;
      background: var(--av-color-accent, #FFB703);
      color: var(--av-color-primary, #12223B);
      text-decoration: none;
      box-shadow: 0 8px 24px rgba(255, 183, 3, 0.35);
      transition: all 0.3s;
    }

    .btn-gold:hover {
      background: var(--av-color-accent, #FFB703);
      filter: brightness(0.9);
      transform: translateY(-2px);
    }

    .btn-play-video {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      background: transparent;
      border: none;
      color: #ffffff;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 700;
      transition: all 0.3s;
    }

    .play-icon-circle {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: rgba(255, 183, 3, 0.2);
      border: 2px solid var(--av-color-accent, #FFB703);
      color: var(--av-color-accent, #FFB703);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      padding-left: 2px;
      transition: transform 0.3s;
    }

    .btn-play-video:hover .play-icon-circle {
      transform: scale(1.1);
      background: var(--av-color-accent, #FFB703);
      color: var(--av-color-primary, #12223B);
    }

    .hero-stats-bar {
      position: relative;
      z-index: 3;
      background: #0D192B;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding: 28px 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .stat-icon-wrapper {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      background: rgba(255, 183, 3, 0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.4rem;
    }

    .stat-value {
      font-size: 1.7rem;
      font-weight: 800;
      color: var(--av-color-accent, #FFB703);
      margin: 0;
    }

    .stat-label {
      font-size: 0.85rem;
      color: #94A3B8;
      margin: 2px 0 0 0;
    }

    /* Modal Backdrop */
    .video-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.85);
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .video-modal-dialog {
      position: relative;
      width: 100%;
      max-width: 850px;
      background: #000;
      border-radius: 16px;
      overflow: hidden;
    }

    .close-modal-btn {
      position: absolute;
      top: 12px;
      right: 12px;
      background: rgba(255,255,255,0.3);
      color: #fff;
      border: none;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 1.2rem;
      z-index: 10;
    }

    .video-iframe-container {
      position: relative;
      padding-bottom: 56.25%;
      height: 0;
    }

    .video-iframe-container iframe {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }
  `]
})
export class BuiltupHeroVideoComponent implements OnInit {
  @Input() settings: Record<string, string> = {};
  @Input() data!: HeroSectionData | any;

  private styleService = inject(BuiltupStyleService);
  private elementRef = inject(ElementRef);

  isVideoModalOpen = signal(false);

  ngOnInit() {
    this.styleService.loadStyles(this.elementRef.nativeElement.shadowRoot);
  }

  openVideoPopup() {
    this.isVideoModalOpen.set(true);
  }

  closeVideoPopup() {
    this.isVideoModalOpen.set(false);
  }
}
