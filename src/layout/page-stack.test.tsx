import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageStack } from './page-stack.tsx';

describe('PageStack', () => {
  it('wraps children in its package-scoped container', () => {
    render(
      <PageStack>
        <span>Child</span>
      </PageStack>
    );

    expect(
      screen.getByText('Child').closest('.kglab-page-stack')
    ).toBeInTheDocument();
  });

  it('keeps caller class names', () => {
    render(
      <PageStack className="extra">
        <span>Child</span>
      </PageStack>
    );

    const container = screen.getByText('Child').closest('.kglab-page-stack');
    expect(container).toHaveClass('extra');
  });
});
