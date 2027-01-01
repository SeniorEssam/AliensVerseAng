const ARABIC_START = /^[\u0600-\u06FF]/;
const LATIN_START = /^[A-Za-z]/;

const arCollator = new Intl.Collator('ar-EG', { sensitivity: 'base', numeric: true });
const enCollator = new Intl.Collator('en-US', { sensitivity: 'base', numeric: true });

function getBucket(value: string, isArabicLocale: boolean): number {
  const trimmed = value.trim();
  if (ARABIC_START.test(trimmed)) {
    return isArabicLocale ? 0 : 1;
  }
  if (LATIN_START.test(trimmed)) {
    return isArabicLocale ? 1 : 0;
  }
  return 2;
}

/**
 * Deterministic 3-bucket smart locale comparator across Node SSR and browsers.
 * - Arabic locale (`ar*`): Arabic (0) -> Latin (1) -> Numbers/Symbols (2)
 * - Other locales (`en*`): Latin (0) -> Arabic (1) -> Numbers/Symbols (2)
 */
export function compareLocaleSmart(a: string, b: string, locale = 'en-US'): number {
  const strA = (a ?? '').trim();
  const strB = (b ?? '').trim();
  if (strA === strB) return 0;

  const isArabic = locale.toLowerCase().startsWith('ar');
  const bucketA = getBucket(strA, isArabic);
  const bucketB = getBucket(strB, isArabic);

  if (bucketA !== bucketB) {
    return bucketA - bucketB;
  }

  if (ARABIC_START.test(strA)) {
    return arCollator.compare(strA, strB);
  }
  if (LATIN_START.test(strA)) {
    return enCollator.compare(strA, strB);
  }
  return new Intl.Collator(locale || 'en-US', { numeric: true }).compare(strA, strB);
}
