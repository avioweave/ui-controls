// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  CONTROL_VARIANTS,
  controlVariantToken,
  controlVariantVar,
  isControlVariant,
} from './control-variant.ts';

describe('control variants', () => {
  it('lists every variant once', () => {
    expect(new Set(CONTROL_VARIANTS).size).toBe(CONTROL_VARIANTS.length);
    expect([...CONTROL_VARIANTS]).toEqual([
      'neutral',
      'primary',
      'secondary',
      'accent',
      'success',
      'warning',
      'danger',
      'info',
    ]);
  });

  it('builds token names', () => {
    expect(controlVariantToken('danger', 'on')).toBe('--kglab-color-danger-on');
    expect(controlVariantToken('neutral', 'surface')).toBe(
      '--kglab-color-neutral-surface'
    );
  });

  it('builds var() references', () => {
    expect(controlVariantVar('info', 'border')).toBe(
      'var(--kglab-color-info-border)'
    );
  });

  it('narrows unknown values', () => {
    expect(isControlVariant('accent')).toBe(true);
    expect(isControlVariant('default')).toBe(false);
    expect(isControlVariant(undefined)).toBe(false);
    expect(isControlVariant(7)).toBe(false);
  });
});
