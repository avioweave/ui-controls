import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createElement, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedValue } from './use-debounced-value.ts';

describe('useDebouncedValue', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('delays value updates until the debounce window elapses', () => {
    vi.useFakeTimers();

    function Harness() {
      const [value, setValue] = useState('alpha');
      const debouncedValue = useDebouncedValue(value, 100);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, debouncedValue),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setValue('beta'),
          },
          'Update'
        )
      );
    }

    render(createElement(Harness));

    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByText('alpha')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByText('beta')).toBeInTheDocument();
  });

  it('updates immediately when delay is zero or lower', () => {
    function Harness() {
      const [value, setValue] = useState('alpha');
      const debouncedValue = useDebouncedValue(value, 0);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, debouncedValue),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setValue('beta'),
          },
          'Update'
        )
      );
    }

    render(createElement(Harness));

    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByText('beta')).toBeInTheDocument();
  });
});
