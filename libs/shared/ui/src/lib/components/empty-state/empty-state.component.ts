import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'ui-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-empty-state" role="status">
      <div class="ui-empty-state__icon" aria-hidden="true">
        <ng-content select="[uiEmptyIcon]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect
              x="3"
              y="5"
              width="18"
              height="14"
              rx="2"
              stroke="currentColor"
              stroke-width="1.5"
            />
            <path
              d="M3 10H21"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
            <path
              d="M8 14.5H12"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>
        </ng-content>
      </div>

      <h3 class="ui-empty-state__title">{{ title() }}</h3>

      @if (description()) {
        <p class="ui-empty-state__description">{{ description() }}</p>
      }

      @if (actionLabel()) {
        <button
          type="button"
          class="ui-empty-state__action"
          (click)="actionClick.emit()"
        >
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .ui-empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 36px 24px;
        border: 1px dashed var(--border-subtle);
        border-radius: var(--radius-md, 8px);
        background: var(--surface-subtle);
        color: var(--text-primary);
      }

      .ui-empty-state__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        margin-block-end: 12px;
        border-radius: var(--radius-md, 8px);
        border: 1px solid var(--border-subtle);
        background: var(--surface-card);
        color: var(--text-muted);
      }

      .ui-empty-state__title {
        margin: 0;
        font-family: var(--font-display);
        font-size: 15px;
        font-weight: 600;
        color: var(--text-primary);
      }

      .ui-empty-state__description {
        margin: 6px 0 0;
        max-width: 380px;
        font-size: 13px;
        line-height: 1.5;
        color: var(--text-secondary);
      }

      .ui-empty-state__action {
        margin-block-start: 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 34px;
        padding-inline: 14px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid var(--brand-primary);
        background: transparent;
        color: var(--brand-primary);
        font-family: var(--font-sans);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease;
      }

      .ui-empty-state__action:hover {
        background: var(--brand-primary-tint);
      }

      .ui-empty-state__action:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }
    `,
  ],
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly actionLabel = input<string | undefined>(undefined);
  readonly actionClick = output<void>();
}
