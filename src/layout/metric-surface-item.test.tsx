import { describe, expect, it, vi } from 'vitest';
import {
  createHelpMetricSurfaceItem,
  createMetricSurfaceItem,
} from './metric-surface-item.tsx';

describe('metric surface item factories', () => {
  it('builds a plain metric item', () => {
    expect(createMetricSurfaceItem('Samples', '4,096')).toEqual({
      label: 'Samples',
      value: '4,096',
    });
  });

  it('builds a help-aware item carrying its handler', () => {
    const onHelp = vi.fn();

    const item = createHelpMetricSurfaceItem({
      label: 'Chi squared',
      value: '1.02',
      helpAriaLabel: 'About chi squared',
      onHelp,
    });

    expect(item).toMatchObject({
      kind: 'help',
      label: 'Chi squared',
      value: '1.02',
      helpAriaLabel: 'About chi squared',
      onHelp,
    });
  });

  it('omits optional help fields that were not supplied', () => {
    const item = createHelpMetricSurfaceItem({
      label: 'Chi squared',
      value: '1.02',
      helpAriaLabel: 'About chi squared',
      onHelp: vi.fn(),
    });

    expect(item).not.toHaveProperty('detail');
    expect(item).not.toHaveProperty('disabled');
  });
});

describe('help metric surface item optional fields', () => {
  it('keeps every optional field that was supplied', () => {
    const item = createHelpMetricSurfaceItem({
      label: 'Chi squared',
      value: '1.02',
      detail: 'Lower is better',
      helpAriaLabel: 'About chi squared',
      onHelp: vi.fn(),
      helpTitle: 'Chi squared help',
      disabled: false,
      valueClassName: 'metric-value',
    });

    expect(item).toMatchObject({
      detail: 'Lower is better',
      helpTitle: 'Chi squared help',
      disabled: false,
      valueClassName: 'metric-value',
    });
  });
});
