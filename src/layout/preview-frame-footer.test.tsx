import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PreviewFrameFooter } from './preview-frame-footer.tsx';

describe('PreviewFrameFooter', () => {
  it('renders status, facts, and note content', () => {
    render(
      <PreviewFrameFooter
        status="Rendered in 12 ms"
        facts={[{ label: 'Seed', value: '1337' }]}
        note="Drag to pan."
      />
    );

    expect(screen.getByText('Rendered in 12 ms')).toBeInTheDocument();
    expect(screen.getByText('1337')).toBeInTheDocument();
    expect(screen.getByText('Drag to pan.')).toBeInTheDocument();
  });

  it('renders nothing when there is no content to show', () => {
    const { container } = render(<PreviewFrameFooter />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders only the status when facts and note are absent', () => {
    render(<PreviewFrameFooter status="Rendered in 12 ms" />);

    expect(screen.getByText('Rendered in 12 ms')).toBeInTheDocument();
    expect(screen.queryByText('Drag to pan.')).toBeNull();
  });

  it('renders only the note when status and facts are absent', () => {
    render(<PreviewFrameFooter note="Drag to pan." />);

    expect(screen.getByText('Drag to pan.')).toBeInTheDocument();
  });
});
