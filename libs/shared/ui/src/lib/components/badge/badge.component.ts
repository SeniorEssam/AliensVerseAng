import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ui-badge"
      [class.ui-badge--success]="variant() === 'success'"
      [class.ui-badge--warning]="variant() === 'warning'"
      [class.ui-badge--danger]="variant() === 'danger'"
      [class.ui-badge--info]="variant() === 'info'"
      [class.ui-badge--neutral]="variant() === 'neutral'"
      [class.ui-badge--sm]="size() === 'sm'"
      [class.ui-badge--md]="size() === 'md'"
    >
      @if (dot()) {
        <span class="ui-badge__dot" aria-hidden="true"></span>
      }
      <span class="ui-badge__content"><ng-content /></span>
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        vertical-align: middle;
      }

      .ui-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 22px;
        padding-inline: 8px;
        border-radius: 999px;
        border: 1px solid transparent;
        font-family: var(--font-sans);
        font-size: 11.5px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: 0.01em;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }

      .ui-badge--sm {
        height: 20px;
        padding-inline: 6px;
        font-size: 11px;
        gap: 5px;
      }

      .ui-badge--md {
        height: 22px;
        padding-inline: 8px;
        font-size: 11.5px;
      }

      .ui-badge__dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
        flex-shrink: 0;
      }

      .ui-badge__content {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      .ui-badge--success {
        color: var(--status-success);
        background: var(--status-success-bg);
        border-color: color-mix(in srgb, var(--status-success) 28%, transparent);
      }

      .ui-badge--warning {
        color: var(--status-warning);
        background: var(--status-warning-bg);
        border-color: color-mix(in srgb, var(--status-warning) 28%, transparent);
      }

      .ui-badge--danger {
        color: var(--status-danger);
        background: var(--status-danger-bg);
        border-color: color-mix(in srgb, var(--status-danger) 28%, transparent);
      }

      .ui-badge--info {
        color: var(--status-info);
        background: var(--status-info-bg);
        border-color: color-mix(in srgb, var(--status-info) 28%, transparent);
      }

      .ui-badge--neutral {
        color: var(--text-secondary);
        background: var(--surface-subtle);
        border-color: var(--border-subtle);
      }
    `,
  ],
})
export class BadgeComponent {
  readonly variant = input<'success' | 'warning' | 'danger' | 'info' | 'neutral'>('neutral');
  readonly dot = input(false);
  readonly size = input<'sm' | 'md'>('md');
}
