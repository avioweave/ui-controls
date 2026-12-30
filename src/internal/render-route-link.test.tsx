import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRouteLink } from './render-route-link.tsx';

const input = {
  path: '/hash',
  className: 'route-link',
  isActive: false,
  children: 'Hash',
};

describe('renderRouteLink', () => {
  it('renders a plain anchor when no custom renderer is supplied', () => {
    render(<>{renderRouteLink(input)}</>);

    const link = screen.getByRole('link', { name: 'Hash' });
    expect(link).toHaveAttribute('href', '/hash');
    expect(link).toHaveClass('route-link');
    expect(link).not.toHaveAttribute('aria-current');
  });

  it('marks the active route for assistive tech', () => {
    render(<>{renderRouteLink({ ...input, isActive: true })}</>);

    expect(screen.getByRole('link', { name: 'Hash' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('delegates to a custom renderer when provided', () => {
    render(
      <>
        {renderRouteLink(input, (linkInput) => (
          <span>Custom {linkInput.path}</span>
        ))}
      </>
    );

    expect(screen.getByText('Custom /hash')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
