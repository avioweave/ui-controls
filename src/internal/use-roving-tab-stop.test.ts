import { act, cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { useRovingTabStop } from './use-roving-tab-stop.ts';

describe('useRovingTabStop', () => {
  afterEach(cleanup);

  let last: ReturnType<typeof useRovingTabStop> | null = null;

  function Probe(props: { preferredId: string | null }) {
    last = useRovingTabStop(props.preferredId);
    return null;
  }

  const renderProbe = (preferredId: string | null) =>
    render(createElement(Probe, { preferredId }));

  it('starts on the preferred id', () => {
    renderProbe('a');
    expect(last?.rovingId).toBe('a');
  });

  it('has no stop when there is nothing to prefer', () => {
    renderProbe(null);
    expect(last?.rovingId).toBeNull();
  });

  it('follows focus once the user moves', () => {
    renderProbe('a');
    act(() => last?.onItemFocus('c'));
    expect(last?.rovingId).toBe('c');
  });

  it('keeps the focused id when the preferred id has not changed', () => {
    const view = renderProbe('a');
    act(() => last?.onItemFocus('c'));
    view.rerender(createElement(Probe, { preferredId: 'a' }));
    expect(last?.rovingId).toBe('c');
  });

  it('drops the remembered position when the preferred id changes', () => {
    const view = renderProbe('a');
    act(() => last?.onItemFocus('c'));
    view.rerender(createElement(Probe, { preferredId: 'b' }));
    expect(last?.rovingId).toBe('b');
  });

  it('follows focus again after the preferred id changed', () => {
    const view = renderProbe('a');
    act(() => last?.onItemFocus('c'));
    view.rerender(createElement(Probe, { preferredId: 'b' }));
    act(() => last?.onItemFocus('d'));
    expect(last?.rovingId).toBe('d');
  });

  it('reports the new preferred id in the same render it changed', () => {
    const seen: (string | null)[] = [];
    function Recorder(props: { preferredId: string | null }) {
      const stop = useRovingTabStop(props.preferredId);
      seen.push(stop.rovingId);
      last = stop;
      return null;
    }
    const view = render(createElement(Recorder, { preferredId: 'a' }));
    act(() => last?.onItemFocus('c'));
    seen.length = 0;
    view.rerender(createElement(Recorder, { preferredId: 'b' }));
    // Never 'c' in a committed frame - the reconciliation happens while
    // rendering, so no frame is painted with the stale stop.
    expect(seen).not.toContain('c');
    expect(seen.at(-1)).toBe('b');
  });
});
