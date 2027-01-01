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
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { SelectOption } from '../select/select.component';
import { compareLocaleSmart } from '../../utils/locale-sort';

let nextMultiSelectId = 0;

@Component({
  selector: 'ui-multi-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-ms-field" [class.ui-ms-field--error]="hasError()" [class.ui-ms-field--disabled]="isDisabled()">
      @if (label() || maxSelections() !== null) {
        <div class="ui-ms__label-row">
          @if (label()) {
            <label class="ui-ms__label" [attr.id]="labelId" [attr.for]="triggerId">
              {{ label() }}
              @if (required()) {
                <span class="ui-ms__req" aria-hidden="true">*</span>
              }
            </label>
          }
          <ng-content select="[uiFieldInfo]" />
          @if (maxSelections() !== null) {
            <span
              class="ui-ms__counter"
              [class.ui-ms__counter--limit]="isLimitReached()"
            >
              {{ formatCount(value().length) }} / {{ formatCount(maxSelections()!) }}
            </span>
          }
        </div>
      }

      <div class="ui-ms__anchor">
        <div
          #triggerEl
          class="ui-ms__trigger"
          [id]="triggerId"
          role="combobox"
          [attr.tabindex]="isDisabled() ? -1 : 0"
          aria-haspopup="listbox"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-controls]="listboxId"
          [attr.aria-labelledby]="label() ? labelId : null"
          [attr.aria-invalid]="hasError() ? 'true' : null"
          [attr.aria-describedby]="describedById()"
          [attr.aria-disabled]="isDisabled() ? 'true' : null"
          [class.ui-ms__trigger--open]="isOpen()"
          [class.ui-ms__trigger--error]="hasError()"
          [class.ui-ms__trigger--disabled]="isDisabled()"
          (click)="toggleDropdown()"
          (keydown)="onTriggerKeydown($event)"
        >
          <div class="ui-ms__chips">
            @if (selectedOptions().length === 0) {
              <span class="ui-ms__placeholder">{{ resolvedPlaceholder() }}</span>
            } @else {
              @for (opt of visibleChips(); track opt.value) {
                <span class="ui-ms__chip" [attr.title]="opt.label">
                  <span class="ui-ms__chip-label">{{ opt.label }}</span>
                  @if (!isDisabled()) {
                    <button
                      type="button"
                      class="ui-ms__chip-remove"
                      [attr.aria-label]="(isArabic() ? 'حذف ' : 'Remove ') + opt.label"
                      (click)="removeOption($event, opt.value)"
                    >
                      ×
                    </button>
                  }
                </span>
              }
              @if (overflowCount() > 0) {
                <button
                  #overflowBtn
                  type="button"
                  class="ui-ms__chip ui-ms__chip--overflow"
                  [class.ui-ms__chip--overflow-active]="overflowOpen()"
                  [attr.aria-expanded]="overflowOpen()"
                  [attr.aria-label]="isArabic() ? 'عرض كل العناصر المختارة' : 'Show all selected items'"
                  (mouseenter)="onOverflowTriggerEnter()"
                  (mouseleave)="onOverflowTriggerLeave()"
                  (click)="onOverflowTriggerClick($event)"
                >
                  +{{ formatOverflowCount() }}
                </button>
              }
            }
          </div>

          <span class="ui-ms__chevron" [class.ui-ms__chevron--open]="isOpen()" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </div>

        @if (overflowOpen() && selectedOptions().length > 0) {
          <div
            #overflowPopover
            class="ui-ms__overflow-popover"
            role="dialog"
            [attr.dir]="isArabic() ? 'rtl' : 'ltr'"
            [attr.aria-label]="isArabic() ? 'العناصر المختارة' : 'Selected items'"
            [style.top.px]="overflowPos().top"
            [style.left.px]="overflowPos().left"
            tabindex="-1"
            (mouseenter)="onOverflowPopoverEnter()"
            (mouseleave)="onOverflowPopoverLeave()"
            (click)="$event.stopPropagation()"
            (keydown.escape)="closeOverflow()"
          >
            <div class="ui-ms__overflow-header">
              <span class="ui-ms__overflow-title">
                {{ isArabic() ? 'المختار (' + formatCount(selectedOptions().length) + ')' : 'Selected (' + formatCount(selectedOptions().length) + ')' }}
              </span>
              @if (!isDisabled()) {
                <button
                  type="button"
                  class="ui-ms__overflow-clear"
                  (click)="clearAllFromOverflow($event)"
                >
                  {{ isArabic() ? 'مسح الكل' : 'Clear All' }}
                </button>
              }
            </div>

            <ul class="ui-ms__overflow-list">
              @for (opt of selectedOptions(); track opt.value) {
                <li class="ui-ms__overflow-row">
                  <span class="ui-ms__overflow-label" [attr.title]="opt.label">{{ opt.label }}</span>
                  @if (!isDisabled()) {
                    <button
                      type="button"
                      class="ui-ms__overflow-remove"
                      [attr.aria-label]="(isArabic() ? 'حذف ' : 'Remove ') + opt.label"
                      (click)="removeOption($event, opt.value)"
                    >
                      ×
                    </button>
                  }
                </li>
              }
            </ul>
          </div>
        }

        @if (isOpen()) {
          <div class="ui-ms__panel" tabindex="-1" (keydown)="onPanelKeydown($event)">
            @if (searchable()) {
              <div class="ui-ms__search-wrap">
                <svg class="ui-ms__search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  #searchInput
                  type="text"
                  class="ui-ms__search"
                  [placeholder]="resolvedSearchPlaceholder()"
                  [value]="searchQuery()"
                  (input)="onSearchInput($event)"
                  (keydown)="onSearchKeydown($event)"
                />
              </div>
            }

            @if (isLimitReached()) {
              <div class="ui-ms__limit-banner" role="status">
                {{ limitReachedMessage() }}
              </div>
            }

            <ul
              class="ui-ms__list"
              role="listbox"
              aria-multiselectable="true"
              [id]="listboxId"
              [attr.aria-labelledby]="label() ? labelId : null"
            >
              @if (filteredOptions().length === 0) {
                <li class="ui-ms__empty" role="presentation">{{ resolvedEmptyText() }}</li>
              } @else {
                @for (opt of filteredOptions(); track opt.value; let i = $index) {
                  <li
                    class="ui-ms__option"
                    role="option"
                    tabindex="-1"
                    [attr.aria-selected]="isSelected(opt.value)"
                    [attr.aria-disabled]="isOptionDisabled(opt) ? 'true' : null"
                    [class.ui-ms__option--selected]="isSelected(opt.value)"
                    [class.ui-ms__option--active]="activeIndex() === i"
                    [class.ui-ms__option--disabled]="isOptionDisabled(opt)"
                    [attr.title]="opt.label"
                    (mouseenter)="!isOptionDisabled(opt) && activeIndex.set(i)"
                    (click)="toggleOption(opt)"
                    (keydown.enter)="toggleOption(opt)"
                    (keydown.space)="$event.preventDefault(); toggleOption(opt)"
                  >
                    <span class="ui-ms__checkbox" [class.ui-ms__checkbox--checked]="isSelected(opt.value)" aria-hidden="true">
                      @if (isSelected(opt.value)) {
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      }
                    </span>
                    <span class="ui-ms__option-main">
                      <span class="ui-ms__option-label">{{ opt.label }}</span>
                      @if (opt.sublabel) {
                        <span class="ui-ms__sublabel" dir="ltr">{{ opt.sublabel }}</span>
                      }
                    </span>
                  </li>
                }
              }
            </ul>

            <div class="ui-ms__footer">
              @if (canShowSelectAll()) {
                <button type="button" class="ui-ms__footer-btn" (click)="selectAll()">
                  {{ resolvedSelectAllLabel() }}
                </button>
              } @else {
                <span></span>
              }
              <button
                type="button"
                class="ui-ms__footer-btn ui-ms__footer-btn--clear"
                [disabled]="value().length === 0"
                (click)="clearAll()"
              >
                {{ resolvedClearLabel() }}
              </button>
            </div>
          </div>
        }
      </div>

      @if (error()) {
        <p class="ui-ms__msg ui-ms__msg--error" [id]="errorId" role="alert">{{ error() }}</p>
      } @else if (isLimitReached()) {
        <p class="ui-ms__msg ui-ms__msg--limit" [id]="hintId">{{ limitReachedMessage() }}</p>
      } @else if (hint()) {
        <p class="ui-ms__msg ui-ms__msg--hint" [id]="hintId">{{ hint() }}</p>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .ui-ms-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 100%;
      }

      .ui-ms__label-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .ui-ms__label {
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary);
        line-height: 1.3;
      }

      .ui-ms__req {
        color: var(--status-danger);
        margin-inline-start: 2px;
      }

      .ui-ms__counter {
        margin-inline-start: auto;
        display: inline-flex;
        align-items: center;
        height: 20px;
        padding-inline: 7px;
        border-radius: 999px;
        background: var(--surface-subtle);
        border: 1px solid var(--border-subtle);
        color: var(--text-secondary);
        font-size: 11px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }

      .ui-ms__counter--limit {
        background: var(--status-warning-bg);
        border-color: color-mix(in srgb, var(--status-warning) 45%, transparent);
        color: var(--status-warning);
      }

      .ui-ms__anchor {
        position: relative;
        width: 100%;
      }

      .ui-ms__trigger {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        min-height: 40px;
        padding: 4px 12px;
        background: var(--surface-input);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        color: var(--text-primary);
        font-size: 13.5px;
        cursor: pointer;
        transition:
          border-color 0.15s ease,
          box-shadow 0.15s ease,
          background-color 0.15s ease;
      }

      .ui-ms__trigger:hover:not(.ui-ms__trigger--disabled):not(.ui-ms__trigger--open) {
        border-color: var(--border-strong);
      }

      .ui-ms__trigger:focus-visible,
      .ui-ms__trigger--open {
        outline: none;
        border-color: var(--brand-primary);
        box-shadow: 0 0 0 3px var(--brand-primary-tint);
      }

      .ui-ms__trigger--error {
        border-color: var(--status-danger);
      }

      .ui-ms__trigger--error:focus-visible,
      .ui-ms__trigger--error.ui-ms__trigger--open {
        box-shadow: 0 0 0 3px var(--status-danger-bg);
      }

      .ui-ms__trigger--disabled {
        background: var(--surface-subtle);
        opacity: 0.65;
        cursor: not-allowed;
      }

      .ui-ms__chips {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        flex: 1;
        min-width: 0;
      }

      .ui-ms__placeholder {
        color: var(--text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ui-ms__chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        max-width: 160px;
        height: 24px;
        padding-inline: 8px;
        border-radius: var(--radius-sm, 4px);
        background: var(--brand-primary-tint);
        color: var(--brand-primary);
        font-size: 12px;
        font-weight: 500;
      }

      .ui-ms__chip--overflow {
        background: var(--surface-subtle);
        color: var(--text-secondary);
        border: 1px solid var(--border-subtle);
        font-family: inherit;
        cursor: pointer;
        transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
      }

      .ui-ms__chip--overflow:hover,
      .ui-ms__chip--overflow-active {
        border-color: var(--brand-primary);
        color: var(--brand-primary);
        background: var(--brand-primary-tint);
      }

      .ui-ms__chip--overflow:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      .ui-ms__chip-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ui-ms__chip-remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: inherit;
        font-size: 14px;
        line-height: 1;
        cursor: pointer;
        flex-shrink: 0;
      }

      .ui-ms__chip-remove:hover {
        background: var(--brand-primary);
        color: var(--brand-on-primary);
      }

      .ui-ms__chip-remove:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      /* ── Overflow Fixed Popover ── */
      .ui-ms__overflow-popover {
        position: fixed;
        z-index: 1250;
        width: 260px;
        max-height: 240px;
        display: flex;
        flex-direction: column;
        background: var(--surface-card);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-md, 8px);
        box-shadow: var(--shadow-card);
        overflow: hidden;
        outline: none;
      }

      .ui-ms__overflow-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 10px;
        background: var(--surface-subtle);
        border-bottom: 1px solid var(--border-subtle);
      }

      .ui-ms__overflow-title {
        font-size: 12px;
        font-weight: 600;
        color: var(--text-primary);
      }

      .ui-ms__overflow-clear {
        border: none;
        background: transparent;
        color: var(--status-danger);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 600;
        padding: 2px 6px;
        border-radius: var(--radius-sm, 4px);
        cursor: pointer;
      }

      .ui-ms__overflow-clear:hover {
        background: var(--status-danger-bg);
      }

      .ui-ms__overflow-list {
        list-style: none;
        margin: 0;
        padding: 4px;
        overflow-y: auto;
        flex: 1;
      }

      .ui-ms__overflow-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 8px;
        border-radius: var(--radius-sm, 4px);
        font-size: 12.5px;
        color: var(--text-primary);
      }

      .ui-ms__overflow-row:hover {
        background: var(--surface-subtle);
      }

      .ui-ms__overflow-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        flex: 1;
        min-width: 0;
      }

      .ui-ms__overflow-remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        padding: 0;
        border: none;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--text-secondary);
        font-size: 15px;
        line-height: 1;
        cursor: pointer;
        flex-shrink: 0;
      }

      .ui-ms__overflow-remove:hover {
        background: var(--status-danger-bg);
        color: var(--status-danger);
      }

      .ui-ms__chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--text-secondary);
        flex-shrink: 0;
        transition: transform 0.18s ease;
      }

      .ui-ms__chevron--open {
        transform: rotate(180deg);
      }

      :host-context([dir='rtl']) .ui-ms__chevron--open {
        transform: rotate(-180deg);
      }

      .ui-ms__panel {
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

      .ui-ms__search-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-bottom: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
      }

      .ui-ms__search-icon {
        color: var(--text-muted);
        flex-shrink: 0;
      }

      .ui-ms__search {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: var(--text-primary);
        font-family: inherit;
        font-size: 13px;
      }

      .ui-ms__search::placeholder {
        color: var(--text-muted);
      }

      .ui-ms__limit-banner {
        padding: 6px 10px;
        background: var(--status-warning-bg);
        color: var(--status-warning);
        border-bottom: 1px solid color-mix(in srgb, var(--status-warning) 35%, transparent);
        font-size: 11.5px;
        font-weight: 500;
      }

      .ui-ms__list {
        list-style: none;
        margin: 0;
        padding: 4px;
        max-height: 220px;
        overflow-y: auto;
      }

      .ui-ms__option {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 36px;
        padding: 6px 10px;
        border-radius: var(--radius-sm, 4px);
        font-size: 13.5px;
        color: var(--text-primary);
        cursor: pointer;
        transition: background-color 0.12s ease;
      }

      .ui-ms__option--active {
        background: var(--surface-subtle);
      }

      .ui-ms__option--selected {
        background: var(--brand-primary-tint);
      }

      .ui-ms__option--disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .ui-ms__checkbox {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
        border-radius: 3px;
        border: 1.5px solid var(--border-strong);
        background: var(--surface-input);
        color: var(--brand-on-primary);
        flex-shrink: 0;
        transition: background-color 0.12s ease, border-color 0.12s ease;
      }

      .ui-ms__checkbox--checked {
        background: var(--brand-primary);
        border-color: var(--brand-primary);
      }

      .ui-ms__option-main {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1;
      }

      .ui-ms__option-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ui-ms__sublabel {
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 11.5px;
        color: var(--text-muted);
        flex-shrink: 0;
      }

      .ui-ms__empty {
        padding: 12px 10px;
        font-size: 13px;
        color: var(--text-muted);
        text-align: center;
      }

      .ui-ms__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px;
        border-top: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
      }

      .ui-ms__footer-btn {
        border: none;
        background: transparent;
        color: var(--brand-primary);
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        padding: 4px 6px;
        border-radius: var(--radius-sm, 4px);
        cursor: pointer;
      }

      .ui-ms__footer-btn:hover:not(:disabled) {
        background: var(--brand-primary-tint);
      }

      .ui-ms__footer-btn--clear {
        color: var(--text-secondary);
      }

      .ui-ms__footer-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .ui-ms__footer-btn:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      .ui-ms__msg {
        margin: 0;
        font-size: 12px;
        line-height: 1.4;
      }

      .ui-ms__msg--hint {
        color: var(--text-muted);
      }

      .ui-ms__msg--limit {
        color: var(--status-warning);
      }

      .ui-ms__msg--error {
        color: var(--status-danger);
      }

      @media (pointer: coarse), (max-width: 768px) {
        .ui-ms__trigger {
          min-height: 44px;
        }
      }
    `,
  ],
})
export class MultiSelectComponent<T = string> implements ControlValueAccessor, OnInit {
  readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly triggerEl = viewChild<ElementRef<HTMLElement>>('triggerEl');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly overflowBtn = viewChild<ElementRef<HTMLButtonElement>>('overflowBtn');
  private readonly overflowPopover = viewChild<ElementRef<HTMLElement>>('overflowPopover');

  readonly options = input<SelectOption<T>[]>([]);
  readonly value = model<T[]>([]);
  readonly maxVisibleChips = input<number>(3);
  readonly maxSelections = input<number | null>(null);
  readonly showSelectAll = input<boolean>(true);
  readonly sortOptions = input<boolean>(true);
  readonly searchable = input<boolean>(true);
  readonly searchPlaceholder = input<string | undefined>(undefined);
  readonly emptyText = input<string | undefined>(undefined);
  readonly label = input<string>('');
  readonly placeholder = input<string | undefined>(undefined);
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly required = input(false);
  readonly disabled = input(false);
  readonly selectAllLabel = input<string | undefined>(undefined);
  readonly clearLabel = input<string | undefined>(undefined);
  readonly locale = input<string>('en-US');
  readonly selectionChange = output<T[]>();

  readonly isInvalid = signal(false);
  protected readonly cvaDisabled = signal(false);
  protected readonly isOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly activeIndex = signal(-1);
  protected readonly overflowOpen = signal(false);
  protected readonly overflowPinned = signal(false);
  protected readonly overflowPos = signal<{ top: number; left: number }>({ top: 0, left: 0 });

  protected readonly uid = `ui-ms-${++nextMultiSelectId}`;
  protected readonly triggerId = `${this.uid}-trigger`;
  protected readonly labelId = `${this.uid}-label`;
  protected readonly listboxId = `${this.uid}-listbox`;
  protected readonly hintId = `${this.uid}-hint`;
  protected readonly errorId = `${this.uid}-error`;

  protected readonly isArabic = computed(() => this.locale().toLowerCase().startsWith('ar'));
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly hasError = computed(() => Boolean(this.error()) || this.isInvalid());

  protected readonly isLimitReached = computed(() => {
    const max = this.maxSelections();
    return max !== null && max > 0 && this.value().length >= max;
  });

  protected readonly canShowSelectAll = computed(() => {
    if (!this.showSelectAll()) return false;
    const max = this.maxSelections();
    if (max !== null && this.options().length > max) return false;
    return true;
  });

  protected readonly limitReachedMessage = computed(() => {
    const max = this.maxSelections() ?? 0;
    const formatted = this.formatCount(max);
    return this.isArabic()
      ? `تم الوصول للحد الأقصى (${formatted} اختيارات)`
      : `Maximum ${formatted} selections reached`;
  });

  protected readonly resolvedPlaceholder = computed(
    () => this.placeholder() ?? (this.isArabic() ? 'اختر...' : 'Select...'),
  );
  protected readonly resolvedSearchPlaceholder = computed(
    () => this.searchPlaceholder() ?? (this.isArabic() ? 'ابحث...' : 'Search...'),
  );
  protected readonly resolvedEmptyText = computed(
    () => this.emptyText() ?? (this.isArabic() ? 'لا توجد نتائج' : 'No results'),
  );
  protected readonly resolvedSelectAllLabel = computed(
    () => this.selectAllLabel() ?? (this.isArabic() ? 'تحديد الكل' : 'Select all'),
  );
  protected readonly resolvedClearLabel = computed(
    () => this.clearLabel() ?? (this.isArabic() ? 'مسح' : 'Clear'),
  );

  protected readonly sortedAllOptions = computed(() => {
    const list = this.options();
    if (!this.sortOptions()) return list;
    const loc = this.locale();
    return [...list].sort((a, b) => compareLocaleSmart(a.label, b.label, loc));
  });

  protected readonly selectedOptions = computed(() => {
    const selected = this.value();
    return this.sortedAllOptions().filter((opt) => selected.some((v) => Object.is(v, opt.value)));
  });

  protected readonly visibleChips = computed(() =>
    this.selectedOptions().slice(0, Math.max(1, this.maxVisibleChips())),
  );

  protected readonly overflowCount = computed(() =>
    Math.max(0, this.selectedOptions().length - this.visibleChips().length),
  );

  protected readonly formatOverflowCount = computed(() => this.formatCount(this.overflowCount()));

  protected readonly filteredOptions = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.sortedAllOptions();
    if (!q) return list;
    return list.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel ? opt.sublabel.toLowerCase().includes(q) : false),
    );
  });

  protected readonly describedById = computed(() => {
    if (this.error()) return this.errorId;
    if (this.hint() || this.isLimitReached()) return this.hintId;
    return null;
  });

  private overflowCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private onChange: (value: T[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }

    // Auto-close overflow popover when selected count drops to <= maxVisibleChips()
    effect(() => {
      const count = this.selectedOptions().length;
      const limit = Math.max(1, this.maxVisibleChips());
      untracked(() => {
        if (count <= limit && this.overflowOpen()) {
          this.closeOverflow();
        }
      });
    });

    this.destroyRef.onDestroy(() => {
      this.clearOverflowTimer();
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const onDocClick = (event: MouseEvent) => {
        const target = event.target as Node;
        if (!this.hostEl.nativeElement.contains(target)) {
          if (this.isOpen()) {
            this.closeDropdown(false);
          }
          if (this.overflowOpen()) {
            this.closeOverflow();
          }
        }
      };
      const onDocKeydown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && this.overflowOpen()) {
          event.preventDefault();
          this.closeOverflow();
        }
      };
      const onViewportChange = (event: Event) => {
        if (!this.overflowOpen()) return;
        if (
          event.type === 'scroll' &&
          event.target instanceof Node &&
          this.overflowPopover()?.nativeElement.contains(event.target)
        ) {
          return;
        }
        const rect = this.overflowBtn()?.nativeElement.getBoundingClientRect();
        if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) {
          this.closeOverflow();
          return;
        }
        this.computeOverflowPosition();
      };
      document.addEventListener('click', onDocClick, true);
      document.addEventListener('keydown', onDocKeydown, true);
      window.addEventListener('scroll', onViewportChange, { passive: true, capture: true });
      window.addEventListener('resize', onViewportChange, { passive: true });
      this.destroyRef.onDestroy(() => {
        document.removeEventListener('click', onDocClick, true);
        document.removeEventListener('keydown', onDocKeydown, true);
        window.removeEventListener('scroll', onViewportChange, true);
        window.removeEventListener('resize', onViewportChange);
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

  writeValue(v: T[] | null): void {
    this.value.set(Array.isArray(v) ? [...v] : []);
  }

  registerOnChange(fn: (value: T[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected formatCount(n: number): string {
    return new Intl.NumberFormat(this.locale() || 'en-US', {
      numberingSystem: this.isArabic() ? 'arab' : 'latn',
      useGrouping: false,
    }).format(n);
  }

  protected isSelected(val: T): boolean {
    return this.value().some((v) => Object.is(v, val));
  }

  protected isOptionDisabled(opt: SelectOption<T>): boolean {
    if (opt.disabled) return true;
    return this.isLimitReached() && !this.isSelected(opt.value);
  }

  protected toggleDropdown(): void {
    if (this.isDisabled()) return;
    if (this.isOpen()) {
      this.closeDropdown(true);
    } else {
      this.closeOverflow();
      this.openDropdown();
    }
  }

  protected openDropdown(): void {
    if (this.isDisabled()) return;
    this.isOpen.set(true);
    this.searchQuery.set('');
    this.activeIndex.set(this.findNextEnabledIndex(-1, 1));
    if (isPlatformBrowser(this.platformId) && this.searchable()) {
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
      this.triggerEl()?.nativeElement.focus();
    }
  }

  protected toggleOption(opt: SelectOption<T>): void {
    if (this.isOptionDisabled(opt) || this.isDisabled()) return;
    const current = this.value();
    const exists = current.some((v) => Object.is(v, opt.value));
    if (!exists && this.isLimitReached()) return;
    const next = exists
      ? current.filter((v) => !Object.is(v, opt.value))
      : [...current, opt.value];
    this.commitValue(next);
  }

  protected removeOption(event: Event, val: T): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    const next = this.value().filter((v) => !Object.is(v, val));
    this.commitValue(next);
    this.onTouched();
  }

  protected selectAll(): void {
    if (this.isDisabled() || !this.canShowSelectAll()) return;
    const max = this.maxSelections();
    const next = this.filteredOptions()
      .filter((o) => !o.disabled)
      .map((o) => o.value);
    const merged = [...this.value()];
    for (const v of next) {
      if (max !== null && merged.length >= max) break;
      if (!merged.some((existing) => Object.is(existing, v))) {
        merged.push(v);
      }
    }
    this.commitValue(merged);
  }

  protected clearAll(): void {
    if (this.isDisabled()) return;
    this.commitValue([]);
  }

  protected clearAllFromOverflow(event: Event): void {
    event.stopPropagation();
    this.clearAll();
    this.closeOverflow();
  }

  protected onOverflowTriggerEnter(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.clearOverflowTimer();
    this.computeOverflowPosition();
    this.overflowOpen.set(true);
  }

  protected onOverflowTriggerLeave(): void {
    if (this.overflowPinned()) return;
    this.scheduleOverflowClose();
  }

  protected onOverflowTriggerClick(event: Event): void {
    event.stopPropagation();
    if (!isPlatformBrowser(this.platformId)) return;
    this.clearOverflowTimer();
    if (this.overflowOpen() && this.overflowPinned()) {
      this.closeOverflow();
    } else {
      this.computeOverflowPosition();
      this.overflowOpen.set(true);
      this.overflowPinned.set(true);
    }
  }

  protected onOverflowPopoverEnter(): void {
    this.clearOverflowTimer();
  }

  protected onOverflowPopoverLeave(): void {
    if (this.overflowPinned()) return;
    this.scheduleOverflowClose();
  }

  protected closeOverflow(): void {
    this.clearOverflowTimer();
    this.overflowOpen.set(false);
    this.overflowPinned.set(false);
  }

  protected onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(this.findNextEnabledIndex(-1, 1));
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!this.isOpen()) {
          this.openDropdown();
        } else {
          this.toggleActiveOption();
        }
        break;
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
        if (this.isOpen()) {
          this.moveActive(-1);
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
        this.toggleActiveOption();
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

  private scheduleOverflowClose(): void {
    this.clearOverflowTimer();
    this.overflowCloseTimer = setTimeout(() => {
      if (!this.overflowPinned()) {
        this.overflowOpen.set(false);
      }
      this.overflowCloseTimer = null;
    }, 180);
  }

  private clearOverflowTimer(): void {
    if (this.overflowCloseTimer !== null) {
      clearTimeout(this.overflowCloseTimer);
      this.overflowCloseTimer = null;
    }
  }

  private computeOverflowPosition(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const rect = this.overflowBtn()?.nativeElement.getBoundingClientRect();
    if (!rect) return;

    const popWidth = 260;
    const popHeight = 240;
    const margin = 8;

    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= popHeight + margin || rect.top < popHeight
        ? Math.min(rect.bottom + 6, Math.max(margin, window.innerHeight - popHeight - margin))
        : Math.max(margin, rect.top - popHeight - 6);

    const rawLeft = this.isArabic() ? rect.right - popWidth : rect.left;
    const left = Math.max(margin, Math.min(rawLeft, window.innerWidth - popWidth - margin));

    this.overflowPos.set({ top, left });
  }

  private commitValue(next: T[]): void {
    this.value.set(next);
    this.onChange(next);
    this.selectionChange.emit(next);
  }

  private toggleActiveOption(): void {
    const idx = this.activeIndex();
    const list = this.filteredOptions();
    if (idx >= 0 && idx < list.length) {
      const opt = list[idx];
      if (opt && !this.isOptionDisabled(opt)) {
        this.toggleOption(opt);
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
      const opt = list[idx];
      if (opt && !this.isOptionDisabled(opt)) {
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
