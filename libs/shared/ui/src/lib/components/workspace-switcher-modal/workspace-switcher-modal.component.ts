import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { ModalComponent } from '../modal/modal.component';
import { SelectComponent, SelectOption } from '../select/select.component';

export interface WorkspaceSwitchPayload {
  branchId: string;
  storeId: string;
  languageId: string;
}

export interface WorkspaceBranchOption {
  id: string;
  name: string;
}

export interface WorkspaceStoreOption {
  id: string;
  name: string;
  branchId?: string;
}

export interface WorkspaceLanguageOption {
  id: string;
  name: string;
  code: string;
}

@Component({
  selector: 'ui-workspace-switcher-modal',
  standalone: true,
  imports: [ModalComponent, SelectComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-modal
      [open]="open()"
      [title]="title()"
      [subtitle]="subtitle()"
      size="sm"
      [closeOnBackdrop]="!isSubmitting()"
      (closed)="onCancel()"
    >
      <div class="ui-ws-modal__body">
        @if (error()) {
          <div class="ui-ws-modal__banner ui-ws-modal__banner--error" role="alert">
            {{ error() }}
          </div>
        }

        @if (hasUnsavedChanges()) {
          <div class="ui-ws-modal__banner ui-ws-modal__banner--warning" role="status">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>{{ unsavedWarning() }}</span>
          </div>
        }

        <div class="ui-ws-modal__cascade">
          <ui-select
            [label]="branchLabel()"
            [options]="branchOptions()"
            [value]="draftBranchId()"
            [disabled]="isSubmitting()"
            [locale]="locale()"
            [searchPlaceholder]="searchPlaceholder()"
            (selectionChange)="onBranchChange($event)"
          />

          <ui-select
            [label]="storeLabel()"
            [options]="storeOptions()"
            [value]="draftStoreId()"
            [indented]="true"
            [disabled]="isSubmitting() || storeOptions().length === 0"
            [locale]="locale()"
            [searchPlaceholder]="searchPlaceholder()"
            (selectionChange)="onStoreChange($event)"
          />
        </div>

        <ui-select
          [label]="languageLabel()"
          [options]="languageOptions()"
          [value]="draftLanguageId()"
          [disabled]="isSubmitting()"
          [locale]="locale()"
          [searchPlaceholder]="searchPlaceholder()"
          (selectionChange)="onLanguageChange($event)"
        />
      </div>

      <ng-container uiModalFooter>
        <ui-button
          variant="secondary"
          [disabled]="isSubmitting()"
          (click)="onCancel()"
        >
          {{ cancelLabel() }}
        </ui-button>

        <ui-button
          [variant]="hasUnsavedChanges() ? 'warning' : 'primary'"
          [loading]="isSubmitting()"
          [disabled]="!canSubmit()"
          (click)="onSubmit()"
        >
          {{ hasUnsavedChanges() ? discardLabel() : saveLabel() }}
        </ui-button>
      </ng-container>
    </ui-modal>
  `,
  styles: [
    `
      .ui-ws-modal__body {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .ui-ws-modal__cascade {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .ui-ws-modal__banner {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: var(--radius-sm, 4px);
        font-size: 13px;
        line-height: 1.45;
      }

      .ui-ws-modal__banner svg {
        flex-shrink: 0;
        margin-top: 2px;
      }

      .ui-ws-modal__banner--warning {
        background: var(--status-warning-bg);
        color: var(--status-warning);
        border: 1px solid color-mix(in srgb, var(--status-warning) 45%, transparent);
      }

      .ui-ws-modal__banner--error {
        background: var(--status-danger-bg);
        color: var(--status-danger);
        border: 1px solid color-mix(in srgb, var(--status-danger) 45%, transparent);
      }
    `,
  ],
})
export class WorkspaceSwitcherModalComponent {
  readonly open = input(false);
  readonly branches = input<WorkspaceBranchOption[]>([]);
  readonly stores = input<WorkspaceStoreOption[]>([]);
  readonly languages = input<WorkspaceLanguageOption[]>([]);
  readonly selectedBranchId = input<string | null>(null);
  readonly selectedStoreId = input<string | null>(null);
  readonly selectedLanguageId = input<string | null>(null);
  readonly hasUnsavedChanges = input(false);
  readonly isSubmitting = input(false);
  readonly error = input<string | null>(null);

  readonly title = input('Branch, Store & Language');
  readonly subtitle = input('Switch your active workspace context atomically.');
  readonly branchLabel = input('Branch');
  readonly storeLabel = input('Store');
  readonly languageLabel = input('Language');
  readonly unsavedWarning = input(
    'You have unsaved changes. Switching workspace will discard them.',
  );
  readonly cancelLabel = input('Cancel');
  readonly saveLabel = input('Save & Switch');
  readonly discardLabel = input('Discard & Switch');
  readonly searchPlaceholder = input<string | undefined>(undefined);
  readonly locale = input<string>('en-US');

  readonly apply = output<WorkspaceSwitchPayload>();
  readonly closed = output<void>();

  readonly draftBranchId = signal<string | null>(null);
  readonly draftStoreId = signal<string | null>(null);
  readonly draftLanguageId = signal<string | null>(null);

  readonly branchOptions = computed<SelectOption<string>[]>(() =>
    this.branches().map((b) => ({ value: b.id, label: b.name })),
  );

  readonly filteredStores = computed<WorkspaceStoreOption[]>(() => {
    const allStores = this.stores();
    const hasBranchMapping = allStores.some((s) => Boolean(s.branchId));
    const activeBranch = this.draftBranchId();
    if (!hasBranchMapping || !activeBranch) {
      return allStores;
    }
    const matching = allStores.filter((s) => s.branchId === activeBranch);
    return matching.length > 0 ? matching : allStores;
  });

  readonly storeOptions = computed<SelectOption<string>[]>(() =>
    this.filteredStores().map((s) => ({ value: s.id, label: s.name })),
  );

  readonly languageOptions = computed<SelectOption<string>[]>(() =>
    this.languages().map((l) => ({
      value: l.id,
      label: l.name,
      sublabel: l.code,
    })),
  );

  readonly hasChanges = computed(() => {
    return (
      this.draftBranchId() !== this.selectedBranchId() ||
      this.draftStoreId() !== this.selectedStoreId() ||
      this.draftLanguageId() !== this.selectedLanguageId()
    );
  });

  readonly canSubmit = computed(() => {
    if (this.isSubmitting() || !this.hasChanges()) {
      return false;
    }
    return Boolean(
      this.draftBranchId() && this.draftStoreId() && this.draftLanguageId(),
    );
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        untracked(() => this.resetDrafts());
      }
    });
  }

  onBranchChange(branchId: string | null): void {
    this.draftBranchId.set(branchId);
    const matching = this.filteredStores();
    const currentStore = this.draftStoreId();
    const stillValid = matching.some((s) => s.id === currentStore);
    if (!stillValid) {
      this.draftStoreId.set(matching[0]?.id ?? null);
    }
  }

  onStoreChange(storeId: string | null): void {
    this.draftStoreId.set(storeId);
  }

  onLanguageChange(languageId: string | null): void {
    this.draftLanguageId.set(languageId);
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;
    const branchId = this.draftBranchId();
    const storeId = this.draftStoreId();
    const languageId = this.draftLanguageId();
    if (!branchId || !storeId || !languageId) return;

    this.apply.emit({ branchId, storeId, languageId });
  }

  onCancel(): void {
    if (this.isSubmitting()) return;
    this.resetDrafts();
    this.closed.emit();
  }

  private resetDrafts(): void {
    this.draftBranchId.set(this.selectedBranchId());
    this.draftStoreId.set(this.selectedStoreId());
    this.draftLanguageId.set(this.selectedLanguageId());
  }
}
