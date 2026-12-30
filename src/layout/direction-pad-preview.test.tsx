import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DirectionPad } from './direction-pad.tsx';

describe('DirectionPad in preview surfaces', () => {
  it('re-exports direction pad for preview-heavy surfaces', () => {
    render(
      <DirectionPad
        label="Move"
        hint="Drag to steer"
        onChange={vi.fn()}
        defaultValue={{ x: 0, y: 0 }}
      />
    );

    expect(screen.getByText('Move')).toBeInTheDocument();
  });
});
