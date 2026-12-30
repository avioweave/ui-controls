import { describe, expect, it } from 'vitest';
import { formatClockDuration, formatDuration } from './format-duration.ts';

describe('formatDuration', () => {
  it('reports an estimating placeholder for unknown durations', () => {
    expect(formatDuration(null)).toBe('estimating...');
  });

  it('scales the unit with the duration', () => {
    expect(formatDuration(12_345)).toBe('13s');
    expect(formatDuration(125_000)).toBe('2m 5s');
    expect(formatDuration(3_780_000)).toBe('1h 3m');
  });
});

describe('formatClockDuration', () => {
  it('renders minutes and zero-padded seconds', () => {
    expect(formatClockDuration(125_000)).toBe('2:05');
  });
});

describe('format-duration locale', () => {
  it('formats seconds for the locale it is given', () => {
    expect(formatDuration(3_600_000 * 2 + 60_000 * 30, 'ar-EG-u-nu-arab')).toBe(
      '\u0662h \u0663\u0660m'
    );
  });

  it('formats a clock for the locale it is given', () => {
    expect(formatClockDuration(65_000, 'ar-EG-u-nu-arab')).toBe(
      '\u0661:\u0660\u0665'
    );
  });
});
