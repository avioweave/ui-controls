import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Announce } from './announce.tsx';

describe('Announce', () => {
  it('is polite by default', () => {
    render(<Announce>ready</Announce>);

    const region = screen.getByText('ready');

    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.getAttribute('aria-atomic')).toBe('true');
  });

  it('interrupts when the moment cannot wait', () => {
    render(<Announce assertive>time is up</Announce>);

    expect(screen.getByText('time is up').getAttribute('aria-live')).toBe(
      'assertive'
    );
  });

  it('keeps the caller class beside its own', () => {
    render(<Announce className="mine">x</Announce>);

    expect(screen.getByText('x').className).toBe('kglab-announce mine');
  });
});
