import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KeyBadge } from './key-badge.tsx';

describe('KeyBadge', () => {
  it('renders a kbd element with the key text', () => {
    render(<KeyBadge>Esc</KeyBadge>);

    const kbd = screen.getByText('Esc');
    expect(kbd.tagName).toBe('KBD');
    expect(kbd).toHaveClass('kglab-key-badge');
  });

  it('passes through className', () => {
    render(<KeyBadge className="extra">W</KeyBadge>);

    expect(screen.getByText('W')).toHaveClass('extra');
  });
});
