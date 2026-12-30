import { render, screen } from '@testing-library/react';
import { createElement, useEffect, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { useLatestRef } from './use-latest-ref.ts';

describe('useLatestRef', () => {
  it('exposes the latest value without replacing the ref object', async () => {
    function Harness() {
      const [value, setValue] = useState('alpha');
      const latestRef = useLatestRef(value);
      const [sameRef, setSameRef] = useState(true);

      useEffect(() => {
        const firstRef = latestRef;
        setValue('beta');
        queueMicrotask(() => {
          setSameRef(firstRef === latestRef);
        });
      }, [latestRef]);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, latestRef.current),
        createElement('output', undefined, sameRef ? 'same' : 'different')
      );
    }

    render(createElement(Harness));

    expect(await screen.findByText('beta')).toBeInTheDocument();
    expect(screen.getByText('same')).toBeInTheDocument();
  });
});
