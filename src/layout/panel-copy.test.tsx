import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PanelCopy, PanelCopyStack } from './panel-copy.tsx';

describe('panel copy', () => {
  it('renders a single paragraph of copy', () => {
    render(<PanelCopy>Guidance</PanelCopy>);

    expect(screen.getByText('Guidance')).toBeInTheDocument();
  });

  it('renders a stack of paragraphs', () => {
    render(<PanelCopyStack items={['First', 'Second']} />);

    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
  });
});
