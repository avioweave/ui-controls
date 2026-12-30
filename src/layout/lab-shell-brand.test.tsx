import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LabShellBrand } from './lab-shell-brand.tsx';
import { ShellFooterLinks } from './shell-footer-links.tsx';
import { ShellLogoImage } from './shell-logo-image.tsx';

describe('LabShellBrand', () => {
  it('renders brand content and footer links', () => {
    render(
      <>
        <LabShellBrand
          label="Public Dev Lab"
          logo={<ShellLogoImage src="/logo.png" alt="Demo logo" />}
          title="Lab Controls"
          description="Reusable controls for test surfaces."
        />
        <ShellFooterLinks
          links={[
            { href: 'https://example.com/repo', label: 'Repo' },
            { href: 'https://example.com/home', label: 'Home' },
          ]}
        />
      </>
    );

    expect(screen.getByText('Public Dev Lab')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Demo logo' })).toHaveAttribute(
      'src',
      '/logo.png'
    );
    expect(screen.getByRole('link', { name: 'Repo' })).toHaveAttribute(
      'href',
      'https://example.com/repo'
    );
  });

  it('omits the eyebrow and lede when label and description are absent', () => {
    const { container } = render(<LabShellBrand title="Minimal" />);

    expect(
      screen.getByRole('heading', { name: 'Minimal' })
    ).toBeInTheDocument();
    expect(screen.queryByText('Public Dev Lab')).not.toBeInTheDocument();
    expect(container.querySelector('.kglab-eyebrow')).toBeNull();
    expect(container.querySelector('.kglab-lede')).toBeNull();
  });

  it('applies className and style', () => {
    const { container } = render(
      <LabShellBrand
        title="Styled"
        className="custom-brand"
        style={{ color: 'red' }}
      />
    );

    const block = container.querySelector('.kglab-brand-block');
    expect(block).toHaveClass('custom-brand');
    expect(block).toHaveStyle({ color: 'rgb(255, 0, 0)' });
  });
});
