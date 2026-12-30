import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  MOVABLE_WINDOW_NUDGE_COARSE_PX,
  MOVABLE_WINDOW_NUDGE_PX,
  MovableWindow,
  type MovableWindowPosition,
} from './movable-window.tsx';

const win = () => screen.getByTestId('kglab-movable-window');
const bar = () => screen.getByTestId('kglab-movable-window-title-bar');
const handle = () => screen.getByTestId('kglab-movable-window-handle');

const at = (x: number, y: number) => {
  expect(win()).toHaveAttribute('data-x', String(x));
  expect(win()).toHaveAttribute('data-y', String(y));
};

/** One full grab-move-release, in client coordinates. */
function drag(
  from: { x: number; y: number },
  ...to: { x: number; y: number }[]
) {
  fireEvent.pointerDown(bar(), { button: 0, clientX: from.x, clientY: from.y });
  for (const point of to) {
    fireEvent.pointerMove(window, { clientX: point.x, clientY: point.y });
  }
  fireEvent.pointerUp(window);
}

describe('MovableWindow', () => {
  it('renders title and body at the origin by default', () => {
    render(<MovableWindow title="Inventory">Contents</MovableWindow>);
    expect(screen.getByText('Inventory')).toBeInTheDocument();
    expect(screen.getByTestId('kglab-movable-window-body')).toHaveTextContent(
      'Contents'
    );
    at(0, 0);
    expect(win()).toHaveStyle({ transform: 'translate(0px, 0px)' });
  });

  it('honours defaultPosition', () => {
    render(
      <MovableWindow title="Map" defaultPosition={{ x: 40, y: 25 }}>
        Body
      </MovableWindow>
    );
    at(40, 25);
    expect(win()).toHaveStyle({ transform: 'translate(40px, 25px)' });
  });

  it('names the window and its drag handle from the title', () => {
    render(<MovableWindow title="Inventory">Body</MovableWindow>);
    expect(win()).toHaveAttribute('role', 'dialog');
    expect(win()).toHaveAttribute('aria-label', 'Inventory');
    expect(handle()).toHaveAccessibleName('Move Inventory');
  });

  it('falls back to a generic handle name when the title is not a string', () => {
    render(<MovableWindow title={<em>Map</em>}>Body</MovableWindow>);
    expect(win()).not.toHaveAttribute('aria-label');
    expect(handle()).toHaveAccessibleName('Move window');
  });

  it('prefers ariaLabel over the title', () => {
    render(
      <MovableWindow title="Map" ariaLabel="World map">
        Body
      </MovableWindow>
    );
    expect(win()).toHaveAttribute('aria-label', 'World map');
    expect(handle()).toHaveAccessibleName('Move World map');
  });

  it('applies width when given', () => {
    render(
      <MovableWindow title="Map" width={240}>
        Body
      </MovableWindow>
    );
    expect(win()).toHaveStyle({ width: '240px' });
  });

  describe('dragging', () => {
    it('follows the pointer by the offset it was grabbed at', () => {
      render(
        <MovableWindow title="Map" defaultPosition={{ x: 10, y: 10 }}>
          Body
        </MovableWindow>
      );
      // Grabbed 90px right of the window origin; that gap must survive the move.
      drag({ x: 100, y: 60 }, { x: 150, y: 90 });
      at(60, 40);
    });

    it('reports every step through onMove and rests once through onMoveEnd', () => {
      const onMove = vi.fn();
      const onMoveEnd = vi.fn();
      render(
        <MovableWindow title="Map" onMove={onMove} onMoveEnd={onMoveEnd}>
          Body
        </MovableWindow>
      );
      drag({ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 12, y: 3 });
      expect(onMove).toHaveBeenCalledTimes(2);
      expect(onMove).toHaveBeenNthCalledWith(1, { x: 5, y: 0 });
      expect(onMove).toHaveBeenNthCalledWith(2, { x: 12, y: 3 });
      expect(onMoveEnd).toHaveBeenCalledTimes(1);
      expect(onMoveEnd).toHaveBeenCalledWith({ x: 12, y: 3 });
    });

    /**
     * The press starts a drag that leaves the bar the moment it moves, so its
     * default would paint a selection over the page the window sits on. The
     * bar is not focusable and the title is, so the focus the default would
     * have found has to be handed on by hand.
     */
    it('cancels the press that starts the drag and focuses the handle', () => {
      render(<MovableWindow title="Map">Body</MovableWindow>);
      const press = createEvent.pointerDown(bar(), {
        button: 0,
        clientX: 0,
        clientY: 0,
      });

      fireEvent(bar(), press);

      expect(press.defaultPrevented).toBe(true);
      expect(handle()).toHaveFocus();
    });

    it('marks itself dragging only while the pointer is down', () => {
      render(<MovableWindow title="Map">Body</MovableWindow>);
      fireEvent.pointerDown(bar(), { button: 0, clientX: 0, clientY: 0 });
      expect(win().className).toContain('kglab-movable-window--dragging');
      fireEvent.pointerUp(window);
      expect(win().className).not.toContain('kglab-movable-window--dragging');
    });

    it('ends the drag on pointercancel', () => {
      const onMoveEnd = vi.fn();
      render(
        <MovableWindow title="Map" onMoveEnd={onMoveEnd}>
          Body
        </MovableWindow>
      );
      fireEvent.pointerDown(bar(), { button: 0, clientX: 0, clientY: 0 });
      fireEvent.pointerMove(window, { clientX: 20, clientY: 0 });
      fireEvent.pointerCancel(window);
      expect(win().className).not.toContain('kglab-movable-window--dragging');
      expect(onMoveEnd).toHaveBeenCalledWith({ x: 20, y: 0 });
    });

    it('stops tracking the pointer once released', () => {
      render(<MovableWindow title="Map">Body</MovableWindow>);
      drag({ x: 0, y: 0 }, { x: 30, y: 30 });
      fireEvent.pointerMove(window, { clientX: 400, clientY: 400 });
      at(30, 30);
    });

    it('ignores non-primary buttons', () => {
      const onMove = vi.fn();
      render(
        <MovableWindow title="Map" onMove={onMove}>
          Body
        </MovableWindow>
      );
      fireEvent.pointerDown(bar(), { button: 2, clientX: 0, clientY: 0 });
      fireEvent.pointerMove(window, { clientX: 50, clientY: 50 });
      expect(onMove).not.toHaveBeenCalled();
      at(0, 0);
    });

    it('does not drag while disabled', () => {
      const onMove = vi.fn();
      render(
        <MovableWindow title="Map" disabled onMove={onMove}>
          Body
        </MovableWindow>
      );
      drag({ x: 0, y: 0 }, { x: 50, y: 50 });
      expect(onMove).not.toHaveBeenCalled();
      at(0, 0);
    });

    it('does not repeat onMove when the pointer has not actually moved', () => {
      const onMove = vi.fn();
      render(
        <MovableWindow title="Map" onMove={onMove}>
          Body
        </MovableWindow>
      );
      drag({ x: 10, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 10 });
      expect(onMove).not.toHaveBeenCalled();
    });
  });

  describe('bounds', () => {
    it('clamps a drag to the play area', () => {
      render(
        <MovableWindow
          title="Map"
          bounds={{ minX: 0, maxX: 100, minY: 0, maxY: 50 }}
        >
          Body
        </MovableWindow>
      );
      drag({ x: 0, y: 0 }, { x: 400, y: 400 });
      at(100, 50);
      drag({ x: 0, y: 0 }, { x: -400, y: -400 });
      at(0, 0);
    });

    it('clamps defaultPosition on the first render', () => {
      render(
        <MovableWindow
          title="Map"
          defaultPosition={{ x: 999, y: -999 }}
          bounds={{ maxX: 120, minY: -10 }}
        >
          Body
        </MovableWindow>
      );
      at(120, -10);
    });

    it('clamps a controlled position the caller sets out of range', () => {
      render(
        <MovableWindow
          title="Map"
          position={{ x: 500, y: 0 }}
          bounds={{ maxX: 80 }}
        >
          Body
        </MovableWindow>
      );
      at(80, 0);
    });

    it('applies a one-sided bound and leaves the other axis free', () => {
      render(
        <MovableWindow title="Map" bounds={{ minX: 20 }}>
          Body
        </MovableWindow>
      );
      drag({ x: 0, y: 0 }, { x: -50, y: -50 });
      at(20, -50);
    });

    it('lands on min when a caller inverts the range', () => {
      render(
        <MovableWindow title="Map" bounds={{ minX: 60, maxX: 10 }}>
          Body
        </MovableWindow>
      );
      drag({ x: 0, y: 0 }, { x: 200, y: 0 });
      at(60, 0);
    });

    it('ignores non-finite bounds rather than blanking the position', () => {
      render(
        <MovableWindow title="Map" bounds={{ maxX: NaN, minY: Infinity }}>
          Body
        </MovableWindow>
      );
      drag({ x: 0, y: 0 }, { x: 30, y: 40 });
      at(30, 40);
    });

    it('falls back to 0 for a non-finite controlled position', () => {
      render(
        <MovableWindow title="Map" position={{ x: NaN, y: 12 }}>
          Body
        </MovableWindow>
      );
      at(0, 12);
    });
  });

  describe('keyboard', () => {
    it('moves with the arrow keys from the title bar', async () => {
      const user = userEvent.setup();
      render(<MovableWindow title="Map">Body</MovableWindow>);
      await user.tab();
      expect(handle()).toHaveFocus();
      await user.keyboard('{ArrowRight}{ArrowDown}');
      at(MOVABLE_WINDOW_NUDGE_PX, MOVABLE_WINDOW_NUDGE_PX);
      await user.keyboard('{ArrowLeft}{ArrowUp}');
      at(0, 0);
    });

    it('takes a coarse step with Shift', () => {
      render(<MovableWindow title="Map">Body</MovableWindow>);
      fireEvent.keyDown(handle(), { key: 'ArrowRight', shiftKey: true });
      at(MOVABLE_WINDOW_NUDGE_COARSE_PX, 0);
    });

    it('reports a nudge through both onMove and onMoveEnd', () => {
      const onMove = vi.fn();
      const onMoveEnd = vi.fn();
      render(
        <MovableWindow title="Map" onMove={onMove} onMoveEnd={onMoveEnd}>
          Body
        </MovableWindow>
      );
      fireEvent.keyDown(handle(), { key: 'ArrowDown' });
      expect(onMove).toHaveBeenCalledWith({ x: 0, y: MOVABLE_WINDOW_NUDGE_PX });
      // The move is not over until the key comes up, the same as a drag.
      expect(onMoveEnd).not.toHaveBeenCalled();

      fireEvent.keyUp(handle(), { key: 'ArrowDown' });
      expect(onMoveEnd).toHaveBeenCalledExactlyOnceWith({
        x: 0,
        y: MOVABLE_WINDOW_NUDGE_PX,
      });
    });

    it('ends a held nudge once, not once per auto-repeat', () => {
      const onMove = vi.fn();
      const onMoveEnd = vi.fn();
      render(
        <MovableWindow title="Map" onMove={onMove} onMoveEnd={onMoveEnd}>
          Body
        </MovableWindow>
      );

      fireEvent.keyDown(handle(), { key: 'ArrowRight' });
      for (let index = 0; index < 9; index += 1) {
        fireEvent.keyDown(handle(), { key: 'ArrowRight', repeat: true });
      }

      expect(onMove).toHaveBeenCalledTimes(10);
      expect(onMoveEnd).not.toHaveBeenCalled();

      fireEvent.keyUp(handle(), { key: 'ArrowRight' });

      expect(onMoveEnd).toHaveBeenCalledExactlyOnceWith({
        x: MOVABLE_WINDOW_NUDGE_PX * 10,
        y: 0,
      });
    });

    it('ends the nudge when focus leaves with the key still down', () => {
      const onMoveEnd = vi.fn();
      render(
        <MovableWindow title="Map" onMoveEnd={onMoveEnd}>
          Body
        </MovableWindow>
      );

      fireEvent.keyDown(handle(), { key: 'ArrowDown' });
      fireEvent.blur(handle());

      expect(onMoveEnd).toHaveBeenCalledExactlyOnceWith({
        x: 0,
        y: MOVABLE_WINDOW_NUDGE_PX,
      });
    });

    it('ends nothing when a key comes up without a nudge behind it', () => {
      const onMoveEnd = vi.fn();
      render(
        <MovableWindow title="Map" onMoveEnd={onMoveEnd}>
          Body
        </MovableWindow>
      );

      fireEvent.keyUp(handle(), { key: 'ArrowDown' });
      fireEvent.blur(handle());

      expect(onMoveEnd).not.toHaveBeenCalled();
    });

    it('reports nothing when the nudge is pinned against a bound', () => {
      const onMove = vi.fn();
      const onMoveEnd = vi.fn();
      render(
        <MovableWindow
          title="Map"
          bounds={{ maxX: 0 }}
          onMove={onMove}
          onMoveEnd={onMoveEnd}
        >
          Body
        </MovableWindow>
      );
      fireEvent.keyDown(handle(), { key: 'ArrowRight' });
      expect(onMove).not.toHaveBeenCalled();
      expect(onMoveEnd).not.toHaveBeenCalled();
      at(0, 0);
    });

    it('leaves other keys alone', () => {
      const onMove = vi.fn();
      render(
        <MovableWindow title="Map" onMove={onMove}>
          Body
        </MovableWindow>
      );
      fireEvent.keyDown(handle(), { key: 'a' });
      fireEvent.keyDown(handle(), { key: 'Enter' });
      expect(onMove).not.toHaveBeenCalled();
    });

    it('drops the drag handle out of the tab order while disabled', () => {
      const onMove = vi.fn();
      render(
        <MovableWindow title="Map" disabled onMove={onMove}>
          Body
        </MovableWindow>
      );
      expect(handle()).not.toHaveAttribute('tabindex');
      expect(handle()).toHaveAttribute('aria-disabled', 'true');
      fireEvent.keyDown(handle(), { key: 'ArrowRight' });
      expect(onMove).not.toHaveBeenCalled();
    });
  });

  describe('title-bar buttons', () => {
    it('shows neither button by default', () => {
      render(<MovableWindow title="Map">Body</MovableWindow>);
      expect(
        screen.queryByTestId('kglab-movable-window-minimize')
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId('kglab-movable-window-close')
      ).not.toBeInTheDocument();
    });

    it('minimizes and restores, hiding only the body', async () => {
      const user = userEvent.setup();
      const onMinimizeChange = vi.fn();
      render(
        <MovableWindow
          title="Map"
          showMinimize
          onMinimizeChange={onMinimizeChange}
        >
          Body
        </MovableWindow>
      );
      const button = screen.getByTestId('kglab-movable-window-minimize');
      expect(button).toHaveAccessibleName('Minimize');
      expect(button).toHaveAttribute('aria-expanded', 'true');

      await user.click(button);
      expect(onMinimizeChange).toHaveBeenCalledWith(true);
      expect(
        screen.queryByTestId('kglab-movable-window-body')
      ).not.toBeInTheDocument();
      expect(screen.getByText('Map')).toBeInTheDocument();
      expect(button).toHaveAccessibleName('Restore');
      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(win().className).toContain('kglab-movable-window--minimized');

      await user.click(button);
      expect(onMinimizeChange).toHaveBeenLastCalledWith(false);
      expect(
        screen.getByTestId('kglab-movable-window-body')
      ).toBeInTheDocument();
    });

    it('honours defaultMinimized', () => {
      render(
        <MovableWindow title="Map" showMinimize defaultMinimized>
          Body
        </MovableWindow>
      );
      expect(
        screen.queryByTestId('kglab-movable-window-body')
      ).not.toBeInTheDocument();
    });

    it('leaves a controlled minimized state to the caller', async () => {
      const user = userEvent.setup();
      const onMinimizeChange = vi.fn();
      render(
        <MovableWindow
          title="Map"
          showMinimize
          minimized={false}
          onMinimizeChange={onMinimizeChange}
        >
          Body
        </MovableWindow>
      );
      await user.click(screen.getByTestId('kglab-movable-window-minimize'));
      expect(onMinimizeChange).toHaveBeenCalledWith(true);
      expect(
        screen.getByTestId('kglab-movable-window-body')
      ).toBeInTheDocument();
    });

    it('closes', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(
        <MovableWindow title="Map" showClose onClose={onClose}>
          Body
        </MovableWindow>
      );
      const button = screen.getByTestId('kglab-movable-window-close');
      expect(button).toHaveAccessibleName('Close');
      await user.click(button);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('translates the button labels', () => {
      render(
        <MovableWindow
          title="Karte"
          showMinimize
          showClose
          minimizeLabel="Minimieren"
          closeLabel="Schließen"
        >
          Body
        </MovableWindow>
      );
      expect(
        screen.getByTestId('kglab-movable-window-minimize')
      ).toHaveAccessibleName('Minimieren');
      expect(
        screen.getByTestId('kglab-movable-window-close')
      ).toHaveAccessibleName('Schließen');
    });

    it('uses restoreLabel once minimized', () => {
      render(
        <MovableWindow
          title="Karte"
          showMinimize
          defaultMinimized
          restoreLabel="Wiederherstellen"
        >
          Body
        </MovableWindow>
      );
      expect(
        screen.getByTestId('kglab-movable-window-minimize')
      ).toHaveAccessibleName('Wiederherstellen');
    });

    it('disables both buttons while disabled', () => {
      render(
        <MovableWindow title="Map" showMinimize showClose disabled>
          Body
        </MovableWindow>
      );
      expect(
        screen.getByTestId('kglab-movable-window-minimize')
      ).toBeDisabled();
      expect(screen.getByTestId('kglab-movable-window-close')).toBeDisabled();
    });

    it('does not start a drag from a title-bar button', () => {
      const onMove = vi.fn();
      render(
        <MovableWindow title="Map" showClose onMove={onMove}>
          Body
        </MovableWindow>
      );
      fireEvent.pointerDown(screen.getByTestId('kglab-movable-window-close'), {
        button: 0,
        clientX: 0,
        clientY: 0,
      });
      fireEvent.pointerMove(window, { clientX: 90, clientY: 90 });
      expect(onMove).not.toHaveBeenCalled();
      at(0, 0);
    });

    it('does not nudge the window with arrows aimed at a button', () => {
      const onMove = vi.fn();
      render(
        <MovableWindow title="Map" showMinimize onMove={onMove}>
          Body
        </MovableWindow>
      );
      fireEvent.keyDown(screen.getByTestId('kglab-movable-window-minimize'), {
        key: 'ArrowRight',
      });
      expect(onMove).not.toHaveBeenCalled();
    });
  });

  describe('controlled position', () => {
    it('moves only when the caller re-renders it', () => {
      function Host() {
        const [position, setPosition] = useState<MovableWindowPosition>({
          x: 0,
          y: 0,
        });
        return (
          <>
            <MovableWindow title="Map" position={position} onMove={setPosition}>
              Body
            </MovableWindow>
            <button type="button" onClick={() => setPosition({ x: 7, y: 7 })}>
              jump
            </button>
          </>
        );
      }
      render(<Host />);
      drag({ x: 0, y: 0 }, { x: 33, y: 44 });
      at(33, 44);
      fireEvent.click(screen.getByText('jump'));
      at(7, 7);
    });

    it('stays put when a controlled caller ignores onMove', () => {
      const onMove = vi.fn();
      render(
        <MovableWindow title="Map" position={{ x: 5, y: 5 }} onMove={onMove}>
          Body
        </MovableWindow>
      );
      drag({ x: 0, y: 0 }, { x: 60, y: 60 });
      expect(onMove).toHaveBeenCalledWith({ x: 65, y: 65 });
      at(5, 5);
    });
  });
  describe('a second pointer', () => {
    /**
     * Move and release listen on the window, so every pointer on the page
     * reaches them. Only the one that started the drag may move or end it.
     */
    it('neither moves nor ends a drag it did not start', () => {
      const onMoveEnd = vi.fn();
      render(
        <MovableWindow title="Map" onMoveEnd={onMoveEnd}>
          Body
        </MovableWindow>
      );

      fireEvent.pointerDown(bar(), {
        button: 0,
        pointerId: 1,
        clientX: 0,
        clientY: 0,
      });
      fireEvent.pointerMove(window, { pointerId: 1, clientX: 40, clientY: 40 });
      at(40, 40);

      fireEvent.pointerMove(window, {
        pointerId: 2,
        clientX: 300,
        clientY: 200,
      });
      at(40, 40);

      fireEvent.pointerUp(window, { pointerId: 2 });
      expect(onMoveEnd).not.toHaveBeenCalled();

      fireEvent.pointerMove(window, { pointerId: 1, clientX: 60, clientY: 60 });
      at(60, 60);

      fireEvent.pointerUp(window, { pointerId: 1 });
      expect(onMoveEnd).toHaveBeenCalledTimes(1);
      expect(onMoveEnd).toHaveBeenCalledWith({ x: 60, y: 60 });
    });

    it('does not regrab a drag already in flight', () => {
      render(<MovableWindow title="Map">Body</MovableWindow>);

      fireEvent.pointerDown(bar(), {
        button: 0,
        pointerId: 1,
        clientX: 0,
        clientY: 0,
      });
      fireEvent.pointerMove(window, { pointerId: 1, clientX: 40, clientY: 40 });
      // A second finger on the bar would otherwise take the grab offset with
      // it, and finger one's next move would jump the window to the gap.
      fireEvent.pointerDown(bar(), {
        button: 0,
        pointerId: 2,
        clientX: 500,
        clientY: 500,
      });
      fireEvent.pointerMove(window, { pointerId: 1, clientX: 50, clientY: 50 });
      at(50, 50);
    });
    /**
     * `Alt+Arrow` is the browser's history. Shift is ours - it is the coarse
     * step above - so it is deliberately still a nudge.
     */
    it('leaves a modified arrow press to the browser', () => {
      render(<MovableWindow title="Map">Body</MovableWindow>);
      const moved = !fireEvent.keyDown(handle(), {
        key: 'ArrowRight',
        altKey: true,
      });
      at(0, 0);
      expect(moved).toBe(false);
    });
  });

  it('puts the window back where the grab found it when Escape aborts the drag', () => {
    const onMoveEnd = vi.fn();
    render(
      <MovableWindow
        title="Map"
        defaultPosition={{ x: 40, y: 25 }}
        onMoveEnd={onMoveEnd}
      >
        Body
      </MovableWindow>
    );

    fireEvent.pointerDown(bar(), { button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(window, { clientX: 90, clientY: 70 });
    at(130, 95);

    fireEvent.keyDown(window, { key: 'Escape' });

    at(40, 25);
    expect(onMoveEnd).toHaveBeenCalledWith({ x: 40, y: 25 });
  });

  it('lets go of the drag on abort, so later pointer moves do nothing', () => {
    render(
      <MovableWindow title="Map" defaultPosition={{ x: 10, y: 10 }}>
        Body
      </MovableWindow>
    );

    fireEvent.pointerDown(bar(), { button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(window, { clientX: 50, clientY: 50 });
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.pointerMove(window, { clientX: 120, clientY: 120 });

    at(10, 10);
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
  it('cancels the context menu the drag would otherwise raise', () => {
    render(<MovableWindow title="Map">Body</MovableWindow>);
    const menu = createEvent.contextMenu(bar());

    fireEvent(bar(), menu);

    expect(menu.defaultPrevented).toBe(true);
  });
});
