import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'warning' | 'danger' | 'ghost' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ui-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ui-btn-host-full]': 'fullWidth()',
    '[class.ui-btn-host-disabled]': 'isDisabled()',
  },
  template: `
    <button
      class="ui-btn"
      [class]="'ui-btn ui-btn--' + variant() + ' ui-btn--' + size()"
      [class.ui-btn--full]="fullWidth()"
      [class.ui-btn--loading]="loading()"
      [attr.type]="type()"
      [disabled]="isDisabled()"
      [attr.aria-busy]="loading() ? 'true' : null"
      [attr.aria-label]="ariaLabel() ?? null"
    >
      @if (loading()) {
        <span class="ui-btn__spinner" aria-hidden="true"></span>
      }
      <span class="ui-btn__content" [class.ui-btn__content--hidden]="loading() && variant() === 'icon'">
        <ng-content />
      </span>
    </button>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        vertical-align: middle;
      }

      :host(.ui-btn-host-full) {
        display: flex;
        width: 100%;
      }

      :host(.ui-btn-host-disabled) {
        pointer-events: none;
      }

      .ui-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-family: inherit;
        font-weight: 600;
        line-height: 1;
        white-space: nowrap;
        border: 1px solid transparent;
        border-radius: var(--radius-sm, 4px);
        cursor: pointer;
        user-select: none;
        text-decoration: none;
        transition:
          background-color 0.15s ease,
          border-color 0.15s ease,
          color 0.15s ease,
          opacity 0.15s ease,
          box-shadow 0.15s ease;
      }

      .ui-btn--full {
        width: 100%;
      }

      /* ── Sizes ── */
      .ui-btn--sm {
        height: 32px;
        padding-inline: 12px;
        font-size: 12.5px;
      }

      .ui-btn--md {
        height: 40px;
        padding-inline: 16px;
        font-size: 13.5px;
      }

      .ui-btn--lg {
        height: 46px;
        padding-inline: 22px;
        font-size: 14.5px;
      }

      /* ── Variants ── */
      .ui-btn--primary {
        background: var(--brand-primary);
        color: var(--brand-on-primary);
        border-color: transparent;
        border-radius: 0;
        clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
      }

      .ui-btn--primary:hover:not(:disabled) {
        background: var(--brand-primary-hover);
      }

      .ui-btn--warning {
        background: var(--status-warning);
        color: #ffffff;
        border-color: transparent;
        border-radius: 0;
        clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
      }

      .ui-btn--warning:hover:not(:disabled) {
        filter: brightness(1.08);
      }

      /* Mirror 8px 45deg chamfer in RTL */
      :host-context([dir='rtl']) .ui-btn--primary,
      :host-context([dir='rtl']) .ui-btn--warning {
        clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px));
      }

      .ui-btn--secondary {
        background: var(--surface-card);
        color: var(--text-primary);
        border-color: var(--border-strong);
      }

      .ui-btn--secondary:hover:not(:disabled) {
        background: var(--surface-subtle);
        border-color: var(--brand-primary);
      }

      .ui-btn--danger {
        background: var(--status-danger);
        color: #ffffff;
        border-color: var(--status-danger);
      }

      .ui-btn--danger:hover:not(:disabled) {
        filter: brightness(1.08);
      }

      .ui-btn--ghost {
        background: transparent;
        color: var(--text-secondary);
        border-color: transparent;
      }

      .ui-btn--ghost:hover:not(:disabled) {
        background: var(--brand-primary-tint);
        color: var(--text-primary);
      }

      .ui-btn--icon {
        background: transparent;
        color: var(--text-secondary);
        border-color: var(--border-subtle);
        padding-inline: 0;
      }

      .ui-btn--icon.ui-btn--sm {
        width: 32px;
      }

      .ui-btn--icon.ui-btn--md {
        width: 40px;
      }

      .ui-btn--icon.ui-btn--lg {
        width: 46px;
      }

      .ui-btn--icon:hover:not(:disabled) {
        background: var(--brand-primary-tint);
        color: var(--brand-primary);
        border-color: var(--brand-primary);
      }

      /* ── Focus & Disabled ── */
      .ui-btn:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-btn--primary:focus-visible,
      .ui-btn--warning:focus-visible {
        outline: none;
        filter: drop-shadow(0 0 0 2px var(--brand-primary));
      }

      .ui-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      /* ── Content & Spinner ── */
      .ui-btn__content {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }

      .ui-btn__content--hidden {
        display: none;
      }

      .ui-btn__spinner {
        width: 14px;
        height: 14px;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        flex-shrink: 0;
        animation: ui-btn-spin 0.65s linear infinite;
      }

      @keyframes ui-btn-spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(false);
  readonly ariaLabel = input<string | undefined>(undefined);

  protected readonly isDisabled = computed(() => this.disabled() || this.loading());
}
