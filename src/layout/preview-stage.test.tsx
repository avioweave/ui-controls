import { render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { PreviewStage } from './preview-stage.tsx';

describe('PreviewStage', () => {
  it('applies the requested minimum height', () => {
    const { container } = render(<PreviewStage minHeight={240} />);

    const stage = container.firstElementChild as HTMLElement;
    expect(stage.style.minHeight).toBe('240px');
  });

  it('forwards a stage ref to the rendered element', () => {
    const stageRef = createRef<HTMLDivElement>();

    render(<PreviewStage minHeight={120} stageRef={stageRef} />);

    expect(stageRef.current).toBeInstanceOf(HTMLDivElement);
  });
});
