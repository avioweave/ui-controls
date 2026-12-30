import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ShellLogoImage } from './shell-logo-image.tsx';

describe('ShellLogoImage', () => {
  it('renders the logo with its alt text and a default size', () => {
    render(<ShellLogoImage src="/logo.png" alt="Lab logo" />);

    const image = screen.getByRole('img', { name: 'Lab logo' });
    expect(image).toHaveAttribute('src', '/logo.png');
    expect(image).toHaveAttribute('width', '96');
  });

  it('honours an explicit size', () => {
    render(<ShellLogoImage src="/logo.png" alt="Lab logo" size={40} />);

    expect(screen.getByRole('img', { name: 'Lab logo' })).toHaveAttribute(
      'width',
      '40'
    );
  });
});
