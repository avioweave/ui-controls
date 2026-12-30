import { describe, expect, it, vi } from 'vitest';
import { renderAnalysisInputById } from './render-analysis-input-by-id.ts';

describe('renderAnalysisInputById', () => {
  it('invokes only the renderer matching the active id', () => {
    const distribution = vi.fn(() => 'Distribution input');
    const avalanche = vi.fn(() => 'Avalanche input');

    const rendered = renderAnalysisInputById<
      'distribution' | 'avalanche',
      { seed: number }
    >('avalanche', { distribution, avalanche }, { seed: 1337 });

    expect(rendered).toBe('Avalanche input');
    expect(avalanche).toHaveBeenCalledTimes(1);
    expect(distribution).not.toHaveBeenCalled();
  });

  it('passes the shared props through to the renderer', () => {
    const avalanche = vi.fn(() => 'body');

    const rendered = renderAnalysisInputById(
      'avalanche',
      { avalanche },
      { seed: 42 }
    );

    expect(rendered).toBe('body');
    expect(avalanche).toHaveBeenCalledWith({ seed: 42 });
  });
});
