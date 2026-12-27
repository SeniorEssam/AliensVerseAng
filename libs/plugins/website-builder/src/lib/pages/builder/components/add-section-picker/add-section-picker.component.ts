import { Component, OnInit, inject, signal, computed, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebsiteBuilderService } from '../../../../services/website-builder.service';
import { SvgIconComponent } from '@aliens-verse/ui';
import { LayoutItem } from '../../../../models/builder.models';

export type SectionThemeFilter = 'all' | 'light' | 'dark' | 'auto';

@Component({
  selector: 'av-add-section-picker',
  standalone: true,
  imports: [CommonModule, SvgIconComponent],
  templateUrl: './add-section-picker.component.html',
  styleUrl: './add-section-picker.component.scss'
})
export class AddSectionPickerComponent implements OnInit {
  readonly builderService = inject(WebsiteBuilderService);
  readonly allLayouts = this.builderService.allLayouts;

  select = output<string>();
  close = output<void>();

  selectedFilter = signal<SectionThemeFilter>('all');

  filteredLayoutGroups = computed(() => {
    const groups = this.allLayouts();
    const filter = this.selectedFilter();
    if (filter === 'all') return groups;

    return groups.map(g => {
      const filteredLayouts = g.layouts.filter(l => {
        const nameLower = (l.name || '').toLowerCase();
        if (filter === 'light') return nameLower.includes('light') || nameLower.includes('builtup') || nameLower.includes('white');
        if (filter === 'dark') return nameLower.includes('dark') || nameLower.includes('tech') || nameLower.includes('alien');
        if (filter === 'auto') return !nameLower.includes('light') && !nameLower.includes('dark');
        return true;
      });
      return { ...g, layouts: filteredLayouts };
    }).filter(g => g.layouts.length > 0);
  });

  ngOnInit(): void {
    this.builderService.loadAllLayouts();
  }

  setFilter(filter: SectionThemeFilter): void {
    this.selectedFilter.set(filter);
  }

  getThemeTag(layoutName: string): { label: string; class: string } {
    const lower = (layoutName || '').toLowerCase();
    if (lower.includes('dark') || lower.includes('tech')) {
      return { label: 'Dark Mode', class: 'tag-dark' };
    }
    if (lower.includes('light') || lower.includes('builtup') || lower.includes('gold')) {
      return { label: 'Light Mode', class: 'tag-light' };
    }
    return { label: 'Auto Theme', class: 'tag-auto' };
  }

  onSelect(layout: LayoutItem): void {
    this.select.emit(layout.id);
  }
}
