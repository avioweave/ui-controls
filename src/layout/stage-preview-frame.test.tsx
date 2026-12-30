import { createRef } from 'react';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PlayableStagePreviewFrame } from './stage-preview-frame.tsx';
import { PreviewFrameFooter } from './preview-frame-footer.tsx';
import { createPreviewFrameFooterFact } from './preview-frame-footer-fact.tsx';
import { StagePreviewFrame } from './stage-preview-frame.tsx';

describe('StagePreviewFrame', () => {
  it('renders a stage preview shell and footer facts', () => {
    render(
      <>
        <StagePreviewFrame title="Terrain" stageMinHeight={320} />
        <PreviewFrameFooter
          status="Ready"
          facts={[createPreviewFrameFooterFact('Chunk', '12,8')]}
          note="Drag to pan"
        />
      </>
    );

    expect(screen.getByText('Terrain')).toBeInTheDocument();
    expect(screen.getByText('Ready')).toBeInTheDocument();
    expect(screen.getByText('Chunk:')).toBeInTheDocument();
    expect(screen.getByText('Drag to pan')).toBeInTheDocument();
  });

  it('renders a playable stage preview shell with play and help controls', () => {
    render(
      <PlayableStagePreviewFrame
        title="Arena"
        paused={true}
        onReset={vi.fn()}
        onTogglePaused={vi.fn()}
        onHelp={vi.fn()}
        stageMinHeight={280}
      />
    );

    expect(screen.getByText('Arena')).toBeInTheDocument();
    const arenaFrame = screen
      .getByText('Arena')
      .closest('.kglab-canvas-frame')!;

    if (!arenaFrame) {
      throw new Error('Expected Arena frame');
    }

    const arenaView = within(arenaFrame as HTMLElement);

    expect(
      arenaView.getByRole('button', { name: 'Reset view' })
    ).toBeInTheDocument();
    expect(
      arenaView.getByRole('button', { name: 'Resume' })
    ).toBeInTheDocument();
    expect(
      arenaView.getByRole('button', { name: 'Show information' })
    ).toBeInTheDocument();
  });
});

describe('StagePreviewFrame optional props', () => {
  it('forwards every optional frame and stage prop', () => {
    const stageRef = createRef<HTMLDivElement>();

    const { container } = render(
      <StagePreviewFrame
        title="Terrain"
        titleElement="h3"
        actions={<button type="button">Reset view</button>}
        className="preview-frame"
        footer={<p>Frame footer</p>}
        stageRef={stageRef}
        stageMinHeight={320}
        stageClassName="preview-stage"
        stageStyle={{ margin: '3px' }}
      />
    );

    expect(screen.getByText('Terrain').tagName).toBe('H3');
    expect(
      screen.getByRole('button', { name: 'Reset view' })
    ).toBeInTheDocument();
    expect(screen.getByText('Frame footer')).toBeInTheDocument();
    expect(container.querySelector('.preview-frame')).toBeInTheDocument();
    expect(stageRef.current).toHaveClass('preview-stage');
    expect(stageRef.current).toHaveStyle({ margin: '3px' });
  });
});
