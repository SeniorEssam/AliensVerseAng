import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

let nextModalId = 0;

@Component({
  selector: 'ui-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialogEl
      class="ui-modal"
      tabindex="-1"
      [class.ui-modal--sm]="size() === 'sm'"
      [class.ui-modal--md]="size() === 'md'"
      [class.ui-modal--lg]="size() === 'lg'"
      [class.ui-modal--danger]="variant() === 'danger'"
      [attr.aria-labelledby]="title() ? titleId : null"
      [attr.aria-describedby]="subtitle() ? subtitleId : null"
      (cancel)="onCancel($event)"
      (click)="onBackdropClick($event)"
      (keydown.escape)="requestClose()"
    >
      <div class="ui-modal__panel">
        <span class="ui-modal__bracket ui-modal__bracket--ts" aria-hidden="true"></span>
        <span class="ui-modal__bracket ui-modal__bracket--te" aria-hidden="true"></span>
        <span class="ui-modal__bracket ui-modal__bracket--bs" aria-hidden="true"></span>
        <span class="ui-modal__bracket ui-modal__bracket--be" aria-hidden="true"></span>

        <header class="ui-modal__header">
          <div class="ui-modal__headings">
            @if (title()) {
              <h2 [id]="titleId" class="ui-modal__title">{{ title() }}</h2>
            }
            @if (subtitle()) {
              <p [id]="subtitleId" class="ui-modal__subtitle">{{ subtitle() }}</p>
            }
          </div>

          <button
            type="button"
            class="ui-modal__close"
            [attr.aria-label]="resolvedCloseLabel()"
            (click)="requestClose()"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4 4L12 12M12 4L4 12"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </header>

        <div class="ui-modal__body">
          <ng-content />
        </div>

        <footer class="ui-modal__footer">
          <ng-content select="[uiModalFooter]" />
        </footer>
      </div>
    </dialog>
  `,
  styles: [
    `
      .ui-modal {
        padding: 0;
        border: none;
        background: transparent;
        color: var(--text-primary);
        max-width: calc(100vw - 24px);
        max-height: calc(100dvh - 24px);
        width: 100%;
        overflow: visible;
        --_bracket-color: var(--brand-primary);
      }

      .ui-modal--sm {
        max-width: min(420px, calc(100vw - 24px));
      }

      .ui-modal--md {
        max-width: min(560px, calc(100vw - 24px));
      }

      .ui-modal--lg {
        max-width: min(760px, calc(100vw - 24px));
      }

      .ui-modal--danger {
        --_bracket-color: var(--status-danger);
      }

      .ui-modal::backdrop {
        background: rgba(3, 5, 10, 0.72);
        backdrop-filter: blur(4px);
      }

      .ui-modal__panel {
        position: relative;
        display: flex;
        flex-direction: column;
        max-height: calc(100dvh - 24px);
        background: var(--surface-card);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-sm, 4px);
        box-shadow: var(--shadow-card);
      }

      .ui-modal--danger .ui-modal__panel {
        border-color: color-mix(in srgb, var(--status-danger) 50%, var(--border-subtle));
      }

      .ui-modal__bracket {
        position: absolute;
        width: 12px;
        height: 12px;
        pointer-events: none;
        border-color: var(--_bracket-color);
        border-style: solid;
        border-width: 0;
        z-index: 2;
      }

      .ui-modal__bracket--ts {
        inset-block-start: -1px;
        inset-inline-start: -1px;
        border-block-start-width: 1.5px;
        border-inline-start-width: 1.5px;
      }

      .ui-modal__bracket--te {
        inset-block-start: -1px;
        inset-inline-end: -1px;
        border-block-start-width: 1.5px;
        border-inline-end-width: 1.5px;
      }

      .ui-modal__bracket--bs {
        inset-block-end: -1px;
        inset-inline-start: -1px;
        border-block-end-width: 1.5px;
        border-inline-start-width: 1.5px;
      }

      .ui-modal__bracket--be {
        inset-block-end: -1px;
        inset-inline-end: -1px;
        border-block-end-width: 1.5px;
        border-inline-end-width: 1.5px;
      }

      .ui-modal__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        padding: 18px 20px 14px;
        border-block-end: 1px solid var(--border-subtle);
      }

      .ui-modal__headings {
        min-width: 0;
        flex: 1;
      }

      .ui-modal__title {
        margin: 0;
        font-family: var(--font-display);
        font-size: 16px;
        font-weight: 600;
        line-height: 1.35;
        color: var(--text-primary);
      }

      .ui-modal--danger .ui-modal__title {
        color: var(--status-danger);
      }

      .ui-modal__subtitle {
        margin: 4px 0 0;
        font-size: 13px;
        line-height: 1.45;
        color: var(--text-secondary);
      }

      .ui-modal__close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        flex-shrink: 0;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-secondary);
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }

      .ui-modal__close:hover {
        background: var(--surface-subtle);
        border-color: var(--border-subtle);
        color: var(--text-primary);
      }

      .ui-modal__close:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-modal__body {
        padding: 18px 20px;
        overflow-y: auto;
        font-size: 14px;
        line-height: 1.55;
        color: var(--text-primary);
      }

      .ui-modal__footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 10px;
        padding: 14px 20px;
        border-block-start: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
      }

      .ui-modal__footer:empty {
        display: none;
      }
    `,
  ],
})
export class ModalComponent {
  readonly open = input(false);
  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly variant = input<'default' | 'danger'>('default');
  readonly closeOnBackdrop = input(true);
  readonly locale = input<string>('en-US');
  readonly closeLabel = input<string | undefined>(undefined);

  readonly closed = output<void>();

  readonly resolvedCloseLabel = computed(
    () => this.closeLabel() ?? (this.locale().toLowerCase().startsWith('ar') ? 'إغلاق' : 'Close modal'),
  );

  private readonly dialogEl = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');
  private readonly platformId = inject(PLATFORM_ID);

  private readonly instanceId = ++nextModalId;
  readonly titleId = `ui-modal-title-${this.instanceId}`;
  readonly subtitleId = `ui-modal-subtitle-${this.instanceId}`;

  constructor() {
    effect(() => {
      const shouldOpen = this.open();
      const dialog = this.dialogEl()?.nativeElement;

      if (!isPlatformBrowser(this.platformId) || !dialog) {
        return;
      }

      if (shouldOpen && !dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      } else if (!shouldOpen && dialog.open) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
    });
  }

  onCancel(event: Event): void {
    event.preventDefault();
    this.requestClose();
  }

  onBackdropClick(event: MouseEvent): void {
    if (!this.closeOnBackdrop()) {
      return;
    }
    const dialog = this.dialogEl()?.nativeElement;
    if (dialog && event.target === dialog) {
      this.requestClose();
    }
  }

  requestClose(): void {
    const dialog = this.dialogEl()?.nativeElement;
    if (isPlatformBrowser(this.platformId) && dialog?.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
    this.closed.emit();
  }
}
