// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createStoredOptionNormalizer, getOptionById } from './options.ts';

describe('option helpers', () => {
  it('selects the requested option id or falls back to the first option', () => {
    const options = [
      { id: 'alpha', label: 'Alpha' },
      { id: 'beta', label: 'Beta' },
    ] as const;

    expect(getOptionById(options, 'beta')).toEqual(options[1]);
    expect(
      getOptionById(options, 'missing' as (typeof options)[number]['id'])
    ).toEqual(options[0]);
  });

  it('normalizes stored ids against a fixed valid option set', () => {
    const normalize = createStoredOptionNormalizer(
      ['distribution', 'occupancy', 'avalanche'] as const,
      'distribution'
    );

    expect(normalize('occupancy')).toBe('occupancy');
    expect(normalize('unknown' as 'distribution')).toBe('distribution');
  });
});
