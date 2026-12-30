import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ActionRow } from './action-row.tsx';

describe('ActionRow', () => {
  it('wraps children in a package-scoped row', () => {
    render(<ActionRow>Content</ActionRow>);

    const row = screen.getByText('Content');
    expect(row).toHaveClass('kglab-action-row');
    expect(row).not.toHaveClass('kglab-action-row-inline');
  });

  it('adds the inline modifier when asked', () => {
    render(<ActionRow inline>Content</ActionRow>);

    expect(screen.getByText('Content')).toHaveClass('kglab-action-row-inline');
  });
});
