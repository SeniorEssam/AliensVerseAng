import { Component, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SuperAdminService } from '../../services/super-admin.service';

@Component({
  selector: 'av-sa-hint-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Global Toast Notifications -->
    @if (sa.toasts().length > 0) {
      <div class="sa-toast-stack" dir="rtl">
        @for (t of sa.toasts(); track t.id) {
          <div class="sa-toast" [attr.data-type]="t.type" (click)="sa.dismissToast(t.id)">
            <span class="sa-toast-dot"></span>
            <span class="sa-toast-text">{{ t.text }}</span>
            <button type="button" class="sa-toast-close">×</button>
          </div>
        }
      </div>
    }

    <!-- Contextual Guide & Database Impact Banner -->
    <div class="sa-guide-card" dir="rtl" [class.collapsed]="collapsed()">
      <div class="sa-guide-header" (click)="toggle()">
        <div class="sa-guide-title-wrap">
          <span class="sa-guide-badge">دليل السوبر أدمن الذكي</span>
          <h3 class="sa-guide-title">{{ title() }}</h3>
        </div>
        <div class="sa-guide-meta">
          @if (dbTables().length > 0) {
            <div class="sa-db-pills">
              @for (tbl of dbTables(); track tbl) {
                <span class="sa-db-pill" title="الجدول المتأثر في قاعدة البيانات">{{ tbl }}</span>
              }
            </div>
          }
          <button type="button" class="sa-guide-toggle-btn">
            {{ collapsed() ? 'عرض الشرح والتلميحات ▼' : 'إخفاء الشرح ▲' }}
          </button>
        </div>
      </div>

      @if (!collapsed()) {
        <div class="sa-guide-body">
          <p class="sa-guide-summary">{{ summary() }}</p>
          @if (tips().length > 0) {
            <ul class="sa-guide-tips">
              @for (tip of tips(); track tip) {
                <li>{{ tip }}</li>
              }
            </ul>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .sa-toast-stack {
      position: fixed;
      bottom: 20px;
      left: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 420px;
    }
    .sa-toast {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      border-radius: 12px;
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.25);
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
      cursor: pointer;
      font-size: 0.9rem;
    }
    .sa-toast[data-type='success'] { border-right: 4px solid #10b981; }
    .sa-toast[data-type='error'] { border-right: 4px solid #ef4444; }
    .sa-toast[data-type='warning'] { border-right: 4px solid #f59e0b; }
    .sa-toast[data-type='info'] { border-right: 4px solid #3b82f6; }
    .sa-toast-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #10b981;
      flex-shrink: 0;
    }
    .sa-toast[data-type='error'] .sa-toast-dot { background: #ef4444; }
    .sa-toast[data-type='warning'] .sa-toast-dot { background: #f59e0b; }
    .sa-toast[data-type='info'] .sa-toast-dot { background: #3b82f6; }
    .sa-toast-text { flex: 1; line-height: 1.45; }
    .sa-toast-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 1.1rem;
      cursor: pointer;
    }

    .sa-guide-card {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(16, 185, 129, 0.06) 100%);
      border: 1px solid rgba(99, 102, 241, 0.28);
      border-radius: 14px;
      padding: 14px 18px;
      margin-bottom: 20px;
      transition: all 0.2s ease;
    }
    .sa-guide-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      cursor: pointer;
    }
    .sa-guide-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .sa-guide-badge {
      background: rgba(99, 102, 241, 0.2);
      color: #818cf8;
      border: 1px solid rgba(99, 102, 241, 0.35);
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
    }
    .sa-guide-title {
      margin: 0;
      font-size: 1.02rem;
      font-weight: 700;
      color: var(--text-primary, #f1f5f9);
    }
    .sa-guide-meta {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .sa-db-pills {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .sa-db-pill {
      font-family: monospace;
      font-size: 0.73rem;
      background: rgba(15, 23, 42, 0.65);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.3);
      padding: 2px 8px;
      border-radius: 6px;
      direction: ltr;
    }
    .sa-guide-toggle-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(148, 163, 184, 0.2);
      color: var(--text-secondary, #cbd5e1);
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 0.78rem;
      cursor: pointer;
    }
    .sa-guide-body {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px dashed rgba(148, 163, 184, 0.2);
    }
    .sa-guide-summary {
      margin: 0 0 8px 0;
      font-size: 0.9rem;
      line-height: 1.65;
      color: var(--text-secondary, #cbd5e1);
    }
    .sa-guide-tips {
      margin: 0;
      padding-right: 20px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 6px 18px;
      font-size: 0.84rem;
      color: var(--text-secondary, #94a3b8);
    }
    .sa-guide-tips li {
      line-height: 1.5;
    }
  `]
})
export class SaHintBannerComponent {
  readonly sa = inject(SuperAdminService);

  title = input.required<string>();
  summary = input.required<string>();
  tips = input<string[]>([]);
  dbTables = input<string[]>([]);
  initiallyCollapsed = input<boolean>(false);

  collapsed = signal<boolean>(false);

  ngOnInit(): void {
    this.collapsed.set(this.initiallyCollapsed());
  }

  toggle(): void {
    this.collapsed.update((v) => !v);
  }
}
