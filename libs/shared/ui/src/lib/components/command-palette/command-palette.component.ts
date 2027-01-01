import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  description?: string;
  shortcut?: string;
  keywords?: string[];
  disabled?: boolean;
  data?: unknown;
}

export interface CommandGroup {
  name: string;
  items: CommandItem[];
}

let nextPaletteId = 0;

@Component({
  selector: 'ui-command-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialogEl
      class="ui-cmd"
      tabindex="-1"
      aria-label="Command palette"
      (cancel)="onCancel($event)"
      (click)="onBackdropClick($event)"
      (keydown.escape)="closePalette()"
    >
      <div class="ui-cmd__panel">
        <span class="ui-cmd__bracket ui-cmd__bracket--ts" aria-hidden="true"></span>
        <span class="ui-cmd__bracket ui-cmd__bracket--te" aria-hidden="true"></span>
        <span class="ui-cmd__bracket ui-cmd__bracket--bs" aria-hidden="true"></span>
        <span class="ui-cmd__bracket ui-cmd__bracket--be" aria-hidden="true"></span>

        <div class="ui-cmd__search-bar">
          <svg
            class="ui-cmd__search-icon"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="7.25" cy="7.25" r="4.75" stroke="currentColor" stroke-width="1.5" />
            <path
              d="M11 11L14 14"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>

          <input
            #searchInput
            type="search"
            class="ui-cmd__input"
            role="combobox"
            aria-autocomplete="list"
            [attr.aria-expanded]="isOpen()"
            [attr.aria-controls]="listboxId"
            [attr.aria-activedescendant]="activeOptionId()"
            [placeholder]="placeholder()"
            [value]="query()"
            (input)="onQueryInput($event)"
            (keydown)="onInputKeydown($event)"
          />

          <button
            type="button"
            class="ui-cmd__cancel"
            (click)="closePalette()"
          >
            {{ cancelLabel() }}
          </button>
        </div>

        <div
          [id]="listboxId"
          role="listbox"
          class="ui-cmd__results"
        >
          @if (groupedItems().length === 0) {
            <div class="ui-cmd__empty" role="status">
              {{ emptyText() }}
            </div>
          } @else {
            @for (group of groupedItems(); track group.name) {
              <div class="ui-cmd__group">
                <div class="ui-cmd__group-label">{{ group.name }}</div>
                @for (item of group.items; track item.id) {
                  <button
                    type="button"
                    role="option"
                    [id]="getOptionId(item.id)"
                    class="ui-cmd__item"
                    [class.ui-cmd__item--active]="activeItemId() === item.id"
                    [class.ui-cmd__item--disabled]="item.disabled"
                    [attr.aria-selected]="activeItemId() === item.id"
                    [disabled]="item.disabled"
                    (mouseenter)="onItemHover(item)"
                    (click)="chooseItem(item)"
                  >
                    <span class="ui-cmd__item-main">
                      <span class="ui-cmd__item-label">{{ item.label }}</span>
                      @if (item.description) {
                        <span class="ui-cmd__item-desc">{{ item.description }}</span>
                      }
                    </span>

                    @if (item.shortcut) {
                      <kbd class="ui-cmd__shortcut" dir="ltr">{{ item.shortcut }}</kbd>
                    }
                  </button>
                }
              </div>
            }
          }
        </div>
      </div>
    </dialog>
  `,
  styles: [
    `
      .ui-cmd {
        padding: 0;
        border: none;
        background: transparent;
        color: var(--text-primary);
        width: min(580px, calc(100vw - 24px));
        max-width: calc(100vw - 24px);
        max-height: calc(100dvh - 48px);
        margin-block-start: min(12vh, 96px);
        overflow: visible;
      }

      .ui-cmd::backdrop {
        background: rgba(3, 5, 10, 0.72);
        backdrop-filter: blur(4px);
      }

      .ui-cmd__panel {
        position: relative;
        display: flex;
        flex-direction: column;
        max-height: min(520px, calc(100dvh - 48px));
        background: var(--surface-card);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-sm, 4px);
        box-shadow: var(--shadow-card);
      }

      .ui-cmd__bracket {
        position: absolute;
        width: 12px;
        height: 12px;
        pointer-events: none;
        border-color: var(--brand-primary);
        border-style: solid;
        border-width: 0;
        z-index: 2;
      }

      .ui-cmd__bracket--ts {
        inset-block-start: -1px;
        inset-inline-start: -1px;
        border-block-start-width: 1.5px;
        border-inline-start-width: 1.5px;
      }

      .ui-cmd__bracket--te {
        inset-block-start: -1px;
        inset-inline-end: -1px;
        border-block-start-width: 1.5px;
        border-inline-end-width: 1.5px;
      }

      .ui-cmd__bracket--bs {
        inset-block-end: -1px;
        inset-inline-start: -1px;
        border-block-end-width: 1.5px;
        border-inline-start-width: 1.5px;
      }

      .ui-cmd__bracket--be {
        inset-block-end: -1px;
        inset-inline-end: -1px;
        border-block-end-width: 1.5px;
        border-inline-end-width: 1.5px;
      }

      .ui-cmd__search-bar {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 14px;
        border-block-end: 1px solid var(--border-subtle);
      }

      .ui-cmd__search-icon {
        color: var(--text-muted);
        flex-shrink: 0;
      }

      .ui-cmd__input {
        flex: 1;
        min-width: 0;
        border: none;
        background: transparent;
        color: var(--text-primary);
        font-family: var(--font-sans);
        font-size: 16px;
        line-height: 1.4;
        outline: none;
      }

      .ui-cmd__input::placeholder {
        color: var(--text-muted);
      }

      .ui-cmd__cancel {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 28px;
        padding-inline: 10px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
        color: var(--text-secondary);
        font-family: var(--font-sans);
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        flex-shrink: 0;
        transition: border-color 0.15s ease, color 0.15s ease;
      }

      .ui-cmd__cancel:hover {
        border-color: var(--brand-primary);
        color: var(--text-primary);
      }

      .ui-cmd__cancel:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 2px;
      }

      .ui-cmd__results {
        flex: 1;
        overflow-y: auto;
        padding: 8px;
      }

      .ui-cmd__empty {
        padding: 28px 16px;
        text-align: center;
        font-size: 13px;
        color: var(--text-secondary);
      }

      .ui-cmd__group {
        margin-block-end: 8px;
      }

      .ui-cmd__group:last-child {
        margin-block-end: 0;
      }

      .ui-cmd__group-label {
        padding: 6px 10px 4px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--text-muted);
      }

      .ui-cmd__item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        padding: 9px 10px;
        border: 1px solid transparent;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--text-primary);
        text-align: start;
        font-family: var(--font-sans);
        cursor: pointer;
        transition: background-color 0.12s ease, border-color 0.12s ease;
      }

      .ui-cmd__item--active {
        background: var(--brand-primary-tint);
        border-color: color-mix(in srgb, var(--brand-primary) 35%, transparent);
      }

      .ui-cmd__item--disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .ui-cmd__item:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: -2px;
      }

      .ui-cmd__item-main {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }

      .ui-cmd__item-label {
        font-size: 13.5px;
        font-weight: 500;
        color: var(--text-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ui-cmd__item-desc {
        font-size: 12px;
        color: var(--text-secondary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ui-cmd__shortcut {
        display: inline-flex;
        align-items: center;
        height: 22px;
        padding-inline: 6px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid var(--border-subtle);
        background: var(--surface-subtle);
        color: var(--text-secondary);
        font-family: var(--font-mono);
        font-size: 11px;
        flex-shrink: 0;
      }

      @media (max-width: 640px) {
        .ui-cmd {
          margin-block-start: 12px;
        }
      }
    `,
  ],
})
export class CommandPaletteComponent {
  readonly open = input(false);
  readonly items = input<CommandItem[]>([]);
  readonly placeholder = input('Jump to screen or action...');
  readonly emptyText = input('No matching results');
  readonly cancelLabel = input('Cancel');
  readonly enableShortcut = input(true);

  readonly openChange = output<boolean>();
  readonly selectItem = output<CommandItem>();
  readonly closed = output<void>();

  private readonly dialogEl = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly instanceId = ++nextPaletteId;
  readonly listboxId = `ui-cmd-listbox-${this.instanceId}`;

  readonly isOpen = signal(false);
  readonly query = signal('');
  readonly activeIndex = signal(0);

  readonly filteredItems = computed<CommandItem[]>(() => {
    const term = this.query().trim().toLowerCase();
    const list = this.items();
    if (!term) {
      return list;
    }
    return list.filter((item) => {
      if (item.label.toLowerCase().includes(term)) {
        return true;
      }
      if (item.group.toLowerCase().includes(term)) {
        return true;
      }
      if (item.description?.toLowerCase().includes(term)) {
        return true;
      }
      return item.keywords?.some((kw) => kw.toLowerCase().includes(term)) ?? false;
    });
  });

  readonly groupedItems = computed<CommandGroup[]>(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of this.filteredItems()) {
      const existing = map.get(item.group);
      if (existing) {
        existing.push(item);
      } else {
        map.set(item.group, [item]);
      }
    }
    return Array.from(map.entries()).map(([name, items]) => ({ name, items }));
  });

  readonly selectableItems = computed<CommandItem[]>(() => {
    const ordered: CommandItem[] = [];
    for (const group of this.groupedItems()) {
      for (const item of group.items) {
        if (!item.disabled) {
          ordered.push(item);
        }
      }
    }
    return ordered;
  });

  readonly activeItemId = computed<string | null>(() => {
    const selectable = this.selectableItems();
    if (selectable.length === 0) {
      return null;
    }
    const clamped = Math.max(0, Math.min(selectable.length - 1, this.activeIndex()));
    return selectable[clamped].id;
  });

  readonly activeOptionId = computed<string | null>(() => {
    const id = this.activeItemId();
    return id ? this.getOptionId(id) : null;
  });

  constructor() {
    effect(() => {
      this.isOpen.set(this.open());
    });

    effect(() => {
      const shouldOpen = this.isOpen();
      const dialog = this.dialogEl()?.nativeElement;

      if (!isPlatformBrowser(this.platformId) || !dialog) {
        return;
      }

      if (shouldOpen && !dialog.open) {
        this.query.set('');
        this.activeIndex.set(0);
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
        queueMicrotask(() => {
          this.searchInput()?.nativeElement.focus();
        });
      } else if (!shouldOpen && dialog.open) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
    });

    afterNextRender(() => {
      const onGlobalKeydown = (event: KeyboardEvent) => {
        if (!this.enableShortcut()) {
          return;
        }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          const next = !this.isOpen();
          this.isOpen.set(next);
          this.openChange.emit(next);
          if (!next) {
            this.closed.emit();
          }
        }
      };

      window.addEventListener('keydown', onGlobalKeydown);
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('keydown', onGlobalKeydown);
      });
    });
  }

  getOptionId(itemId: string): string {
    return `ui-cmd-opt-${this.instanceId}-${itemId}`;
  }

  onQueryInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.query.set(target?.value ?? '');
    this.activeIndex.set(0);
  }

  onInputKeydown(event: KeyboardEvent): void {
    const selectable = this.selectableItems();

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (selectable.length > 0) {
        this.activeIndex.update((idx) => (idx + 1) % selectable.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (selectable.length > 0) {
        this.activeIndex.update((idx) => (idx - 1 + selectable.length) % selectable.length);
      }
      return;
    }

    if (event.key === 'Enter') {
      const activeId = this.activeItemId();
      if (activeId) {
        const match = selectable.find((item) => item.id === activeId);
        if (match) {
          event.preventDefault();
          this.chooseItem(match);
        }
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.closePalette();
    }
  }

  onItemHover(item: CommandItem): void {
    if (item.disabled) {
      return;
    }
    const idx = this.selectableItems().findIndex((entry) => entry.id === item.id);
    if (idx !== -1) {
      this.activeIndex.set(idx);
    }
  }

  chooseItem(item: CommandItem): void {
    if (item.disabled) {
      return;
    }
    this.selectItem.emit(item);
    this.closePalette();
  }

  onCancel(event: Event): void {
    event.preventDefault();
    this.closePalette();
  }

  onBackdropClick(event: MouseEvent): void {
    const dialog = this.dialogEl()?.nativeElement;
    if (dialog && event.target === dialog) {
      this.closePalette();
    }
  }

  closePalette(): void {
    const dialog = this.dialogEl()?.nativeElement;
    if (isPlatformBrowser(this.platformId) && dialog?.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
    this.isOpen.set(false);
    this.openChange.emit(false);
    this.closed.emit();
  }
}
