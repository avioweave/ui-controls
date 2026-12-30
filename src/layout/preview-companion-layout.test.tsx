import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PreviewCompanionLayout } from './preview-companion-layout.tsx';

describe('PreviewCompanionLayout', () => {
  it('renders the preview beside its companion content', () => {
    render(
      <PreviewCompanionLayout
        preview={<span>Preview body</span>}
        companion={<span>Companion body</span>}
      />
    );

    expect(screen.getByText('Preview body')).toBeInTheDocument();
    expect(screen.getByText('Companion body')).toBeInTheDocument();
  });
});

describe('PreviewCompanionLayout styling', () => {
  it('applies a custom class name and style', () => {
    const { container } = render(
      <PreviewCompanionLayout
        preview={<div>Preview body</div>}
        companion={<div>Companion body</div>}
        className="preview-companion"
        style={{ margin: '3px' }}
      />
    );

    expect(container.querySelector('.preview-companion')).toHaveStyle({
      margin: '3px',
    });
  });
});
