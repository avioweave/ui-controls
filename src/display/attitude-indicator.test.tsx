import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AttitudeIndicator } from './attitude-indicator.tsx';

const el = () => screen.getByTestId('kglab-attitude');

describe('AttitudeIndicator', () => {
  it('renders', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={0} />);
    expect(el()).toBeInTheDocument();
  });

  it('uses role=img', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={0} />);
    expect(el()).toHaveAttribute('role', 'img');
  });

  it('builds a default aria-label with pitch and roll', () => {
    render(<AttitudeIndicator pitchDeg={10} rollDeg={-15} />);
    const label = el().getAttribute('aria-label')!;
    expect(label).toContain('+10');
    expect(label).toContain('-15');
  });

  it('prefers a caller-supplied aria-label', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={0} ariaLabel="Horizon" />);
    expect(el()).toHaveAttribute('aria-label', 'Horizon');
  });

  it('treats NaN pitch as zero', () => {
    render(<AttitudeIndicator pitchDeg={NaN} rollDeg={0} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('pitch 0°')
    );
  });

  it('treats NaN roll as zero', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={NaN} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('roll 0°')
    );
  });

  it('renders sky and ground halves', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={0} />);
    const svg = el().querySelector('svg')!;
    expect(svg.querySelector('.kglab-attitude-sky')).toBeInTheDocument();
    expect(svg.querySelector('.kglab-attitude-ground')).toBeInTheDocument();
  });

  it('renders the horizon line', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={0} />);
    const svg = el().querySelector('svg')!;
    expect(svg.querySelector('.kglab-attitude-horizon')).toBeInTheDocument();
  });

  it('renders wing reference lines', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={0} />);
    const svg = el().querySelector('svg')!;
    expect(svg.querySelectorAll('.kglab-attitude-wing').length).toBe(2);
  });

  it('applies disabled class', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={0} disabled />);
    expect(el().className).toContain('kglab-attitude--disabled');
  });

  it('applies custom className', () => {
    render(<AttitudeIndicator pitchDeg={0} rollDeg={0} className="panel-ai" />);
    expect(el().className).toContain('panel-ai');
  });
});

describe('AttitudeIndicator clip name', () => {
  it('gives each instrument its own clip, so the second is not clipped by the first', () => {
    const { container } = render(
      <>
        <AttitudeIndicator pitchDeg={0} rollDeg={0} />
        <AttitudeIndicator pitchDeg={10} rollDeg={5} />
      </>
    );

    const ids = Array.from(container.querySelectorAll('clipPath')).map(
      (node) => node.id
    );

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);

    for (const clipped of Array.from(
      container.querySelectorAll('[clip-path]')
    )) {
      const name = clipped.getAttribute('clip-path')?.slice('url(#'.length, -1);
      const target = container.querySelector(`#${name}`);

      expect(target).not.toBeNull();
      expect(target?.closest('svg')).toBe(clipped.closest('svg'));
    }
  });
});
