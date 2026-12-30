import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render } from '@testing-library/react';
import { useState } from 'react';
import { ModalDialog } from './dialog.tsx';

/**
 * Two dialogs open at once share one `document.body`, one window key stream,
 * and one focus ring. These cover what each of the three does about it.
 */

function NestedDialogs() {
  const [outer, setOuter] = useState(true);
  const [inner, setInner] = useState(true);

  return (
    <>
      <button onClick={() => setOuter(false)}>drop outer</button>
      <button onClick={() => setInner(false)}>drop inner</button>
      {outer ? (
        <ModalDialog
          title="Outer"
          titleId="outer"
          onClose={() => setOuter(false)}
        >
          <button data-testid="outer-first">outer first</button>
          {inner ? (
            <ModalDialog
              title="Inner"
              titleId="inner"
              onClose={() => setInner(false)}
            >
              <button data-testid="inner-only">inner only</button>
            </ModalDialog>
          ) : null}
          <button data-testid="outer-last">outer last</button>
        </ModalDialog>
      ) : null}
    </>
  );
}

describe('nested modal dialogs', () => {
  it('keeps scrolling locked until the last one closes, inner first', () => {
    document.body.style.overflow = 'scroll';
    const view = render(<NestedDialogs />);

    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.click(view.getByText('drop inner'));
    // The outer dialog is still open, so the page must not scroll behind it.
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.click(view.getByText('drop outer'));
    // And what comes back is what was there before any dialog opened, not
    // whatever the dialog above happened to leave behind.
    expect(document.body.style.overflow).toBe('scroll');

    view.unmount();
    document.body.style.overflow = '';
  });

  it('keeps scrolling locked until the last one closes, outer first', () => {
    document.body.style.overflow = 'scroll';
    const view = render(<NestedDialogs />);

    fireEvent.click(view.getByText('drop outer'));
    expect(document.body.style.overflow).toBe('scroll');

    view.unmount();
    document.body.style.overflow = '';
  });

  it('unlocks scrolling when every dialog unmounts at once', () => {
    document.body.style.overflow = 'scroll';
    const view = render(<NestedDialogs />);

    view.unmount();

    expect(document.body.style.overflow).toBe('scroll');
    document.body.style.overflow = '';
  });

  it('closes only the dialog on top when Escape is pressed', () => {
    const onOuterClose = vi.fn();
    const onInnerClose = vi.fn();

    const view = render(
      <ModalDialog title="Outer" titleId="outer" onClose={onOuterClose}>
        <ModalDialog title="Inner" titleId="inner" onClose={onInnerClose}>
          <button>inner only</button>
        </ModalDialog>
      </ModalDialog>
    );

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onInnerClose).toHaveBeenCalledTimes(1);
    expect(onOuterClose).not.toHaveBeenCalled();

    view.unmount();
    document.body.style.overflow = '';
  });

  it('leaves focus alone when Tab reaches the end of the dialog underneath', () => {
    const view = render(<NestedDialogs />);
    const outerLast = view.getByTestId('outer-last');

    act(() => outerLast.focus());
    fireEvent.keyDown(window, { key: 'Tab' });

    // The dialog behind must not wrap focus back into itself: `aria-modal` on
    // the one in front says nothing behind it is reachable.
    expect(document.activeElement).toBe(outerLast);

    view.unmount();
    document.body.style.overflow = '';
  });

  it('does not offer a nested dialog’s controls to the trap of the one around it', () => {
    const view = render(<NestedDialogs />);
    const innerOnly = view.getByTestId('inner-only');

    act(() => view.getByTestId('outer-first').focus());
    fireEvent.keyDown(window, { key: 'Tab' });

    expect(document.activeElement).not.toBe(innerOnly);

    view.unmount();
    document.body.style.overflow = '';
  });

  it('treats the later of two sibling dialogs as the one on top', () => {
    const onFirstClose = vi.fn();
    const onSecondClose = vi.fn();

    const view = render(
      <>
        <ModalDialog title="First" titleId="first" onClose={onFirstClose}>
          <button>first</button>
        </ModalDialog>
        <ModalDialog title="Second" titleId="second" onClose={onSecondClose}>
          <button>second</button>
        </ModalDialog>
      </>
    );

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onSecondClose).toHaveBeenCalledTimes(1);
    expect(onFirstClose).not.toHaveBeenCalled();

    view.unmount();
    document.body.style.overflow = '';
  });

  it('still closes a lone dialog on Escape', () => {
    const onClose = vi.fn();

    const view = render(
      <ModalDialog title="Only" titleId="only" onClose={onClose}>
        <button>only</button>
      </ModalDialog>
    );

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);

    view.unmount();
    document.body.style.overflow = '';
  });
});
