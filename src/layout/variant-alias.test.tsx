import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Skeleton } from './skeleton.tsx';
import { StatusEffect } from './status-effect.tsx';
import { Tooltip } from './tooltip.tsx';
function classesOf(container: HTMLElement, selector: string): string[] {
  const el = container.querySelector(selector);
  if (!el) throw new Error(`no element for ${selector}`);
  return [...el.classList].sort();
}

describe('deprecated variant aliases', () => {
  it('renders tooltip `default` and `neutral` identically', () => {
    const asDefault = render(
      <Tooltip content="hi" variant="default">
        anchor
      </Tooltip>
    );
    const asNeutral = render(
      <Tooltip content="hi" variant="neutral">
        anchor
      </Tooltip>
    );
    expect(classesOf(asNeutral.container, '[role="tooltip"]')).toEqual(
      classesOf(asDefault.container, '[role="tooltip"]')
    );
  });

  it('keeps a coloured tooltip variant styled', () => {
    const { container } = render(
      <Tooltip content="hi" variant="danger">
        anchor
      </Tooltip>
    );
    expect(classesOf(container, '[role="tooltip"]')).toContain(
      'kglab-tooltip-variant-danger'
    );
  });

  it('renders skeleton `variant` and `shape` identically', () => {
    const asVariant = render(<Skeleton variant="circle" width="2rem" />);
    const asShape = render(<Skeleton shape="circle" width="2rem" />);
    expect(classesOf(asShape.container, '.kglab-skeleton')).toEqual(
      classesOf(asVariant.container, '.kglab-skeleton')
    );
  });

  it('prefers skeleton `shape` over the deprecated `variant`', () => {
    const { container } = render(<Skeleton shape="text" variant="circle" />);
    expect(classesOf(container, '.kglab-skeleton')).toContain(
      'kglab-skeleton-text'
    );
  });

  it('renders status effect `variant` and `effect` identically', () => {
    const asVariant = render(
      <StatusEffect icon="*" label="Haste" variant="buff" />
    );
    const asEffect = render(
      <StatusEffect icon="*" label="Haste" effect="buff" />
    );
    expect(classesOf(asEffect.container, '.kglab-status-effect')).toEqual(
      classesOf(asVariant.container, '.kglab-status-effect')
    );
  });

  it('prefers status effect `effect` over the deprecated `variant`', () => {
    const { container } = render(
      <StatusEffect icon="*" label="Slow" effect="debuff" variant="buff" />
    );
    expect(classesOf(container, '.kglab-status-effect')).toContain(
      'kglab-status-effect-debuff'
    );
  });
});
