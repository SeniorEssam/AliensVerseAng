import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl } from '@angular/forms';

export type ToggleVariant = 'checkbox' | 'switch';

let nextToggleId = 0;

@Component({
  selector: 'ui-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label
      class="ui-toggle"
      [class.ui-toggle--disabled]="isDisabled()"
      [class.ui-toggle--invalid]="isInvalid()"
      [attr.for]="inputId"
    >
      <input
        class="ui-toggle__native"
        type="checkbox"
        [id]="inputId"
        [attr.role]="variant() === 'switch' ? 'switch' : null"
        [attr.aria-checked]="value()"
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
        [checked]="value()"
        [disabled]="isDisabled()"
        (change)="onToggleChange($event)"
        (blur)="onBlur()"
      />

      @if (variant() === 'switch') {
        <span class="ui-toggle__track" [class.ui-toggle__track--on]="value()" aria-hidden="true">
          <span class="ui-toggle__thumb"></span>
        </span>
      } @else {
        <span class="ui-toggle__box" [class.ui-toggle__box--on]="value()" aria-hidden="true">
          @if (value()) {
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          }
        </span>
      }

      @if (label() || description()) {
        <span class="ui-toggle__text">
          @if (label()) {
            <span class="ui-toggle__label">{{ label() }}</span>
          }
          @if (description()) {
            <span class="ui-toggle__desc">{{ description() }}</span>
          }
        </span>
      }
    </label>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }

      .ui-toggle {
        position: relative;
        display: inline-flex;
        align-items: flex-start;
        gap: 10px;
        cursor: pointer;
        user-select: none;
      }

      .ui-toggle--disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .ui-toggle__native {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      /* ── Switch ── */
      .ui-toggle__track {
        position: relative;
        display: inline-flex;
        align-items: center;
        width: 38px;
        height: 22px;
        margin-top: 1px;
        border-radius: 999px;
        background: var(--border-strong);
        border: 1px solid transparent;
        flex-shrink: 0;
        transition: background-color 0.16s ease, border-color 0.16s ease;
      }

      .ui-toggle__track--on {
        background: var(--brand-primary);
      }

      .ui-toggle__thumb {
        position: absolute;
        inset-inline-start: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--surface-card);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
        transition: inset-inline-start 0.16s ease;
      }

      .ui-toggle__track--on .ui-toggle__thumb {
        inset-inline-start: 18px;
        background: var(--brand-on-primary);
      }

      .ui-toggle__native:focus-visible + .ui-toggle__track {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      /* ── Checkbox ── */
      .ui-toggle__box {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        margin-top: 2px;
        border-radius: var(--radius-sm, 4px);
        border: 1.5px solid var(--border-strong);
        background: var(--surface-input);
        color: var(--brand-on-primary);
        flex-shrink: 0;
        transition: background-color 0.14s ease, border-color 0.14s ease;
      }

      .ui-toggle__box--on {
        background: var(--brand-primary);
        border-color: var(--brand-primary);
      }

      .ui-toggle--invalid .ui-toggle__box,
      .ui-toggle--invalid .ui-toggle__track {
        border-color: var(--status-danger);
      }

      .ui-toggle__native:focus-visible + .ui-toggle__box {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      /* ── Labels ── */
      .ui-toggle__text {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .ui-toggle__label {
        font-size: 13.5px;
        font-weight: 500;
        color: var(--text-primary);
        line-height: 1.35;
      }

      .ui-toggle__desc {
        font-size: 12px;
        color: var(--text-secondary);
        line-height: 1.4;
      }
    `,
  ],
})
export class ToggleComponent implements ControlValueAccessor, OnInit {
  readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly destroyRef = inject(DestroyRef);

  readonly variant = input<ToggleVariant>('switch');
  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly disabled = input(false);
  readonly value = model<boolean>(false);

  readonly isInvalid = signal(false);
  protected readonly cvaDisabled = signal(false);

  protected readonly inputId = `ui-toggle-${++nextToggleId}`;
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  private onChange: (value: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  ngOnInit(): void {
    const control = this.ngControl?.control;
    if (control) {
      this.syncInvalidState();
      control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
        this.syncInvalidState();
      });
    }
  }

  writeValue(v: boolean | null): void {
    this.value.set(Boolean(v));
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onToggleChange(event: Event): void {
    if (this.isDisabled()) return;
    const checked = (event.target as HTMLInputElement).checked;
    this.value.set(checked);
    this.onChange(checked);
    this.onTouched();
    this.syncInvalidState();
  }

  protected onBlur(): void {
    this.onTouched();
    this.syncInvalidState();
  }

  private syncInvalidState(): void {
    const c = this.ngControl?.control;
    this.isInvalid.set(Boolean(c && c.invalid && (c.touched || c.dirty)));
  }
}
