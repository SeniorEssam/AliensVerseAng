import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuilderSection } from '../../../../models/builder.models';
import { SvgIconComponent } from '@aliens-verse/ui';

@Component({
  selector: 'av-builder-canvas',
  standalone: true,
  imports: [CommonModule, SvgIconComponent],
  templateUrl: './builder-canvas.component.html',
  styleUrl: './builder-canvas.component.scss',
})
export class BuilderCanvasComponent {
  sections = input.required<BuilderSection[]>();
  selectedId = input<string | null>(null);

  sectionClick = output<string | null>();
  changeLayout = output<void>();
  visibilityToggle = output<{ id: string; visible: boolean }>();
  reorder = output<{ id: string; direction: 'up' | 'down' }>();
  deleteSection = output<string>();
  addSection = output<void>();

  // Drag & drop state signals
  draggedIndex = signal<number | null>(null);
  dragOverIndex = signal<number | null>(null);

  onSelect(sec: BuilderSection): void {
    this.sectionClick.emit(sec.companySectionId);
  }

  onChangeLayout(sec: BuilderSection, event: Event): void {
    event.stopPropagation();
    this.sectionClick.emit(sec.companySectionId);
    this.changeLayout.emit();
  }

  toggleVisible(sec: BuilderSection, event: Event): void {
    event.stopPropagation();
    this.visibilityToggle.emit({
      id: sec.pageSectionId,
      visible: !sec.isVisible,
    });
  }

  moveUp(sec: BuilderSection, event: Event): void {
    event.stopPropagation();
    this.reorder.emit({ id: sec.companySectionId, direction: 'up' });
  }

  moveDown(sec: BuilderSection, event: Event): void {
    event.stopPropagation();
    this.reorder.emit({ id: sec.companySectionId, direction: 'down' });
  }

  deleteSec(sec: BuilderSection, event: Event): void {
    event.stopPropagation();
    this.deleteSection.emit(sec.pageSectionId);
  }

  // --- HTML5 Drag & Drop handlers ---

  onDragStart(index: number, event: DragEvent): void {
    this.draggedIndex.set(index);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    }
  }

  onDragOver(index: number, event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    if (this.dragOverIndex() !== index) {
      this.dragOverIndex.set(index);
    }
  }

  onDragLeave(index: number): void {
    if (this.dragOverIndex() === index) {
      this.dragOverIndex.set(null);
    }
  }

  onDrop(targetIndex: number, event: DragEvent): void {
    event.preventDefault();
    const sourceIndex = this.draggedIndex();
    this.draggedIndex.set(null);
    this.dragOverIndex.set(null);

    if (sourceIndex === null || sourceIndex === targetIndex) return;

    const secs = this.sections();
    const draggedSec = secs[sourceIndex];
    if (!draggedSec) return;

    const direction = targetIndex < sourceIndex ? 'up' : 'down';
    const steps = Math.abs(targetIndex - sourceIndex);

    for (let i = 0; i < steps; i++) {
      this.reorder.emit({ id: draggedSec.companySectionId, direction });
    }
  }

  onDragEnd(): void {
    this.draggedIndex.set(null);
    this.dragOverIndex.set(null);
  }
}
