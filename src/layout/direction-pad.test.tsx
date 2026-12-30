import { act, createEvent, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModalDialog } from '../dialog/dialog.tsx';
import { DirectionPad } from './direction-pad.tsx';

describe('direction pad', () => {
  it('renders the shared direction pad control with packaged classes', () => {
    const markup = renderToStaticMarkup(
      <DirectionPad
        label="Move"
        hint="Drag to steer"
        onChange={vi.fn()}
        defaultValue={{ x: 0.5, y: -0.25 }}
      />
    );

    expect(markup).toContain('kglab-direction-pad');
    expect(markup).toContain('kglab-direction-pad-surface');
    expect(markup).toContain('kglab-direction-pad-thumb');
    expect(markup).toContain('Move');
    expect(markup).toContain('Drag to steer');
  });
});

describe('direction pad pointer interaction', () => {
  const surfaceRect = {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 100,
    bottom: 100,
    width: 100,
    height: 100,
    toJSON: () => ({}),
  } satisfies DOMRect;

  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      surfaceRect
    );
    Element.prototype.setPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const getSurface = (container: HTMLElement) => {
    const surface = container.querySelector('.kglab-direction-pad-surface');
    if (!surface) {
      throw new Error('direction pad surface was not rendered');
    }

    return surface;
  };

  /**
   * The stick is dragged past its own surface every time it is used, and the
   * press that starts it would otherwise select the label beside it. The
   * surface is the tab stop, so the focus the cancelled default would have
   * given it is taken by hand.
   */
  it('cancels the press that starts the drag and takes the focus', () => {
    const { container } = render(
      <DirectionPad label="Move" onChange={vi.fn()} />
    );
    const surface = getSurface(container);
    const press = createEvent.pointerDown(surface, {
      pointerId: 1,
      clientX: 75,
      clientY: 50,
    });

    fireEvent(surface, press);

    expect(press.defaultPrevented).toBe(true);
    expect(surface).toHaveFocus();
  });

  it('tracks the pointer, clamps to the unit circle, and resets on release', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = getSurface(container);

    fireEvent.pointerDown(surface, { pointerId: 1, clientX: 75, clientY: 50 });

    expect(surface).toHaveClass('is-active');
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.5, y: -0 });

    fireEvent.pointerMove(surface, {
      pointerId: 1,
      clientX: 100,
      clientY: 100,
    });

    const clamped = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(Math.hypot(clamped.x, clamped.y)).toBeCloseTo(1, 5);

    fireEvent.pointerUp(surface, { pointerId: 1 });

    expect(surface).not.toHaveClass('is-active');
    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('ignores pointer events belonging to another pointer', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = getSurface(container);

    fireEvent.pointerDown(surface, { pointerId: 1, clientX: 75, clientY: 50 });
    onChange.mockClear();

    fireEvent.pointerMove(surface, { pointerId: 2, clientX: 20, clientY: 20 });
    fireEvent.pointerUp(surface, { pointerId: 2 });
    fireEvent.pointerCancel(surface, { pointerId: 2 });

    expect(onChange).not.toHaveBeenCalled();
    expect(surface).toHaveClass('is-active');

    fireEvent.pointerCancel(surface, { pointerId: 1 });

    expect(surface).not.toHaveClass('is-active');
    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('leaves a controlled value untouched and still reports changes', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad
        label="Move"
        value={{ x: 0.25, y: 0.25 }}
        onChange={onChange}
      />
    );
    const surface = getSurface(container);
    const thumb = container.querySelector('.kglab-direction-pad-thumb');

    fireEvent.pointerDown(surface, { pointerId: 1, clientX: 100, clientY: 50 });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(thumb).toHaveStyle({ transform: 'translate(0.45rem, -0.45rem)' });
  });

  it('ignores pointer input while disabled', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} disabled className="pad" />
    );
    const surface = getSurface(container);

    fireEvent.pointerDown(surface, { pointerId: 1, clientX: 75, clientY: 50 });
    fireEvent.pointerMove(surface, { pointerId: 1, clientX: 20, clientY: 20 });

    expect(onChange).not.toHaveBeenCalled();
    expect(surface).toHaveClass('is-disabled');
    expect(container.querySelector('.pad')).toBeInTheDocument();
  });

  it('updates its own value when uncontrolled and no change handler is supplied', () => {
    const { container } = render(<DirectionPad label="Move" />);
    const surface = getSurface(container);
    const thumb = container.querySelector('.kglab-direction-pad-thumb');

    fireEvent.pointerDown(surface, { pointerId: 1, clientX: 75, clientY: 50 });

    expect(thumb).toHaveStyle({ transform: 'translate(0.9rem, 0rem)' });
  });
  it('ignores a second finger landing while the stick is already held', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = getSurface(container);

    fireEvent.pointerDown(surface, { pointerId: 1, clientX: 75, clientY: 50 });
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.5, y: -0 });

    // Without the guard this re-centres the stick on the new finger and hands
    // the gesture to it, so finger two's release would also reset it early.
    fireEvent.pointerDown(surface, { pointerId: 2, clientX: 50, clientY: 50 });
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.5, y: -0 });

    fireEvent.pointerMove(surface, { pointerId: 1, clientX: 100, clientY: 50 });
    expect(onChange).toHaveBeenLastCalledWith({ x: 1, y: -0 });

    fireEvent.pointerUp(surface, { pointerId: 2 });
    expect(surface).toHaveClass('is-active');

    fireEvent.pointerUp(surface, { pointerId: 1 });
    expect(surface).not.toHaveClass('is-active');
  });
  it('centres the stick on Escape during a pointer drag, wherever focus is', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = getSurface(container);

    fireEvent.pointerDown(surface, {
      pointerId: 1,
      clientX: 100,
      clientY: 50,
    });
    const deflected = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(deflected.x).toBeCloseTo(1, 5);
    expect(deflected.y).toBeCloseTo(0, 5);

    // On `window`, not the surface: the pointer is captured and the keyboard
    // is still wherever it was before the press.
    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('lets go of the stick on abort, so later pointer moves do nothing', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = getSurface(container);

    fireEvent.pointerDown(surface, { pointerId: 1, clientX: 100, clientY: 50 });
    fireEvent.keyDown(window, { key: 'Escape' });
    onChange.mockClear();
    fireEvent.pointerMove(surface, { pointerId: 1, clientX: 0, clientY: 50 });

    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('direction pad keyboard interaction', () => {
  const getSurface = (container: HTMLElement) => {
    const surface = container.querySelector('.kglab-direction-pad-surface');
    if (!surface) throw new Error('surface not rendered');
    return surface;
  };

  it('moves up/down/left/right with arrow keys', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = getSurface(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    const after1 = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(after1.x).toBeCloseTo(0.1, 5);
    expect(after1.y).toBe(0);

    fireEvent.keyDown(surface, { key: 'ArrowUp' });
    const after2 = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(after2.x).toBeCloseTo(0.1, 5);
    expect(after2.y).toBeCloseTo(0.1, 5);
  });

  it('resets to origin on Escape', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = getSurface(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    fireEvent.keyDown(surface, { key: 'Escape' });

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('resets to origin on Home', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = getSurface(container);

    fireEvent.keyDown(surface, { key: 'ArrowLeft' });
    fireEvent.keyDown(surface, { key: 'Home' });

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('ignores keyboard input when disabled', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} disabled />
    );
    const surface = getSurface(container);

    fireEvent.keyDown(surface, { key: 'ArrowUp' });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('is focusable and has ARIA attributes', () => {
    const { container } = render(
      <DirectionPad label="Move" defaultValue={{ x: 0.5, y: -0.3 }} />
    );
    const surface = getSurface(container);

    expect(surface).toHaveAttribute('role', 'slider');
    expect(surface).toHaveAttribute('aria-label', 'Move');
    expect(surface).toHaveAttribute('tabindex', '0');
    expect(surface.getAttribute('aria-valuetext')).toContain('x 0.5');
  });

  it('uses a custom formatValueText for aria-valuetext', () => {
    const { container } = render(
      <DirectionPad
        label="Bewegen"
        defaultValue={{ x: 0.5, y: -0.3 }}
        formatValueText={(v) => `horizontal ${v.x}, vertikal ${v.y}`}
      />
    );
    const surface = getSurface(container);

    expect(surface.getAttribute('aria-valuetext')).toBe(
      'horizontal 0.5, vertikal -0.3'
    );
  });

  it('is not focusable when disabled', () => {
    const { container } = render(<DirectionPad label="Move" disabled />);
    const surface = getSurface(container);

    expect(surface).toHaveAttribute('tabindex', '-1');
    expect(surface).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('direction pad bindKeyboard', () => {
  it('responds to global arrow keys when bindKeyboard is true', () => {
    const onChange = vi.fn();
    render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
    });

    const after = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(after.x).toBeCloseTo(0.1, 5);
    expect(after.y).toBe(0);
  });

  it('does not respond to global keys when bindKeyboard is false', () => {
    const onChange = vi.fn();
    render(<DirectionPad label="Move" onChange={onChange} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
    });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not respond to global keys when disabled', () => {
    const onChange = vi.fn();
    render(
      <DirectionPad label="Move" bindKeyboard disabled onChange={onChange} />
    );

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })
      );
    });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('ignores auto-repeat of a key already down', () => {
    const onChange = vi.fn();
    render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
    });
    // OS auto-repeat: the same key down again with no keyup between.
    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          repeat: true,
          bubbles: true,
        })
      );
    });

    // Still one press, so still one step - the ramp is what moves it further.
    expect(onChange).toHaveBeenCalledTimes(1);
    const after = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(after.x).toBeCloseTo(0.1, 5);
  });

  it('centres when the global key comes up', () => {
    const onChange = vi.fn();
    render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
    });
    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keyup', { key: 'ArrowRight', bubbles: true })
      );
    });

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('centres when the window takes the focus away mid-press', () => {
    const onChange = vi.fn();
    render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
    });
    // A key held while the window loses focus delivers its keyup elsewhere.
    act(() => {
      window.dispatchEvent(new Event('blur'));
    });

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('responds to global ArrowDown and ArrowLeft keys', () => {
    const onChange = vi.fn();
    render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })
      );
    });

    const afterDown = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(afterDown.y).toBeCloseTo(-0.1, 5);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })
      );
    });

    const afterLeft = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(afterLeft.x).toBeCloseTo(-0.1, 5);
  });

  it('ignores unrecognized global keys', () => {
    const onChange = vi.fn();
    render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'a', bubbles: true })
      );
    });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('removes the global listener on unmount', () => {
    const onChange = vi.fn();
    const { unmount } = render(
      <DirectionPad label="Move" bindKeyboard onChange={onChange} />
    );

    unmount();

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })
      );
    });

    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('direction pad held keys', () => {
  let frames: ((time: number) => void)[];

  beforeEach(() => {
    frames = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Runs the frames queued so far at `time`, the way a real clock would. */
  const flush = (time: number) => {
    for (const frame of frames.splice(0)) act(() => frame(time));
  };

  /**
   * Frames every 16ms from `from` to `to`, which is what a tab nobody left
   * delivers. Handing a loop a quarter of a second in one frame asks it to
   * believe a frame that never happened.
   */
  const flushOver = (from: number, to: number) => {
    for (let at = from; at <= to; at += 16) flush(at);
    flush(to);
  };

  const surfaceOf = (container: HTMLElement) => {
    const surface = container.querySelector('.kglab-direction-pad-surface');
    if (!surface) throw new Error('surface not rendered');
    return surface;
  };

  it('deflects on the clock while a key is held, not on the repeat count', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = surfaceOf(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.1, y: 0 });

    // The first frame only takes the timestamp; there is no elapsed time yet.
    flush(1000);
    expect(onChange).toHaveBeenCalledTimes(1);

    // A tenth of a second at 4 per second is 0.4 further over.
    flush(1100);
    const after = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(after.x).toBeCloseTo(0.5, 5);
    expect(after.y).toBe(0);
  });

  it('reaches full deflection in a quarter of a second regardless of repeats', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = surfaceOf(container);

    // One press and no auto-repeat at all, which is what a machine with key
    // repeat switched off delivers.
    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    flushOver(0, 250);

    const after = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(after.x).toBeCloseTo(1, 5);
  });

  it('clamps a diagonal to the rim rather than past it', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = surfaceOf(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    fireEvent.keyDown(surface, { key: 'ArrowUp' });
    flushOver(0, 1000);

    const after = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(Math.hypot(after.x, after.y)).toBeCloseTo(1, 5);
    expect(after.x).toBeCloseTo(after.y, 5);
  });

  it('spends at most one bounded frame when the tab comes back', () => {
    // requestAnimationFrame stops while the tab is hidden and resumes with the
    // whole absence in one timestamp gap. Unbounded, one three-second gap took
    // the stick from 0.164 straight to full deflection - the ramp's own speed
    // replaced by however long the page was away, which is the defect the ramp
    // was added to remove wearing different clothes.
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = surfaceOf(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    flush(1000);
    flush(1016);
    const before = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(before.x).toBeCloseTo(0.164, 5);

    flush(4016);

    const after = onChange.mock.lastCall?.[0] as { x: number; y: number };
    // A hundred milliseconds of ramp, not three seconds of it.
    expect(after.x).toBeCloseTo(0.564, 5);
  });

  it('centres when the key is released', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = surfaceOf(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    flush(0);
    flush(120);
    fireEvent.keyUp(surface, { key: 'ArrowRight' });

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('keeps deflecting while a second key is still down', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = surfaceOf(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    fireEvent.keyDown(surface, { key: 'ArrowUp' });
    fireEvent.keyUp(surface, { key: 'ArrowUp' });

    const after = onChange.mock.lastCall?.[0] as { x: number; y: number };
    expect(after.x).toBeCloseTo(0.1, 5);
    expect(after.y).toBeCloseTo(0.1, 5);
  });

  it('centres when focus leaves with the key still down', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = surfaceOf(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    fireEvent.blur(surface);

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('stops the ramp when the last key comes up', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = surfaceOf(container);

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    flush(0);
    fireEvent.keyUp(surface, { key: 'ArrowRight' });
    onChange.mockClear();
    flush(5000);

    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('DirectionPad label name', () => {
  it('does not collide when two pads carry the same label', () => {
    const { container } = render(
      <>
        <DirectionPad label="Camera offset" />
        <DirectionPad label="Camera offset" />
      </>
    );

    const ids = Array.from(
      container.querySelectorAll('.kglab-direction-pad-label')
    ).map((node) => node.id);

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    // The caller's text is not part of the name, so a space in a label cannot
    // make an element that no selector can reach.
    for (const id of ids)
      expect(container.querySelector(`#${id}`)).not.toBeNull();
  });
});

/**
 * `Alt+ArrowLeft` is the browser's Back. Before the guard the pad both moved
 * on it and called `preventDefault()`, so the navigation never happened - on
 * the window listener and on the element's own handler alike.
 */
describe("direction pad and the browser's own arrow shortcuts", () => {
  it.each(['altKey', 'ctrlKey', 'metaKey'] as const)(
    'leaves a %s press alone on the window listener',
    (modifier) => {
      const onChange = vi.fn();
      render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

      const event = new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
        cancelable: true,
        [modifier]: true,
      });
      act(() => {
        window.dispatchEvent(event);
      });

      expect(onChange).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
    }
  );

  it('leaves a modified press alone on the focused pad itself', () => {
    const onChange = vi.fn();
    const { container } = render(
      <DirectionPad label="Move" onChange={onChange} />
    );
    const surface = container.querySelector('.kglab-direction-pad-surface')!;
    const prevented = !fireEvent.keyDown(surface, {
      key: 'ArrowLeft',
      altKey: true,
    });

    expect(onChange).not.toHaveBeenCalled();
    expect(prevented).toBe(false);
  });
});

/**
 * The platform's own menu, on a control that is press-and-hold by design.
 *
 * A held press on touch and a right press on desktop both ask for it, and it
 * arrives on top of a gesture already in flight, taking the pointer and the
 * release that would have finished it.
 */
describe('the platform menu', () => {
  it('cancels the context menu the steer would otherwise raise', () => {
    const { getByRole } = render(<DirectionPad label="Steer" />);
    const pad = getByRole('slider');
    const menu = createEvent.contextMenu(pad);

    fireEvent(pad, menu);

    expect(menu.defaultPrevented).toBe(true);
  });

  it('does not move while an arrow key is aimed at a text caret', () => {
    const onChange = vi.fn();
    const input = document.createElement('input');

    document.body.append(input);
    render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

    input.focus();
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      input.dispatchEvent(event);
    });

    expect(onChange).not.toHaveBeenCalled();
    // The caret has to be able to move: the handler calls preventDefault.
    expect(event.defaultPrevented).toBe(false);
    input.remove();
  });

  it('still moves for an arrow key aimed at a range input', () => {
    const onChange = vi.fn();
    const slider = document.createElement('input');

    slider.type = 'range';
    document.body.append(slider);
    render(<DirectionPad label="Move" bindKeyboard onChange={onChange} />);

    slider.focus();
    act(() => {
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
    });

    expect(onChange).toHaveBeenCalled();
    slider.remove();
  });
});

describe('the Escape the pad recentres on', () => {
  const getSurface = () => {
    const surface = document.querySelector('.kglab-direction-pad-surface');
    if (!surface) throw new Error('surface not rendered');
    return surface;
  };

  /**
   * A listener above the pad, because the two arms are a deliberate asymmetry
   * and only one side of it was pinned (#349). `Home` is nobody else's key, so
   * the pad recentres and lets the press go on; `Escape` is every layer's, so
   * the pad stops it where it takes it. Asserting that a dialog which never
   * listens for `Home` stayed open cannot tell those apart - it holds for a
   * reason unrelated to the code under test. What did the press reach is only
   * answerable by something that would have heard it.
   */
  const listeners: ((event: KeyboardEvent) => void)[] = [];

  const listenAbove = () => {
    const seen = vi.fn<(key: string) => void>();
    const listener = (event: KeyboardEvent) => seen(event.key);

    window.addEventListener('keydown', listener);
    listeners.push(listener);

    return seen;
  };

  afterEach(() => {
    listeners
      .splice(0)
      .forEach((seen) => window.removeEventListener('keydown', seen));
  });

  const renderInDialog = (onClose: () => void, onChange = vi.fn()) => {
    render(
      <ModalDialog title="Controls" titleId="controls" onClose={onClose}>
        <DirectionPad label="Move" onChange={onChange} />
      </ModalDialog>
    );
    return onChange;
  };

  it('stops where it was taken, so the dialog around it stays open', () => {
    const onClose = vi.fn();
    const onChange = renderInDialog(onClose);
    const surface = getSurface();

    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    fireEvent.keyDown(surface, { key: 'Escape' });

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('leaves a centred pad its Escape, so the dialog can still close', () => {
    const onClose = vi.fn();
    renderInDialog(onClose);

    fireEvent.keyDown(getSurface(), { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps Home unconditional and lets it past, and keeps the Escape it took', () => {
    const above = listenAbove();
    const onChange = renderInDialog(vi.fn());
    const surface = getSurface();

    // Unconditional: a pad that has not moved still answers Home.
    fireEvent.keyDown(surface, { key: 'Home' });

    expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
    expect(above.mock.calls.flat()).toEqual(['Home']);

    fireEvent.keyDown(surface, { key: 'ArrowLeft' });
    above.mockClear();
    fireEvent.keyDown(surface, { key: 'Escape' });

    expect(above).not.toHaveBeenCalled();
  });
});
