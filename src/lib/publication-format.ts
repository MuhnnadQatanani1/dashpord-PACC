import { TERMS, type TermLang } from '@/i18n/terms';

/**
 * Small-number suppression rule:
 * Any count from 1 to 4 is rendered as "أقل من 5" / "Less than 5".
 * Missing values (null / undefined) render as "—".
 */
export function isSuppressedCount(n: number | null | undefined): boolean {
  return typeof n === 'number' && Number.isFinite(n) && n >= 1 && n <= 4;
}

export function formatCount(
  n: number | null | undefined,
  lang: TermLang = 'ar',
): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  if (isSuppressedCount(n)) return TERMS.smallNumber[lang];
  return n.toLocaleString(lang === 'ar' ? 'en-US' : 'en-US');
}

export function formatShare(
  share: number | null | undefined,
  lang: TermLang = 'ar',
  rawCount?: number | null,
): string {
  if (rawCount !== undefined && isSuppressedCount(rawCount)) {
    return TERMS.smallNumber[lang];
  }
  if (share === null || share === undefined || !Number.isFinite(share)) return '—';
  return `${share.toFixed(1)}%`;
}
