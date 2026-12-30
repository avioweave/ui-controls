import { cleanup, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AirspeedIndicator } from './airspeed-indicator.tsx';

const el = () => screen.getByTestId('kglab-airspeed');

describe('AirspeedIndicator', () => {
  it('renders', () => {
    render(<AirspeedIndicator speedKnots={120} />);
    expect(el()).toBeInTheDocument();
  });

  it('uses role=meter', () => {
    render(<AirspeedIndicator speedKnots={120} />);
    expect(el()).toHaveAttribute('role', 'meter');
  });

  it('sets aria-valuenow', () => {
    render(<AirspeedIndicator speedKnots={120} />);
    expect(el()).toHaveAttribute('aria-valuenow', '120');
  });

  it('sets aria-valuemax to maxSpeed', () => {
    render(<AirspeedIndicator speedKnots={50} maxSpeed={300} />);
    expect(el()).toHaveAttribute('aria-valuemax', '300');
  });

  it('builds a default aria-label', () => {
    render(<AirspeedIndicator speedKnots={120} />);
    expect(el()).toHaveAttribute('aria-label', expect.stringContaining('120'));
  });

  it('prefers a caller-supplied aria-label', () => {
    render(<AirspeedIndicator speedKnots={120} ariaLabel="IAS" />);
    expect(el()).toHaveAttribute('aria-label', 'IAS');
  });

  it('clamps speed to maxSpeed', () => {
    render(<AirspeedIndicator speedKnots={999} maxSpeed={200} />);
    expect(el()).toHaveAttribute('aria-valuenow', '200');
  });

  it('clamps negative speed to zero', () => {
    render(<AirspeedIndicator speedKnots={-50} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
  });

  it('treats NaN speed as zero', () => {
    render(<AirspeedIndicator speedKnots={NaN} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
  });

  it('treats Infinity speed as zero', () => {
    render(<AirspeedIndicator speedKnots={Infinity} maxSpeed={200} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
  });

  it('renders default range arcs', () => {
    render(<AirspeedIndicator speedKnots={100} />);
    const svg = el().querySelector('svg')!;
    expect(svg.querySelectorAll('.kglab-airspeed-arc').length).toBeGreaterThan(
      0
    );
  });

  it('renders custom ranges', () => {
    render(
      <AirspeedIndicator
        speedKnots={50}
        ranges={[{ min: 0, max: 100, band: 'green' }]}
      />
    );
    const svg = el().querySelector('svg')!;
    expect(svg.querySelectorAll('.kglab-airspeed-arc--green')).toHaveLength(1);
  });

  it('applies disabled class', () => {
    render(<AirspeedIndicator speedKnots={0} disabled />);
    expect(el().className).toContain('kglab-airspeed--disabled');
  });

  it('applies custom className', () => {
    render(<AirspeedIndicator speedKnots={0} className="panel-asi" />);
    expect(el().className).toContain('panel-asi');
  });

  it('renders a needle', () => {
    render(<AirspeedIndicator speedKnots={100} />);
    expect(screen.getByTestId('kglab-airspeed-needle')).toBeInTheDocument();
  });
});

describe('AirspeedIndicator tick scale', () => {
  const tickNodes = () => el().querySelectorAll('line, text').length;
  const labels = () =>
    [...el().querySelectorAll('.kglab-airspeed-tick-label')].map(
      (n) => n.textContent
    );

  it('keeps the familiar steps on the common scales', () => {
    render(<AirspeedIndicator speedKnots={100} maxSpeed={100} />);
    expect(labels()).toEqual([
      '0',
      '10',
      '20',
      '30',
      '40',
      '50',
      '60',
      '70',
      '80',
      '90',
      '100',
    ]);
    cleanup();

    render(<AirspeedIndicator speedKnots={100} />);
    expect(labels()).toEqual([
      '0',
      '20',
      '40',
      '60',
      '80',
      '100',
      '120',
      '140',
      '160',
      '180',
      '200',
    ]);
  });

  it('bounds the rendered tick count at any scale', () => {
    for (const maxSpeed of [200, 5000, 100000, 2000000, 1e9]) {
      render(<AirspeedIndicator speedKnots={100} maxSpeed={maxSpeed} />);
      expect(tickNodes()).toBeLessThan(200);
      cleanup();
    }
  });

  it('renders a huge maxSpeed without exploding the node count', () => {
    render(<AirspeedIndicator speedKnots={100} maxSpeed={2000000} />);
    // The unbounded loop produced 200,003 nodes here.
    expect(tickNodes()).toBeLessThan(200);
    expect(labels().length).toBeLessThanOrEqual(17);
  });

  it('keeps tick labels free of binary-float noise', () => {
    render(<AirspeedIndicator speedKnots={1} maxSpeed={3} />);
    for (const label of labels()) {
      expect(label).not.toMatch(/\d{6,}$/);
    }
  });

  /**
   * The default range table puts a never-exceed band at 165-200, so an
   * overspeed is the reading those arcs exist to warn about. Before #352 the
   * value *and* the composed label were both built from the clamped binding,
   * so 310 knots and exactly-redline were the same announcement.
   */
  it('announces a speed past the top of the dial', () => {
    render(<AirspeedIndicator speedKnots={310} maxSpeed={200} />);
    expect(el()).toHaveAttribute('aria-valuenow', '200');
    expect(el()).toHaveAttribute('aria-valuetext', '310 knots');
    expect(el()).toHaveAttribute('aria-label', 'Airspeed, 310 knots');
  });

  it('keeps the reading when the caller supplies its own label', () => {
    render(
      <AirspeedIndicator speedKnots={310} maxSpeed={200} ariaLabel="IAS" />
    );
    expect(el()).toHaveAttribute('aria-label', 'IAS');
    expect(el()).toHaveAttribute('aria-valuetext', '310 knots');
  });

  /** The floor is the value's own domain, not a face, so it stays in the reading. */
  it('reads a negative airspeed as zero rather than as itself', () => {
    render(<AirspeedIndicator speedKnots={-40} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
    expect(el()).toHaveAttribute('aria-valuetext', '0 knots');
  });

  it('keeps aria-valuenow inside the range it advertises', () => {
    render(<AirspeedIndicator speedKnots={310} maxSpeed={200} />);
    expect(Number(el().getAttribute('aria-valuenow'))).toBeLessThanOrEqual(
      Number(el().getAttribute('aria-valuemax'))
    );
  });
});
