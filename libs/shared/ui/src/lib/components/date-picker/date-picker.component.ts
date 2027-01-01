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
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import {
  AR_MONTHS,
  DatePickerMode,
  EN_MONTHS_LONG,
  EN_MONTHS_SHORT,
  daysInMonth,
  formatIsoForDisplay,
  pad2,
  pad4,
  parseDisplayToIso,
  parseIsoParts,
  toEasternArabicDigits,
} from '../../pipes/locale-date.pipe';

export interface DateRangeValue {
  start: string | null;
  end: string | null;
}

export type DatePickerSelectionMode = 'single' | 'multiple' | 'range';
export type DatePickerValue = string | string[] | DateRangeValue | null;

type CalendarViewMode = 'days' | 'months' | 'years';

interface CalendarDayCell {
  year: number;
  month: number;
  day: number;
  iso: string;
  inCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isRangeStart: boolean;
  isRangeEnd: boolean;
  isInRange: boolean;
  isRangePreview: boolean;
  isDisabled: boolean;
  label: string;
}

const EN_WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const AR_WEEKDAYS = ['سب', 'أح', 'إث', 'ثل', 'أر', 'خم', 'جم'] as const;
const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

let nextDatePickerId = 0;

function compareDateIso(a: string, b: string): number {
  return a.slice(0, 10).localeCompare(b.slice(0, 10));
}

function isDateRangeObject(val: unknown): val is DateRangeValue {
  return typeof val === 'object' && val !== null && !Array.isArray(val) && ('start' in val || 'end' in val);
}

function normalizeForMode(raw: unknown, selectionMode: DatePickerSelectionMode): DatePickerValue {
  if (raw === null || raw === undefined || raw === '') {
    return selectionMode === 'multiple' ? [] : null;
  }

  if (selectionMode === 'single') {
    if (typeof raw === 'string') {
      return raw.trim() || null;
    }
    if (Array.isArray(raw)) {
      const first = raw.find((item): item is string => typeof item === 'string' && item.trim().length > 0);
      return first ? first.trim() : null;
    }
    if (isDateRangeObject(raw)) {
      return typeof raw.start === 'string' && raw.start.trim() ? raw.start.trim() : null;
    }
    return null;
  }

  if (selectionMode === 'multiple') {
    const candidates: string[] = [];
    if (Array.isArray(raw)) {
      for (const item of raw) {
        if (typeof item === 'string' && item.trim().length >= 10) {
          const iso = item.trim().slice(0, 10);
          if (ISO_DATE_RE.test(iso)) candidates.push(iso);
        }
      }
    } else if (typeof raw === 'string' && raw.trim().length >= 10) {
      const iso = raw.trim().slice(0, 10);
      if (ISO_DATE_RE.test(iso)) candidates.push(iso);
    } else if (isDateRangeObject(raw)) {
      if (typeof raw.start === 'string' && ISO_DATE_RE.test(raw.start.slice(0, 10))) {
        candidates.push(raw.start.slice(0, 10));
      }
      if (typeof raw.end === 'string' && ISO_DATE_RE.test(raw.end.slice(0, 10))) {
        candidates.push(raw.end.slice(0, 10));
      }
    }
    return Array.from(new Set(candidates)).sort(compareDateIso);
  }

  // 'range'
  if (isDateRangeObject(raw)) {
    const startRaw = typeof raw.start === 'string' && raw.start.trim().length >= 10 ? raw.start.trim().slice(0, 10) : null;
    const endRaw = typeof raw.end === 'string' && raw.end.trim().length >= 10 ? raw.end.trim().slice(0, 10) : null;
    const start = startRaw && ISO_DATE_RE.test(startRaw) ? startRaw : null;
    const end = endRaw && ISO_DATE_RE.test(endRaw) ? endRaw : null;
    if (!start && !end) return null;
    if (start && end && compareDateIso(end, start) < 0) {
      return { start: end, end: start };
    }
    return { start, end };
  }

  if (typeof raw === 'string' && raw.trim().length >= 10) {
    const iso = raw.trim().slice(0, 10);
    return ISO_DATE_RE.test(iso) ? { start: iso, end: null } : null;
  }

  if (Array.isArray(raw)) {
    const valid = raw
      .filter((x): x is string => typeof x === 'string' && ISO_DATE_RE.test(x.trim().slice(0, 10)))
      .map((x) => x.trim().slice(0, 10))
      .sort(compareDateIso);
    if (valid.length === 0) return null;
    return { start: valid[0], end: valid.length > 1 ? valid[valid.length - 1] : null };
  }

  return null;
}

