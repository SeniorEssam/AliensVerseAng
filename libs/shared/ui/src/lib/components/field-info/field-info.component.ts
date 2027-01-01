import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

let nextFieldInfoId = 0;

@Component({
  selector: 'ui-field-info',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ui-field-info">
      <button
        type="button"
        class="ui-field-info__trigger"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="popoverId"
        [attr.aria-label]="resolvedAriaLabel()"
        (click)="toggle()"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 7.25V11.25"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
          <circle cx="8" cy="4.75" r="0.9" fill="currentColor" />
        </svg>
      </button>

      @if (open()) {
        <div
          [id]="popoverId"
          role="tooltip"
          class="ui-field-info__popover"
          [class.ui-field-info__popover--top]="placement() === 'top'"
          [class.ui-field-info__popover--bottom]="placement() === 'bottom'"
        >
          @if (title()) {
            <div class="ui-field-info__title">{{ title() }}</div>
          }
          <div class="ui-field-info__content">{{ content() }}</div>
        </div>
      }
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        vertical-align: middle;
      }

      .ui-field-info {
        position: relative;
        display: inline-flex;
        align-items: center;
      }

      .ui-field-info__trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        padding: 0;
        border-radius: 50%;
        border: 1px solid var(--border-strong);
        background: var(--surface-subtle);
        color: var(--text-secondary);
        cursor: pointer;
        transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
      }

      .ui-field-info__trigger:hover,
      .ui-field-info__trigger[aria-expanded='true'] {
        border-color: var(--brand-primary);
        color: var(--brand-primary);
        background: var(--brand-primary-tint);
      }

      .ui-field-info__trigger:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-field-info__popover {
        position: absolute;
        inset-inline-start: 0;
        z-index: 60;
        min-width: 200px;
        max-width: min(280px, 80vw);
        padding: 10px 12px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid var(--border-strong);
        background: var(--surface-card);
        color: var(--text-primary);
        box-shadow: var(--shadow-card);
        text-align: start;
        font-family: var(--font-sans);
        font-size: 12px;
        line-height: 1.5;
      }

      .ui-field-info__popover--top {
        inset-block-end: calc(100% + 8px);
      }

      .ui-field-info__popover--bottom {
        inset-block-start: calc(100% + 8px);
      }

      .ui-field-info__title {
        font-weight: 600;
        color: var(--text-primary);
        margin-block-end: 4px;
      }

      .ui-field-info__content {
        color: var(--text-secondary);
      }
    `,
  ],
})
export class FieldInfoComponent {
  readonly content = input.required<string>();
  readonly title = input<string | undefined>(undefined);
  readonly placement = input<'top' | 'bottom'>('top');
  readonly locale = input<string>('en-US');
  readonly ariaLabel = input<string | undefined>(undefined);

  readonly resolvedAriaLabel = computed(() => {
    const custom = this.ariaLabel();
    if (custom) return custom;
    const isAr = this.locale().toLowerCase().startsWith('ar');
    const t = this.title();
    if (isAr) {
      return t ? `معلومات: ${t}` : 'معلومات';
    }
    return t ? `Info: ${t}` : 'Field information';
  });

  readonly open = signal(false);
  readonly popoverId = `ui-field-info-${++nextFieldInfoId}`;

  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const onDocumentClick = (event: MouseEvent) => {
        if (!this.open()) {
          return;
        }
        const target = event.target as Node | null;
        if (target && !this.hostRef.nativeElement.contains(target)) {
          this.open.set(false);
        }
      };

      const onKeydown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && this.open()) {
          this.open.set(false);
        }
      };

      document.addEventListener('click', onDocumentClick, true);
      document.addEventListener('keydown', onKeydown);

      this.destroyRef.onDestroy(() => {
        document.removeEventListener('click', onDocumentClick, true);
        document.removeEventListener('keydown', onKeydown);
      });
    });
  }

  toggle(): void {
    this.open.update((current) => !current);
  }
}
