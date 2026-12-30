import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TestInputNote } from './test-input-note.tsx';

describe('TestInputNote', () => {
  it('renders note copy in its own class', () => {
    render(<TestInputNote>This test takes no inputs.</TestInputNote>);

    expect(screen.getByText('This test takes no inputs.')).toHaveClass(
      'kglab-test-input-note'
    );
  });
});
