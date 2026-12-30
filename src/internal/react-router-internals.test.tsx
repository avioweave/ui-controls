import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import {
  getGroupedShellItemGroupId,
  renderReactRouterLink,
  resolveHostname,
} from './react-router-internals.tsx';

const linkInput = {
  path: '/hash',
  className: 'route-link',
  isActive: false,
  children: 'Hash',
};

describe('renderReactRouterLink', () => {
  it('renders a NavLink to the given path', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        {renderReactRouterLink({ ...linkInput, item: { path: '/hash' } })}
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Hash' })).toHaveAttribute(
      'href',
      '/hash'
    );
  });

  it('labels an itemless link as Home by default', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        {renderReactRouterLink(linkInput)}
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
  });

  it('keeps the supplied children when the home link opts in', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        {renderReactRouterLink(linkInput, { homeUsesItemChildren: true })}
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Hash' })).toBeInTheDocument();
  });

  it('marks the active link with an active class', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        {renderReactRouterLink({ ...linkInput, isActive: true })}
      </MemoryRouter>
    );

    expect(screen.getByRole('link')).toHaveClass('route-link', 'active');
  });
});

describe('resolveHostname', () => {
  it('prefers an explicit hostname', () => {
    expect(resolveHostname('example.com')).toBe('example.com');
  });

  it('falls back to the current location hostname', () => {
    expect(resolveHostname()).toBe(window.location.hostname);
  });
});

describe('getGroupedShellItemGroupId', () => {
  const item = { path: '/hash', title: 'Hash', groupId: 'core' as const };

  it('uses an explicit getGroupId when supplied', () => {
    expect(
      getGroupedShellItemGroupId(
        {
          brand: { title: 'Lab' },
          items: [item],
          groups: [{ id: 'core', label: 'Core' }],
          getGroupId: () => 'core' as const,
        },
        item
      )
    ).toBe('core');
  });

  it('falls back to reading the configured group key', () => {
    expect(
      getGroupedShellItemGroupId(
        {
          brand: { title: 'Lab' },
          items: [item],
          groups: [{ id: 'core', label: 'Core' }],
          groupIdKey: 'groupId',
        },
        item
      )
    ).toBe('core');
  });
});
