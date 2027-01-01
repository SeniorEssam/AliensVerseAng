import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'ui-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-skeleton-group"
      role="status"
      aria-busy="true"
      [attr.aria-label]="resolvedAriaLabel()"
    >
      @switch (variant()) {
        @case ('text') {
          <div class="ui-skeleton-stack">
            @for (idx of rowIndices(); track idx) {
              <div
                class="ui-skeleton-bar ui-skeleton-bar--text"
                [style.width]="width() ?? (idx === rowIndices().length - 1 && rowIndices().length > 1 ? '68%' : '100%')"
                [style.height]="height() ?? '12px'"
              ></div>
            }
          </div>
        }
        @case ('kpi') {
          <div class="ui-skeleton-kpi" [style.width]="width() ?? '100%'" [style.height]="height() ?? 'auto'">
            <div class="ui-skeleton-bar ui-skeleton-kpi__label"></div>
            <div class="ui-skeleton-bar ui-skeleton-kpi__value"></div>
            <div class="ui-skeleton-bar ui-skeleton-kpi__meta"></div>
          </div>
        }
        @case ('table-row') {
          <div class="ui-skeleton-table">
            @for (idx of rowIndices(); track idx) {
              <div class="ui-skeleton-table__row">
                <div class="ui-skeleton-bar ui-skeleton-table__cell ui-skeleton-table__cell--lg"></div>
                <div class="ui-skeleton-bar ui-skeleton-table__cell ui-skeleton-table__cell--md"></div>
                <div class="ui-skeleton-bar ui-skeleton-table__cell ui-skeleton-table__cell--sm"></div>
                <div class="ui-skeleton-bar ui-skeleton-table__cell ui-skeleton-table__cell--sm"></div>
              </div>
            }
          </div>
        }
        @case ('rect') {
          <div
            class="ui-skeleton-bar ui-skeleton-bar--rect"
            [style.width]="width() ?? '100%'"
            [style.height]="height() ?? '80px'"
          ></div>
        }
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .ui-skeleton-group {
        width: 100%;
      }

      .ui-skeleton-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .ui-skeleton-bar {
        border-radius: var(--radius-sm, 4px);
        background: linear-gradient(
          90deg,
          var(--surface-subtle) 25%,
          color-mix(in srgb, var(--border-subtle) 65%, var(--surface-subtle)) 50%,
          var(--surface-subtle) 75%
        );
        background-size: 200% 100%;
        animation: ui-skeleton-shimmer 1.5s ease-in-out infinite;
      }

      .ui-skeleton-kpi {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 16px;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-card);
      }

      .ui-skeleton-kpi__label {
        width: 42%;
        height: 11px;
      }

      .ui-skeleton-kpi__value {
        width: 62%;
        height: 26px;
      }

      .ui-skeleton-kpi__meta {
        width: 34%;
        height: 11px;
      }

      .ui-skeleton-table {
        display: flex;
        flex-direction: column;
      }

      .ui-skeleton-table__row {
        display: grid;
        grid-template-columns: 2fr 1.5fr 1fr 0.8fr;
        gap: 12px;
        align-items: center;
        height: 38px;
        padding-inline: 12px;
        border-block-end: 1px solid var(--border-subtle);
      }

      .ui-skeleton-table__cell {
        height: 12px;
      }

      .ui-skeleton-table__cell--lg {
        width: 85%;
      }

      .ui-skeleton-table__cell--md {
        width: 75%;
      }

      .ui-skeleton-table__cell--sm {
        width: 60%;
      }

      @keyframes ui-skeleton-shimmer {
        0% {
          background-position: 200% 0;
        }
        100% {
          background-position: -200% 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .ui-skeleton-bar {
          animation: none;
        }
      }
    `,
  ],
})
export class SkeletonComponent {
  readonly variant = input<'text' | 'kpi' | 'table-row' | 'rect'>('text');
  readonly rows = input(3);
  readonly width = input<string | undefined>(undefined);
  readonly height = input<string | undefined>(undefined);
  readonly locale = input<string>('en-US');
  readonly ariaLabel = input<string | undefined>(undefined);

  readonly resolvedAriaLabel = computed(
    () => this.ariaLabel() ?? (this.locale().toLowerCase().startsWith('ar') ? 'جاري التحميل' : 'Loading'),
  );

  readonly rowIndices = computed(() => {
    const count = Math.max(1, Math.min(20, Math.floor(this.rows())));
    return Array.from({ length: count }, (_, i) => i);
  });
}
