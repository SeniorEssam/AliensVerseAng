import { Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import {
  BadgeComponent,
  ButtonComponent,
  CardComponent,
  CommandPaletteComponent,
  DatePickerComponent,
  DateRangeValue,
  DrawerComponent,
  EmptyStateComponent,
  ErpValidators,
  FieldInfoComponent,
  FileUploadComponent,
  InputComponent,
  LocaleDatePipe,
  LocaleNumberPipe,
  ModalComponent,
  MultiSelectComponent,
  SelectComponent,
  SelectOption,
  SkeletonComponent,
  TableComponent,
  ToggleComponent,
  UnsavedChangesService,
  WorkspaceBranchOption,
  WorkspaceLanguageOption,
  WorkspaceStoreOption,
  WorkspaceSwitcherModalComponent,
  compareLocaleSmart,
  resolveErpErrorMessage,
} from '../../index';

const ALL_COMPONENTS = [
  { name: 'ButtonComponent', type: ButtonComponent },
  { name: 'InputComponent', type: InputComponent },
  { name: 'SelectComponent', type: SelectComponent },
  { name: 'MultiSelectComponent', type: MultiSelectComponent },
  { name: 'ToggleComponent', type: ToggleComponent },
  { name: 'DatePickerComponent', type: DatePickerComponent },
  { name: 'FileUploadComponent', type: FileUploadComponent },
  { name: 'CardComponent', type: CardComponent },
  { name: 'BadgeComponent', type: BadgeComponent },
  { name: 'FieldInfoComponent', type: FieldInfoComponent },
  { name: 'EmptyStateComponent', type: EmptyStateComponent },
  { name: 'SkeletonComponent', type: SkeletonComponent },
  { name: 'ModalComponent', type: ModalComponent },
  { name: 'DrawerComponent', type: DrawerComponent },
  { name: 'TableComponent', type: TableComponent },
  { name: 'CommandPaletteComponent', type: CommandPaletteComponent },
  { name: 'WorkspaceSwitcherModalComponent', type: WorkspaceSwitcherModalComponent },
] as const;

describe('ESS-9 Shared UI Kit', () => {
  describe('Browser & SSR (PLATFORM_ID = server) Instantiation', () => {
    for (const platform of ['browser', 'server'] as const) {
      describe(`platform: ${platform}`, () => {
        for (const entry of ALL_COMPONENTS) {
          it(`instantiates ${entry.name} cleanly under ${platform}`, async () => {
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
              imports: [entry.type],
              providers: [
                provideZonelessChangeDetection(),
                { provide: PLATFORM_ID, useValue: platform },
              ],
            }).compileComponents();

            const fixture = TestBed.createComponent(entry.type as never);
            if (entry.type === EmptyStateComponent) {
              fixture.componentRef.setInput('title', 'No records found');
            }
            fixture.detectChanges();
            expect(fixture.componentInstance).toBeTruthy();
            fixture.destroy();
          });
        }
      });
    }
  });

  describe('Zoneless Reactive Forms CVA (InputComponent & SelectComponent)', () => {
    @Component({
      standalone: true,
      imports: [ReactiveFormsModule, InputComponent, SelectComponent],
      template: `
        <form [formGroup]="form">
          <ui-input formControlName="name" label="Name" />
          <ui-select formControlName="branch" label="Branch" [options]="options" />
        </form>
      `,
    })
    class CvaHostComponent {
      readonly options: SelectOption<string>[] = [
        { value: 'b1', label: 'Cairo HQ' },
        { value: 'b2', label: 'Alexandria' },
      ];
      readonly form = new FormGroup({
        name: new FormControl('', { validators: [Validators.required] }),
        branch: new FormControl<string | null>(null, { validators: [Validators.required] }),
      });
    }

    it('sets isInvalid() to true on InputComponent and SelectComponent when form.markAllAsTouched() is called', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [CvaHostComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(CvaHostComponent);
      fixture.detectChanges();

      const inputCmp = fixture.debugElement.query(By.directive(InputComponent))
        .componentInstance as InputComponent;
      const selectCmp = fixture.debugElement.query(By.directive(SelectComponent))
        .componentInstance as SelectComponent<string>;

      expect(inputCmp.isInvalid()).toBe(false);
      expect(selectCmp.isInvalid()).toBe(false);

      fixture.componentInstance.form.markAllAsTouched();
      fixture.detectChanges();

      expect(inputCmp.isInvalid()).toBe(true);
      expect(selectCmp.isInvalid()).toBe(true);

      fixture.componentInstance.form.setValue({ name: 'Essam', branch: 'b1' });
      fixture.detectChanges();

      expect(inputCmp.isInvalid()).toBe(false);
      expect(selectCmp.isInvalid()).toBe(false);
      expect(inputCmp.value()).toBe('Essam');
      expect(selectCmp.value()).toBe('b1');
    });
  });

  describe('Standalone [(value)] model() bindings', () => {
    @Component({
      standalone: true,
      imports: [InputComponent, SelectComponent, DatePickerComponent, ToggleComponent],
      template: `
        <ui-input [(value)]="textVal" />
        <ui-select [(value)]="selectVal" [options]="options" />
        <ui-date-picker [(value)]="dateVal" />
        <ui-toggle [(value)]="toggleVal" />
      `,
    })
    class StandaloneHostComponent {
      readonly options: SelectOption<string>[] = [
        { value: 'a', label: 'Alpha' },
        { value: 'b', label: 'Beta' },
      ];
      readonly textVal = signal<string | null>('init');
      readonly selectVal = signal<string | null>('a');
      readonly dateVal = signal<string | null>('2026-01-15');
      readonly toggleVal = signal<boolean>(false);
    }

    it('synchronizes two-way [(value)] across Input, Select, DatePicker, and Toggle', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [StandaloneHostComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(StandaloneHostComponent);
      fixture.detectChanges();

      const host = fixture.componentInstance;
      const inputEl = fixture.debugElement.query(By.css('ui-input input')).nativeElement as HTMLInputElement;
      inputEl.value = 'updated';
      inputEl.dispatchEvent(new Event('input'));
      expect(host.textVal()).toBe('updated');

      const dateEl = fixture.debugElement.query(By.css('ui-date-picker input')).nativeElement as HTMLInputElement;
      dateEl.value = '20/05/2026';
      dateEl.dispatchEvent(new Event('input'));
      dateEl.dispatchEvent(new Event('blur'));
      expect(host.dateVal()).toBe('2026-05-20');

      const toggleEl = fixture.debugElement.query(By.css('ui-toggle input')).nativeElement as HTMLInputElement;
      toggleEl.checked = true;
      toggleEl.dispatchEvent(new Event('change'));
      expect(host.toggleVal()).toBe(true);

      const selectCmp = fixture.debugElement.query(By.directive(SelectComponent))
        .componentInstance as SelectComponent<string>;
      selectCmp.value.set('b');
      expect(host.selectVal()).toBe('b');
    });
  });

  describe('InputComponent Eastern Arabic numeral normalization', () => {
    it('normalizes ٠١٢٣ to 0123 for type="tel"', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [InputComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(InputComponent);
      fixture.componentRef.setInput('type', 'tel');
      fixture.detectChanges();

      const inputEl = fixture.debugElement.query(By.css('input')).nativeElement as HTMLInputElement;
      inputEl.value = '+٢٠١١٠١٢٣';
      inputEl.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(fixture.componentInstance.value()).toBe('+20110123');
      expect(inputEl.value).toBe('+20110123');
    });
  });

  describe('WorkspaceSwitcherModalComponent cascade & rollback', () => {
    const branches: WorkspaceBranchOption[] = [
      { id: 'b-cairo', name: 'Cairo HQ' },
      { id: 'b-alex', name: 'Alexandria' },
    ];
    const stores: WorkspaceStoreOption[] = [
      { id: 's-cairo-1', name: 'Cairo Main Store', branchId: 'b-cairo' },
      { id: 's-alex-1', name: 'Alex Port Store', branchId: 'b-alex' },
      { id: 's-alex-2', name: 'Alex Mall Store', branchId: 'b-alex' },
    ];
    const languages: WorkspaceLanguageOption[] = [
      { id: 'l-en', name: 'English', code: 'en-US' },
      { id: 'l-ar', name: 'العربية', code: 'ar-EG' },
    ];

    it('cascades Branch -> Store and rolls back drafts on Cancel', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [WorkspaceSwitcherModalComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(WorkspaceSwitcherModalComponent);
      const cmp = fixture.componentInstance;

      fixture.componentRef.setInput('branches', branches);
      fixture.componentRef.setInput('stores', stores);
      fixture.componentRef.setInput('languages', languages);
      fixture.componentRef.setInput('selectedBranchId', 'b-cairo');
      fixture.componentRef.setInput('selectedStoreId', 's-cairo-1');
      fixture.componentRef.setInput('selectedLanguageId', 'l-en');
      fixture.componentRef.setInput('open', true);
      fixture.detectChanges();

      expect(cmp.draftBranchId()).toBe('b-cairo');
      expect(cmp.draftStoreId()).toBe('s-cairo-1');
      expect(cmp.canSubmit()).toBe(false);

      // Cascade branch change -> auto-selects first Alexandria store
      cmp.onBranchChange('b-alex');
      fixture.detectChanges();
      expect(cmp.filteredStores().map((s) => s.id)).toEqual(['s-alex-1', 's-alex-2']);
      expect(cmp.draftStoreId()).toBe('s-alex-1');
      expect(cmp.canSubmit()).toBe(true);

      // Cancel rolls back drafts cleanly with zero apply emissions
      let appliedCount = 0;
      let closedCount = 0;
      cmp.apply.subscribe(() => appliedCount++);
      cmp.closed.subscribe(() => closedCount++);

      cmp.onCancel();
      fixture.detectChanges();

      expect(appliedCount).toBe(0);
      expect(closedCount).toBe(1);
      expect(cmp.draftBranchId()).toBe('b-cairo');
      expect(cmp.draftStoreId()).toBe('s-cairo-1');
      expect(cmp.draftLanguageId()).toBe('l-en');
    });
  });

  describe('LocaleNumberPipe', () => {
    it('formats 1428500 with Eastern Arabic digits for ar-EG and Western digits for en-US', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideZonelessChangeDetection()],
      });

      const pipe = TestBed.runInInjectionContext(() => new LocaleNumberPipe());
      expect(pipe.transform(1428500, 'decimal', 'en-US')).toBe('1,428,500');
      expect(pipe.transform(1428500, 'decimal', 'ar-EG')).toBe('١٬٤٢٨٬٥٠٠');
      expect(pipe.transform(null, 'decimal', 'en-US')).toBe('');
    });
  });

  describe('UnsavedChangesService', () => {
    it('tracks markDirty, markClean, and clearAll signals accurately', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideZonelessChangeDetection()],
      });

      const service = TestBed.inject(UnsavedChangesService);
      expect(service.hasUnsavedChanges()).toBe(false);
      expect(service.dirtyCount()).toBe(0);

      service.markDirty('invoice-form');
      expect(service.hasUnsavedChanges()).toBe(true);
      expect(service.dirtyCount()).toBe(1);
      expect(service.isDirty('invoice-form')).toBe(true);

      service.markDirty('customer-form');
      expect(service.dirtyCount()).toBe(2);

      service.markClean('invoice-form');
      expect(service.hasUnsavedChanges()).toBe(true);
      expect(service.dirtyCount()).toBe(1);

      service.clearAll();
      expect(service.hasUnsavedChanges()).toBe(false);
      expect(service.dirtyCount()).toBe(0);
    });
  });

  describe('TableComponent pagination rows-per-page & Arabic digits', () => {
    it('emits pageSizeChange and renders Eastern Arabic digits when locale is ar-EG', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [TableComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(TableComponent);
      fixture.componentRef.setInput('columns', [{ key: 'id', label: 'ID' }]);
      fixture.componentRef.setInput('rows', [{ id: '1' }, { id: '2' }, { id: '3' }]);
      fixture.componentRef.setInput('page', 1);
      fixture.componentRef.setInput('pageSize', 3);
      fixture.componentRef.setInput('pageSizeOptions', [3, 5, 10]);
      fixture.componentRef.setInput('totalItems', 8);
      fixture.componentRef.setInput('locale', 'ar-EG');
      fixture.detectChanges();

      const pageInfo = fixture.debugElement.query(By.css('.ui-table__page-info')).nativeElement as HTMLElement;
      const pageNum = fixture.debugElement.query(By.css('.ui-table__page-num')).nativeElement as HTMLElement;
      const sizeLabel = fixture.debugElement.query(By.css('.ui-table__size-label')).nativeElement as HTMLElement;

      expect(pageInfo.textContent?.trim()).toBe('١–٣ / ٨');
      expect(pageNum.textContent?.trim()).toBe('١ / ٣');
      expect(sizeLabel.textContent?.trim()).toBe('عدد الصفوف:');

      let emittedSize: number | null = null;
      fixture.componentInstance.pageSizeChange.subscribe((s) => (emittedSize = s));

      const selectEl = fixture.debugElement.query(By.css('.ui-table__size-select')).nativeElement as HTMLSelectElement;
      selectEl.value = '5';
      selectEl.dispatchEvent(new Event('change'));

      expect(emittedSize).toBe(5);
    });
  });

  describe('DatePickerComponent v2 (Custom Popover, Direct Typing, Modes)', () => {
    it('supports direct Arabic keyboard typing (٢٠/٠٥/٢٠٢٠ -> ISO 2020-05-20) and rejects invalid dates (31/02/2026)', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [DatePickerComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(DatePickerComponent);
      fixture.componentRef.setInput('locale', 'ar-EG');
      fixture.componentRef.setInput('mode', 'date');
      fixture.detectChanges();

      const inputEl = fixture.debugElement.query(By.css('input[type="text"]')).nativeElement as HTMLInputElement;
      inputEl.value = '٢٠/٠٥/٢٠٢٠';
      inputEl.dispatchEvent(new Event('input'));
      inputEl.dispatchEvent(new Event('blur'));
      fixture.detectChanges();

      expect(fixture.componentInstance.value()).toBe('2020-05-20');
      expect(inputEl.value).toBe('٢٠\u200F/\u200F٠٥\u200F/\u200F٢٠٢٠');

      // Invalid calendar date 31/02/2026 shows localized error and does not overwrite valid ISO
      inputEl.value = '31/02/2026';
      inputEl.dispatchEvent(new Event('input'));
      inputEl.dispatchEvent(new Event('blur'));
      fixture.detectChanges();

      const alertEl = fixture.debugElement.query(By.css('[role="alert"]'))?.nativeElement as HTMLElement | undefined;
      expect(alertEl?.textContent).toContain('التاريخ غير صالح');
    });

    it('opens and closes custom popover via trigger button and supports datetime & time modes', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [DatePickerComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(DatePickerComponent);
      fixture.componentRef.setInput('mode', 'datetime');
      fixture.componentRef.setInput('locale', 'en-US');
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.ui-date__popover'))).toBeNull();

      const triggerBtn = fixture.debugElement.query(By.css('.ui-date__trigger')).nativeElement as HTMLButtonElement;
      triggerBtn.click();
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.ui-date__popover'))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('.ui-date__time-section'))).not.toBeNull();

      // Pressing Escape on document closes the popover
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('.ui-date__popover'))).toBeNull();

      // Time mode direct input (supports both 12-hour AM/PM | ص/م and 24-hour -> ISO 24h)
      fixture.componentRef.setInput('mode', 'time');
      fixture.componentRef.setInput('locale', 'ar-EG');
      fixture.detectChanges();
      const inputEl = fixture.debugElement.query(By.css('input[type="text"]')).nativeElement as HTMLInputElement;
      inputEl.value = '٠٢:٣٠ م';
      inputEl.dispatchEvent(new Event('input'));
      inputEl.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toBe('14:30');
      expect(inputEl.value).toBe('٠٢:٣٠ م');

      inputEl.value = '١٢:٠٠ ص';
      inputEl.dispatchEvent(new Event('input'));
      inputEl.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toBe('00:00');

      // Also still tolerates 24-hour typed input
      inputEl.value = '14:30';
      inputEl.dispatchEvent(new Event('input'));
      inputEl.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toBe('14:30');
    });
  });

  describe('LocaleDatePipe', () => {
    it('formats date, 12h datetime, 12h time (AM/PM & ص/م), and medium in en-US and ar-EG without timezone shift', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideZonelessChangeDetection()],
      });

      const pipe = TestBed.runInInjectionContext(() => new LocaleDatePipe());
      expect(pipe.transform('2026-04-02', 'date', 'en-US')).toBe('02/04/2026');
      expect(pipe.transform('2026-04-02', 'date', 'ar-EG')).toBe('٠٢\u200F/\u200F٠٤\u200F/\u200F٢٠٢٦');
      expect(pipe.transform('2026-04-02T14:30', 'datetime', 'en-US')).toBe('02/04/2026 · 02:30 PM');
      expect(pipe.transform('2026-04-02T14:30', 'datetime', 'ar-EG')).toBe(
        '٠٢\u200F/\u200F٠٤\u200F/\u200F٢٠٢٦ · ٠٢:٣٠ م',
      );
      expect(pipe.transform('14:30', 'time', 'en-US')).toBe('02:30 PM');
      expect(pipe.transform('14:30', 'time', 'ar-EG')).toBe('٠٢:٣٠ م');
      expect(pipe.transform('00:00', 'time', 'en-US')).toBe('12:00 AM');
      expect(pipe.transform('00:00', 'time', 'ar-EG')).toBe('١٢:٠٠ ص');
      expect(pipe.transform('2026-04-02', 'medium', 'en-US')).toBe('02 Apr 2026');
      expect(pipe.transform('2026-04-02', 'medium', 'ar-EG')).toBe('٢ أبريل ٢٠٢٦');
    });
  });

  describe('ErpValidators & resolveErpErrorMessage', () => {
    it('validates number rules, email, and phone with localized EN/AR messages', () => {
      const amountCtrl = new FormControl('0', [
        ErpValidators.number({ allowZero: false, allowNegative: false, maxDecimals: 2 }),
      ]);
      expect(amountCtrl.errors).toEqual({ erpZeroNotAllowed: true });
      expect(resolveErpErrorMessage(amountCtrl.errors, 'en-US')).toContain('zero');
      expect(resolveErpErrorMessage(amountCtrl.errors, 'ar-EG')).toContain('صفر');

      amountCtrl.setValue('-10');
      expect(amountCtrl.errors).toEqual({ erpNegativeNotAllowed: true });
      expect(resolveErpErrorMessage(amountCtrl.errors, 'ar-EG')).toContain('السالبة');

      amountCtrl.setValue('12.345');
      expect(amountCtrl.errors).toEqual({ erpMaxDecimals: { max: 2 } });

      const qtyCtrl = new FormControl('1234', [
        ErpValidators.number({ allowDecimal: false, maxDigits: 3 }),
      ]);
      expect(qtyCtrl.errors).toEqual({ erpMaxDigits: { max: 3 } });

      const emailCtrl = new FormControl('invalid-email', [ErpValidators.email()]);
      expect(emailCtrl.errors).toEqual({ erpEmail: true });
      expect(resolveErpErrorMessage(emailCtrl.errors, 'ar-EG')).toContain('بريد إلكتروني');

      const phoneCtrl = new FormControl('123', [ErpValidators.phone()]);
      expect(phoneCtrl.errors).toEqual({ erpPhone: true });
      phoneCtrl.setValue('٠١٠١٢٣٤٥٦٧٨');
      expect(phoneCtrl.errors).toBeNull();
    });
  });

  describe('FileUploadComponent 6 MB oversize PDF rejection', () => {
    it('rejects a 6 MB PDF when maxSizeMb is 5, emits validationError, and renders Arabic role="alert"', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [FileUploadComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(FileUploadComponent);
      fixture.componentRef.setInput('accept', 'image/*,.pdf');
      fixture.componentRef.setInput('maxSizeMb', 5);
      fixture.componentRef.setInput('locale', 'ar-EG');
      fixture.detectChanges();

      const emittedErrors: string[] = [];
      fixture.componentInstance.validationError.subscribe((msg) => emittedErrors.push(msg));

      const oversizePdf = new File(
        [new Uint8Array(6 * 1024 * 1024)],
        'oversize-invoice.pdf',
        { type: 'application/pdf' },
      );

      const inputEl = fixture.debugElement.query(By.css('input[type="file"]')).nativeElement as HTMLInputElement;
      Object.defineProperty(inputEl, 'files', { value: [oversizePdf], configurable: true });
      inputEl.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(fixture.componentInstance.value()).toEqual([]);
      expect(emittedErrors.length).toBe(1);

      const alertEl = fixture.debugElement.query(By.css('[role="alert"]'))?.nativeElement as HTMLElement | undefined;
      expect(alertEl).toBeTruthy();
      expect(alertEl?.textContent).toContain('٥');
      expect(alertEl?.textContent).toContain('ميجابايت');
    });
  });

  describe('compareLocaleSmart 3-bucket sorting', () => {
    it('sorts Arabic-first in ar-EG and Latin-first in en-US deterministically', () => {
      const mixed = ['Zebra', 'أحمد', '100', 'Alpha', 'باسم'];
      const arSorted = [...mixed].sort((a, b) => compareLocaleSmart(a, b, 'ar-EG'));
      expect(arSorted).toEqual(['أحمد', 'باسم', 'Alpha', 'Zebra', '100']);

      const enSorted = [...mixed].sort((a, b) => compareLocaleSmart(a, b, 'en-US'));
      expect(enSorted).toEqual(['Alpha', 'Zebra', 'أحمد', 'باسم', '100']);
    });
  });

  describe('MultiSelectComponent enterprise features (maxSelections, showSelectAll, +N overflow)', () => {
    const opts: SelectOption<string>[] = [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
      { value: 'c', label: 'Gamma' },
      { value: 'd', label: 'Delta' },
      { value: 'e', label: 'Epsilon' },
    ];

    it('hides Select All when showSelectAll=false and enforces maxSelections=3', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [MultiSelectComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(MultiSelectComponent);
      fixture.componentRef.setInput('options', opts);
      fixture.componentRef.setInput('showSelectAll', false);
      fixture.componentRef.setInput('maxSelections', 3);
      fixture.componentRef.setInput('value', ['a', 'b', 'c']);
      fixture.detectChanges();

      const trigger = fixture.debugElement.query(By.css('.ui-ms__trigger')).nativeElement as HTMLElement;
      trigger.click();
      fixture.detectChanges();

      // Select all button should not be present
      const footerBtns = fixture.debugElement.queryAll(By.css('.ui-ms__footer-btn'));
      expect(footerBtns.length).toBe(1); // Only Clear button

      // Limit banner should be shown
      expect(fixture.debugElement.query(By.css('.ui-ms__limit-banner'))).not.toBeNull();

      // Unchecked options are disabled; clicking one does not exceed 3
      const disabledOpts = fixture.debugElement.queryAll(By.css('.ui-ms__option--disabled'));
      expect(disabledOpts.length).toBe(2);
      (disabledOpts[0].nativeElement as HTMLElement).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.value().length).toBe(3);
    });

    it('opens +N overflow popover on click, removes individual item, and clears all', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [MultiSelectComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(MultiSelectComponent);
      fixture.componentRef.setInput('options', opts);
      fixture.componentRef.setInput('maxVisibleChips', 2);
      fixture.componentRef.setInput('value', ['a', 'b', 'c', 'd']);
      fixture.detectChanges();

      const overflowBtn = fixture.debugElement.query(By.css('.ui-ms__chip--overflow')).nativeElement as HTMLButtonElement;
      expect(overflowBtn.textContent?.trim()).toBe('+2');

      overflowBtn.click();
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.ui-ms__overflow-popover'))).not.toBeNull();
      const removeBtns = fixture.debugElement.queryAll(By.css('.ui-ms__overflow-remove'));
      expect(removeBtns.length).toBe(4);

      (removeBtns[0].nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.value().length).toBe(3);

      const clearAllBtn = fixture.debugElement.query(By.css('.ui-ms__overflow-clear')).nativeElement as HTMLButtonElement;
      clearAllBtn.click();
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toEqual([]);
      expect(fixture.debugElement.query(By.css('.ui-ms__overflow-popover'))).toBeNull();
    });
  });

  describe('DatePickerComponent range & multiple selection modes', () => {
    it('handles range selection auto-swap and disables Fridays (disabledDaysOfWeek=[5])', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [DatePickerComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(DatePickerComponent);
      fixture.componentRef.setInput('selectionMode', 'range');
      fixture.componentRef.setInput('disabledDaysOfWeek', [5]); // Fridays
      fixture.componentRef.setInput('value', { start: '2026-04-02', end: null } as DateRangeValue);
      fixture.detectChanges();

      const triggerBtn = fixture.debugElement.query(By.css('.ui-date__trigger')).nativeElement as HTMLButtonElement;
      triggerBtn.click();
      fixture.detectChanges();

      // 2026-04-03 is Friday -> should be disabled
      const dayButtons = fixture.debugElement.queryAll(By.css('.ui-date__day'));
      const apr3 = dayButtons.find(
        (d) =>
          (d.nativeElement as HTMLButtonElement).textContent?.trim() === '3' &&
          !(d.nativeElement as HTMLButtonElement).classList.contains('ui-date__day--outside'),
      );
      expect((apr3?.nativeElement as HTMLButtonElement).disabled).toBe(true);

      // Click Apr 10 (wait: Apr 10 is Friday; click Apr 9 Thursday, then Apr 1 Wednesday -> auto-swaps!)
      const apr1 = dayButtons.find(
        (d) =>
          (d.nativeElement as HTMLButtonElement).textContent?.trim() === '1' &&
          !(d.nativeElement as HTMLButtonElement).classList.contains('ui-date__day--outside'),
      );
      (apr1?.nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(fixture.componentInstance.value()).toEqual({ start: '2026-04-01', end: '2026-04-02' });
    });

    it('supports multiple selection sorted array and +N overflow box remove & Clear All', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [DatePickerComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(DatePickerComponent);
      fixture.componentRef.setInput('selectionMode', 'multiple');
      fixture.componentRef.setInput('maxVisibleChips', 2);
      fixture.componentRef.setInput('value', ['2026-04-14', '2026-04-02', '2026-04-09', '2026-04-05']);
      fixture.detectChanges();

      const overflowPill = fixture.debugElement.query(By.css('.ui-date__overflow-pill')).nativeElement as HTMLButtonElement;
      expect(overflowPill.textContent?.trim()).toBe('+2');

      overflowPill.click();
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.ui-date__overflow-box'))).not.toBeNull();
      const removeBtns = fixture.debugElement.queryAll(By.css('.ui-date__overflow-remove'));
      expect(removeBtns.length).toBe(4);

      (removeBtns[0].nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toEqual(['2026-04-05', '2026-04-09', '2026-04-14']);

      const clearBtn = fixture.debugElement.query(By.css('.ui-date__overflow-clear')).nativeElement as HTMLButtonElement;
      clearBtn.click();
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toEqual([]);
    });
  });

  describe('TableComponent defaultSort="auto" & Arabic-first client sort', () => {
    it('auto-sorts by first sortable column using compareLocaleSmart', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [TableComponent],
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();

      const fixture = TestBed.createComponent(TableComponent);
      fixture.componentRef.setInput('columns', [
        { key: 'name', label: 'Name', sortable: true },
      ]);
      fixture.componentRef.setInput('rows', [
        { id: '1', name: 'Zebra' },
        { id: '2', name: 'باسم' },
        { id: '3', name: 'أحمد' },
        { id: '4', name: 'Alpha' },
      ]);
      fixture.componentRef.setInput('defaultSort', 'auto');
      fixture.componentRef.setInput('locale', 'ar-EG');
      fixture.detectChanges();

      const cells = fixture.debugElement
        .queryAll(By.css('tbody td'))
        .map((td) => (td.nativeElement as HTMLElement).textContent?.trim());
      expect(cells).toEqual(['أحمد', 'باسم', 'Alpha', 'Zebra']);
    });
  });
});
