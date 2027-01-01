import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class UnsavedChangesService {
  private readonly dirtyKeys = signal<ReadonlySet<string>>(new Set());

  readonly hasUnsavedChanges = computed(() => this.dirtyKeys().size > 0);
  readonly dirtyCount = computed(() => this.dirtyKeys().size);

  markDirty(key: string): void {
    const normalized = key.trim();
    if (!normalized) return;
    this.dirtyKeys.update((prev) => {
      if (prev.has(normalized)) return prev;
      const next = new Set(prev);
      next.add(normalized);
      return next;
    });
  }

  markClean(key: string): void {
    const normalized = key.trim();
    if (!normalized) return;
    this.dirtyKeys.update((prev) => {
      if (!prev.has(normalized)) return prev;
      const next = new Set(prev);
      next.delete(normalized);
      return next;
    });
  }

  isDirty(key: string): boolean {
    return this.dirtyKeys().has(key.trim());
  }

  clearAll(): void {
    if (this.dirtyKeys().size === 0) return;
    this.dirtyKeys.set(new Set());
  }
}

export const unsavedChangesGuard: CanDeactivateFn<unknown> = () => {
  const service = inject(UnsavedChangesService);
  if (!service.hasUnsavedChanges()) {
    return true;
  }

  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  return window.confirm('You have unsaved changes. Are you sure you want to leave this page?');
};
