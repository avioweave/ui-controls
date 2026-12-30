import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GradientBackground } from './gradient-background.tsx';

describe('GradientBackground', () => {
  it('renders children', () => {
    render(
      <GradientBackground>
        <button type="button">Continue</button>
      </GradientBackground>
    );

    expect(
      screen.getByRole('button', { name: 'Continue' })
    ).toBeInTheDocument();
  });

  it('defaults to the neutral variant and bottom direction', () => {
    const { container } = render(
      <GradientBackground>
        <span>content</span>
      </GradientBackground>
    );

    const root = container.querySelector('.kglab-gradient-bg');
    expect(root).toHaveClass('kglab-gradient-bg-neutral');
    expect(root).toHaveClass('kglab-gradient-bg-bottom');
  });

  it('applies a custom variant class', () => {
    const { container } = render(
      <GradientBackground variant="primary">
        <span>content</span>
      </GradientBackground>
    );

    expect(container.querySelector('.kglab-gradient-bg')).toHaveClass(
      'kglab-gradient-bg-primary'
    );
  });

  it.each([
    'top',
    'bottom',
    'left',
    'right',
    'top-left',
    'top-right',
    'bottom-left',
    'bottom-right',
    'center',
  ] as const)('applies the %s direction class', (direction) => {
    const { container } = render(
      <GradientBackground direction={direction}>
        <span>content</span>
      </GradientBackground>
    );

    expect(container.querySelector('.kglab-gradient-bg')).toHaveClass(
      `kglab-gradient-bg-${direction}`
    );
  });

  it('applies every variant class', () => {
    const variants = [
      'accent',
      'primary',
      'secondary',
      'neutral',
      'success',
      'warning',
      'danger',
      'info',
    ] as const;

    for (const variant of variants) {
      const { container } = render(
        <GradientBackground variant={variant}>
          <span>content</span>
        </GradientBackground>
      );

      expect(container.querySelector('.kglab-gradient-bg')).toHaveClass(
        `kglab-gradient-bg-${variant}`
      );
    }
  });

  it('passes through className', () => {
    const { container } = render(
      <GradientBackground className="continue-bar">
        <span>content</span>
      </GradientBackground>
    );

    expect(container.querySelector('.kglab-gradient-bg')).toHaveClass(
      'continue-bar'
    );
  });
});
