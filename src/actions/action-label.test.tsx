import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ActionLabel } from './action-label.tsx';

describe('ActionLabel', () => {
  it('renders a label styled like an action button', () => {
    render(<ActionLabel htmlFor="upload">Upload</ActionLabel>);

    const label = screen.getByText('Upload');
    expect(label).toHaveClass('kglab-action-button');
    expect(label).toHaveAttribute('for', 'upload');
  });

  it('keeps caller class names', () => {
    render(<ActionLabel className="extra">Upload</ActionLabel>);

    expect(screen.getByText('Upload')).toHaveClass(
      'kglab-action-button',
      'extra'
    );
  });
});
