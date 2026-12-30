const {
  isValidDateString,
  getReportDateRanges,
  resolveEffectiveToday,
} = require('../src/utils/dateUtils');

describe('dateUtils', () => {
  it('validates calendar dates strictly', () => {
    expect(isValidDateString('2026-10-15')).toBe(true);
    expect(isValidDateString('2024-02-29')).toBe(true);
    expect(isValidDateString('2026-02-29')).toBe(false);
    expect(isValidDateString('2026-02-30')).toBe(false);
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('15-10-2026')).toBe(false);
  });

  it('computes Daily, Month-to-date, and previous Monthly ranges for 15 Oct 2026', () => {
    const ranges = getReportDateRanges('2026-10-15');
    expect(ranges.daily).toEqual({
      startDate: '2026-10-15',
      endDate: '2026-10-15',
    });
    expect(ranges.monthToDate).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-15',
    });
    expect(ranges.monthly).toEqual({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
    });
  });

  it('handles January -> previous December year boundary', () => {
    const ranges = getReportDateRanges('2026-01-15');
    expect(ranges.monthly).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
    });
  });

  it('handles leap-year and non-leap-year February previous month', () => {
    expect(getReportDateRanges('2024-03-10').monthly).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    });
    expect(getReportDateRanges('2026-03-10').monthly).toEqual({
      startDate: '2026-02-01',
      endDate: '2026-02-28',
    });
  });

  it('rejects far-future spoofed X-Client-Date values', () => {
    const effective = resolveEffectiveToday('2099-01-01');
    expect(effective).not.toBe('2099-01-01');
    expect(isValidDateString(effective)).toBe(true);
  });
});
