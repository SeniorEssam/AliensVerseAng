import { Component, OnInit, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SuperAdminService } from '../../services/super-admin.service';

@Component({
  selector: 'av-sa-company-selector-bar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="sa-company-bar" dir="rtl">
      <div class="sa-company-bar-right">
        <label class="sa-bar-label">الشركة المستهدفة بالإدارة حالياً:</label>
        <select
          class="sa-company-select"
          [ngModel]="sa.selectedCompanyId()"
          (ngModelChange)="onCompanySwitch($event)"
        >
          @for (c of sa.companies(); track c.id) {
            <option [value]="c.id">
              {{ c.companyName }} ({{ c.companySlug }}) — جاهزية {{ c.healthScorePercent }}%
              {{ c.isTemplateSource ? '★ [شركة السوبر أدمن / مصدر القوالب]' : '' }}
            </option>
          }
        </select>

        @if (sa.selectedCompany(); as current) {
          <span
            class="sa-health-pill"
            [class.good]="current.healthScorePercent === 100"
            [class.warn]="current.healthScorePercent < 100 && current.healthScorePercent >= 60"
            [class.bad]="current.healthScorePercent < 60"
          >
            جاهزية البيانات: {{ current.healthScorePercent }}%
          </span>
          <span class="sa-slug-pill" dir="ltr">slug: {{ current.companySlug }}</span>
        }
      </div>

      <div class="sa-company-bar-actions">
        <a routerLink="/erp/onboarding-wizard" class="sa-btn-accent">
          + تأسيس شركة جديدة (المعالج الشامل)
        </a>
      </div>
    </div>
  `,
  styles: [`
    .sa-company-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.2);
      margin-bottom: 18px;
    }
    .sa-company-bar-right {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .sa-bar-label {
      font-weight: 700;
      font-size: 0.9rem;
      color: var(--text-primary, #f8fafc);
    }
    .sa-company-select {
      min-width: 290px;
      padding: 8px 12px;
      border-radius: 10px;
      background: rgba(30, 41, 59, 0.95);
      color: #f8fafc;
      border: 1px solid rgba(99, 102, 241, 0.45);
      font-size: 0.9rem;
      font-weight: 600;
      outline: none;
    }
    .sa-health-pill {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .sa-health-pill.good {
      background: rgba(16, 185, 129, 0.18);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.35);
    }
    .sa-health-pill.warn {
      background: rgba(245, 158, 11, 0.18);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.35);
    }
    .sa-health-pill.bad {
      background: rgba(239, 68, 68, 0.18);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.35);
    }
    .sa-slug-pill {
      font-family: monospace;
      font-size: 0.78rem;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.06);
      color: #94a3b8;
    }
    .sa-btn-accent {
      text-decoration: none;
      background: linear-gradient(135deg, #6366f1, #4f46e5);
      color: #fff;
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 0.84rem;
      font-weight: 700;
      transition: opacity 0.2s;
    }
    .sa-btn-accent:hover {
      opacity: 0.92;
    }
  `]
})
export class SaCompanySelectorBarComponent implements OnInit {
  readonly sa = inject(SuperAdminService);
  companyChanged = output<string>();

  ngOnInit(): void {
    if (this.sa.companies().length === 0) {
      this.sa.loadCompanies().subscribe({
        next: () => {
          if (this.sa.selectedCompanyId()) {
            this.companyChanged.emit(this.sa.selectedCompanyId());
          }
        }
      });
    }
  }

  onCompanySwitch(companyId: string): void {
    this.sa.selectCompany(companyId);
    this.companyChanged.emit(companyId);
  }
}
