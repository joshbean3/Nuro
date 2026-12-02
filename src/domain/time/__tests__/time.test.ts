import {
  addDays,
  dayOfWeek,
  daysBetween,
  fixedClock,
  localDateOf,
  today,
  weekDates,
  weekEnd,
  weekStart,
  weekdayName,
} from '..';

describe('local dates', () => {
  it('uses the time zone the user is in, not UTC', () => {
    const instant = new Date('2024-03-10T03:30:00Z'); // still Mar 9 in New York
    expect(localDateOf(instant, 'America/New_York')).toBe('2024-03-09');
    expect(localDateOf(instant, 'Asia/Tokyo')).toBe('2024-03-10');
    expect(today(fixedClock('2024-03-10T03:30:00Z', 'America/Los_Angeles'))).toBe('2024-03-09');
  });

  it('never gains or loses a day across DST changes', () => {
    expect(addDays('2024-03-09', 1)).toBe('2024-03-10'); // US spring forward
    expect(addDays('2024-03-10', 1)).toBe('2024-03-11');
    expect(addDays('2024-11-02', 2)).toBe('2024-11-04'); // US fall back
    expect(daysBetween('2024-03-01', '2024-04-01')).toBe(31);
  });

  it('handles month, year and leap-day boundaries', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-12-31', 1)).toBe('2025-01-01');
    expect(addDays('2025-01-01', -1)).toBe('2024-12-31');
  });
});

describe('weeks run Monday to Sunday', () => {
  it('finds the Monday for every day of the week', () => {
    expect(dayOfWeek('2024-01-01')).toBe(0); // Monday
    expect(dayOfWeek('2024-01-07')).toBe(6); // Sunday
    expect(weekStart('2024-01-07')).toBe('2024-01-01');
    expect(weekStart('2024-01-08')).toBe('2024-01-08');
    expect(weekEnd('2024-01-03')).toBe('2024-01-07');
  });

  it('spans a year boundary', () => {
    expect(weekStart('2025-01-01')).toBe('2024-12-30');
    expect(weekDates('2024-12-30')).toHaveLength(7);
    expect(weekDates('2024-12-30')[6]).toBe('2025-01-05');
  });

  it('names weekdays', () => {
    expect(weekdayName('2024-01-03')).toBe('Wednesday');
  });
});
