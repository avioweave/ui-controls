import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ComponentProps } from 'react';
import { CompassStrip } from './compass-strip.tsx';
import type { CompassMarker } from './compass-strip.tsx';

function renderCompass(
  props: Partial<ComponentProps<typeof CompassStrip>> = {}
) {
  return render(<CompassStrip headingDeg={0} {...props} />);
}

function meter() {
  return screen.getByRole('meter');
}

const markers: CompassMarker[] = [
  { bearingDeg: 45, label: 'Quest A', icon: '⚔️', kind: 'quest' },
  { bearingDeg: 270, label: 'Town', icon: '🏘️' },
];

describe('CompassStrip', () => {
  it('renders as a meter with heading and cardinal valuetext', () => {
    renderCompass({ headingDeg: 90 });

    expect(meter()).toHaveAttribute('aria-valuemin', '0');
    expect(meter()).toHaveAttribute('aria-valuemax', '360');
    expect(meter()).toHaveAttribute('aria-valuenow', '90');
    expect(meter()).toHaveAttribute('aria-valuetext', '90° E');
    expect(meter()).toHaveAttribute('aria-label', 'Compass');
  });

  it('takes a custom aria label', () => {
    renderCompass({ ariaLabel: 'Ship heading' });

    expect(meter()).toHaveAttribute('aria-label', 'Ship heading');
  });

  it('shows the numeric heading and cardinal beneath the strip', () => {
    renderCompass({ headingDeg: 180 });

    expect(screen.getByText('180° S')).toBeInTheDocument();
  });

  it('hides the heading readout on request', () => {
    renderCompass({ headingDeg: 180, showHeading: false });

    expect(screen.queryByText('180° S')).not.toBeInTheDocument();
  });

  it('shows cardinal and intercardinal labels by default', () => {
    renderCompass({ headingDeg: 0, fovDeg: 180 });

    expect(screen.getByText('N')).toBeInTheDocument();
    expect(screen.getByText('NE')).toBeInTheDocument();
    expect(screen.getByText('E')).toBeInTheDocument();
    expect(screen.getByText('NW')).toBeInTheDocument();
  });

  it('hides intercardinal labels on request', () => {
    renderCompass({ headingDeg: 0, fovDeg: 180, showIntercardinals: false });

    expect(screen.getByText('N')).toBeInTheDocument();
    expect(screen.getByText('E')).toBeInTheDocument();
    expect(screen.queryByText('NE')).not.toBeInTheDocument();
  });

  it('only shows cardinals within the field of view', () => {
    renderCompass({ headingDeg: 0, fovDeg: 30 });

    expect(screen.getByText('N')).toBeInTheDocument();
    expect(screen.queryByText('E')).not.toBeInTheDocument();
    expect(screen.queryByText('NE')).not.toBeInTheDocument();
  });

  describe('heading normalization', () => {
    it('normalizes a heading above 360', () => {
      renderCompass({ headingDeg: 450 });

      expect(meter()).toHaveAttribute('aria-valuenow', '90');
      expect(meter()).toHaveAttribute('aria-valuetext', '90° E');
    });

    it('normalizes a negative heading', () => {
      renderCompass({ headingDeg: -90 });

      expect(meter()).toHaveAttribute('aria-valuenow', '270');
      expect(meter()).toHaveAttribute('aria-valuetext', '270° W');
    });

    it('treats a non-finite heading as north', () => {
      renderCompass({ headingDeg: Number.NaN });

      expect(meter()).toHaveAttribute('aria-valuenow', '0');
      expect(meter()).toHaveAttribute('aria-valuetext', '0° N');
    });
  });

  describe('cardinal direction labels', () => {
    it.each([
      [0, 'N'],
      [22, 'N'],
      [23, 'NE'],
      [67, 'NE'],
      [68, 'E'],
      [112, 'E'],
      [113, 'SE'],
      [157, 'SE'],
      [158, 'S'],
      [202, 'S'],
      [203, 'SW'],
      [247, 'SW'],
      [248, 'W'],
      [292, 'W'],
      [293, 'NW'],
      [337, 'NW'],
      [338, 'N'],
      [359, 'N'],
    ])('heading %i° maps to %s', (deg, expected) => {
      renderCompass({ headingDeg: deg });

      expect(meter()).toHaveAttribute('aria-valuetext', `${deg}° ${expected}`);
    });
  });

  describe('markers', () => {
    it('shows markers within the field of view', () => {
      const { container } = renderCompass({
        headingDeg: 45,
        fovDeg: 90,
        markers,
      });

      const markerEls = container.querySelectorAll(
        '.kglab-compass-strip-marker'
      );
      expect(markerEls).toHaveLength(1);
      expect(markerEls[0]).toHaveTextContent('⚔️');
      expect(markerEls[0]).toHaveAttribute('title', 'Quest A');
      expect(markerEls[0]).toHaveAttribute('data-kind', 'quest');
    });

    it('hides markers outside the field of view', () => {
      const { container } = renderCompass({
        headingDeg: 0,
        fovDeg: 30,
        markers,
      });

      expect(
        container.querySelectorAll('.kglab-compass-strip-marker')
      ).toHaveLength(0);
    });

    it('falls back to the label when a marker has no icon', () => {
      const { container } = renderCompass({
        headingDeg: 270,
        fovDeg: 90,
        markers: [{ bearingDeg: 270, label: 'Town' }],
      });

      const markerEl = container.querySelector('.kglab-compass-strip-marker');
      expect(markerEl).toHaveTextContent('Town');
    });

    it('positions markers proportionally within the strip', () => {
      const { container } = renderCompass({
        headingDeg: 0,
        fovDeg: 90,
        markers: [{ bearingDeg: 45, label: 'Mid-right' }],
      });

      const markerEl = container.querySelector('.kglab-compass-strip-marker');
      expect(markerEl).toHaveStyle({ left: '75%' });
    });

    it('positions a marker at center when it matches the heading', () => {
      const { container } = renderCompass({
        headingDeg: 90,
        fovDeg: 90,
        markers: [{ bearingDeg: 90, label: 'Here' }],
      });

      const markerEl = container.querySelector('.kglab-compass-strip-marker');
      expect(markerEl).toHaveStyle({ left: '50%' });
    });
  });

  describe('wrapping', () => {
    it('wraps cardinals across the 360/0 boundary', () => {
      renderCompass({ headingDeg: 350, fovDeg: 90 });

      expect(screen.getByText('N')).toBeInTheDocument();
    });

    it('wraps markers across the 360/0 boundary', () => {
      const { container } = renderCompass({
        headingDeg: 350,
        fovDeg: 90,
        markers: [{ bearingDeg: 10, label: 'Ahead' }],
      });

      expect(
        container.querySelectorAll('.kglab-compass-strip-marker')
      ).toHaveLength(1);
    });
  });

  it('floors fovDeg at 1', () => {
    renderCompass({ headingDeg: 0, fovDeg: 0 });

    expect(meter()).toHaveAttribute('aria-valuenow', '0');
  });

  it('adds the disabled class', () => {
    const { container } = renderCompass({ disabled: true });

    expect(container.firstChild).toHaveClass('kglab-compass-strip--disabled');
  });

  it('exposes disabled state to assistive tech', () => {
    render(<CompassStrip headingDeg={0} disabled />);

    expect(screen.getByTestId('kglab-compass-strip')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('rounds a heading just under 360 to 0° N instead of 360° N', () => {
    renderCompass({ headingDeg: 359.6 });

    expect(meter()).toHaveAttribute('aria-valuenow', '0');
    expect(meter()).toHaveAttribute('aria-valuetext', '0° N');
  });

  it('falls back to a 90° field of view when fovDeg is non-finite', () => {
    const { container } = renderCompass({
      headingDeg: 0,
      fovDeg: Number.NaN,
      markers: [{ bearingDeg: 45, label: 'Mid-right' }],
    });

    expect(meter()).toHaveAttribute('aria-valuenow', '0');
    expect(
      container.querySelectorAll('.kglab-compass-strip-marker')
    ).toHaveLength(1);
  });

  it('renders the center needle', () => {
    const { container } = renderCompass();

    expect(
      container.querySelector('.kglab-compass-strip-needle')
    ).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    const { container } = renderCompass({ className: 'my-compass' });

    expect(container.firstChild).toHaveClass('my-compass');
  });
});
