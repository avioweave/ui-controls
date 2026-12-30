import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VerticalSpeedIndicator } from './vertical-speed-indicator.tsx';

const el = () => screen.getByTestId('kglab-vsi');

describe('VerticalSpeedIndicator', () => {
  it('renders', () => {
    render(<VerticalSpeedIndicator fpm={0} />);
    expect(el()).toBeInTheDocument();
  });

  it('uses role=meter', () => {
    render(<VerticalSpeedIndicator fpm={0} />);
    expect(el()).toHaveAttribute('role', 'meter');
  });

  it('sets aria-valuenow', () => {
    render(<VerticalSpeedIndicator fpm={500} />);
    expect(el()).toHaveAttribute('aria-valuenow', '500');
  });

  it('sets aria-valuemin and aria-valuemax', () => {
    render(<VerticalSpeedIndicator fpm={0} maxFpm={2000} />);
    expect(el()).toHaveAttribute('aria-valuemin', '-2000');
    expect(el()).toHaveAttribute('aria-valuemax', '2000');
  });

  it('clamps to maxFpm', () => {
    render(<VerticalSpeedIndicator fpm={5000} maxFpm={2000} />);
    expect(el()).toHaveAttribute('aria-valuenow', '2000');
  });

  it('clamps negative to -maxFpm', () => {
    render(<VerticalSpeedIndicator fpm={-5000} maxFpm={2000} />);
    expect(el()).toHaveAttribute('aria-valuenow', '-2000');
  });

  it('builds a default aria-label for climb', () => {
    render(<VerticalSpeedIndicator fpm={500} />);
    expect(el()).toHaveAttribute('aria-label', expect.stringContaining('+500'));
  });

  it('builds a default aria-label for descent', () => {
    render(<VerticalSpeedIndicator fpm={-300} />);
    expect(el()).toHaveAttribute('aria-label', expect.stringContaining('-300'));
  });

  it('prefers a caller-supplied aria-label', () => {
    render(<VerticalSpeedIndicator fpm={0} ariaLabel="VSI" />);
    expect(el()).toHaveAttribute('aria-label', 'VSI');
  });

  it('treats NaN fpm as zero', () => {
    render(<VerticalSpeedIndicator fpm={NaN} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
  });

  it('treats Infinity fpm as zero', () => {
    render(<VerticalSpeedIndicator fpm={Infinity} maxFpm={2000} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
  });

  it('renders a needle', () => {
    render(<VerticalSpeedIndicator fpm={500} />);
    expect(screen.getByTestId('kglab-vsi-needle')).toBeInTheDocument();
  });

  it('applies disabled class', () => {
    render(<VerticalSpeedIndicator fpm={0} disabled />);
    expect(el().className).toContain('kglab-vsi--disabled');
  });

  it('applies custom className', () => {
    render(<VerticalSpeedIndicator fpm={0} className="panel-vsi" />);
    expect(el().className).toContain('panel-vsi');
  });

  /**
   * The clamp keeps the needle on the glass. `maxFpm` is a face this component
   * picked, so a rate past it is a real descent, and the dial renders no
   * digits - `aria-valuetext` is the only slot a caller cannot overwrite.
   */
  it('announces a descent steeper than the face', () => {
    render(<VerticalSpeedIndicator fpm={-4000} maxFpm={2000} />);
    expect(el()).toHaveAttribute('aria-valuenow', '-2000');
    expect(el()).toHaveAttribute('aria-valuetext', '-4000 feet per minute');
  });

  it('keeps the reading when the caller supplies its own label', () => {
    render(<VerticalSpeedIndicator fpm={-4000} maxFpm={2000} ariaLabel="VS" />);
    expect(el()).toHaveAttribute('aria-label', 'VS');
    expect(el()).toHaveAttribute('aria-valuetext', '-4000 feet per minute');
  });

  it('keeps aria-valuenow inside the range it advertises', () => {
    render(<VerticalSpeedIndicator fpm={9000} maxFpm={2000} />);
    expect(el()).toHaveAttribute('aria-valuenow', '2000');
    expect(el()).toHaveAttribute('aria-valuemax', '2000');
    expect(el()).toHaveAttribute('aria-valuetext', '+9000 feet per minute');
  });
});