@Component({
  selector: 'ui-date-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-date-field"
      [class.ui-date-field--error]="hasError()"
      [class.ui-date-field--disabled]="isDisabled()"
    >
      @if (label()) {
        <div class="ui-date__label-row">
          <label class="ui-date__label" [attr.for]="inputId">
            {{ label() }}
            @if (required()) {
              <span class="ui-date__req" aria-hidden="true">*</span>
            }
          </label>
          <ng-content select="[uiFieldInfo]" />
        </div>
      }

      <div
        #wrapEl
        class="ui-date__wrap"
        [class.ui-date__wrap--multiple]="selectionMode() === 'multiple'"
        [class.ui-date__wrap--focused]="isFocused() || isOpen()"
        [class.ui-date__wrap--error]="hasError()"
        [class.ui-date__wrap--disabled]="isDisabled()"
      >
        @if (selectionMode() === 'multiple') {
          <div
            class="ui-date__chips-area"
            [id]="inputId"
            role="button"
            [attr.tabindex]="isDisabled() ? -1 : 0"
            [attr.dir]="isArabic() ? 'rtl' : 'ltr'"
            [attr.aria-expanded]="isOpen()"
            [attr.aria-invalid]="hasError() ? 'true' : null"
            [attr.aria-describedby]="describedById()"
            (click)="togglePopover()"
            (keydown.enter)="$event.preventDefault(); togglePopover()"
            (keydown.space)="$event.preventDefault(); togglePopover()"
          >
            @if (selectedDates().length === 0) {
              <span class="ui-date__placeholder">{{ resolvedPlaceholder() }}</span>
            } @else {
              @for (iso of visibleChips(); track iso) {
                <span class="ui-date__chip">
                  <span class="ui-date__chip-label">{{ formatDateChip(iso) }}</span>
                  @if (!isDisabled() && !readonly()) {
                    <button
                      type="button"
                      class="ui-date__chip-remove"
                      [attr.aria-label]="(isArabic() ? 'إزالة ' : 'Remove ') + formatDateChip(iso)"
                      (click)="$event.stopPropagation(); removeMultipleDate(iso)"
                    >
                      ×
                    </button>
                  }
                </span>
              }

              @if (overflowCount() > 0) {
                <button
                  #overflowTrigger
                  type="button"
                  class="ui-date__overflow-pill"
                  [class.ui-date__overflow-pill--active]="overflowOpen()"
                  [attr.aria-expanded]="overflowOpen()"
                  [attr.aria-label]="isArabic() ? 'عرض كل التواريخ المختارة' : 'Show all selected dates'"
                  (mouseenter)="onOverflowEnter()"
                  (mouseleave)="onOverflowLeave()"
                  (click)="$event.stopPropagation(); toggleOverflowPinned()"
                >
                  +{{ formatDigits(overflowCount()) }}
                </button>
              }
            }
          </div>
        } @else {
          <input
            #textInput
            class="ui-date__control"
            [class.ui-date__control--clickable]="selectionMode() === 'range'"
            type="text"
            [attr.dir]="isArabic() ? 'rtl' : 'ltr'"
            autocomplete="off"
            [id]="inputId"
            [attr.placeholder]="resolvedPlaceholder()"
            [attr.aria-invalid]="hasError() ? 'true' : null"
            [attr.aria-describedby]="describedById()"
            [attr.aria-expanded]="isOpen()"
            [required]="required()"
            [disabled]="isDisabled()"
            [readOnly]="readonly() || selectionMode() === 'range'"
            [value]="selectionMode() === 'range' ? rangeDisplayText() : displayText()"
            (click)="selectionMode() === 'range' ? togglePopover() : null"
            (input)="onTextInput($event)"
            (focus)="onInputFocus()"
            (blur)="onInputBlur()"
            (keydown)="onInputKeydown($event)"
          />
        }

        @if (clearable() && !isDisabled() && !readonly() && hasValueToClear()) {
          <button
            type="button"
            class="ui-date__action-btn ui-date__clear-btn"
            [attr.aria-label]="isArabic() ? 'مسح' : 'Clear'"
            (click)="clearValue()"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        }

        <button
          type="button"
          class="ui-date__action-btn ui-date__trigger"
          [disabled]="isDisabled() || readonly()"
          [attr.aria-label]="pickerAriaLabel()"
          [attr.aria-expanded]="isOpen()"
          (click)="togglePopover()"
        >
          @if (effectiveMode() === 'time') {
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          } @else {
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          }
        </button>
      </div>

      <!-- Interactive +N Overflow Box for Multiple Mode -->
      @if (selectionMode() === 'multiple' && overflowOpen() && overflowCount() > 0) {
        <div
          #overflowBox
          class="ui-date__overflow-box"
          role="dialog"
          tabindex="-1"
          [attr.aria-label]="isArabic() ? 'التواريخ المختارة' : 'Selected dates'"
          [attr.dir]="isArabic() ? 'rtl' : 'ltr'"
          [style.top.px]="overflowPos().top"
          [style.left.px]="overflowPos().left"
          (mouseenter)="onOverflowEnter()"
          (mouseleave)="onOverflowLeave()"
          (click)="$event.stopPropagation()"
          (keydown.escape)="overflowOpen.set(false); overflowPinned.set(false)"
        >
          <div class="ui-date__overflow-header">
            <span class="ui-date__overflow-title">
              {{ isArabic() ? 'التواريخ المختارة' : 'Selected dates' }}
              ({{ formatDigits(selectedDates().length) }})
            </span>
            @if (!isDisabled() && !readonly()) {
              <button
                type="button"
                class="ui-date__overflow-clear"
                (click)="clearValue()"
              >
                {{ isArabic() ? 'مسح الكل' : 'Clear All' }}
              </button>
            }
          </div>

          <ul class="ui-date__overflow-list">
            @for (iso of selectedDates(); track iso) {
              <li class="ui-date__overflow-item">
                <span class="ui-date__overflow-date">{{ formatDateChip(iso) }}</span>
                @if (!isDisabled() && !readonly()) {
                  <button
                    type="button"
                    class="ui-date__overflow-remove"
                    [attr.aria-label]="(isArabic() ? 'إزالة ' : 'Remove ') + formatDateChip(iso)"
                    (click)="removeMultipleDate(iso)"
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
        <div
          #popoverEl
          class="ui-date__popover"
          role="dialog"
          [attr.aria-label]="pickerAriaLabel()"
          [attr.dir]="isArabic() ? 'rtl' : 'ltr'"
          [style.top.px]="popoverPos().top"
          [style.left.px]="popoverPos().left"
          tabindex="-1"
          (keydown.escape)="closePopover(true)"
        >
          @if (effectiveMode() !== 'time') {
            <!-- Calendar Header -->
            <div class="ui-date__cal-header">
              <button
                type="button"
                class="ui-date__nav-btn"
                [attr.aria-label]="isArabic() ? 'السابق' : 'Previous'"
                (click)="stepHeader(-1)"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>

              <div class="ui-date__header-switchers">
                @if (viewMode() === 'years') {
                  <span class="ui-date__year-range">
                    {{ formatDigits(yearPageStart()) }} – {{ formatDigits(yearPageStart() + 11) }}
                  </span>
                } @else {
                  <button
                    type="button"
                    class="ui-date__header-pill"
                    [class.ui-date__header-pill--active]="viewMode() === 'months'"
                    (click)="toggleViewMode('months')"
                  >
                    {{ currentMonthName() }}
                  </button>
                  <button
                    type="button"
                    class="ui-date__header-pill"
                    [class.ui-date__header-pill--active]="viewMode() === 'years'"
                    (click)="toggleViewMode('years')"
                  >
                    {{ formatDigits(viewYear()) }}
                  </button>
                }
              </div>

              <button
                type="button"
                class="ui-date__nav-btn"
                [attr.aria-label]="isArabic() ? 'التالي' : 'Next'"
                (click)="stepHeader(1)"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </div>

            <!-- Days Grid -->
            @if (viewMode() === 'days') {
              <div class="ui-date__weekdays" role="row">
                @for (wd of weekdayHeaders(); track wd) {
                  <span class="ui-date__weekday">{{ wd }}</span>
                }
              </div>

              <div
                class="ui-date__days-grid"
                [class.ui-date__days-grid--range]="selectionMode() === 'range'"
                role="grid"
                (mouseleave)="hoveredIso.set(null)"
              >
                @for (cell of calendarDays(); track cell.iso) {
                  <button
                    type="button"
                    class="ui-date__day"
                    [class.ui-date__day--outside]="!cell.inCurrentMonth"
                    [class.ui-date__day--today]="cell.isToday"
                    [class.ui-date__day--selected]="cell.isSelected"
                    [class.ui-date__day--range-start]="cell.isRangeStart"
                    [class.ui-date__day--range-end]="cell.isRangeEnd"
                    [class.ui-date__day--in-range]="cell.isInRange"
                    [class.ui-date__day--range-preview]="cell.isRangePreview"
                    [disabled]="cell.isDisabled"
                    [attr.aria-selected]="cell.isSelected || cell.isRangeStart || cell.isRangeEnd"
                    (mouseenter)="onDayHover(cell)"
                    (click)="selectDay(cell)"
                  >
                    {{ cell.label }}
                  </button>
                }
              </div>
            }

            <!-- Months Quick Switcher -->
            @if (viewMode() === 'months') {
              <div class="ui-date__grid-3">
                @for (m of monthList(); track m.index) {
                  <button
                    type="button"
                    class="ui-date__grid-pill"
                    [class.ui-date__grid-pill--active]="m.index === viewMonth()"
                    (click)="selectMonth(m.index)"
                  >
                    {{ m.label }}
                  </button>
                }
              </div>
            }

            <!-- Years Quick Switcher -->
            @if (viewMode() === 'years') {
              <div class="ui-date__grid-3">
                @for (yr of yearList(); track yr) {
                  <button
                    type="button"
                    class="ui-date__grid-pill"
                    [class.ui-date__grid-pill--active]="yr === viewYear()"
                    (click)="selectYear(yr)"
                  >
                    {{ formatDigits(yr) }}
                  </button>
                }
              </div>
            }
          }

          <!-- Time Picker (standalone for 'time' or below divider for 'datetime', single mode only) -->
          @if (effectiveMode() === 'time' || effectiveMode() === 'datetime') {
            <div class="ui-date__time-section" [class.ui-date__time-section--divided]="effectiveMode() === 'datetime'">
              <div class="ui-date__time-col">
                <div class="ui-date__time-heading">{{ isArabic() ? 'الساعة' : 'Hour' }}</div>
                <div class="ui-date__time-list">
                  @for (h of hours12; track h) {
                    <button
                      type="button"
                      class="ui-date__time-opt"
                      [class.ui-date__time-opt--active]="draftHour12() === h"
                      (click)="selectHour12(h)"
                    >
                      {{ formatTwoDigits(h) }}
                    </button>
                  }
                </div>
              </div>

              <div class="ui-date__time-col">
                <div class="ui-date__time-heading">{{ isArabic() ? 'الدقيقة' : 'Minute' }}</div>
                <div class="ui-date__time-list">
                  @for (m of minutes; track m) {
                    <button
                      type="button"
                      class="ui-date__time-opt"
                      [class.ui-date__time-opt--active]="draftMinute() === m"
                      (click)="selectMinute(m)"
                    >
                      {{ formatTwoDigits(m) }}
                    </button>
                  }
                </div>
              </div>

              <div class="ui-date__time-col">
                <div class="ui-date__time-heading">{{ isArabic() ? 'الفترة' : 'Period' }}</div>
                <div class="ui-date__period-group">
                  <button
                    type="button"
                    class="ui-date__time-opt"
                    [class.ui-date__time-opt--active]="!draftIsPm()"
                    (click)="selectPeriod(false)"
                  >
                    {{ isArabic() ? 'ص' : 'AM' }}
                  </button>
                  <button
                    type="button"
                    class="ui-date__time-opt"
                    [class.ui-date__time-opt--active]="draftIsPm()"
                    (click)="selectPeriod(true)"
                  >
                    {{ isArabic() ? 'م' : 'PM' }}
                  </button>
                </div>
              </div>
            </div>
          }

          <!-- Popover Footer -->
          <div class="ui-date__footer">
            @if (selectionMode() === 'multiple') {
              <button
                type="button"
                class="ui-date__footer-btn ui-date__footer-btn--muted"
                [disabled]="selectedDates().length === 0"
                (click)="clearValue()"
              >
                {{ isArabic() ? 'مسح الكل' : 'Clear All' }}
              </button>

              <button type="button" class="ui-date__footer-btn ui-date__footer-btn--primary" (click)="closePopover(true)">
                {{ isArabic() ? 'تم' : 'Done' }}
              </button>
            } @else {
              @if (selectionMode() === 'single') {
                <button type="button" class="ui-date__footer-btn" (click)="selectNowOrToday()">
                  {{ effectiveMode() === 'date' ? (isArabic() ? 'اليوم' : 'Today') : (isArabic() ? 'الآن' : 'Now') }}
                </button>
              } @else {
                <span></span>
              }

              <div class="ui-date__footer-end">
                @if (clearable()) {
                  <button type="button" class="ui-date__footer-btn ui-date__footer-btn--muted" (click)="clearValue()">
                    {{ isArabic() ? 'مسح' : 'Clear' }}
                  </button>
                }
                <button type="button" class="ui-date__footer-btn ui-date__footer-btn--primary" (click)="closePopover(true)">
                  {{ isArabic() ? 'تم' : 'Done' }}
                </button>
              </div>
            }
          </div>
        </div>
      }

      @if (activeError()) {
        <p class="ui-date__msg ui-date__msg--error" [id]="errorId" role="alert">{{ activeError() }}</p>
      } @else if (hint()) {
        <p class="ui-date__msg ui-date__msg--hint" [id]="hintId">{{ hint() }}</p>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .ui-date-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 100%;
      }

      .ui-date__label-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .ui-date__label {
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary);
        line-height: 1.3;
      }

      .ui-date__req {
        color: var(--status-danger);
        margin-inline-start: 2px;
      }

      .ui-date__wrap {
        display: flex;
        align-items: center;
        gap: 4px;
        width: 100%;
        height: 40px;
        padding-inline: 12px 6px;
        background: var(--surface-input);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        transition:
          border-color 0.15s ease,
          box-shadow 0.15s ease,
          background-color 0.15s ease;
      }

      .ui-date__wrap--multiple {
        min-height: 40px;
        height: auto;
        padding-block: 4px;
      }

      :host-context([dir='rtl']) .ui-date__wrap {
        flex-direction: row-reverse;
        padding-inline: 6px 12px;
      }

      .ui-date__wrap:hover:not(.ui-date__wrap--disabled):not(.ui-date__wrap--focused) {
        border-color: var(--border-strong);
      }

      .ui-date__wrap--focused {
        border-color: var(--brand-primary);
        box-shadow: 0 0 0 3px var(--brand-primary-tint);
      }

      .ui-date__wrap--error {
        border-color: var(--status-danger);
      }

      .ui-date__wrap--error.ui-date__wrap--focused {
        box-shadow: 0 0 0 3px var(--status-danger-bg);
      }

      .ui-date__wrap--disabled {
        background: var(--surface-subtle);
        opacity: 0.65;
        cursor: not-allowed;
      }

      .ui-date__control {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: none;
        outline: none;
        background: transparent;
        color: var(--text-primary);
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 13px;
        font-variant-numeric: tabular-nums;
      }

      .ui-date__control--clickable {
        cursor: pointer;
      }

      .ui-date__control::placeholder {
        color: var(--text-muted);
      }

      .ui-date__control:disabled {
        cursor: not-allowed;
      }

      /* ── Multiple Mode Chips Area ── */
      .ui-date__chips-area {
        flex: 1;
        min-width: 0;
        min-height: 30px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        cursor: pointer;
        outline: none;
      }

      .ui-date__placeholder {
        color: var(--text-muted);
        font-size: 13px;
        user-select: none;
      }

      .ui-date__chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 24px;
        padding-inline: 8px 4px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid color-mix(in srgb, var(--brand-primary) 35%, var(--border-subtle));
        background: var(--brand-primary-tint);
        color: var(--text-primary);
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 11.5px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      .ui-date__chip-remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: var(--text-secondary);
        font-size: 13px;
        line-height: 1;
        cursor: pointer;
      }

      .ui-date__chip-remove:hover {
        color: var(--status-danger);
        background: var(--status-danger-bg);
      }

      .ui-date__overflow-pill {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 24px;
        padding-inline: 8px;
        border-radius: 999px;
        border: 1px solid var(--brand-primary);
        background: var(--brand-primary-tint);
        color: var(--brand-primary);
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 11.5px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.14s ease, color 0.14s ease;
      }

      .ui-date__overflow-pill:hover,
      .ui-date__overflow-pill--active {
        background: var(--brand-primary);
        color: var(--brand-on-primary);
      }

      .ui-date__overflow-pill:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      /* ── Interactive +N Overflow Box ── */
      .ui-date__overflow-box {
        position: fixed;
        z-index: 1250;
        width: 248px;
        max-height: 260px;
        display: flex;
        flex-direction: column;
        background: var(--surface-card);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-md, 8px);
        box-shadow: var(--shadow-card);
        color: var(--text-primary);
        overflow: hidden;
      }

      .ui-date__overflow-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 10px;
        border-block-end: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
      }

      .ui-date__overflow-title {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--text-secondary);
      }

      .ui-date__overflow-clear {
        padding: 2px 6px;
        border: none;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--status-danger);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
      }

      .ui-date__overflow-clear:hover {
        background: var(--status-danger-bg);
      }

      .ui-date__overflow-list {
        list-style: none;
        margin: 0;
        padding: 6px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .ui-date__overflow-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 5px 8px;
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 12px;
        font-variant-numeric: tabular-nums;
      }

      .ui-date__overflow-remove {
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
        font-size: 14px;
        line-height: 1;
        cursor: pointer;
      }

      .ui-date__overflow-remove:hover {
        color: var(--status-danger);
        background: var(--status-danger-bg);
      }

      .ui-date__action-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: none;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--text-secondary);
        cursor: pointer;
        flex-shrink: 0;
        transition: color 0.15s ease, background-color 0.15s ease;
      }

      .ui-date__action-btn:hover:not(:disabled) {
        color: var(--brand-primary);
        background: var(--brand-primary-tint);
      }

      .ui-date__action-btn:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      .ui-date__action-btn:disabled {
        cursor: not-allowed;
        opacity: 0.45;
      }

      /* ── Custom 5A/5B Fixed Popover ── */
      .ui-date__popover {
        position: fixed;
        z-index: 1200;
        width: 284px;
        padding: 12px;
        background: var(--surface-card);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-md, 8px);
        box-shadow: var(--shadow-card);
        color: var(--text-primary);
        outline: none;
      }

      .ui-date__cal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 10px;
      }

      .ui-date__header-switchers {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      .ui-date__header-pill {
        height: 28px;
        padding-inline: 8px;
        border: 1px solid transparent;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--text-primary);
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
      }

      .ui-date__header-pill:hover,
      .ui-date__header-pill--active {
        background: var(--brand-primary-tint);
        color: var(--brand-primary);
      }

      .ui-date__header-pill:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      .ui-date__year-range {
        font-size: 13px;
        font-weight: 600;
        color: var(--text-primary);
      }

      .ui-date__nav-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
        color: var(--text-primary);
        cursor: pointer;
        transition: border-color 0.14s ease, color 0.14s ease;
      }

      .ui-date__nav-btn:hover {
        border-color: var(--brand-primary);
        color: var(--brand-primary);
      }

      .ui-date__nav-btn:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      .ui-date__popover[dir='rtl'] .ui-date__nav-btn svg {
        transform: scaleX(-1);
      }

      .ui-date__weekdays {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        margin-bottom: 4px;
      }

      .ui-date__weekday {
        height: 26px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 600;
        color: var(--text-muted);
      }

      .ui-date__days-grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 2px;
      }

      .ui-date__days-grid--range {
        gap: 2px 0;
      }

      .ui-date__day {
        width: 34px;
        height: 34px;
        margin: 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid transparent;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--text-primary);
        font-family: inherit;
        font-size: 12.5px;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
      }

      .ui-date__days-grid--range .ui-date__day {
        width: 100%;
      }

      .ui-date__day:hover:not(:disabled):not(.ui-date__day--selected):not(.ui-date__day--range-start):not(.ui-date__day--range-end) {
        background: var(--surface-subtle);
        border-color: var(--border-subtle);
      }

      .ui-date__day--outside {
        color: var(--text-muted);
        opacity: 0.45;
      }

      .ui-date__day--today {
        border-color: var(--brand-primary);
        color: var(--brand-primary);
        font-weight: 600;
      }

      .ui-date__day--in-range {
        background: var(--brand-primary-tint);
        border-radius: 0;
        color: var(--text-primary);
        opacity: 1;
      }

      .ui-date__day--range-preview {
        background: var(--brand-primary-tint);
        border-color: color-mix(in srgb, var(--brand-primary) 45%, transparent);
        color: var(--brand-primary);
      }

      .ui-date__day--selected,
      .ui-date__day--range-start,
      .ui-date__day--range-end {
        background: var(--brand-primary);
        border-color: var(--brand-primary);
        color: var(--brand-on-primary);
        font-weight: 700;
        opacity: 1;
      }

      .ui-date__day--range-start {
        border-start-start-radius: var(--radius-sm, 4px);
        border-end-start-radius: var(--radius-sm, 4px);
        border-start-end-radius: 0;
        border-end-end-radius: 0;
      }

      .ui-date__day--range-end {
        border-start-end-radius: var(--radius-sm, 4px);
        border-end-end-radius: var(--radius-sm, 4px);
        border-start-start-radius: 0;
        border-end-start-radius: 0;
      }

      .ui-date__day--range-start.ui-date__day--range-end {
        border-radius: var(--radius-sm, 4px);
      }

      .ui-date__day:disabled {
        opacity: 0.28;
        text-decoration: line-through;
        cursor: not-allowed;
      }

      .ui-date__day:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      .ui-date__grid-3 {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        padding-block: 4px;
      }

      .ui-date__grid-pill {
        height: 36px;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
        color: var(--text-primary);
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
      }

      .ui-date__grid-pill:hover {
        border-color: var(--brand-primary);
        color: var(--brand-primary);
      }

      .ui-date__grid-pill--active {
        background: var(--brand-primary);
        border-color: var(--brand-primary);
        color: var(--brand-on-primary);
        font-weight: 700;
      }

      /* ── Time Picker ── */
      .ui-date__time-section {
        display: grid;
        grid-template-columns: 1fr 1fr 0.85fr;
        gap: 8px;
      }

      .ui-date__period-group {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 4px;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
      }

      .ui-date__time-section--divided {
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--border-subtle);
      }

      .ui-date__time-col {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .ui-date__time-heading {
        font-size: 11px;
        font-weight: 600;
        color: var(--text-muted);
        text-align: center;
      }

      .ui-date__time-list {
        max-height: 132px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 4px;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
      }

      .ui-date__time-opt {
        height: 28px;
        border: none;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--text-primary);
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 12.5px;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        flex-shrink: 0;
      }

      .ui-date__time-opt:hover {
        background: var(--brand-primary-tint);
        color: var(--brand-primary);
      }

      .ui-date__time-opt--active {
        background: var(--brand-primary);
        color: var(--brand-on-primary);
        font-weight: 700;
      }

      /* ── Footer ── */
      .ui-date__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--border-subtle);
      }

      .ui-date__footer-end {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .ui-date__footer-btn {
        height: 28px;
        padding-inline: 10px;
        border: 1px solid transparent;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--brand-primary);
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }

      .ui-date__footer-btn:hover:not(:disabled) {
        background: var(--brand-primary-tint);
      }

      .ui-date__footer-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .ui-date__footer-btn--muted {
        color: var(--text-secondary);
      }

      .ui-date__footer-btn--primary {
        background: var(--brand-primary);
        color: var(--brand-on-primary);
      }

      .ui-date__footer-btn--primary:hover:not(:disabled) {
        background: var(--brand-primary-hover);
      }

      .ui-date__msg {
        margin: 0;
        font-size: 12px;
        line-height: 1.4;
      }

      .ui-date__msg--hint {
        color: var(--text-muted);
      }

      .ui-date__msg--error {
        color: var(--status-danger);
      }

      @media (pointer: coarse), (max-width: 768px) {
        .ui-date__wrap:not(.ui-date__wrap--multiple) {
          height: 44px;
        }
        .ui-date__wrap--multiple {
          min-height: 44px;
        }
      }
    `,
  ],
})
export class DatePickerComponent implements ControlValueAccessor, OnInit {
  readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly wrapEl = viewChild<ElementRef<HTMLElement>>('wrapEl');
  private readonly textInput = viewChild<ElementRef<HTMLInputElement>>('textInput');
  private readonly overflowTrigger = viewChild<ElementRef<HTMLElement>>('overflowTrigger');
  private readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popoverEl');
  private readonly overflowBox = viewChild<ElementRef<HTMLElement>>('overflowBox');

  readonly mode = input<DatePickerMode>('date');
  readonly selectionMode = input<DatePickerSelectionMode>('single');
  readonly maxVisibleChips = input(2);
  readonly disabledDates = input<string[]>([]);
  readonly disabledDaysOfWeek = input<number[]>([]);
  readonly isDateDisabled = input<((iso: string) => boolean) | null>(null);
  readonly locale = input<string>('en-US');
  readonly label = input<string>('');
  readonly placeholder = input<string | undefined>(undefined);
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly required = input(false);
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly min = input<string | null>(null);
  readonly max = input<string | null>(null);
  readonly clearable = input(true);
  readonly value = model<DatePickerValue>(null);

  readonly isInvalid = signal(false);
  protected readonly cvaDisabled = signal(false);
  protected readonly isFocused = signal(false);
  protected readonly isOpen = signal(false);
  protected readonly internalError = signal<string>('');
  protected readonly displayText = signal<string>('');
  protected readonly viewMode = signal<CalendarViewMode>('days');
  protected readonly viewYear = signal<number>(new Date().getFullYear());
  protected readonly viewMonth = signal<number>(new Date().getMonth() + 1);
  protected readonly yearPageStart = signal<number>(Math.floor(new Date().getFullYear() / 12) * 12);
  protected readonly draftHour = signal<number>(0);
  protected readonly draftMinute = signal<number>(0);
  protected readonly hoveredIso = signal<string | null>(null);
  protected readonly popoverPos = signal<{ top: number; left: number }>({ top: 0, left: 0 });
  protected readonly overflowOpen = signal(false);
  protected readonly overflowPinned = signal(false);
  protected readonly overflowPos = signal<{ top: number; left: number }>({ top: 0, left: 0 });

  protected readonly hours12 = HOURS_12;
  protected readonly minutes = MINUTES;

  protected readonly effectiveMode = computed<DatePickerMode>(() =>
    this.selectionMode() === 'single' ? this.mode() : 'date',
  );

  protected readonly draftHour12 = computed(() => {
    const h = this.draftHour();
    return h % 12 === 0 ? 12 : h % 12;
  });
  protected readonly draftIsPm = computed(() => this.draftHour() >= 12);

  protected readonly inputId = `ui-date-${++nextDatePickerId}`;
  protected readonly hintId = `${this.inputId}-hint`;
  protected readonly errorId = `${this.inputId}-error`;

  protected readonly isArabic = computed(() => this.locale().toLowerCase().startsWith('ar'));
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly activeError = computed(() => this.error() || this.internalError());
  protected readonly hasError = computed(() => Boolean(this.activeError()) || this.isInvalid());
  protected readonly describedById = computed(() => {
    if (this.activeError()) return this.errorId;
    if (this.hint()) return this.hintId;
    return null;
  });

  protected readonly disabledDatesSet = computed(() => {
    const set = new Set<string>();
    for (const d of this.disabledDates()) {
      if (d && d.length >= 10) {
        set.add(d.slice(0, 10));
      }
    }
    return set;
  });

  protected readonly disabledWeekdaysSet = computed(() => new Set<number>(this.disabledDaysOfWeek()));

  protected readonly selectedSingleIso = computed<string | null>(() => {
    if (this.selectionMode() !== 'single') return null;
    const norm = normalizeForMode(this.value(), 'single');
    return typeof norm === 'string' ? norm : null;
  });

  protected readonly selectedDates = computed<string[]>(() => {
    if (this.selectionMode() !== 'multiple') return [];
    const norm = normalizeForMode(this.value(), 'multiple');
    return Array.isArray(norm) ? norm : [];
  });

  protected readonly selectedDatesSet = computed(() => new Set<string>(this.selectedDates()));

  protected readonly visibleChips = computed(() => {
    const max = Math.max(1, this.maxVisibleChips());
    return this.selectedDates().slice(0, max);
  });

  protected readonly overflowCount = computed(() => {
    const max = Math.max(1, this.maxVisibleChips());
    return Math.max(0, this.selectedDates().length - max);
  });

  protected readonly selectedRange = computed<DateRangeValue | null>(() => {
    if (this.selectionMode() !== 'range') return null;
    const norm = normalizeForMode(this.value(), 'range');
    return isDateRangeObject(norm) ? norm : null;
  });

  protected readonly rangeDisplayText = computed(() => {
    const range = this.selectedRange();
    if (!range || (!range.start && !range.end)) return '';
    const loc = this.locale();
    const arrow = this.isArabic() ? ' ← ' : ' → ';
    const startStr = range.start ? formatIsoForDisplay(range.start, 'date', loc) : '...';
    const endStr = range.end ? formatIsoForDisplay(range.end, 'date', loc) : '...';
    return `${startStr}${arrow}${endStr}`;
  });

  protected readonly hasValueToClear = computed(() => {
    const selMode = this.selectionMode();
    if (selMode === 'multiple') return this.selectedDates().length > 0;
    if (selMode === 'range') {
      const r = this.selectedRange();
      return Boolean(r && (r.start || r.end));
    }
    return Boolean(this.selectedSingleIso() || this.displayText());
  });

  protected readonly pickerAriaLabel = computed(() => {
    if (this.effectiveMode() === 'time') {
      return this.isArabic() ? 'اختيار الوقت' : 'Choose time';
    }
    return this.isArabic() ? 'فتح التقويم' : 'Open calendar';
  });

  protected readonly resolvedPlaceholder = computed(() => {
    if (this.placeholder() !== undefined) return this.placeholder() ?? '';
    const selMode = this.selectionMode();
    if (selMode === 'multiple') {
      return this.isArabic() ? 'اختر تواريخ متعددة' : 'Select dates';
    }
    if (selMode === 'range') {
      return this.isArabic() ? 'من تاريخ ← إلى تاريخ' : 'Start date → End date';
    }
    const m = this.effectiveMode();
    if (m === 'time') return this.isArabic() ? '١٢:٠٠ ص' : 'hh:mm AM';
    if (m === 'datetime') {
      return this.isArabic() ? 'يوم/شهر/سنة · ١٢:٠٠ ص' : 'dd/MM/yyyy · hh:mm AM';
    }
    return this.isArabic() ? 'يوم/شهر/سنة' : 'dd/MM/yyyy';
  });

  protected readonly weekdayHeaders = computed(() =>
    this.isArabic() ? AR_WEEKDAYS : EN_WEEKDAYS,
  );

  protected readonly currentMonthName = computed(() => {
    const idx = this.viewMonth() - 1;
    return this.isArabic() ? AR_MONTHS[idx] : EN_MONTHS_LONG[idx];
  });

  protected readonly monthList = computed(() => {
    const names = this.isArabic() ? AR_MONTHS : EN_MONTHS_SHORT;
    return names.map((label, i) => ({ index: i + 1, label }));
  });

  protected readonly yearList = computed(() => {
    const start = this.yearPageStart();
    return Array.from({ length: 12 }, (_, i) => start + i);
  });

  protected readonly calendarDays = computed<CalendarDayCell[]>(() => {
    const year = this.viewYear();
    const month = this.viewMonth();
    const ar = this.isArabic();
    const firstWeekday = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
    const startOffset = ar ? (firstWeekday + 1) % 7 : firstWeekday; // Sat-start for AR, Sun-start for EN
    const totalDays = daysInMonth(year, month);

    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevMonthDays = daysInMonth(prevYear, prevMonth);

    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;

    const now = new Date();
    const todayIso = `${pad4(now.getFullYear())}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
    const selMode = this.selectionMode();
    const singleIso = this.selectedSingleIso()?.slice(0, 10) ?? '';
    const multiSet = this.selectedDatesSet();
    const range = this.selectedRange();
    const hover = this.hoveredIso();

    let rangeStart = range?.start ?? null;
    let rangeEnd = range?.end ?? null;
    let isPreviewing = false;
    if (selMode === 'range' && rangeStart && !rangeEnd && hover) {
      isPreviewing = true;
      if (compareDateIso(hover, rangeStart) < 0) {
        rangeEnd = rangeStart;
        rangeStart = hover;
      } else {
        rangeEnd = hover;
      }
    }

    const cells: CalendarDayCell[] = [];
    for (let i = 0; i < 42; i++) {
      let y = year;
      let m = month;
      let d = i - startOffset + 1;
      let inCurrentMonth = true;

      if (d <= 0) {
        y = prevYear;
        m = prevMonth;
        d = prevMonthDays + d;
        inCurrentMonth = false;
      } else if (d > totalDays) {
        y = nextYear;
        m = nextMonth;
        d = d - totalDays;
        inCurrentMonth = false;
      }

      const iso = `${pad4(y)}-${pad2(m)}-${pad2(d)}`;
      const isDisabled = this.isIsoDisabled(iso);

      let isSelected = false;
      let isRangeStart = false;
      let isRangeEnd = false;
      let isInRange = false;
      let isRangePreview = false;

      if (selMode === 'single') {
        isSelected = iso === singleIso;
      } else if (selMode === 'multiple') {
        isSelected = multiSet.has(iso);
      } else if (selMode === 'range') {
        if (rangeStart && rangeEnd) {
          if (isPreviewing) {
            isRangeStart = iso === (range?.start ?? '');
            isRangePreview = iso === hover && iso !== (range?.start ?? '');
            isInRange =
              compareDateIso(iso, rangeStart) > 0 && compareDateIso(iso, rangeEnd) < 0;
          } else {
            isRangeStart = iso === rangeStart;
            isRangeEnd = iso === rangeEnd;
            isInRange =
              compareDateIso(iso, rangeStart) > 0 && compareDateIso(iso, rangeEnd) < 0;
          }
        } else if (rangeStart) {
          isRangeStart = iso === rangeStart;
          isRangeEnd = iso === rangeStart;
        }
      }

      cells.push({
        year: y,
        month: m,
        day: d,
        iso,
        inCurrentMonth,
        isToday: iso === todayIso,
        isSelected,
        isRangeStart,
        isRangeEnd,
        isInRange,
        isRangePreview,
        isDisabled,
        label: this.formatDigits(d),
      });
    }
    return cells;
  });

  private isEditingText = false;
  private overflowCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private onChange: (value: DatePickerValue) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }

    effect(() => {
      const selMode = this.selectionMode();
      const val = this.value();
      const mode = this.effectiveMode();
      const loc = this.locale();
      untracked(() => {
        if (selMode === 'single') {
          const singleIso = typeof val === 'string' ? val : null;
          if (!this.isEditingText) {
            this.displayText.set(formatIsoForDisplay(singleIso, mode, loc));
          }
          const parts = parseIsoParts(singleIso);
          if (parts) {
            if (parts.hasDate) {
              this.viewYear.set(parts.year);
              this.viewMonth.set(parts.month);
              this.yearPageStart.set(Math.floor(parts.year / 12) * 12);
            }
            if (parts.hasTime) {
              this.draftHour.set(parts.hour);
              this.draftMinute.set(parts.minute);
            }
          }
        } else if (selMode === 'range') {
          const range = normalizeForMode(val, 'range');
          if (isDateRangeObject(range) && range.start) {
            const parts = parseIsoParts(range.start);
            if (parts?.hasDate) {
              this.viewYear.set(parts.year);
              this.viewMonth.set(parts.month);
              this.yearPageStart.set(Math.floor(parts.year / 12) * 12);
            }
          }
        } else if (selMode === 'multiple') {
          const dates = normalizeForMode(val, 'multiple');
          if (Array.isArray(dates) && dates.length <= Math.max(1, this.maxVisibleChips())) {
            this.closeOverflowBox();
          }
        }
      });
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const onDocClick = (event: MouseEvent) => {
        const target = event.target as Node;
        if (!this.hostEl.nativeElement.contains(target)) {
          if (this.isOpen()) {
            this.closePopover(false);
          }
          if (this.overflowOpen()) {
            this.closeOverflowBox();
          }
        }
      };
      const onDocKeydown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          if (this.overflowOpen()) {
            event.preventDefault();
            this.closeOverflowBox();
            return;
          }
          if (this.isOpen()) {
            event.preventDefault();
            this.closePopover(true);
          }
        }
      };
      const onViewportChange = (event: Event) => {
        const isScroll = event.type === 'scroll';
        const targetNode = isScroll && event.target instanceof Node ? event.target : null;

        if (this.isOpen()) {
          const insidePopover = targetNode
            ? (this.popoverEl()?.nativeElement.contains(targetNode) ?? false)
            : false;
          if (!insidePopover) {
            const rect = this.wrapEl()?.nativeElement.getBoundingClientRect();
            if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) {
              this.closePopover(false);
            } else {
              this.computePopoverPosition();
            }
          }
        }

        if (this.overflowOpen()) {
          const insideOverflow = targetNode
            ? (this.overflowBox()?.nativeElement.contains(targetNode) ?? false)
            : false;
          if (!insideOverflow) {
            const triggerEl = this.overflowTrigger()?.nativeElement ?? this.wrapEl()?.nativeElement;
            const rect = triggerEl?.getBoundingClientRect();
            if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) {
              this.closeOverflowBox();
            } else {
              this.computeOverflowPosition();
            }
          }
        }
      };
      document.addEventListener('click', onDocClick, true);
      document.addEventListener('keydown', onDocKeydown, true);
      window.addEventListener('resize', onViewportChange, { passive: true });
      window.addEventListener('scroll', onViewportChange, { passive: true, capture: true });
      this.destroyRef.onDestroy(() => {
        this.clearOverflowTimer();
        document.removeEventListener('click', onDocClick, true);
        document.removeEventListener('keydown', onDocKeydown, true);
        window.removeEventListener('resize', onViewportChange);
        window.removeEventListener('scroll', onViewportChange, true);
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

  writeValue(v: DatePickerValue): void {
    const normalized = normalizeForMode(v, this.selectionMode());
    this.value.set(normalized);
    this.internalError.set('');
    if (this.selectionMode() === 'single') {
      this.displayText.set(
        formatIsoForDisplay(typeof normalized === 'string' ? normalized : null, this.effectiveMode(), this.locale()),
      );
    }
  }

  registerOnChange(fn: (value: DatePickerValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  isIsoDisabled(iso: string): boolean {
    const dateIso = iso.slice(0, 10);
    const minIso = this.min()?.slice(0, 10) ?? null;
    const maxIso = this.max()?.slice(0, 10) ?? null;

    if (minIso !== null && compareDateIso(dateIso, minIso) < 0) {
      return true;
    }
    if (maxIso !== null && compareDateIso(dateIso, maxIso) > 0) {
      return true;
    }
    if (this.disabledDatesSet().has(dateIso)) {
      return true;
    }
    const disabledDays = this.disabledWeekdaysSet();
    if (disabledDays.size > 0) {
      const parts = parseIsoParts(dateIso);
      if (parts?.hasDate) {
        const dow = new Date(parts.year, parts.month - 1, parts.day).getDay();
        if (disabledDays.has(dow)) {
          return true;
        }
      }
    }
    const customFn = this.isDateDisabled();
    if (customFn && customFn(dateIso)) {
      return true;
    }
    return false;
  }

  openPopover(): void {
    if (this.isDisabled() || this.readonly() || !isPlatformBrowser(this.platformId)) return;
    this.closeOverflowBox();
    this.viewMode.set('days');
    this.hoveredIso.set(null);
    this.computePopoverPosition();
    this.isOpen.set(true);
  }

  togglePopover(): void {
    if (this.isOpen()) {
      this.closePopover(true);
    } else {
      this.openPopover();
    }
  }

  closePopover(restoreFocus: boolean): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.hoveredIso.set(null);
    this.onTouched();
    this.syncInvalidState();
    if (restoreFocus && isPlatformBrowser(this.platformId)) {
      this.textInput()?.nativeElement.focus();
    }
  }

  clearValue(): void {
    if (this.isDisabled() || this.readonly()) return;
    this.internalError.set('');
    this.displayText.set('');
    this.hoveredIso.set(null);
    this.closeOverflowBox();
    const emptyVal: DatePickerValue = this.selectionMode() === 'multiple' ? [] : null;
    this.value.set(emptyVal);
    this.onChange(emptyVal);
    this.onTouched();
    this.syncInvalidState();
  }

  protected formatDateChip(iso: string): string {
    return formatIsoForDisplay(iso, 'date', this.locale());
  }

  protected removeMultipleDate(iso: string): void {
    if (this.isDisabled() || this.readonly() || this.selectionMode() !== 'multiple') return;
    const next = this.selectedDates().filter((d) => d !== iso);
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
    this.syncInvalidState();
    if (next.length <= Math.max(1, this.maxVisibleChips())) {
      this.closeOverflowBox();
    }
  }

  protected onOverflowEnter(): void {
    this.clearOverflowTimer();
    if (!this.overflowOpen()) {
      this.computeOverflowPosition();
      this.overflowOpen.set(true);
    }
  }

  protected onOverflowLeave(): void {
    if (this.overflowPinned()) return;
    this.clearOverflowTimer();
    this.overflowCloseTimer = setTimeout(() => {
      if (!this.overflowPinned()) {
        this.overflowOpen.set(false);
      }
    }, 180);
  }

  protected toggleOverflowPinned(): void {
    this.clearOverflowTimer();
    if (this.overflowPinned() && this.overflowOpen()) {
      this.closeOverflowBox();
      return;
    }
    this.computeOverflowPosition();
    this.overflowPinned.set(true);
    this.overflowOpen.set(true);
  }

  private closeOverflowBox(): void {
    this.clearOverflowTimer();
    this.overflowPinned.set(false);
    this.overflowOpen.set(false);
  }

  private clearOverflowTimer(): void {
    if (this.overflowCloseTimer !== null) {
      clearTimeout(this.overflowCloseTimer);
      this.overflowCloseTimer = null;
    }
  }

  protected formatDigits(n: number): string {
    return this.isArabic() ? toEasternArabicDigits(n) : String(n);
  }

  protected formatTwoDigits(n: number): string {
    const s = pad2(n);
    return this.isArabic() ? toEasternArabicDigits(s) : s;
  }

  protected onTextInput(event: Event): void {
    if (this.selectionMode() !== 'single') return;
    this.isEditingText = true;
    this.internalError.set('');
    this.displayText.set((event.target as HTMLInputElement).value);
  }

  protected onInputFocus(): void {
    this.isFocused.set(true);
    if (this.selectionMode() === 'single') {
      this.isEditingText = true;
    }
  }

  protected onInputBlur(): void {
    this.isFocused.set(false);
    if (this.selectionMode() === 'single') {
      this.isEditingText = false;
      this.commitTypedText();
    }
    this.onTouched();
    this.syncInvalidState();
  }

  protected onInputKeydown(event: KeyboardEvent): void {
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.openPopover();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (this.selectionMode() === 'single') {
        this.isEditingText = false;
        this.commitTypedText();
      } else {
        this.togglePopover();
      }
      return;
    }
    if (event.key === 'Escape' && this.isOpen()) {
      event.preventDefault();
      this.closePopover(true);
    }
  }

  protected onDayHover(cell: CalendarDayCell): void {
    if (this.selectionMode() !== 'range') return;
    const range = this.selectedRange();
    if (range?.start && !range.end && !cell.isDisabled) {
      this.hoveredIso.set(cell.iso);
    }
  }

  protected stepHeader(delta: -1 | 1): void {
    if (this.viewMode() === 'years') {
      this.yearPageStart.update((y) => y + delta * 12);
      return;
    }
    if (this.viewMode() === 'months') {
      this.viewYear.update((y) => y + delta);
      return;
    }
    let m = this.viewMonth() + delta;
    let y = this.viewYear();
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    this.viewMonth.set(m);
    this.viewYear.set(y);
  }

  protected toggleViewMode(target: 'months' | 'years'): void {
    this.viewMode.update((curr) => (curr === target ? 'days' : target));
    if (target === 'years') {
      this.yearPageStart.set(Math.floor(this.viewYear() / 12) * 12);
    }
  }

  protected selectMonth(month: number): void {
    this.viewMonth.set(month);
    this.viewMode.set('days');
  }

  protected selectYear(year: number): void {
    this.viewYear.set(year);
    this.viewMode.set('months');
  }

  protected selectDay(cell: CalendarDayCell): void {
    if (cell.isDisabled) return;
    this.viewYear.set(cell.year);
    this.viewMonth.set(cell.month);
    this.internalError.set('');

    const selMode = this.selectionMode();

    if (selMode === 'multiple') {
      const current = this.selectedDates();
      const exists = current.includes(cell.iso);
      const next = exists
        ? current.filter((d) => d !== cell.iso)
        : [...current, cell.iso].sort(compareDateIso);
      this.value.set(next);
      this.onChange(next);
      this.syncInvalidState();
      return;
    }

    if (selMode === 'range') {
      const current = this.selectedRange();
      if (!current || !current.start || current.end !== null) {
        const next: DateRangeValue = { start: cell.iso, end: null };
        this.value.set(next);
        this.onChange(next);
        this.syncInvalidState();
        return;
      }

      const start = compareDateIso(cell.iso, current.start) < 0 ? cell.iso : current.start;
      const end = compareDateIso(cell.iso, current.start) < 0 ? current.start : cell.iso;
      const completed: DateRangeValue = { start, end };
      this.value.set(completed);
      this.onChange(completed);
      this.hoveredIso.set(null);
      this.closePopover(true);
      return;
    }

    // 'single'
    if (this.effectiveMode() === 'datetime') {
      const iso = `${cell.iso}T${pad2(this.draftHour())}:${pad2(this.draftMinute())}`;
      this.commitIso(iso);
      return;
    }

    this.commitIso(cell.iso);
    this.closePopover(true);
  }

  protected selectHour12(h12: number): void {
    const isPm = this.draftIsPm();
    const h24 = isPm ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
    this.draftHour.set(h24);
    this.commitTimeSelection();
  }

  protected selectPeriod(isPm: boolean): void {
    const h12 = this.draftHour12();
    const h24 = isPm ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
    this.draftHour.set(h24);
    this.commitTimeSelection();
  }

  protected selectMinute(m: number): void {
    this.draftMinute.set(m);
    this.commitTimeSelection();
  }

  protected selectNowOrToday(): void {
    const now = new Date();
    const datePart = `${pad4(now.getFullYear())}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
    const timePart = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;

    if (this.effectiveMode() !== 'time' && this.isIsoDisabled(datePart)) {
      this.internalError.set(
        this.isArabic() ? 'تاريخ اليوم غير متاح للاختيار' : 'Today is unavailable for selection',
      );
      return;
    }

    this.viewYear.set(now.getFullYear());
    this.viewMonth.set(now.getMonth() + 1);
    this.draftHour.set(now.getHours());
    this.draftMinute.set(now.getMinutes());

    if (this.effectiveMode() === 'time') {
      this.commitIso(timePart);
    } else if (this.effectiveMode() === 'datetime') {
      this.commitIso(`${datePart}T${timePart}`);
    } else {
      this.commitIso(datePart);
      this.closePopover(true);
    }
  }

  private commitTimeSelection(): void {
    const timePart = `${pad2(this.draftHour())}:${pad2(this.draftMinute())}`;
    if (this.effectiveMode() === 'time') {
      this.commitIso(timePart);
      return;
    }
    const existingDate = this.selectedSingleIso()?.slice(0, 10);
    const now = new Date();
    const datePart =
      existingDate && existingDate.length === 10
        ? existingDate
        : `${pad4(now.getFullYear())}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
    this.commitIso(`${datePart}T${timePart}`);
  }

  private commitTypedText(): void {
    const raw = this.displayText();
    const parsed = parseDisplayToIso(raw, this.effectiveMode());
    if (!parsed.valid) {
      this.internalError.set(
        this.effectiveMode() === 'time'
          ? this.isArabic()
            ? 'الوقت غير صالح'
            : 'Invalid time'
          : this.isArabic()
            ? 'التاريخ غير صالح'
            : 'Invalid date',
      );
      return;
    }

    if (parsed.iso && this.effectiveMode() !== 'time') {
      const dateIso = parsed.iso.slice(0, 10);
      if (this.isIsoDisabled(dateIso)) {
        const minIso = this.min()?.slice(0, 10) ?? null;
        const maxIso = this.max()?.slice(0, 10) ?? null;
        const outOfRange =
          (minIso && compareDateIso(dateIso, minIso) < 0) ||
          (maxIso && compareDateIso(dateIso, maxIso) > 0);
        this.internalError.set(
          outOfRange
            ? this.isArabic()
              ? 'التاريخ خارج النطاق المسموح'
              : 'Date is out of allowed range'
            : this.isArabic()
              ? 'هذا التاريخ غير متاح للاختيار'
              : 'This date is unavailable',
        );
        return;
      }
    }

    this.commitIso(parsed.iso);
  }

  private commitIso(iso: string | null): void {
    this.internalError.set('');
    this.value.set(iso);
    this.displayText.set(formatIsoForDisplay(iso, this.effectiveMode(), this.locale()));
    this.onChange(iso);
  }

  private computePopoverPosition(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const rect = this.wrapEl()?.nativeElement.getBoundingClientRect();
    if (!rect) return;

    const popWidth = 284;
    const popHeight =
      this.effectiveMode() === 'datetime' ? 460 : this.effectiveMode() === 'time' ? 230 : 340;
    const margin = 8;

    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= popHeight + margin || rect.top < popHeight
        ? Math.min(rect.bottom + 6, Math.max(margin, window.innerHeight - popHeight - margin))
        : Math.max(margin, rect.top - popHeight - 6);

    const rawLeft = this.isArabic() ? rect.right - popWidth : rect.left;
    const left = Math.max(margin, Math.min(rawLeft, window.innerWidth - popWidth - margin));

    this.popoverPos.set({ top, left });
  }

  private computeOverflowPosition(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const triggerEl = this.overflowTrigger()?.nativeElement ?? this.wrapEl()?.nativeElement;
    if (!triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const boxWidth = 248;
    const boxHeight = 220;
    const margin = 8;

    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= boxHeight + margin || rect.top < boxHeight
        ? Math.min(rect.bottom + 6, Math.max(margin, window.innerHeight - boxHeight - margin))
        : Math.max(margin, rect.top - boxHeight - 6);

    const rawLeft = this.isArabic() ? rect.right - boxWidth : rect.left;
    const left = Math.max(margin, Math.min(rawLeft, window.innerWidth - boxWidth - margin));

    this.overflowPos.set({ top, left });
  }

  private syncInvalidState(): void {
    const c = this.ngControl?.control;
    this.isInvalid.set(Boolean(c && c.invalid && (c.touched || c.dirty)));
  }
}
