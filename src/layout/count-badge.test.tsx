import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CountBadge } from './count-badge.tsx';

describe('CountBadge', () => {
  it('renders the count next to children', () => {
    render(<CountBadge count={5}>Items</CountBadge>);
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Items')).toBeInTheDocument();
  });

  it('hides the badge when count is zero', () => {
    render(<CountBadge count={0}>Items</CountBadge>);
    expect(screen.getByText('Items')).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('hides the badge when count is negative', () => {
    render(<CountBadge count={-1}>Items</CountBadge>);
    expect(screen.queryByLabelText('-1')).not.toBeInTheDocument();
  });

  it('caps display at max with a plus suffix', () => {
    render(
      <CountBadge count={150} max={99}>
        Items
      </CountBadge>
    );
    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('shows the exact count when at the max', () => {
    render(
      <CountBadge count={99} max={99}>
        Items
      </CountBadge>
    );
    expect(screen.getByText('99')).toBeInTheDocument();
  });

  it('uses a custom max', () => {
    render(
      <CountBadge count={10} max={9}>
        Items
      </CountBadge>
    );
    expect(screen.getByText('9+')).toBeInTheDocument();
  });

  it('applies the variant class', () => {
    render(
      <CountBadge count={3} variant="success">
        Items
      </CountBadge>
    );
    expect(screen.getByText('3')).toHaveClass('kglab-count-badge-success');
  });

  it('defaults to danger variant', () => {
    render(<CountBadge count={1}>Items</CountBadge>);
    expect(screen.getByText('1')).toHaveClass('kglab-count-badge-danger');
  });

  it('sets aria-label with the actual count', () => {
    render(<CountBadge count={42}>Items</CountBadge>);
    expect(screen.getByLabelText('42')).toBeInTheDocument();
  });

  it('accepts a custom aria-label', () => {
    render(
      <CountBadge count={3} ariaLabel="3 unread messages">
        Mail
      </CountBadge>
    );
    expect(screen.getByLabelText('3 unread messages')).toBeInTheDocument();
  });
});
