import { render, screen } from '@testing-library/react';
import { within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LabShellBrandFromConfig } from './lab-shell-brand-from-config.tsx';

describe('LabShellBrandFromConfig', () => {
  it('renders a shell brand from plain config data', () => {
    const view = render(
      <LabShellBrandFromConfig
        brand={{
          label: 'Public Dev Lab',
          logoSrc: '/logo.png',
          logoAlt: 'Demo logo',
          title: 'Lab Controls',
          description: 'Reusable controls for test surfaces.',
        }}
      />
    );

    const root = view.container.firstElementChild as HTMLElement;
    if (!root) {
      throw new Error('Expected rendered brand root');
    }

    const brandView = within(root);

    expect(brandView.getByText('Public Dev Lab')).toBeInTheDocument();
    expect(brandView.getByRole('img', { name: 'Demo logo' })).toHaveAttribute(
      'src',
      '/logo.png'
    );
    expect(brandView.getByText('Lab Controls')).toBeInTheDocument();
  });
});

describe('LabShellBrandFromConfig optional props', () => {
  it('forwards the logo size, class name, and style', () => {
    const { container } = render(
      <LabShellBrandFromConfig
        brand={{
          label: 'Local',
          title: 'Lab Controls',
          description: 'Reusable controls',
          logoSrc: '/logo.png',
          logoAlt: 'Lab logo',
          logoSize: 48,
        }}
        className="brand"
        style={{ margin: '3px' }}
      />
    );

    expect(screen.getByAltText('Lab logo')).toHaveAttribute('width', '48');
    expect(container.querySelector('.brand')).toHaveStyle({ margin: '3px' });
  });

  it('omits the logo when the config lacks a source or alt text', () => {
    const { container } = render(
      <LabShellBrandFromConfig
        brand={{ title: 'Lab Controls', logoSrc: '/logo.png' }}
      />
    );

    expect(container.querySelector('img')).toBeNull();
  });
});
