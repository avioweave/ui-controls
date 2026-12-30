import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from './avatar.tsx';

describe('Avatar', () => {
  it('renders an image when src is provided', () => {
    render(<Avatar src="/hero.png" alt="Hero portrait" />);

    const img = screen.getByRole('img', { name: 'Hero portrait' });
    expect(img).toHaveAttribute('src', '/hero.png');
    expect(img).toHaveClass('kglab-avatar-image');
  });

  it('renders a fallback when no src is given', () => {
    render(<Avatar fallback="W" />);

    expect(screen.getByText('W')).toHaveClass('kglab-avatar-fallback');
  });

  it('defaults fallback to ? when neither src nor fallback is given', () => {
    render(<Avatar />);

    expect(screen.getByText('?')).toBeInTheDocument();
  });

  it('applies the size class', () => {
    const { container } = render(<Avatar size="lg" fallback="X" />);

    expect(container.querySelector('.kglab-avatar-lg')).toBeInTheDocument();
  });

  it('defaults to md size', () => {
    const { container } = render(<Avatar fallback="M" />);

    expect(container.querySelector('.kglab-avatar-md')).toBeInTheDocument();
  });

  it('renders a status indicator when status is provided', () => {
    const { container } = render(<Avatar status="online" fallback="A" />);

    const indicator = container.querySelector('.kglab-avatar-status-online');
    expect(indicator).toBeInTheDocument();
    expect(indicator).toHaveAttribute('aria-label', 'online');
  });

  it('omits the status indicator when no status is given', () => {
    const { container } = render(<Avatar fallback="B" />);

    expect(container.querySelector('.kglab-avatar-status')).toBeNull();
  });

  it.each(['online', 'away', 'busy', 'offline'] as const)(
    'supports the %s status',
    (status) => {
      const { container } = render(<Avatar status={status} fallback="S" />);

      expect(
        container.querySelector(`.kglab-avatar-status-${status}`)
      ).toBeInTheDocument();
    }
  );

  it('passes through className', () => {
    const { container } = render(<Avatar className="custom" fallback="C" />);

    expect(container.querySelector('.kglab-avatar.custom')).toBeInTheDocument();
  });
});
