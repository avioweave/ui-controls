import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from './status-badge.tsx';

describe('StatusBadge', () => {
  it('renders children with neutral variant by default', () => {
    render(<StatusBadge>Idle</StatusBadge>);

    const badge = screen.getByText('Idle');
    expect(badge).toHaveClass(
      'kglab-status-badge',
      'kglab-status-badge-neutral'
    );
  });

  it('applies the success variant class', () => {
    render(<StatusBadge variant="success">Online</StatusBadge>);

    expect(screen.getByText('Online')).toHaveClass(
      'kglab-status-badge-success'
    );
  });

  it('applies the warning variant class', () => {
    render(<StatusBadge variant="warning">Low HP</StatusBadge>);

    expect(screen.getByText('Low HP')).toHaveClass(
      'kglab-status-badge-warning'
    );
  });

  it('applies the primary variant class', () => {
    render(<StatusBadge variant="primary">Active Quest</StatusBadge>);

    expect(screen.getByText('Active Quest')).toHaveClass(
      'kglab-status-badge-primary'
    );
  });

  it('applies the secondary variant class', () => {
    render(<StatusBadge variant="secondary">Side Quest</StatusBadge>);

    expect(screen.getByText('Side Quest')).toHaveClass(
      'kglab-status-badge-secondary'
    );
  });

  it('applies the danger variant class', () => {
    render(<StatusBadge variant="danger">Critical</StatusBadge>);

    expect(screen.getByText('Critical')).toHaveClass(
      'kglab-status-badge-danger'
    );
  });

  it('applies the info variant class', () => {
    render(<StatusBadge variant="info">New Area</StatusBadge>);

    expect(screen.getByText('New Area')).toHaveClass('kglab-status-badge-info');
  });

  it('passes through className', () => {
    render(<StatusBadge className="extra">Active</StatusBadge>);

    expect(screen.getByText('Active')).toHaveClass('extra');
  });

  it('has status role for screen readers', () => {
    render(<StatusBadge variant="danger">Critical</StatusBadge>);

    expect(screen.getByRole('status')).toHaveTextContent('Critical');
  });
});
