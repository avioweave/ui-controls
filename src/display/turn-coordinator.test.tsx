import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TurnCoordinator } from './turn-coordinator.tsx';

const el = () => screen.getByTestId('kglab-turn');

describe('TurnCoordinator', () => {
  it('renders', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={0} />);
    expect(el()).toBeInTheDocument();
  });

  it('uses role=img', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={0} />);
    expect(el()).toHaveAttribute('role', 'img');
  });

  it('builds a level label when near zero', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={0} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('level')
    );
  });

  it('builds a right-turn label for positive rate', () => {
    render(<TurnCoordinator turnRateDegPerSec={3} slipSkid={0} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('right')
    );
  });

  it('builds a left-turn label for negative rate', () => {
    render(<TurnCoordinator turnRateDegPerSec={-3} slipSkid={0} />);
    expect(el()).toHaveAttribute('aria-label', expect.stringContaining('left'));
  });

  it('includes slip information in the label', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={0.5} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('skid right')
    );
  });

  it('includes left skid in the label', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={-0.5} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('skid left')
    );
  });

  it('omits skid when slip is near zero', () => {
    render(<TurnCoordinator turnRateDegPerSec={3} slipSkid={0.05} />);
    const label = el().getAttribute('aria-label')!;
    expect(label).not.toContain('skid');
  });

  it('prefers a caller-supplied aria-label', () => {
    render(
      <TurnCoordinator turnRateDegPerSec={0} slipSkid={0} ariaLabel="TC" />
    );
    expect(el()).toHaveAttribute('aria-label', 'TC');
  });

  it('treats NaN turn rate as zero', () => {
    render(<TurnCoordinator turnRateDegPerSec={NaN} slipSkid={0} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('level')
    );
  });

  it('treats NaN slip as zero', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={NaN} />);
    const label = el().getAttribute('aria-label')!;
    expect(label).not.toContain('skid');
  });

  it('clamps slipSkid to [-1, 1]', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={5} />);
    const ball = screen.getByTestId('kglab-turn-ball');
    const cx = Number(ball.getAttribute('cx'));
    expect(cx).toBeLessThanOrEqual(120);
  });

  it('renders the ball', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={0} />);
    expect(screen.getByTestId('kglab-turn-ball')).toBeInTheDocument();
  });

  it('applies disabled class', () => {
    render(<TurnCoordinator turnRateDegPerSec={0} slipSkid={0} disabled />);
    expect(el().className).toContain('kglab-turn--disabled');
  });

  it('applies custom className', () => {
    render(
      <TurnCoordinator
        turnRateDegPerSec={0}
        slipSkid={0}
        className="panel-tc"
      />
    );
    expect(el().className).toContain('panel-tc');
  });
});
