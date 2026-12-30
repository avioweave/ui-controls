import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Breadcrumb } from './breadcrumb.tsx';

describe('Breadcrumb', () => {
  it('renders items with separators', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Quests', href: '/quests' },
          { label: 'Dragon Slayer' },
        ]}
      />
    );

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Quests')).toBeInTheDocument();
    expect(screen.getByText('Dragon Slayer')).toBeInTheDocument();
  });

  it('marks the last item as current page', () => {
    render(
      <Breadcrumb
        items={[{ label: 'Home', href: '/' }, { label: 'Settings' }]}
      />
    );

    expect(screen.getByText('Settings')).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('renders links for non-last items with href', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Inventory', href: '/inv' },
          { label: 'Weapons' },
        ]}
      />
    );

    const homeLink = screen.getByRole('link', { name: 'Home' });
    expect(homeLink).toHaveAttribute('href', '/');
  });

  it('renders buttons for items with onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Breadcrumb items={[{ label: 'Back', onClick }, { label: 'Current' }]} />
    );

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders custom separator', () => {
    const { container } = render(
      <Breadcrumb
        separator=">"
        items={[{ label: 'A', href: '/' }, { label: 'B' }]}
      />
    );

    const separators = container.querySelectorAll(
      '.kglab-breadcrumb-separator'
    );
    expect(separators).toHaveLength(1);
    expect(separators[0]).toHaveTextContent('>');
  });

  it('has accessible navigation landmark', () => {
    render(<Breadcrumb items={[{ label: 'Home' }]} />);

    expect(
      screen.getByRole('navigation', { name: 'Breadcrumb' })
    ).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<Breadcrumb items={[{ label: 'A' }]} className="custom" />);

    const nav = screen.getByRole('navigation');
    expect(nav).toHaveClass('kglab-breadcrumb', 'custom');
  });

  it('hides separators from screen readers', () => {
    const { container } = render(
      <Breadcrumb items={[{ label: 'A', href: '/' }, { label: 'B' }]} />
    );

    const separator = container.querySelector('.kglab-breadcrumb-separator');
    expect(separator).toHaveAttribute('aria-hidden', 'true');
  });
});
