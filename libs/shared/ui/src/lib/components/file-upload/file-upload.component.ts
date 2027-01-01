import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  PLATFORM_ID,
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

interface FilePreviewEntry {
  file: File;
  previewUrl: string | null;
  sizeLabel: string;
}

let nextFileUploadId = 0;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function matchesAccept(file: File, accept: string): boolean {
  const normalized = accept.trim();
  if (!normalized || normalized === '*' || normalized === '*/*') return true;
  const rules = normalized
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  const fileName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith('.')) {
      return fileName.endsWith(rule);
    }
    if (rule.endsWith('/*')) {
      const prefix = rule.slice(0, -1);
      return mime.startsWith(prefix);
    }
    return mime === rule;
  });
}

@Component({
  selector: 'ui-file-upload',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-upload-field" [class.ui-upload-field--error]="hasError()" [class.ui-upload-field--disabled]="isDisabled()">
      @if (label()) {
        <div class="ui-upload__label-row">
          <label class="ui-upload__label" [attr.for]="inputId">{{ label() }}</label>
          <ng-content select="[uiFieldInfo]" />
        </div>
      }

      <div
        class="ui-upload__dropzone"
        role="button"
        [attr.tabindex]="isDisabled() ? -1 : 0"
        [attr.aria-disabled]="isDisabled() ? 'true' : null"
        [attr.aria-describedby]="describedById()"
        [class.ui-upload__dropzone--dragover]="isDragOver()"
        [class.ui-upload__dropzone--error]="hasError()"
        [class.ui-upload__dropzone--disabled]="isDisabled()"
        (click)="openPicker()"
        (keydown.enter)="openPicker()"
        (keydown.space)="$event.preventDefault(); openPicker()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)"
      >
        <input
          #fileInput
          class="ui-upload__native"
          type="file"
          [id]="inputId"
          [attr.accept]="accept()"
          [multiple]="multiple()"
          [disabled]="isDisabled()"
          (change)="onFileSelected($event)"
        />

        <span class="ui-upload__icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </span>

        <span class="ui-upload__prompt">
          <ng-content />
          <span class="ui-upload__default-text">{{ resolvedPromptText() }}</span>
        </span>

        <span class="ui-upload__meta">
          {{ resolvedMetaText() }}
        </span>
      </div>

      @if (entries().length > 0) {
        <ul class="ui-upload__list">
          @for (entry of entries(); track entry.file.name + '-' + entry.file.size + '-' + $index; let i = $index) {
            <li class="ui-upload__item">
              @if (entry.previewUrl) {
                <img class="ui-upload__thumb" [src]="entry.previewUrl" [alt]="entry.file.name" />
              } @else {
                <span class="ui-upload__file-badge" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </span>
              }

              <div class="ui-upload__info">
                <span class="ui-upload__name" [attr.title]="entry.file.name">{{ entry.file.name }}</span>
                <span class="ui-upload__size" dir="ltr">{{ entry.sizeLabel }}</span>
              </div>

              @if (!isDisabled()) {
                <button
                  type="button"
                  class="ui-upload__remove"
                  [attr.aria-label]="resolvedRemoveLabel() + ' ' + entry.file.name"
                  (click)="removeAt(i)"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              }
            </li>
          }
        </ul>
      }

      @if (activeError()) {
        <div class="ui-upload__alert" [id]="errorId" role="alert">
          <svg
            class="ui-upload__alert-icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span class="ui-upload__alert-text">{{ activeError() }}</span>
        </div>
      } @else if (hint()) {
        <p class="ui-upload__msg ui-upload__msg--hint" [id]="hintId">{{ hint() }}</p>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .ui-upload-field {
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 100%;
      }

      .ui-upload__label-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .ui-upload__label {
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary);
        line-height: 1.3;
      }

      .ui-upload__dropzone {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 20px 16px;
        border: 1.5px dashed var(--border-strong);
        border-radius: var(--radius-md, 8px);
        background: var(--surface-subtle);
        color: var(--text-secondary);
        text-align: center;
        cursor: pointer;
        transition:
          border-color 0.15s ease,
          background-color 0.15s ease,
          box-shadow 0.15s ease;
      }

      .ui-upload__dropzone:hover:not(.ui-upload__dropzone--disabled) {
        border-color: var(--brand-primary);
        background: var(--brand-primary-tint);
      }

      .ui-upload__dropzone:focus-visible {
        outline: none;
        border-color: var(--brand-primary);
        box-shadow: 0 0 0 3px var(--brand-primary-tint);
      }

      .ui-upload__dropzone--dragover {
        border-color: var(--brand-primary);
        background: var(--brand-primary-tint);
        box-shadow: 0 0 0 3px var(--brand-primary-tint);
      }

      .ui-upload__dropzone--error {
        border-color: var(--status-danger);
        background: var(--status-danger-bg);
      }

      .ui-upload__dropzone--disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .ui-upload__native {
        display: none;
      }

      .ui-upload__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--brand-primary);
      }

      .ui-upload__prompt {
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary);
      }

      .ui-upload__meta {
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 11.5px;
        color: var(--text-muted);
      }

      .ui-upload__list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .ui-upload__item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        background: var(--surface-card);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm, 4px);
      }

      .ui-upload__thumb {
        width: 36px;
        height: 36px;
        object-fit: cover;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid var(--border-subtle);
        flex-shrink: 0;
      }

      .ui-upload__file-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: var(--radius-sm, 4px);
        background: var(--surface-subtle);
        color: var(--text-secondary);
        flex-shrink: 0;
      }

      .ui-upload__info {
        display: flex;
        flex-direction: column;
        min-width: 0;
        flex: 1;
        gap: 2px;
      }

      .ui-upload__name {
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ui-upload__size {
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 11.5px;
        color: var(--text-muted);
      }

      .ui-upload__remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 1px solid transparent;
        border-radius: var(--radius-sm, 4px);
        background: transparent;
        color: var(--text-secondary);
        cursor: pointer;
        flex-shrink: 0;
        transition: color 0.15s ease, background-color 0.15s ease;
      }

      .ui-upload__remove:hover {
        color: var(--status-danger);
        background: var(--status-danger-bg);
      }

      .ui-upload__remove:focus-visible {
        outline: 2px solid var(--brand-primary);
        outline-offset: 1px;
      }

      .ui-upload__msg {
        margin: 0;
        font-size: 12px;
        line-height: 1.4;
      }

      .ui-upload__msg--hint {
        color: var(--text-muted);
      }

      .ui-upload__alert {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 10px 12px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid color-mix(in srgb, var(--status-danger) 45%, transparent);
        background: var(--status-danger-bg);
        color: var(--status-danger);
        font-size: 12.5px;
        font-weight: 500;
        line-height: 1.45;
      }

      .ui-upload__alert-icon {
        flex-shrink: 0;
        margin-block-start: 1px;
      }

      .ui-upload__alert-text {
        min-width: 0;
        flex: 1;
      }
    `,
  ],
})
export class FileUploadComponent implements ControlValueAccessor, OnInit {
  readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  readonly accept = input<string>('*/*');
  readonly maxSizeMb = input<number>(5);
  readonly multiple = input<boolean>(false);
  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly locale = input<string>('en-US');
  readonly dropzoneText = input<string | undefined>(undefined);
  readonly browseText = input<string | undefined>(undefined);
  readonly orText = input<string | undefined>(undefined);
  readonly maxSizeLabel = input<string | undefined>(undefined);
  readonly removeLabel = input<string | undefined>(undefined);
  readonly value = model<File[]>([]);
  readonly filesChange = output<File[]>();
  readonly validationError = output<string>();

  readonly isInvalid = signal(false);
  protected readonly cvaDisabled = signal(false);
  protected readonly isDragOver = signal(false);
  protected readonly internalError = signal<string>('');
  protected readonly entries = signal<FilePreviewEntry[]>([]);

  protected readonly inputId = `ui-upload-${++nextFileUploadId}`;
  protected readonly hintId = `${this.inputId}-hint`;
  protected readonly errorId = `${this.inputId}-error`;

  protected readonly isArabic = computed(() => this.locale().toLowerCase().startsWith('ar'));
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly activeError = computed(() => this.error() || this.internalError());
  protected readonly hasError = computed(() => Boolean(this.activeError()) || this.isInvalid());
  protected readonly resolvedRemoveLabel = computed(
    () => this.removeLabel() ?? (this.isArabic() ? 'حذف' : 'Remove'),
  );
  protected readonly resolvedPromptText = computed(() => {
    const ar = this.isArabic();
    const drop = this.dropzoneText() ?? (ar ? 'اسحب الملفات هنا،' : 'Drop files here');
    const orWord = this.orText() ?? (ar ? 'أو' : 'or');
    const browse = this.browseText() ?? (ar ? 'اضغط للاختيار' : 'click to browse');
    return `${drop} ${orWord} ${browse}`;
  });
  protected readonly resolvedMetaText = computed(() => {
    const ar = this.isArabic();
    const sizeFormatted = new Intl.NumberFormat(this.locale() || 'en-US', {
      numberingSystem: ar ? 'arab' : 'latn',
    }).format(this.maxSizeMb());
    const maxPart =
      this.maxSizeLabel() ??
      (ar ? `الحد الأقصى ${sizeFormatted} ميجابايت` : `max ${sizeFormatted} MB`);
    if (ar) {
      return maxPart;
    }
    const acceptPart = this.accept() === '*/*' ? 'Any file' : this.accept();
    return `${acceptPart} · ${maxPart}`;
  });
  protected readonly describedById = computed(() => {
    if (this.activeError()) return this.errorId;
    if (this.hint()) return this.hintId;
    return null;
  });

  private onChange: (files: File[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }

    this.destroyRef.onDestroy(() => {
      this.revokeAllPreviews();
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

  writeValue(files: File[] | null): void {
    const next = Array.isArray(files) ? [...files] : [];
    this.value.set(next);
    this.rebuildEntries(next);
  }

  registerOnChange(fn: (files: File[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected openPicker(): void {
    if (this.isDisabled() || !isPlatformBrowser(this.platformId)) return;
    this.fileInput()?.nativeElement.click();
  }

  protected onDragOver(event: DragEvent): void {
    if (this.isDisabled()) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
    if (this.isDisabled()) return;
    const dropped = event.dataTransfer?.files;
    if (dropped && dropped.length > 0) {
      this.handleIncomingFiles(Array.from(dropped));
    }
  }

  protected onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const picked = inputEl.files ? Array.from(inputEl.files) : [];
    inputEl.value = '';
    if (picked.length > 0) {
      this.handleIncomingFiles(picked);
    }
  }

  protected removeAt(index: number): void {
    if (this.isDisabled()) return;
    const currentEntries = this.entries();
    const target = currentEntries[index];
    if (target?.previewUrl && isPlatformBrowser(this.platformId)) {
      URL.revokeObjectURL(target.previewUrl);
    }
    const nextEntries = currentEntries.filter((_, i) => i !== index);
    const nextFiles = nextEntries.map((e) => e.file);
    this.entries.set(nextEntries);
    this.value.set(nextFiles);
    this.onChange(nextFiles);
    this.onTouched();
    this.filesChange.emit(nextFiles);
    this.syncInvalidState();
  }

  private handleIncomingFiles(incoming: File[]): void {
    const maxBytes = this.maxSizeMb() * 1024 * 1024;
    const acceptRule = this.accept();
    const accepted: File[] = [];
    let firstError = '';

    for (const file of incoming) {
      if (!matchesAccept(file, acceptRule)) {
        firstError = this.isArabic()
          ? `نوع الملف غير مدعوم: ${file.name}`
          : `Unsupported file type: ${file.name}`;
        continue;
      }
      if (file.size > maxBytes) {
        firstError = this.formatOversizeMessage(file.name, file.size, this.maxSizeMb());
        continue;
      }
      accepted.push(file);
    }

    this.internalError.set(firstError);
    if (firstError) {
      this.validationError.emit(firstError);
    }

    if (accepted.length === 0) {
      this.onTouched();
      return;
    }

    const nextFiles = this.multiple() ? [...this.value(), ...accepted] : [accepted[0]];
    this.value.set(nextFiles);
    this.rebuildEntries(nextFiles);
    this.onChange(nextFiles);
    this.onTouched();
    this.filesChange.emit(nextFiles);
    this.syncInvalidState();
  }

  private formatOversizeMessage(fileName: string, fileSizeBytes: number, limitMb: number): string {
    const ar = this.isArabic();
    const loc = this.locale() || (ar ? 'ar-EG' : 'en-US');
    const sizeMb = fileSizeBytes / (1024 * 1024);
    const formattedActual = new Intl.NumberFormat(loc, {
      numberingSystem: ar ? 'arab' : 'latn',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(sizeMb);
    const formattedLimit = new Intl.NumberFormat(loc, {
      numberingSystem: ar ? 'arab' : 'latn',
      maximumFractionDigits: 2,
    }).format(limitMb);

    if (ar) {
      return `الملف "${fileName}" حجمه ${formattedActual} ميجابايت ويتجاوز الحد المسموح (${formattedLimit} ميجابايت).`;
    }
    return `File "${fileName}" is ${formattedActual} MB and exceeds the ${formattedLimit} MB limit.`;
  }

  private rebuildEntries(files: File[]): void {
    this.revokeAllPreviews();
    const isBrowser = isPlatformBrowser(this.platformId);
    const built: FilePreviewEntry[] = files.map((file) => ({
      file,
      previewUrl: isBrowser && file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      sizeLabel: formatBytes(file.size),
    }));
    this.entries.set(built);
  }

  private revokeAllPreviews(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    for (const entry of this.entries()) {
      if (entry.previewUrl) {
        URL.revokeObjectURL(entry.previewUrl);
      }
    }
  }

  private syncInvalidState(): void {
    const c = this.ngControl?.control;
    this.isInvalid.set(Boolean(c && c.invalid && (c.touched || c.dirty)));
  }
}
