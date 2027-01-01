import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl } from '@angular/forms';

export interface SelectOption<T = string> {
  value: T;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}

let nextSelectId = 0;

@Component({
  selector: 'ui-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-select-field"
      [class.ui-select-field--indented]="indented()"
      [class.ui-select-field--error]="hasError()"
      [class.ui-select-field--disabled]="isDisabled()"
    >
      @if (indented()) {
        <span class="ui-select__cascade-line" aria-hidden="true"></span>
      }

      @if (label()) {
        <div class="ui-select__label-row">
          <label class="ui-select__label" [attr.id]="labelId" [attr.for]="triggerId">
            {{ label() }}
            @if (required()) {
              <span class="ui-select__req" aria-hidden="true">*</span>
            }
          </label>
          <ng-content select="[uiFieldInfo]" />
        </div>
      }

      <div class="ui-select__anchor">
        <button
          #triggerBtn
          type="button"
          class="ui-select__trigger"
          [id]="triggerId"
          role="combobox"
          aria-haspopup="listbox"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-controls]="listboxId"
          [attr.aria-labelledby]="label() ? labelId : null"
          [attr.aria-activedescendant]="activeOptionId()"
          [attr.aria-invalid]="hasError() ? 'true' : null"
          [attr.aria-describedby]="describedById()"
          [disabled]="isDisabled()"
          [class.ui-select__trigger--open]="isOpen()"
          [class.ui-select__trigger--error]="hasError()"
          (click)="toggleDropdown()"
          (keydown)="onTriggerKeydown($event)"
        >
          <span
            class="ui-select__value"
            [class.ui-select__value--placeholder]="!selectedOption()"
            [attr.title]="selectedOption()?.label ?? resolvedPlaceholder()"
          >
            @if (selectedOption(); as sel) {
              <span class="ui-select__value-text">{{ sel.label }}</span>
              @if (sel.sublabel) {
                <span class="ui-select__sublabel" dir="ltr">{{ sel.sublabel }}</span>
              }
            } @else {
              <span class="ui-select__value-text">{{ resolvedPlaceholder() }}</span>
            }
          </span>

          <span class="ui-select__chevron" [class.ui-select__chevron--open]="isOpen()" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </button>

        @if (isOpen()) {
          <div class="ui-select__panel" tabindex="-1" (keydown)="onPanelKeydown($event)">
            @if (isSearchable()) {
              <div class="ui-select__search-wrap">
                <svg class="ui-select__search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  #searchInput
                  type="text"
                  class="ui-select__search"
                  [placeholder]="resolvedSearchPlaceholder()"
                  [value]="searchQuery()"
                  (input)="onSearchInput($event)"
                  (keydown)="onSearchKeydown($event)"
                />
              </div>
            }

            <ul class="ui-select__list" role="listbox" [id]="listboxId" [attr.aria-labelledby]="label() ? labelId : null">
              @if (filteredOptions().length === 0) {
                <li class="ui-select__empty" role="presentation">{{ resolvedEmptyText() }}</li>
              } @else {
                @for (opt of filteredOptions(); track opt.value; let i = $index) {
                  <li
                    class="ui-select__option"
                    role="option"
                    tabindex="-1"
                    [id]="optionId(i)"
                    [attr.aria-selected]="isSelected(opt)"
                    [attr.aria-disabled]="opt.disabled ? 'true' : null"
                    [class.ui-select__option--selected]="isSelected(opt)"
                    [class.ui-select__option--active]="activeIndex() === i"
                    [class.ui-select__option--disabled]="opt.disabled"
                    [attr.title]="opt.label"
                    (mouseenter)="!opt.disabled && activeIndex.set(i)"
                    (click)="selectOption(opt)"
                    (keydown.enter)="selectOption(opt)"
                    (keydown.space)="$event.preventDefault(); selectOption(opt)"
                  >
                    <span class="ui-select__option-main">
                      <span class="ui-select__option-label">{{ opt.label }}</span>
                      @if (opt.sublabel) {
                        <span class="ui-select__sublabel" dir="ltr">{{ opt.sublabel }}</span>
                      }
                    </span>
                    @if (isSelected(opt)) {
                      <svg class="ui-select__check" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    }
                  </li>
                }
              }
            </ul>
          </div>
        }
      </div>

      @if (error()) {
        <p class="ui-select__msg ui-select__msg--error" [id]="errorId" role="alert">{{ error() }}</p>
      } @else if (hint()) {
        <p class="ui-select__msg ui-select__msg--hint" [id]="hintId">{{ hint() }}</p>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .ui-select-field {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 100%;
      }

      .ui-select-field--indented {
        padding-inline-start: 22px;
      }

      .ui-select__cascade-line {
        position: absolute;
        top: -6px;
        inset-inline-start: 8px;
        width: 12px;
        height: 44px;
        border-inline-start: 1.5px solid var(--brand-primary);
        border-bottom: 1.5px solid var(--brand-primary);
        border-end-start-radius: 4px;
        pointer-events: none;
        opacity: 0.75;
      }

      .ui-select__label-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .ui-select__label {
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary);
        line-height: 1.3;
      }

      .ui-select__req {
        color: var(--status-danger);
        margin-inline-start: 2px;
      }

      .ui-select__anchor {
        position: relative;
        width: 100%;
      }

      .ui-select__trigger {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        height: 40px;
        padding-inline: 12px;
        background: var(--surface-input);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        color: var(--text-primary);
        font-family: inherit;
        font-size: 13.5px;
        text-align: start;
        cursor: pointer;
        transition:
          border-color 0.15s ease,
          box-shadow 0.15s ease,
          background-color 0.15s ease;
      }

      .ui-select__trigger:hover:not(:disabled):not(.ui-select__trigger--open) {
        border-color: var(--border-strong);
      }

      .ui-select__trigger:focus-visible,
      .ui-select__trigger--open {
        outline: none;
        border-color: var(--brand-primary);
        box-shadow: 0 0 0 3px var(--brand-primary-tint);
      }

      .ui-select__trigger--error {
        border-color: var(--status-danger);
      }

      .ui-select__trigger--error:focus-visible,
      .ui-select__trigger--error.ui-select__trigger--open {
        box-shadow: 0 0 0 3px var(--status-danger-bg);
      }

      .ui-select__trigger:disabled {
        background: var(--surface-subtle);
        opacity: 0.65;
        cursor: not-allowed;
      }

      .ui-select__value {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 1;
        min-width: 0;
        overflow: hidden;
      }

      .ui-select__value-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ui-select__value--placeholder {
        color: var(--text-muted);
      }

      .ui-select__sublabel {
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 11.5px;
        color: var(--text-muted);
        flex-shrink: 0;
      }

      .ui-select__chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--text-secondary);
        flex-shrink: 0;
        transition: transform 0.18s ease;
      }

      .ui-select__chevron--open {
        transform: rotate(180deg);
      }

      :host-context([dir='rtl']) .ui-select__chevron--open {
        transform: rotate(-180deg);
      }

      .ui-select__panel {
        position: absolute;
        top: calc(100% + 4px);
        inset-inline: 0;
        z-index: 50;
        background: var(--surface-card);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-sm, 4px);
        box-shadow: var(--shadow-card);
        overflow: hidden;
      }

      .ui-select__search-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-bottom: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
      }

      .ui-select__search-icon {
        color: var(--text-muted);
        flex-shrink: 0;
      }

      .ui-select__search {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: var(--text-primary);
        font-family: inherit;
        font-size: 13px;
      }

      .ui-select__search::placeholder {
        color: var(--text-muted);
      }

      .ui-select__list {
        list-style: none;
        margin: 0;
        padding: 4px;
        max-height: 240px;
        overflow-y: auto;
      }

      .ui-select__option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-height: 36px;
        padding: 6px 10px;
        border-radius: var(--radius-sm, 4px);
        font-size: 13.5px;
        color: var(--text-primary);
        cursor: pointer;
        transition: background-color 0.12s ease;
      }

      .ui-select__option--active {
        background: var(--surface-subtle);
      }

      .ui-select__option--selected {
        background: var(--brand-primary-tint);
        color: var(--brand-primary);
        font-weight: 500;
      }

      .ui-select__option--disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .ui-select__option-main {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1;
      }

      .ui-select__option-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ui-select__check {
        color: var(--brand-primary);
        flex-shrink: 0;
      }

      .ui-select__empty {
        padding: 12px 10px;
        font-size: 13px;
        color: var(--text-muted);
        text-align: center;
      }

      .ui-select__msg {
        margin: 0;
        font-size: 12px;
        line-height: 1.4;
      }

      .ui-select__msg--hint {
        color: var(--text-muted);
      }

      .ui-select__msg--error {
        color: var(--status-danger);
      }

      @media (pointer: coarse), (max-width: 768px) {
        .ui-select__trigger {
          height: 44px;
        }
      }
    `,
  ],
})
export class SelectComponent<T = string> implements ControlValueAccessor, OnInit {
  readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>('triggerBtn');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly options = input<SelectOption<T>[]>([]);
  readonly label = input<string>('');
  readonly placeholder = input<string | undefined>(undefined);
  readonly searchable = input<boolean | null>(null);
  readonly searchPlaceholder = input<string | undefined>(undefined);
  readonly emptyText = input<string | undefined>(undefined);
  readonly locale = input<string>('en-US');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly required = input(false);
  readonly disabled = input(false);
  readonly indented = input(false);
  readonly value = model<T | null>(null);
  readonly selectionChange = output<T | null>();

  readonly isInvalid = signal(false);
  protected readonly cvaDisabled = signal(false);
  protected readonly isOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly activeIndex = signal(-1);

  protected readonly uid = `ui-select-${++nextSelectId}`;
  protected readonly triggerId = `${this.uid}-trigger`;
  protected readonly labelId = `${this.uid}-label`;
  protected readonly listboxId = `${this.uid}-listbox`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly errorId = `${this.uid}-error`;

  protected readonly isArabic = computed(() => this.locale().toLowerCase().startsWith('ar'));
  protected readonly resolvedPlaceholder = computed(
    () => this.placeholder() ?? (this.isArabic() ? 'اختر...' : 'Select...'),
  );
  protected readonly resolvedSearchPlaceholder = computed(
    () => this.searchPlaceholder() ?? (this.isArabic() ? 'ابحث...' : 'Search...'),
  );
  protected readonly resolvedEmptyText = computed(
    () => this.emptyText() ?? (this.isArabic() ? 'لا توجد نتائج' : 'No results'),
  );

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly hasError = computed(() => Boolean(this.error()) || this.isInvalid());
  protected readonly isSearchable = computed(() => this.searchable() ?? this.options().length > 5);

  protected readonly selectedOption = computed(() => {
    const val = this.value();
    return this.options().find((opt) => Object.is(opt.value, val)) ?? null;
  });

  protected readonly filteredOptions = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.options();
    return this.options().filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel ? opt.sublabel.toLowerCase().includes(q) : false),
    );
  });

  protected readonly activeOptionId = computed(() => {
    const idx = this.activeIndex();
    return this.isOpen() && idx >= 0 ? this.optionId(idx) : null;
  });

  protected readonly describedById = computed(() => {
    if (this.error()) return this.errorId;
    if (this.hint()) return this.hintId;
    return null;
  });

  private onChange: (value: T | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const onDocClick = (event: MouseEvent) => {
        if (this.isOpen() && !this.hostEl.nativeElement.contains(event.target as Node)) {
          this.closeDropdown(false);
        }
      };
      document.addEventListener('click', onDocClick, true);
      this.destroyRef.onDestroy(() => {
        document.removeEventListener('click', onDocClick, true);
      });
    });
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

  writeValue(v: T | null): void {
    this.value.set(v);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected optionId(index: number): string {
    return `${this.uid}-opt-${index}`;
  }

  protected isSelected(opt: SelectOption<T>): boolean {
    return Object.is(opt.value, this.value());
  }

  protected toggleDropdown(): void {
    if (this.isDisabled()) return;
    if (this.isOpen()) {
      this.closeDropdown(true);
    } else {
      this.openDropdown();
    }
  }

  protected openDropdown(): void {
    if (this.isDisabled()) return;
    this.isOpen.set(true);
    this.searchQuery.set('');
    const currentIdx = this.filteredOptions().findIndex((o) => this.isSelected(o) && !o.disabled);
    this.activeIndex.set(currentIdx >= 0 ? currentIdx : this.findNextEnabledIndex(-1, 1));
    if (isPlatformBrowser(this.platformId) && this.isSearchable()) {
      queueMicrotask(() => {
        this.searchInput()?.nativeElement.focus();
      });
    }
  }

  protected closeDropdown(restoreFocus: boolean): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.searchQuery.set('');
    this.activeIndex.set(-1);
    this.onTouched();
    this.syncInvalidState();
    if (restoreFocus && isPlatformBrowser(this.platformId)) {
      this.triggerBtn()?.nativeElement.focus();
    }
  }

  protected selectOption(opt: SelectOption<T>): void {
    if (opt.disabled) return;
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.selectionChange.emit(opt.value);
    this.closeDropdown(true);
  }

  protected onSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.searchQuery.set(val);
    this.activeIndex.set(this.findNextEnabledIndex(-1, 1));
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.isOpen()) {
          this.openDropdown();
        } else {
          this.moveActive(1);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.isOpen()) {
          this.openDropdown();
        } else {
          this.moveActive(-1);
        }
        break;
      case 'Enter':
      case ' ':
        if (this.isOpen()) {
          event.preventDefault();
          this.selectActiveOption();
        }
        break;
      case 'Escape':
        if (this.isOpen()) {
          event.preventDefault();
          this.closeDropdown(true);
        }
        break;
    }
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveActive(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(-1);
        break;
      case 'Enter':
        event.preventDefault();
        this.selectActiveOption();
        break;
      case 'Escape':
        event.preventDefault();
        this.closeDropdown(true);
        break;
    }
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeDropdown(true);
    }
  }

  private selectActiveOption(): void {
    const idx = this.activeIndex();
    const list = this.filteredOptions();
    if (idx >= 0 && idx < list.length) {
      const opt = list[idx];
      if (opt && !opt.disabled) {
        this.selectOption(opt);
      }
    }
  }

  private moveActive(delta: 1 | -1): void {
    const next = this.findNextEnabledIndex(this.activeIndex(), delta);
    if (next >= 0) {
      this.activeIndex.set(next);
    }
  }

  private findNextEnabledIndex(start: number, delta: 1 | -1): number {
    const list = this.filteredOptions();
    const len = list.length;
    if (len === 0) return -1;
    let idx = start;
    for (let i = 0; i < len; i++) {
      idx = (idx + delta + len) % len;
      if (!list[idx]?.disabled) {
        return idx;
      }
    }
    return -1;
  }

  private syncInvalidState(): void {
    const c = this.ngControl?.control;
    this.isInvalid.set(Boolean(c && c.invalid && (c.touched || c.dirty)));
  }
}
