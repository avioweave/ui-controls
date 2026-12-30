import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TwoColumnLayout } from './two-column-layout.tsx';

describe('TwoColumnLayout', () => {
  it('wraps children in its package-scoped container', () => {
    render(
      <TwoColumnLayout>
        <span>Child</span>
      </TwoColumnLayout>
    );

    expect(
      screen.getByText('Child').closest('.kglab-two-column')
    ).toBeInTheDocument();
  });

  it('keeps caller class names', () => {
    render(
      <TwoColumnLayout className="extra">
        <span>Child</span>
      </TwoColumnLayout>
    );

    const container = screen.getByText('Child').closest('.kglab-two-column');
    expect(container).toHaveClass('extra');
  });
});
