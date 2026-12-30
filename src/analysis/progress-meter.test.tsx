import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressMeter } from './progress-meter.tsx';

function meta(container: HTMLElement) {
  return container.querySelector('.kglab-progress-meta-row');
}

function fill(container: HTMLElement) {
  return container.querySelector<HTMLElement>('.kglab-progress-fill');
}

describe('ProgressMeter', () => {
  it('renders the label, formatted counts, unit, and eta', () => {
    render(
      <ProgressMeter
        label="Sampling"
        processed={2048}
        total={4096}
        unitLabel="samples"
        etaLabel="~2s remaining"
        ratio={0.5}
      />
    );

    expect(screen.getByText('Sampling')).toBeInTheDocument();
    expect(screen.getByText('2,048 / 4,096 samples')).toBeInTheDocument();
    expect(screen.getByText(/ETA: ~2s remaining/)).toBeInTheDocument();
  });

  it('clamps the progress fill width to the 0-1 range', () => {
    const { container } = render(
      <ProgressMeter
        label="Sampling"
        processed={9}
        total={4}
        unitLabel="samples"
        etaLabel="done"
        ratio={2}
      />
    );

    expect(fill(container)?.style.width).toBe('100%');
  });

  it('omits an empty label', () => {
    render(<ProgressMeter label="" processed={1} total={2} ratio={0.5} />);

    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.queryByRole('strong')).not.toBeInTheDocument();
  });

  it('omits an empty eta rather than rendering a bare prefix', () => {
    render(<ProgressMeter label="Sampling" etaLabel="" ratio={0.5} />);

    expect(screen.queryByText(/ETA:/)).not.toBeInTheDocument();
  });

  it('drops the unit suffix when the unit label is empty', () => {
    render(
      <ProgressMeter processed={2048} total={4096} unitLabel="" ratio={0.5} />
    );

    expect(screen.getByText('2,048 / 4,096')).toBeInTheDocument();
  });

  it('omits the counts when either side is missing', () => {
    const { container } = render(
      <ProgressMeter label="Sampling" processed={5} ratio={0.5} />
    );

    expect(meta(container)).toBeInTheDocument();
    expect(screen.queryByText(/\d/)).not.toBeInTheDocument();
  });

  it('renders a bare bar when every value above it is empty', () => {
    const { container } = render(
      <ProgressMeter label="" unitLabel="" etaLabel="" ratio={0.25} />
    );

    expect(meta(container)).not.toBeInTheDocument();
    expect(fill(container)?.style.width).toBe('25%');
  });

  it('renders a bare bar when only the ratio is supplied', () => {
    const { container } = render(<ProgressMeter ratio={0.4} />);

    expect(meta(container)).not.toBeInTheDocument();
    expect(fill(container)).toBeInTheDocument();
  });

  it('exposes a progressbar role with value and label', () => {
    render(
      <ProgressMeter label="Loading" processed={3} total={10} ratio={0.3} />
    );

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '30');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-label', 'Loading');
  });

  it('uses a fallback label when none is provided', () => {
    render(<ProgressMeter ratio={0.5} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-label', 'Progress');
  });

  it('does not draw a full bar for a ratio it cannot read', () => {
    const { container } = render(<ProgressMeter ratio={NaN} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0'
    );
    expect(fill(container)).toHaveStyle({ width: '0.0%' });
  });
});
