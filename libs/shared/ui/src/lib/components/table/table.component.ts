import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { compareLocaleSmart } from '../../utils/locale-sort';

export interface TableColumn {
  key: string;
  label: string;
  align?: 'start' | 'end' | 'center';
  sortable?: boolean;
  numeric?: boolean;
  mono?: boolean;
  maxWidth?: string;
}

export interface TableSortEvent {
  key: string;
  direction: 'asc' | 'desc' | null;
}

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [NgTemplateOutlet, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-table-shell">
      @if (!loading() && rows().length === 0) {
        <ui-empty-state
          [title]="emptyTitle()"
          [description]="emptyDescription()"
          [actionLabel]="emptyActionLabel()"
          (actionClick)="emptyAction.emit()"
        />
      } @else {
        <div class="ui-table-scroll">
          <table class="ui-table">
            <thead>
              <tr>
                @for (col of columns(); track col.key) {
                  <th
                    scope="col"
                    class="ui-table__th"
                    [class.ui-table__cell--end]="getAlign(col) === 'end'"
                    [class.ui-table__cell--center]="getAlign(col) === 'center'"
                    [attr.aria-sort]="getAriaSort(col)"
                    [style.max-width]="col.maxWidth ?? null"
                  >
                    @if (col.sortable) {
                      <button
                        type="button"
                        class="ui-table__sort-btn"
                        [class.ui-table__sort-btn--active]="sortState().key === col.key && sortState().direction !== null"
                        (click)="onSort(col)"
                      >
                        <span class="ui-table__th-label">{{ col.label }}</span>
                        <span class="ui-table__sort-indicator" aria-hidden="true">
                          @if (sortState().key === col.key && sortState().direction === 'asc') {
                            ↑
                          } @else if (sortState().key === col.key && sortState().direction === 'desc') {
                            ↓
                          } @else {
                            ↕
                          }
                        </span>
                      </button>
                    } @else {
                      <span class="ui-table__th-label">{{ col.label }}</span>
                    }
                  </th>
                }
              </tr>
            </thead>

            <tbody>
              @if (loading()) {
                @for (idx of skeletonRows; track idx) {
                  <tr class="ui-table__tr ui-table__tr--skeleton" aria-hidden="true">
                    @for (col of columns(); track col.key) {
                      <td class="ui-table__td">
                        <span class="ui-table__skeleton-bar"></span>
                      </td>
                    }
                  </tr>
                }
              } @else {
                @for (row of displayedRows(); track getRowKey(row, $index)) {
                  <tr
                    class="ui-table__tr"
                    [class.ui-table__tr--clickable]="rowClickable()"
                    [class.ui-table__tr--selected]="isRowSelected(row, $index)"
                    [attr.tabindex]="rowClickable() ? 0 : null"
                    (click)="onRowClick(row)"
                    (keydown.enter)="onRowKeyActivate(row, $event)"
                    (keydown.space)="onRowKeyActivate(row, $event)"
                  >
                    @for (col of columns(); track col.key) {
                      <td
                        class="ui-table__td"
                        [class.ui-table__cell--end]="getAlign(col) === 'end'"
                        [class.ui-table__cell--center]="getAlign(col) === 'center'"
                        [class.ui-table__cell--numeric]="col.numeric"
                        [class.ui-table__cell--mono]="col.mono"
                        [style.max-width]="col.maxWidth ?? null"
                        [attr.title]="cellTemplate() ? null : formatCell(row[col.key])"
                      >
                        @if (cellTemplate(); as tpl) {
                          <ng-container
                            *ngTemplateOutlet="
                              tpl;
                              context: {
                                $implicit: row[col.key],
                                row: row,
                                column: col,
                                value: row[col.key]
                              }
                            "
                          />
                        } @else {
                          <span class="ui-table__cell-text">{{ formatCell(row[col.key]) }}</span>
                        }
                      </td>
                    }
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>

        @if (totalItems() !== null) {
          <div class="ui-table__pagination">
            <div class="ui-table__page-meta">
              <span class="ui-table__page-info">
                {{ formatNumber(pageRangeStart()) }}–{{ formatNumber(pageRangeEnd()) }} / {{ formatNumber(totalItems() ?? 0) }}
              </span>

              @if (pageSizeOptions().length > 0) {
                <label class="ui-table__size-wrap">
                  <span class="ui-table__size-label">{{ resolvedRowsPerPageLabel() }}</span>
                  <select
                    class="ui-table__size-select"
                    [disabled]="loading()"
                    [value]="pageSize()"
                    [attr.aria-label]="resolvedRowsPerPageLabel()"
                    (change)="onPageSizeSelect($event)"
                  >
                    @for (opt of pageSizeOptions(); track opt) {
                      <option [value]="opt" [selected]="opt === pageSize()">
                        {{ formatNumber(opt) }}
                      </option>
                    }
                  </select>
                </label>
              }
            </div>

            <div class="ui-table__page-controls">
              <button
                type="button"
                class="ui-table__page-btn"
                [disabled]="page() <= 1 || loading()"
                [attr.aria-label]="isArabic() ? 'الصفحة السابقة' : 'Previous page'"
                (click)="goToPage(page() - 1)"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M10 3.5L5.5 8L10 12.5"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>

              <span class="ui-table__page-num">{{ formatNumber(page()) }} / {{ formatNumber(totalPages()) }}</span>

              <button
                type="button"
                class="ui-table__page-btn"
                [disabled]="page() >= totalPages() || loading()"
                [attr.aria-label]="isArabic() ? 'الصفحة التالية' : 'Next page'"
                (click)="goToPage(page() + 1)"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M6 3.5L10.5 8L6 12.5"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .ui-table-shell {
        width: 100%;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-card);
        overflow: hidden;
      }

      .ui-table-scroll {
        width: 100%;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }

      .ui-table {
        width: 100%;
        border-collapse: collapse;
        font-family: var(--font-sans);
        font-size: 13px;
        color: var(--text-primary);
      }

      .ui-table__th {
        height: 36px;
        padding-inline: 12px;
        text-align: start;
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: var(--text-secondary);
        background: var(--surface-subtle);
        border-block-end: 1px solid var(--border-subtle);
        white-space: nowrap;
      }

      .ui-table__sort-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 2px 4px;
        margin-inline: -4px;
        border: none;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
        transition: color 0.15s ease, background-color 0.15s ease;
      }

      .ui-table__sort-btn:hover,
      .ui-table__sort-btn--active {
        color: var(--brand-primary);
      }

      .ui-table__sort-btn:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-table__sort-indicator {
        font-size: 11px;
        opacity: 0.75;
      }

      .ui-table__tr {
        height: 38px;
        border-block-end: 1px solid var(--border-subtle);
        transition: background-color 0.12s ease;
      }

      .ui-table__tr:last-child {
        border-block-end: none;
      }

      .ui-table__tr:hover:not(.ui-table__tr--skeleton) {
        background: var(--surface-subtle);
      }

      .ui-table__tr--clickable {
        cursor: pointer;
      }

      .ui-table__tr--clickable:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: -2px;
      }

      .ui-table__tr--selected {
        background: var(--brand-primary-tint);
      }

      .ui-table__td {
        height: 38px;
        padding-inline: 12px;
        text-align: start;
        vertical-align: middle;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ui-table__cell-text {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ui-table__cell--end {
        text-align: end;
      }

      .ui-table__cell--center {
        text-align: center;
      }

      .ui-table__cell--numeric {
        text-align: end;
        font-variant-numeric: tabular-nums;
        font-family: var(--font-display);
      }

      .ui-table__cell--mono {
        font-family: var(--font-mono);
        font-variant-numeric: tabular-nums;
      }

      .ui-table__skeleton-bar {
        display: block;
        height: 12px;
        width: 72%;
        border-radius: var(--radius-sm, 4px);
        background: linear-gradient(
          90deg,
          var(--surface-subtle) 25%,
          color-mix(in srgb, var(--border-subtle) 65%, var(--surface-subtle)) 50%,
          var(--surface-subtle) 75%
        );
        background-size: 200% 100%;
        animation: ui-table-shimmer 1.5s ease-in-out infinite;
      }

      .ui-table__pagination {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 12px;
        border-block-start: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
        font-size: 12px;
        color: var(--text-secondary);
        font-variant-numeric: tabular-nums;
      }

      .ui-table__page-meta {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 14px;
      }

      .ui-table__size-wrap {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .ui-table__size-label {
        font-size: 12px;
        color: var(--text-secondary);
      }

      .ui-table__size-select {
        height: 28px;
        padding-inline: 8px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid var(--border-subtle);
        background: var(--surface-card);
        color: var(--text-primary);
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
      }

      .ui-table__size-select:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-table__size-select:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      :host-context([dir='rtl']) .ui-table__page-btn svg {
        transform: scaleX(-1);
      }

      .ui-table__page-controls {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .ui-table__page-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid var(--border-subtle);
        background: var(--surface-card);
        color: var(--text-primary);
        cursor: pointer;
        transition: border-color 0.15s ease, color 0.15s ease;
      }

      .ui-table__page-btn:hover:not(:disabled) {
        border-color: var(--brand-primary);
        color: var(--brand-primary);
      }

      .ui-table__page-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .ui-table__page-btn:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-table__page-num {
        min-width: 44px;
        text-align: center;
        font-weight: 600;
        color: var(--text-primary);
      }

      @keyframes ui-table-shimmer {
        0% {
          background-position: 200% 0;
        }
        100% {
          background-position: -200% 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .ui-table__skeleton-bar {
          animation: none;
        }
      }
    `,
  ],
})
export class TableComponent {
  readonly columns = input.required<TableColumn[]>();
  readonly rows = input<Record<string, unknown>[]>([]);
  readonly loading = input(false);
  readonly emptyTitle = input('No data found');
  readonly emptyDescription = input<string | undefined>(undefined);
  readonly emptyActionLabel = input<string | undefined>(undefined);
  readonly rowClickable = input(false);
  readonly selectedKey = input<string | null>(null);
  readonly trackByKey = input('id');
  readonly page = input(1);
  readonly pageSize = input(10);
  readonly pageSizeOptions = input<number[]>([5, 10, 25, 50]);
  readonly rowsPerPageLabel = input<string | undefined>(undefined);
  readonly locale = input<string>('en-US');
  readonly totalItems = input<number | null>(null);
  readonly cellTemplate = input<TemplateRef<unknown> | null>(null);
  readonly defaultSort = input<TableSortEvent | 'auto' | null>(null);
  readonly clientSort = input(true);

  readonly sortChange = output<TableSortEvent>();
  readonly rowClick = output<Record<string, unknown>>();
  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();
  readonly emptyAction = output<void>();

  readonly isArabic = computed(() => this.locale().toLowerCase().startsWith('ar'));
  readonly resolvedRowsPerPageLabel = computed(
    () => this.rowsPerPageLabel() ?? (this.isArabic() ? 'عدد الصفوف:' : 'Rows:'),
  );

  readonly sortState = linkedSignal<TableSortEvent>(() => {
    const def = this.defaultSort();
    if (def === 'auto') {
      const firstSortable = this.columns().find((c) => c.sortable);
      return firstSortable ? { key: firstSortable.key, direction: 'asc' } : { key: '', direction: null };
    }
    if (def && def.key && def.direction) {
      return { key: def.key, direction: def.direction };
    }
    return { key: '', direction: null };
  });

  readonly displayedRows = computed<Record<string, unknown>[]>(() => {
    const list = this.rows();
    if (!this.clientSort()) {
      return list;
    }
    const { key, direction } = this.sortState();
    if (!key || !direction) {
      return list;
    }
    const col = this.columns().find((c) => c.key === key);
    const loc = this.locale();
    const factor = direction === 'asc' ? 1 : -1;

    return [...list].sort((rowA, rowB) => {
      const a = rowA[key];
      const b = rowB[key];
      if (a === b) return 0;
      if (a === null || a === undefined) return 1;
      if (b === null || b === undefined) return -1;

      if (col?.numeric || (typeof a === 'number' && typeof b === 'number')) {
        const na = Number(a);
        const nb = Number(b);
        if (Number.isFinite(na) && Number.isFinite(nb)) {
          return (na - nb) * factor;
        }
      }

      const strA = String(a);
      const strB = String(b);
      if (/^\d{4}-\d{2}-\d{2}/.test(strA) && /^\d{4}-\d{2}-\d{2}/.test(strB)) {
        return strA.localeCompare(strB) * factor;
      }

      return compareLocaleSmart(strA, strB, loc) * factor;
    });
  });

  readonly skeletonRows = [0, 1, 2, 3, 4];

  readonly totalPages = computed(() => {
    const total = this.totalItems() ?? 0;
    const size = Math.max(1, this.pageSize());
    return Math.max(1, Math.ceil(total / size));
  });

  readonly pageRangeStart = computed(() => {
    const total = this.totalItems() ?? 0;
    if (total === 0) {
      return 0;
    }
    return (Math.max(1, this.page()) - 1) * Math.max(1, this.pageSize()) + 1;
  });

  readonly pageRangeEnd = computed(() => {
    const total = this.totalItems() ?? 0;
    if (total === 0) {
      return 0;
    }
    return Math.min(total, Math.max(1, this.page()) * Math.max(1, this.pageSize()));
  });

  getAlign(col: TableColumn): 'start' | 'end' | 'center' {
    if (col.align) {
      return col.align;
    }
    return col.numeric ? 'end' : 'start';
  }

  getAriaSort(col: TableColumn): 'ascending' | 'descending' | 'none' | null {
    if (!col.sortable) {
      return null;
    }
    const state = this.sortState();
    if (state.key !== col.key || state.direction === null) {
      return 'none';
    }
    return state.direction === 'asc' ? 'ascending' : 'descending';
  }

  onSort(col: TableColumn): void {
    if (!col.sortable) {
      return;
    }
    const current = this.sortState();
    let nextDirection: 'asc' | 'desc' | null = 'asc';
    if (current.key === col.key) {
      if (current.direction === 'asc') {
        nextDirection = 'desc';
      } else if (current.direction === 'desc') {
        nextDirection = null;
      }
    }
    const nextState: TableSortEvent = {
      key: nextDirection ? col.key : '',
      direction: nextDirection,
    };
    this.sortState.set(nextState);
    this.sortChange.emit({ key: col.key, direction: nextDirection });
  }

  getRowKey(row: Record<string, unknown>, index: number): string {
    const raw = row[this.trackByKey()];
    return raw !== undefined && raw !== null ? String(raw) : String(index);
  }

  isRowSelected(row: Record<string, unknown>, index: number): boolean {
    const selected = this.selectedKey();
    if (selected === null) {
      return false;
    }
    return this.getRowKey(row, index) === selected;
  }

  onRowClick(row: Record<string, unknown>): void {
    if (this.rowClickable()) {
      this.rowClick.emit(row);
    }
  }

  onRowKeyActivate(row: Record<string, unknown>, event: Event): void {
    if (!this.rowClickable()) {
      return;
    }
    event.preventDefault();
    this.rowClick.emit(row);
  }

  goToPage(nextPage: number): void {
    const clamped = Math.max(1, Math.min(this.totalPages(), nextPage));
    if (clamped !== this.page()) {
      this.pageChange.emit(clamped);
    }
  }

  onPageSizeSelect(event: Event): void {
    const nextSize = Number((event.target as HTMLSelectElement).value);
    if (Number.isFinite(nextSize) && nextSize > 0 && nextSize !== this.pageSize()) {
      this.pageSizeChange.emit(nextSize);
    }
  }

  formatNumber(value: number): string {
    const loc = this.locale() || 'en-US';
    return new Intl.NumberFormat(loc, {
      numberingSystem: this.isArabic() ? 'arab' : 'latn',
      useGrouping: false,
    }).format(value);
  }

  formatCell(value: unknown): string {
    if (value === null || value === undefined) {
      return '—';
    }
    return String(value);
  }
}
