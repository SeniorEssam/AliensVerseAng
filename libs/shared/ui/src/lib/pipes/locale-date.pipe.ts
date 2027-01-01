import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';

export type LocaleDateFormat = 'date' | 'datetime' | 'time' | 'medium';
export type DatePickerMode = 'date' | 'datetime' | 'time';

export interface ParsedDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  hasDate: boolean;
  hasTime: boolean;
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const EN_MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

export function toEasternArabicDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => ARABIC_DIGITS[d.charCodeAt(0) - 48]);
}

export function toWesternDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function pad4(n: number): string {
  return String(n).padStart(4, '0');
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return isLeap ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

export function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 1 || year > 9999 || month < 1 || month > 12) {
    return false;
  }
  return day >= 1 && day <= daysInMonth(year, month);
}

export function isValidTime(hour: number, minute: number): boolean {
  return (
    Number.isInteger(hour) &&
    Number.isInteger(minute) &&
    hour >= 0 &&
    hour <= 23 &&
    minute >= 0 &&
    minute <= 59
  );
}

export function parseIsoParts(value: string | Date | null | undefined): ParsedDateParts | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return null;
    }
    return {
      year: value.getFullYear(),
      month: value.getMonth() + 1,
      day: value.getDate(),
      hour: value.getHours(),
      minute: value.getMinutes(),
      hasDate: true,
      hasTime: true,
    };
  }

  const trimmed = toWesternDigits(String(value)).trim();
  if (!trimmed) {
    return null;
  }

  // ISO datetime: YYYY-MM-DDTHH:mm(:ss)? or YYYY-MM-DD HH:mm(:ss)?
  const dtMatch = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/.exec(
    trimmed,
  );
  if (dtMatch) {
    const year = Number(dtMatch[1]);
    const month = Number(dtMatch[2]);
    const day = Number(dtMatch[3]);
    const hour = Number(dtMatch[4]);
    const minute = Number(dtMatch[5]);
    if (!isValidCalendarDate(year, month, day) || !isValidTime(hour, minute)) {
      return null;
    }
    return { year, month, day, hour, minute, hasDate: true, hasTime: true };
  }

  // ISO date: YYYY-MM-DD
  const dMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dMatch) {
    const year = Number(dMatch[1]);
    const month = Number(dMatch[2]);
    const day = Number(dMatch[3]);
    if (!isValidCalendarDate(year, month, day)) {
      return null;
    }
    return { year, month, day, hour: 0, minute: 0, hasDate: true, hasTime: false };
  }

  // ISO time: HH:mm(:ss)?
  const tMatch = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(trimmed);
  if (tMatch) {
    const hour = Number(tMatch[1]);
    const minute = Number(tMatch[2]);
    if (!isValidTime(hour, minute)) {
      return null;
    }
    return { year: 1970, month: 1, day: 1, hour, minute, hasDate: false, hasTime: true };
  }

  return null;
}

function format12HourTime(hour24: number, minute: number, isArabic: boolean): string {
  const isPm = hour24 >= 12;
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const timeCore = `${pad2(h12)}:${pad2(minute)}`;
  const period = isArabic ? (isPm ? 'م' : 'ص') : isPm ? 'PM' : 'AM';
  return `${isArabic ? toEasternArabicDigits(timeCore) : timeCore} ${period}`;
}

function parseTimeWithOptionalMeridiem(
  hourRaw: number,
  minuteRaw: number,
  meridiemRaw?: string,
): { hour: number; minute: number } | null {
  if (!Number.isInteger(hourRaw) || !Number.isInteger(minuteRaw) || minuteRaw < 0 || minuteRaw > 59) {
    return null;
  }
  if (meridiemRaw) {
    if (hourRaw < 1 || hourRaw > 12) return null;
    const norm = meridiemRaw.trim().toLowerCase();
    const isPm = norm === 'pm' || norm === 'م';
    const isAm = norm === 'am' || norm === 'ص';
    if (!isPm && !isAm) return null;
    const hour24 = isPm ? (hourRaw === 12 ? 12 : hourRaw + 12) : hourRaw === 12 ? 0 : hourRaw;
    return { hour: hour24, minute: minuteRaw };
  }
  if (!isValidTime(hourRaw, minuteRaw)) return null;
  return { hour: hourRaw, minute: minuteRaw };
}

