import { createElement, useEffect, useRef, type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useReturnedFocus } from './use-returned-focus.ts';

/** JSX would make this file `.tsx`, and its subject is `.ts`. */
const h = createElement;

function Layer(props: { open: boolean; focusFirst?: boolean }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useReturnedFocus(
    props.focusFirst === false ? undefined : closeRef,
    props.open
  );
  if (!props.open) return null;
  return h(
    'div',
    { role: 'dialog' },
    h('button', { ref: closeRef, type: 'button' }, 'close'),
    h(SelfFocusing, { key: 'item' })
  );
}

/** A menu item that takes focus on mount, the way a roving tab stop does. */
function SelfFocusing() {
  const ref = useRef<HTMLButtonElement>(null);
  // Deliberately a child effect: React runs these before the parent's, which
  // is the ordering the hook under test has to survive.
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return h('button', { ref, type: 'button' }, 'item');
}

function Host(props: { open: boolean; focusFirst?: boolean }): ReactNode {
  return h(
    'div',
    null,
    h('button', { type: 'button', id: 'opener' }, 'opener'),
    h(Layer, props)
  );
}

describe('useReturnedFocus', () => {
  it('gives the ring back to whoever had it', () => {
    const view = render(h(Host, { open: false }));
    const opener = screen.getByText('opener');
    opener.focus();

    view.rerender(h(Host, { open: true }));
    expect(document.activeElement).not.toBe(opener);

    view.rerender(h(Host, { open: false }));
    expect(document.activeElement).toBe(opener);
  });

  it('returns to the opener even when a child took focus first', () => {
    // The reason the capture is in render. React runs child effects before
    // parent ones, so a layer whose items focus themselves has already moved
    // the ring before any effect of the layer's own runs - an effect-time
    // capture reads the layer's own item and "restores" into a dead node.
    const view = render(h(Host, { open: false, focusFirst: false }));
    const opener = screen.getByText('opener');
    opener.focus();

    view.rerender(h(Host, { open: true, focusFirst: false }));
    expect(document.activeElement).toBe(screen.getByText('item'));

    view.rerender(h(Host, { open: false, focusFirst: false }));
    expect(document.activeElement).toBe(opener);
  });

  it('focuses the target it was given', () => {
    const view = render(h(Host, { open: false }));
    screen.getByText('opener').focus();

    view.rerender(h(Host, { open: true }));

    expect(document.activeElement).toBe(screen.getByText('close'));
  });

  it('takes a callback as well as a ref', () => {
    function CallbackLayer(props: { open: boolean }) {
      useReturnedFocus(
        () => document.querySelector<HTMLElement>('#target'),
        props.open
      );
      if (!props.open) return null;
      return h('button', { type: 'button', id: 'target' }, 'target');
    }

    const view = render(h(CallbackLayer, { open: false }));
    view.rerender(h(CallbackLayer, { open: true }));

    expect(document.activeElement?.id).toBe('target');
  });

  it('does not chase a node that left with the layer', () => {
    // The whole surface unmounting is not the same as the layer closing, and
    // focusing a detached element is a silent no-op that reads as handled.
    const view = render(h(Host, { open: false }));
    const opener = screen.getByText('opener');
    opener.focus();
    view.rerender(h(Host, { open: true }));

    expect(() => view.unmount()).not.toThrow();
    expect(opener.isConnected).toBe(false);
  });

  it('takes nothing while it is closed', () => {
    // A layer that renders closed must not save on every render of its host,
    // or the value it returns to is whatever was focused most recently.
    const view = render(h(Host, { open: false }));
    const opener = screen.getByText('opener');
    opener.focus();

    view.rerender(h(Host, { open: false }));
    view.rerender(h(Host, { open: true }));
    view.rerender(h(Host, { open: false }));

    expect(document.activeElement).toBe(opener);
  });
});
