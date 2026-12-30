import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ShellFooterLinks } from './shell-footer-links.tsx';

describe('ShellFooterLinks', () => {
  it('renders one anchor per link', () => {
    render(
      <ShellFooterLinks
        links={[
          { href: 'https://example.com/repo', label: 'Repo' },
          { href: 'https://example.com/docs', label: 'Docs' },
        ]}
      />
    );

    expect(screen.getByRole('link', { name: 'Repo' })).toHaveAttribute(
      'href',
      'https://example.com/repo'
    );
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('renders nothing but the container when there are no links', () => {
    render(<ShellFooterLinks links={[]} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('uses the default aria-label when none is provided', () => {
    render(
      <ShellFooterLinks
        links={[{ href: 'https://example.com', label: 'Link' }]}
      />
    );

    expect(screen.getByLabelText('Project links')).toBeInTheDocument();
  });

  it('accepts a custom aria-label', () => {
    render(
      <ShellFooterLinks
        links={[{ href: 'https://example.com', label: 'Link' }]}
        ariaLabel="Footer navigation"
      />
    );

    expect(screen.getByLabelText('Footer navigation')).toBeInTheDocument();
  });
});