export function formatIsoForDisplay(
  value: string | Date | null | undefined,
  format: LocaleDateFormat = 'date',
  locale = 'en-US',
): string {
  const parts = parseIsoParts(value);
  if (!parts) {
    return '';
  }

  const isArabic = locale.toLowerCase().startsWith('ar');

  if (format === 'time') {
    if (!parts.hasTime) return '';
    return format12HourTime(parts.hour, parts.minute, isArabic);
  }

  if (!parts.hasDate) {
    return '';
  }

  if (format === 'medium') {
    if (isArabic) {
      const monthName = AR_MONTHS[parts.month - 1];
      return `${toEasternArabicDigits(parts.day)} ${monthName} ${toEasternArabicDigits(parts.year)}`;
    }
    const monthName = EN_MONTHS_SHORT[parts.month - 1];
    return `${pad2(parts.day)} ${monthName} ${pad4(parts.year)}`;
  }

  const dateStr = isArabic
    ? `${toEasternArabicDigits(pad2(parts.day))}\u200F/\u200F${toEasternArabicDigits(pad2(parts.month))}\u200F/\u200F${toEasternArabicDigits(pad4(parts.year))}`
    : `${pad2(parts.day)}/${pad2(parts.month)}/${pad4(parts.year)}`;
  if (format === 'datetime') {
    const timeStr = format12HourTime(parts.hour, parts.minute, isArabic);
    return `${dateStr} · ${timeStr}`;
  }

  return dateStr;
}

export function parseDisplayToIso(
  raw: string,
  mode: DatePickerMode,
): { iso: string | null; valid: boolean } {
  const cleaned = raw.replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '');
  const normalized = toWesternDigits(cleaned).trim();
  if (!normalized) {
    return { iso: null, valid: true };
  }

  if (mode === 'time') {
    const m = /^(\d{1,2}):(\d{2})(?:\s*(am|pm|ص|م))?$/i.exec(normalized);
    if (!m) return { iso: null, valid: false };
    const parsedTime = parseTimeWithOptionalMeridiem(Number(m[1]), Number(m[2]), m[3]);
    if (!parsedTime) return { iso: null, valid: false };
    return { iso: `${pad2(parsedTime.hour)}:${pad2(parsedTime.minute)}`, valid: true };
  }

  if (mode === 'date') {
    // Support dd/MM/yyyy or d/M/yyyy or dd-MM-yyyy
    const dmy = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(normalized);
    if (dmy) {
      const day = Number(dmy[1]);
      const month = Number(dmy[2]);
      const year = Number(dmy[3]);
      if (!isValidCalendarDate(year, month, day)) return { iso: null, valid: false };
      return { iso: `${pad4(year)}-${pad2(month)}-${pad2(day)}`, valid: true };
    }
    // Also tolerate ISO paste: YYYY-MM-DD
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);
    if (isoMatch) {
      const year = Number(isoMatch[1]);
      const month = Number(isoMatch[2]);
      const day = Number(isoMatch[3]);
      if (!isValidCalendarDate(year, month, day)) return { iso: null, valid: false };
      return { iso: `${pad4(year)}-${pad2(month)}-${pad2(day)}`, valid: true };
    }
    return { iso: null, valid: false };
  }

  // datetime: dd/MM/yyyy · hh:mm AM/PM|ص/م | dd/MM/yyyy HH:mm | YYYY-MM-DDTHH:mm
  const dmyTime =
    /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*(?:·|,|T|\s)\s*(\d{1,2}):(\d{2})(?:\s*(am|pm|ص|م))?$/i.exec(
      normalized,
    );
  if (dmyTime) {
    const day = Number(dmyTime[1]);
    const month = Number(dmyTime[2]);
    const year = Number(dmyTime[3]);
    const parsedTime = parseTimeWithOptionalMeridiem(Number(dmyTime[4]), Number(dmyTime[5]), dmyTime[6]);
    if (!isValidCalendarDate(year, month, day) || !parsedTime) {
      return { iso: null, valid: false };
    }
    return {
      iso: `${pad4(year)}-${pad2(month)}-${pad2(day)}T${pad2(parsedTime.hour)}:${pad2(parsedTime.minute)}`,
      valid: true,
    };
  }

  const isoTime = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})(?:\s*(am|pm|ص|م))?$/i.exec(
    normalized,
  );
  if (isoTime) {
    const year = Number(isoTime[1]);
    const month = Number(isoTime[2]);
    const day = Number(isoTime[3]);
    const parsedTime = parseTimeWithOptionalMeridiem(Number(isoTime[4]), Number(isoTime[5]), isoTime[6]);
    if (!isValidCalendarDate(year, month, day) || !parsedTime) {
      return { iso: null, valid: false };
    }
    return {
      iso: `${pad4(year)}-${pad2(month)}-${pad2(day)}T${pad2(parsedTime.hour)}:${pad2(parsedTime.minute)}`,
      valid: true,
    };
  }

  return { iso: null, valid: false };
}

@Pipe({
  name: 'localeDate',
  standalone: true,
  pure: true,
})
export class LocaleDatePipe implements PipeTransform {
  private readonly defaultLocale = inject(LOCALE_ID, { optional: true }) ?? 'en-US';

  transform(
    value: string | Date | null | undefined,
    format: LocaleDateFormat = 'date',
    locale?: string,
  ): string {
    return formatIsoForDisplay(value, format, locale || this.defaultLocale || 'en-US');
  }
}
