import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FieldGrid } from './field-grid.tsx';

describe('FieldGrid', () => {
  it('wraps fields and keeps caller class names', () => {
    render(
      <FieldGrid className="extra">
        <span>Child</span>
      </FieldGrid>
    );

    expect(screen.getByText('Child').closest('.extra')).toBeInTheDocument();
  });
});
