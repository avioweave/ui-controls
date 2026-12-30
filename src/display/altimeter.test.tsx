import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Altimeter } from './altimeter.tsx';

const el = () => screen.getByTestId('kglab-altimeter');

describe('Altimeter', () => {
  it('renders', () => {
    render(<Altimeter altitudeFt={5000} />);
    expect(el()).toBeInTheDocument();
  });

  it('uses role=meter', () => {
    render(<Altimeter altitudeFt={5000} />);
    expect(el()).toHaveAttribute('role', 'meter');
  });

  it('sets aria-valuenow to the altitude', () => {
    render(<Altimeter altitudeFt={12500} />);
    expect(el()).toHaveAttribute('aria-valuenow', '12500');
  });

  it('builds a default aria-label', () => {
    render(<Altimeter altitudeFt={5000} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('5,000')
    );
  });

  it('includes pressure in the default aria-label', () => {
    render(<Altimeter altitudeFt={1000} pressureInHg={30.12} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('30.12')
    );
  });

  it('prefers a caller-supplied aria-label', () => {
    render(<Altimeter altitudeFt={5000} ariaLabel="ALT" />);
    expect(el()).toHaveAttribute('aria-label', 'ALT');
  });

  it('shows the pressure in the Kollsman window', () => {
    render(<Altimeter altitudeFt={5000} pressureInHg={30.05} />);
    expect(screen.getByTestId('kglab-altimeter-kollsman')).toHaveTextContent(
      '30.05'
    );
  });

  it('defaults pressure to 29.92', () => {
    render(<Altimeter altitudeFt={5000} />);
    expect(screen.getByTestId('kglab-altimeter-kollsman')).toHaveTextContent(
      '29.92'
    );
  });

  it('treats NaN altitude as zero', () => {
    render(<Altimeter altitudeFt={NaN} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
  });

  it('treats Infinity altitude as zero', () => {
    render(<Altimeter altitudeFt={Infinity} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
  });

  it('treats NaN pressure as default', () => {
    render(<Altimeter altitudeFt={0} pressureInHg={NaN} />);
    expect(screen.getByTestId('kglab-altimeter-kollsman')).toHaveTextContent(
      '29.92'
    );
  });

  it('renders three needles', () => {
    render(<Altimeter altitudeFt={12345} />);
    expect(
      screen.getByTestId('kglab-altimeter-needle-hundreds')
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('kglab-altimeter-needle-thousands')
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('kglab-altimeter-needle-ten-thousands')
    ).toBeInTheDocument();
  });

  it('applies disabled class', () => {
    render(<Altimeter altitudeFt={0} disabled />);
    expect(el().className).toContain('kglab-altimeter--disabled');
  });

  it('applies custom className', () => {
    render(<Altimeter altitudeFt={0} className="panel-alt" />);
    expect(el().className).toContain('panel-alt');
  });

  it('renders the unit label', () => {
    render(<Altimeter altitudeFt={0} unit="M" />);
    expect(el().textContent).toContain('M');
  });

  it('sets aria-valuemax to the default 20000', () => {
    render(<Altimeter altitudeFt={5000} />);
    expect(el()).toHaveAttribute('aria-valuemax', '20000');
  });

  it('respects a custom maxAltitudeFt', () => {
    render(<Altimeter altitudeFt={5000} maxAltitudeFt={50000} />);
    expect(el()).toHaveAttribute('aria-valuemax', '50000');
  });

  it('treats NaN maxAltitudeFt as default', () => {
    render(<Altimeter altitudeFt={5000} maxAltitudeFt={NaN} />);
    expect(el()).toHaveAttribute('aria-valuemax', '20000');
  });

  it('clamps aria-valuenow to 0 for negative altitude', () => {
    render(<Altimeter altitudeFt={-500} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
    expect(el()).toHaveAttribute('aria-valuetext', '-500 FT');
  });

  it('clamps aria-valuenow to maxAltitude for over-range altitude', () => {
    render(<Altimeter altitudeFt={45000} />);
    expect(el()).toHaveAttribute('aria-valuenow', '20000');
    expect(el()).toHaveAttribute('aria-valuetext', '45,000 FT');
  });

  it('guards maxAltitudeFt against zero', () => {
    render(<Altimeter altitudeFt={1000} maxAltitudeFt={0} />);
    expect(el()).toHaveAttribute('aria-valuemax', '1');
    expect(el()).toHaveAttribute('aria-valuenow', '1');
  });

  it('sets aria-valuetext with the real unclamped reading', () => {
    render(<Altimeter altitudeFt={5000} />);
    expect(el()).toHaveAttribute('aria-valuetext', '5,000 FT');
  });

  it('includes custom unit in aria-valuetext', () => {
    render(<Altimeter altitudeFt={3000} unit="M" />);
    expect(el()).toHaveAttribute('aria-valuetext', '3,000 M');
  });
});

describe('Altimeter locale', () => {
  it('renders its readout in the locale it is given', () => {
    render(
      <Altimeter altitudeFt={12_345} maxAltitudeFt={20_000} locale="de-DE" />
    );

    expect(el()).toHaveAttribute('aria-valuetext', '12.345 FT');
  });
});
