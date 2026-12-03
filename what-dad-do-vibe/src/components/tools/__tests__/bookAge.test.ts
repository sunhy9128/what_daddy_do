/**
 * @jest-environment node
 */
import { getAgeMonths, getStageKeyForAge, formatAgeLabel, isBookSuitableForAge } from '../bookAge';

describe('getAgeMonths', () => {
  const now = new Date('2026-12-03T00:00:00.000Z');

  it('returns null when birth date is missing', () => {
    expect(getAgeMonths(null, now)).toBeNull();
    expect(getAgeMonths(undefined, now)).toBeNull();
  });

  it('returns null when birth date is in the future', () => {
    expect(getAgeMonths('2027-01-01', now)).toBeNull();
  });

  it('calculates months from birth date', () => {
    expect(getAgeMonths('2026-06-03', now)).toBe(6);
    expect(getAgeMonths('2025-12-03', now)).toBe(11);
  });
});

describe('getStageKeyForAge', () => {
  it('maps months to book list stages', () => {
    expect(getStageKeyForAge(null)).toBe('parent');
    expect(getStageKeyForAge(0)).toBe('infant');
    expect(getStageKeyForAge(11)).toBe('infant');
    expect(getStageKeyForAge(12)).toBe('toddler');
    expect(getStageKeyForAge(35)).toBe('toddler');
    expect(getStageKeyForAge(36)).toBe('preschool');
  });
});

describe('formatAgeLabel', () => {
  it('formats months and years', () => {
    expect(formatAgeLabel(null)).toBe('');
    expect(formatAgeLabel(5)).toBe('5 个月');
    expect(formatAgeLabel(12)).toBe('1 岁');
    expect(formatAgeLabel(18)).toBe('1 岁 6 个月');
  });
});

describe('isBookSuitableForAge', () => {
  it('accepts all books when age is unknown', () => {
    expect(isBookSuitableForAge({ min_months: 0, max_months: 12 }, null)).toBe(true);
  });

  it('checks month range inclusively', () => {
    expect(isBookSuitableForAge({ min_months: 6, max_months: 24 }, 6)).toBe(true);
    expect(isBookSuitableForAge({ min_months: 6, max_months: 24 }, 24)).toBe(true);
    expect(isBookSuitableForAge({ min_months: 6, max_months: 24 }, 5)).toBe(false);
    expect(isBookSuitableForAge({ min_months: 6, max_months: 24 }, 25)).toBe(false);
  });

  it('treats null max_months as no upper limit', () => {
    expect(isBookSuitableForAge({ min_months: 0, max_months: null }, 100)).toBe(true);
  });
});
