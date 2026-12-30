import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CanvasFrame } from './canvas-frame.tsx';
import {
  createHelpToolbarItem,
  createResetToolbarItem,
} from './action-toolbar-item.tsx';

describe('CanvasFrame', () => {
  it('renders toolbar items in a canvas frame', () => {
    render(
      <CanvasFrame
        title="Chart"
        actionItems={[
          createResetToolbarItem({ key: 'reset', onClick: vi.fn() }),
          createHelpToolbarItem({ key: 'help', onClick: vi.fn() }),
        ]}
      />
    );

    expect(screen.getByText('Chart')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reset view' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Show information' })
    ).toBeInTheDocument();
  });
});

describe('CanvasFrame content fallbacks', () => {
  it('renders a canvas from the ref and a caption when no children or footer are given', () => {
    const canvasRef = createRef<HTMLCanvasElement>();

    const { container } = render(
      <CanvasFrame
        title="Preview"
        titleElement="h3"
        canvasRef={canvasRef}
        canvasLabel="Preview chart"
        caption="Rendered at 2x"
      />
    );

    expect(screen.getByText('Preview').tagName).toBe('H3');
    expect(canvasRef.current).toBeInstanceOf(HTMLCanvasElement);
    expect(
      screen.getByRole('img', { name: 'Preview chart' })
    ).toBeInTheDocument();
    expect(screen.getByText('Rendered at 2x')).toBeInTheDocument();
    expect(
      container.querySelector('.kglab-canvas-head-actions')
    ).not.toBeInTheDocument();
  });

  it('prefers explicit actions over toolbar items', () => {
    render(
      <CanvasFrame
        title="Preview"
        actions={<button type="button">Custom action</button>}
        actionItems={[
          createResetToolbarItem({ key: 'reset', onClick: vi.fn() }),
        ]}
      >
        <p>Canvas body</p>
      </CanvasFrame>
    );

    expect(
      screen.getByRole('button', { name: 'Custom action' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reset view' })
    ).not.toBeInTheDocument();
    expect(screen.getByText('Canvas body')).toBeInTheDocument();
  });
});
