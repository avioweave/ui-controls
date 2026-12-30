import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConfiguredLabAppShell } from './configured-lab-app-shell.tsx';

describe('ConfiguredLabAppShell', () => {
  it('renders configured app shell with brand, navigation, footer, and main content', () => {
    render(
      <ConfiguredLabAppShell
        brand={<div>Brand block</div>}
        navigation={<nav>Route list</nav>}
        footer={<div>Footer links</div>}
      >
        <div>Main content</div>
      </ConfiguredLabAppShell>
    );

    expect(screen.getByText('Brand block')).toBeInTheDocument();
    expect(screen.getByText('Route list')).toBeInTheDocument();
    expect(screen.getByText('Footer links')).toBeInTheDocument();
    expect(screen.getByText('Main content')).toBeInTheDocument();
  });
});
