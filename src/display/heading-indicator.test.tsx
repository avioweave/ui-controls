import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HeadingIndicator } from './heading-indicator.tsx';

const el = () => screen.getByTestId('kglab-heading');

describe('HeadingIndicator', () => {
  it('renders', () => {
    render(<HeadingIndicator headingDeg={0} />);
    expect(el()).toBeInTheDocument();
  });

  it('uses role=meter', () => {
    render(<HeadingIndicator headingDeg={0} />);
    expect(el()).toHaveAttribute('role', 'meter');
  });

  it('sets aria-valuenow to the heading', () => {
    render(<HeadingIndicator headingDeg={270} />);
    expect(el()).toHaveAttribute('aria-valuenow', '270');
  });

  it('normalizes negative headings', () => {
    render(<HeadingIndicator headingDeg={-90} />);
    expect(el()).toHaveAttribute('aria-valuenow', '270');
  });

  it('normalizes headings above 360', () => {
    render(<HeadingIndicator headingDeg={450} />);
    expect(el()).toHaveAttribute('aria-valuenow', '90');
  });

  it('builds a default aria-label', () => {
    render(<HeadingIndicator headingDeg={180} />);
    expect(el()).toHaveAttribute('aria-label', expect.stringContaining('180'));
  });

  it('includes bug in the label when supplied', () => {
    render(<HeadingIndicator headingDeg={90} bugDeg={270} />);
    expect(el()).toHaveAttribute(
      'aria-label',
      expect.stringContaining('bug 270')
    );
  });

  it('prefers a caller-supplied aria-label', () => {
    render(<HeadingIndicator headingDeg={0} ariaLabel="DG" />);
    expect(el()).toHaveAttribute('aria-label', 'DG');
  });

  it('treats NaN heading as zero', () => {
    render(<HeadingIndicator headingDeg={NaN} />);
    expect(el()).toHaveAttribute('aria-valuenow', '0');
  });

  it('renders the heading bug when supplied', () => {
    render(<HeadingIndicator headingDeg={0} bugDeg={90} />);
    expect(screen.getByTestId('kglab-heading-bug')).toBeInTheDocument();
  });

  it('does not render the bug when not supplied', () => {
    render(<HeadingIndicator headingDeg={0} />);
    expect(screen.queryByTestId('kglab-heading-bug')).toBeNull();
  });

  it('ignores NaN bugDeg', () => {
    render(<HeadingIndicator headingDeg={0} bugDeg={NaN} />);
    expect(screen.queryByTestId('kglab-heading-bug')).toBeNull();
  });

  it('applies disabled class', () => {
    render(<HeadingIndicator headingDeg={0} disabled />);
    expect(el().className).toContain('kglab-heading--disabled');
  });

  it('applies custom className', () => {
    render(<HeadingIndicator headingDeg={0} className="panel-dg" />);
    expect(el().className).toContain('panel-dg');
  });
});
