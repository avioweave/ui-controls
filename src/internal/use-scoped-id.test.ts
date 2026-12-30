import { cleanup, render, screen } from '@testing-library/react';
import { createElement, Fragment } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { useScopedId } from './use-scoped-id.ts';

function Probe(props: { label: string }) {
  const id = useScopedId('kglab-probe');

  return createElement('span', { 'data-testid': props.label, id });
}

describe('useScopedId', () => {
  afterEach(cleanup);

  it('gives every instance its own name', () => {
    render(
      createElement(
        Fragment,
        null,
        createElement(Probe, { label: 'first' }),
        createElement(Probe, { label: 'second' })
      )
    );

    expect(screen.getByTestId('first').id).not.toBe(
      screen.getByTestId('second').id
    );
  });

  it('keeps the prefix, so the name says what it names', () => {
    render(createElement(Probe, { label: 'only' }));

    expect(screen.getByTestId('only').id).toMatch(/^kglab-probe-/);
  });

  it('leaves no colon behind, so the name is also a selector', () => {
    const { container } = render(createElement(Probe, { label: 'only' }));
    const id = screen.getByTestId('only').id;

    expect(id).not.toContain(':');
    expect(container.querySelector(`#${id}`)).not.toBeNull();
  });
});
