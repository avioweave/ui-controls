import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GroupedRouteList } from './grouped-route-list.tsx';

describe('GroupedRouteList', () => {
  const items = [
    { id: 'hash-a', path: '/hash-a', groupId: 'analysis', title: 'Hash' },
    { id: 'noise-a', path: '/noise-a', groupId: 'preview', title: 'Noise' },
    { id: 'prng-a', path: '/prng-a', groupId: 'analysis', title: 'PRNG' },
  ] as const;

  const groups = [
    { id: 'analysis', label: 'Analysis', summary: 'Measured checks.' },
    { id: 'preview', label: 'Preview', summary: 'Visual surfaces.' },
  ] as const;

  it('renders grouped route list with active path and custom links', () => {
    render(
      <GroupedRouteList
        items={items}
        groups={groups}
        getGroupId={(item) => item.groupId}
        currentPath="/prng-a"
        renderLink={({ path, className, isActive, children }) => (
          <a
            className={className}
            data-active={isActive ? 'yes' : 'no'}
            href={`#${path}`}
          >
            {children}
          </a>
        )}
      />
    );

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '#/'
    );
    expect(screen.getByRole('link', { name: /PRNG/ })).toHaveAttribute(
      'data-active',
      'yes'
    );
  });
});

describe('GroupedRouteList group state', () => {
  const items = [
    { id: 'hash-a', path: '/hash-a', groupId: 'analysis', title: 'Hash' },
    { id: 'noise-a', path: '/noise-a', groupId: 'preview', title: 'Noise' },
  ] as const;

  const groups = [
    { id: 'analysis', label: 'Analysis', summary: 'Measured checks.' },
    { id: 'preview', label: 'Preview', summary: 'Visual surfaces.' },
  ] as const;

  it('toggles a group open and closed from its summary', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <GroupedRouteList
        items={items}
        groups={groups}
        getGroupId={(item) => item.groupId}
      />
    );

    const [analysis, preview] = [
      ...container.querySelectorAll('.kglab-route-list-group'),
    ] as HTMLDetailsElement[];

    expect(analysis?.open).toBe(true);
    expect(preview?.open).toBe(false);

    await user.click(screen.getByText('Preview'));

    expect(preview?.open).toBe(true);

    await user.click(screen.getByText('Preview'));

    expect(preview?.open).toBe(false);
  });

  it('opens the first group again when the home path is active', () => {
    const { container } = render(
      <GroupedRouteList
        items={items}
        groups={groups}
        getGroupId={(item) => item.groupId}
        currentPath="/start"
        homePath="/start"
        homeLabel="Start"
        className="route-list"
        style={{ margin: '3px' }}
      />
    );

    expect(screen.getByRole('link', { name: 'Start' })).toHaveClass(
      'kglab-route-link-home'
    );
    expect(container.querySelector('.route-list')).toHaveStyle({
      margin: '3px',
    });

    const [analysis] = [
      ...container.querySelectorAll('.kglab-route-list-group'),
    ] as HTMLDetailsElement[];

    expect(analysis?.open).toBe(true);
  });

  it('leaves every group closed when nothing matches and there is no first group', () => {
    const { container } = render(
      <GroupedRouteList
        items={items}
        groups={[]}
        getGroupId={(item) => item.groupId}
        currentPath="/unknown"
      />
    );

    expect(container.querySelectorAll('.kglab-route-list-group')).toHaveLength(
      0
    );
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
  });

  it('accepts a custom primaryLabel for the home nav', () => {
    render(
      <GroupedRouteList
        items={items}
        groups={groups}
        getGroupId={(item) => item.groupId}
        primaryLabel="Main navigation"
      />
    );

    expect(screen.getByLabelText('Main navigation')).toBeInTheDocument();
  });

  it('skips groups without items and labels only string group names', () => {
    const { container } = render(
      <GroupedRouteList
        items={[items[0]]}
        groups={[
          { id: 'analysis', label: <span>Analysis</span> },
          { id: 'preview', label: 'Preview', summary: 'Visual surfaces.' },
        ]}
        getGroupId={(item) => item.groupId}
      />
    );

    expect(container.querySelectorAll('.kglab-route-list-group')).toHaveLength(
      1
    );
    expect(
      container.querySelector('.kglab-route-list-compact')
    ).not.toHaveAttribute('aria-label');
    expect(
      container.querySelector('.kglab-route-list-group-summary-text')
    ).not.toBeInTheDocument();
  });
});
