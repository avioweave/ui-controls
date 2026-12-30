// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  createCountMetricItem,
  createFixedMetricItem,
  createMetricItem,
  createNullableFixedMetricItem,
  createPercentMetricItem,
} from './metric-item-factories.ts';

describe('metric item factories', () => {
  it('builds metric items with shared formatters', () => {
    expect(createMetricItem('Label', 'Value')).toEqual({
      label: 'Label',
      value: 'Value',
    });
    expect(createCountMetricItem('Count', 12_345)).toEqual({
      label: 'Count',
      value: '12,345',
    });
    expect(createFixedMetricItem('Fixed', Math.PI, 3)).toEqual({
      label: 'Fixed',
      value: '3.142',
    });
    expect(createNullableFixedMetricItem('Maybe', null, 2)).toEqual({
      label: 'Maybe',
      value: 'n/a',
    });
    expect(createPercentMetricItem('Percent', 0.125, 2)).toEqual({
      label: 'Percent',
      value: '12.50%',
    });
  });
});
