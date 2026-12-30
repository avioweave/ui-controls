import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DualSectionLayout } from './dual-section-layout.tsx';

describe('DualSectionLayout', () => {
  it('renders both titled sections side by side', () => {
    render(
      <DualSectionLayout
        leftTitle="Setup"
        left={<span>Left body</span>}
        rightTitle="Results"
        right={<span>Right body</span>}
      />
    );

    expect(screen.getByText('Setup')).toBeInTheDocument();
    expect(screen.getByText('Left body')).toBeInTheDocument();
    expect(screen.getByText('Results')).toBeInTheDocument();
    expect(screen.getByText('Right body')).toBeInTheDocument();
  });

  it('keeps caller class names on the wrapper', () => {
    render(
      <DualSectionLayout
        className="extra"
        leftTitle="Setup"
        left={<span>Left body</span>}
        rightTitle="Results"
        right={<span>Right body</span>}
      />
    );

    expect(screen.getByText('Left body').closest('.extra')).toBeInTheDocument();
  });
});
