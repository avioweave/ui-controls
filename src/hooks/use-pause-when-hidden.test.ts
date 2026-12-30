import { act, render, screen } from '@testing-library/react';
import { createElement, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { usePauseWhenHidden } from './use-pause-when-hidden.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('usePauseWhenHidden', () => {
  it('marks paused when the document becomes hidden', () => {
    function Harness() {
      const [paused, setPaused] = useState(false);
      const isVisible = usePauseWhenHidden(setPaused);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, paused ? 'paused' : 'running'),
        createElement('output', undefined, isVisible ? 'visible' : 'hidden')
      );
    }

    render(createElement(Harness));

    expect(screen.getByText('running')).toBeInTheDocument();
    expect(screen.getByText('visible')).toBeInTheDocument();

    stubProperty(document, 'visibilityState', 'hidden');

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(screen.getByText('paused')).toBeInTheDocument();
    expect(screen.getByText('hidden')).toBeInTheDocument();
  });
});
