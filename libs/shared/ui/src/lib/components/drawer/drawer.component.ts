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

let nextDrawerId = 0;

@Component({
  selector: 'ui-drawer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialogEl
      class="ui-drawer"
      tabindex="-1"
      [class.ui-drawer--inline-end]="side() === 'inline-end'"
      [class.ui-drawer--inline-start]="side() === 'inline-start'"
      [style.--_drawer-width]="width()"
      [attr.aria-labelledby]="title() ? titleId : null"
      [attr.aria-describedby]="subtitle() ? subtitleId : null"
      (cancel)="onCancel($event)"
      (click)="onBackdropClick($event)"
      (keydown.escape)="requestClose()"
    >
      <div class="ui-drawer__panel">
        <header class="ui-drawer__header">
          <div class="ui-drawer__headings">
            <div class="ui-drawer__title-row">
              @if (title()) {
                <h2 [id]="titleId" class="ui-drawer__title">{{ title() }}</h2>
              }
              @if (badge()) {
                <span class="ui-drawer__badge">{{ badge() }}</span>
              }
            </div>
            @if (subtitle()) {
              <p [id]="subtitleId" class="ui-drawer__subtitle">{{ subtitle() }}</p>
            }
          </div>

          <button
            type="button"
            class="ui-drawer__close"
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

        <div class="ui-drawer__body">
          <ng-content />
        </div>

        <footer class="ui-drawer__footer">
          <ng-content select="[uiDrawerFooter]" />
        </footer>
      </div>
    </dialog>
  `,
  styles: [
    `
      .ui-drawer {
        padding: 0;
        border: none;
        background: transparent;
        color: var(--text-primary);
        inset-block: 0;
        margin: 0;
        height: 100dvh;
        max-height: 100dvh;
        width: min(var(--_drawer-width, 420px), 100vw);
        max-width: 100vw;
        overflow: hidden;
      }

      .ui-drawer--inline-end {
        inset-inline-end: 0;
        inset-inline-start: auto;
        margin-inline-start: auto;
      }

      .ui-drawer--inline-start {
        inset-inline-start: 0;
        inset-inline-end: auto;
        margin-inline-end: auto;
      }

      .ui-drawer::backdrop {
        background: rgba(3, 5, 10, 0.68);
        backdrop-filter: blur(3px);
      }

      .ui-drawer__panel {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        background: var(--surface-card);
        box-shadow: var(--shadow-card);
      }

      .ui-drawer--inline-end .ui-drawer__panel {
        border-inline-start: 1px solid var(--border-strong);
      }

      .ui-drawer--inline-start .ui-drawer__panel {
        border-inline-end: 1px solid var(--border-strong);
      }

      .ui-drawer__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 18px 20px 14px;
        border-block-end: 1px solid var(--border-subtle);
      }

      .ui-drawer__headings {
        min-width: 0;
        flex: 1;
      }

      .ui-drawer__title-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }

      .ui-drawer__title {
        margin: 0;
        font-family: var(--font-display);
        font-size: 16px;
        font-weight: 600;
        line-height: 1.35;
        color: var(--text-primary);
      }

      .ui-drawer__badge {
        display: inline-flex;
        align-items: center;
        height: 22px;
        padding-inline: 8px;
        border-radius: 999px;
        border: 1px solid color-mix(in srgb, var(--brand-primary) 30%, transparent);
        background: var(--brand-primary-tint);
        color: var(--brand-primary);
        font-size: 11px;
        font-weight: 600;
        white-space: nowrap;
      }

      .ui-drawer__subtitle {
        margin: 4px 0 0;
        font-size: 13px;
        line-height: 1.45;
        color: var(--text-secondary);
      }

      .ui-drawer__close {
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

      .ui-drawer__close:hover {
        background: var(--surface-subtle);
        border-color: var(--border-subtle);
        color: var(--text-primary);
      }

      .ui-drawer__close:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-drawer__body {
        flex: 1;
        overflow-y: auto;
        padding: 18px 20px;
        font-size: 14px;
        line-height: 1.55;
      }

      .ui-drawer__footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 10px;
        padding: 14px 20px;
        border-block-start: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
      }

      .ui-drawer__footer:empty {
        display: none;
      }
    `,
  ],
})
export class DrawerComponent {
  readonly open = input(false);
  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly badge = input<string | undefined>(undefined);
  readonly width = input('420px');
  readonly side = input<'inline-end' | 'inline-start'>('inline-end');
  readonly locale = input<string>('en-US');
  readonly closeLabel = input<string | undefined>(undefined);

  readonly closed = output<void>();

  readonly resolvedCloseLabel = computed(
    () => this.closeLabel() ?? (this.locale().toLowerCase().startsWith('ar') ? 'إغلاق' : 'Close drawer'),
  );

  private readonly dialogEl = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');
  private readonly platformId = inject(PLATFORM_ID);

  private readonly instanceId = ++nextDrawerId;
  readonly titleId = `ui-drawer-title-${this.instanceId}`;
  readonly subtitleId = `ui-drawer-subtitle-${this.instanceId}`;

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
