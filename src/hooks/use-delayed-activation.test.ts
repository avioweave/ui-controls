import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createElement, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDelayedActivation } from './use-delayed-activation.ts';

describe('useDelayedActivation', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('starts active immediately when no delay is requested', () => {
    function Harness() {
      const isActive = useDelayedActivation(true, 0);
      return createElement('output', undefined, isActive ? 'active' : 'idle');
    }

    render(createElement(Harness));
    expect(screen.getByText('active')).toBeInTheDocument();
  });

  it('delays activation until the timeout elapses', () => {
    vi.useFakeTimers();

    function Harness() {
      const [requestedActive, setRequestedActive] = useState(false);
      const isActive = useDelayedActivation(requestedActive, 160);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, isActive ? 'active' : 'idle'),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setRequestedActive(true),
          },
          'Start'
        )
      );
    }

    render(createElement(Harness));

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByText('idle')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(159);
    });
    expect(screen.getByText('idle')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText('active')).toBeInTheDocument();
  });

  it('deactivates immediately when the source flag turns off', () => {
    vi.useFakeTimers();

    function Harness() {
      const [requestedActive, setRequestedActive] = useState(true);
      const isActive = useDelayedActivation(requestedActive, 160);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, isActive ? 'active' : 'idle'),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setRequestedActive(false),
          },
          'Stop'
        )
      );
    }

    render(createElement(Harness));

    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByText('idle')).toBeInTheDocument();
  });
});
