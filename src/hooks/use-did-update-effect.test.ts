import { fireEvent, render, screen } from '@testing-library/react';
import { createElement, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { useDidUpdateEffect } from './use-did-update-effect.ts';

describe('useDidUpdateEffect', () => {
  it('skips mount and runs on later updates', () => {
    function Harness() {
      const [value, setValue] = useState(1);
      const [effectCount, setEffectCount] = useState(0);

      useDidUpdateEffect(() => {
        setEffectCount((count) => count + 1);
      }, [value]);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, `value:${value}`),
        createElement('output', undefined, `effects:${effectCount}`),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setValue((current) => current + 1),
          },
          'Increment'
        )
      );
    }

    render(createElement(Harness));

    expect(screen.getByText('effects:0')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Increment' }));
    expect(screen.getByText('effects:1')).toBeInTheDocument();
  });
});
