import type { BookStageKey } from '../../lib/supabase';

/** 依据出生日期计算月龄；未出生或缺少出生日期时返回 null */
export function getAgeMonths(birthDate: string | null | undefined, now: Date = new Date()): number | null {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  const diffMs = now.getTime() - birth.getTime();
  if (diffMs < 0) return null;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30.44));
}

/** 月龄对应的书单阶段 */
export function getStageKeyForAge(ageMonths: number | null): BookStageKey {
  if (ageMonths === null) return 'parent';
  if (ageMonths < 12) return 'infant';
  if (ageMonths < 36) return 'toddler';
  return 'preschool';
}

/** 月龄展示文案 */
export function formatAgeLabel(ageMonths: number | null): string {
  if (ageMonths === null) return '';
  if (ageMonths < 12) return `${ageMonths} 个月`;
  const years = Math.floor(ageMonths / 12);
  const months = ageMonths % 12;
  return months === 0 ? `${years} 岁` : `${years} 岁 ${months} 个月`;
}

/** 判断某本书是否适合当前月龄（max_months 为 null 表示无上限） */
export function isBookSuitableForAge(
  book: { min_months: number; max_months: number | null },
  ageMonths: number | null
): boolean {
  if (ageMonths === null) return true;
  return ageMonths >= book.min_months && (book.max_months === null || ageMonths <= book.max_months);
}
