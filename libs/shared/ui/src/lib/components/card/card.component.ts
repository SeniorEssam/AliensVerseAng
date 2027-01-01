import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-card"
      [class.ui-card--danger]="variant() === 'danger'"
      [class.ui-card--interactive]="interactive()"
      [class.ui-card--pad-none]="padding() === 'none'"
      [class.ui-card--pad-sm]="padding() === 'sm'"
      [class.ui-card--pad-md]="padding() === 'md'"
      [class.ui-card--pad-lg]="padding() === 'lg'"
    >
      @if (brackets()) {
        <span class="ui-card__bracket ui-card__bracket--ts" aria-hidden="true"></span>
        <span class="ui-card__bracket ui-card__bracket--te" aria-hidden="true"></span>
        <span class="ui-card__bracket ui-card__bracket--bs" aria-hidden="true"></span>
        <span class="ui-card__bracket ui-card__bracket--be" aria-hidden="true"></span>
      }
      <ng-content />
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .ui-card {
        position: relative;
        background: var(--surface-card);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        box-shadow: var(--shadow-card);
        color: var(--text-primary);
        transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
        --_bracket-color: var(--brand-bracket);
      }

      .ui-card--danger {
        border-color: color-mix(in srgb, var(--status-danger) 40%, var(--border-subtle));
        --_bracket-color: var(--status-danger);
      }

      .ui-card--interactive {
        cursor: pointer;
      }

      .ui-card--interactive:hover {
        border-color: var(--brand-primary);
      }

      .ui-card--interactive.ui-card--danger:hover {
        border-color: var(--status-danger);
      }

      .ui-card--interactive:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-card--pad-none {
        padding: 0;
      }

      .ui-card--pad-sm {
        padding: 12px;
      }

      .ui-card--pad-md {
        padding: 16px 20px;
      }

      .ui-card--pad-lg {
        padding: 24px;
      }

      .ui-card__bracket {
        position: absolute;
        width: 10px;
        height: 10px;
        pointer-events: none;
        border-color: var(--_bracket-color);
        border-style: solid;
        border-width: 0;
      }

      .ui-card__bracket--ts {
        inset-block-start: -1px;
        inset-inline-start: -1px;
        border-block-start-width: 1.5px;
        border-inline-start-width: 1.5px;
      }

      .ui-card__bracket--te {
        inset-block-start: -1px;
        inset-inline-end: -1px;
        border-block-start-width: 1.5px;
        border-inline-end-width: 1.5px;
      }

      .ui-card__bracket--bs {
        inset-block-end: -1px;
        inset-inline-start: -1px;
        border-block-end-width: 1.5px;
        border-inline-start-width: 1.5px;
      }

      .ui-card__bracket--be {
        inset-block-end: -1px;
        inset-inline-end: -1px;
        border-block-end-width: 1.5px;
        border-inline-end-width: 1.5px;
      }
    `,
  ],
})
export class CardComponent {
  readonly variant = input<'default' | 'danger'>('default');
  readonly brackets = input(true);
  readonly padding = input<'none' | 'sm' | 'md' | 'lg'>('md');
  readonly interactive = input(false);
}
