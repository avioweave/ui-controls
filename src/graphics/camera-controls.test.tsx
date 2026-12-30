import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CameraControls,
  DEFAULT_CAMERA,
  type CameraState,
} from './camera-controls.tsx';

const el = () => screen.getByTestId('kglab-camera-controls');

function renderControls(overrides: Partial<CameraState> = {}) {
  const camera = { ...DEFAULT_CAMERA, ...overrides };
  const onChange = vi.fn();
  render(<CameraControls camera={camera} onChange={onChange} />);
  return { camera, onChange };
}

describe('CameraControls', () => {
  // jsdom has no pointer capture, and the root's drag path calls it on the
  // first pointerdown — same stub `DirectionPad`'s suite uses.
  beforeEach(() => {
    Element.prototype.setPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * An orbit captures the pointer and runs off the control, so its press must
   * not also start a selection. Nothing in the root is focusable, so there is
   * no focus to hand back.
   */
  it('cancels the press that starts the orbit', () => {
    renderControls();
    const press = createEvent.pointerDown(el(), {
      pointerId: 1,
      clientX: 10,
      clientY: 10,
    });

    fireEvent(el(), press);

    expect(press.defaultPrevented).toBe(true);
  });

  it('renders', () => {
    renderControls();
    expect(el()).toBeInTheDocument();
  });

  it('uses role=group', () => {
    renderControls();
    expect(el()).toHaveAttribute('role', 'group');
  });

  it('sets a default aria-label', () => {
    renderControls();
    expect(el()).toHaveAttribute('aria-label', 'Camera controls');
  });

  it('accepts a custom aria-label', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={DEFAULT_CAMERA}
        onChange={onChange}
        ariaLabel="Scene camera"
      />
    );
    expect(el()).toHaveAttribute('aria-label', 'Scene camera');
  });

  it('orbits left on button click', () => {
    const { onChange } = renderControls({ orbitDeg: 90 });
    fireEvent.click(screen.getByLabelText('Orbit left'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ orbitDeg: 75 })
    );
  });

  it('orbits right on button click', () => {
    const { onChange } = renderControls({ orbitDeg: 90 });
    fireEvent.click(screen.getByLabelText('Orbit right'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ orbitDeg: 105 })
    );
  });

  it('wraps orbit angle past 360', () => {
    const { onChange } = renderControls({ orbitDeg: 350 });
    fireEvent.click(screen.getByLabelText('Orbit right'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ orbitDeg: 5 })
    );
  });

  it('tilts up on button click', () => {
    const { onChange } = renderControls({ tiltDeg: 0 });
    fireEvent.click(screen.getByLabelText('Tilt up'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ tiltDeg: 10 })
    );
  });

  it('tilts down on button click', () => {
    const { onChange } = renderControls({ tiltDeg: 0 });
    fireEvent.click(screen.getByLabelText('Tilt down'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ tiltDeg: -10 })
    );
  });

  it('clamps tilt to -90', () => {
    const { onChange } = renderControls({ tiltDeg: -85 });
    fireEvent.click(screen.getByLabelText('Tilt down'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ tiltDeg: -90 })
    );
  });

  it('clamps tilt to 90', () => {
    const { onChange } = renderControls({ tiltDeg: 85 });
    fireEvent.click(screen.getByLabelText('Tilt up'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ tiltDeg: 90 })
    );
  });

  it('zooms in on button click', () => {
    const { onChange } = renderControls({ zoom: 1 });
    fireEvent.click(screen.getByLabelText('Zoom in'));
    expect(onChange).toHaveBeenCalled();
    const result = onChange.mock.calls[0]?.[0] as CameraState;
    expect(result.zoom).toBeCloseTo(1.1, 1);
  });

  it('zooms out on button click', () => {
    const { onChange } = renderControls({ zoom: 1 });
    fireEvent.click(screen.getByLabelText('Zoom out'));
    expect(onChange).toHaveBeenCalled();
    const result = onChange.mock.calls[0]?.[0] as CameraState;
    expect(result.zoom).toBeCloseTo(0.9, 1);
  });

  it('clamps zoom to minZoom', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={{ ...DEFAULT_CAMERA, zoom: 0.2 }}
        onChange={onChange}
        minZoom={0.1}
        zoomStep={0.5}
      />
    );
    fireEvent.click(screen.getByLabelText('Zoom out'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ zoom: 0.1 })
    );
  });

  it('pans left on button click', () => {
    const { onChange } = renderControls({ panX: 0 });
    fireEvent.click(screen.getByLabelText('Pan left'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ panX: -20 })
    );
  });

  it('pans right on button click', () => {
    const { onChange } = renderControls({ panX: 0 });
    fireEvent.click(screen.getByLabelText('Pan right'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ panX: 20 })
    );
  });

  it('pans up on button click', () => {
    const { onChange } = renderControls({ panY: 0 });
    fireEvent.click(screen.getByLabelText('Pan up'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ panY: -20 })
    );
  });

  it('pans down on button click', () => {
    const { onChange } = renderControls({ panY: 0 });
    fireEvent.click(screen.getByLabelText('Pan down'));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ panY: 20 })
    );
  });

  it('resets camera on reset button click', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={{ orbitDeg: 45, tiltDeg: 30, zoom: 2, panX: 10, panY: -5 }}
        onChange={onChange}
      />
    );
    fireEvent.click(screen.getByTestId('kglab-camera-controls-reset'));
    expect(onChange).toHaveBeenCalledWith(DEFAULT_CAMERA);
  });

  it('shows orbit and tilt readout', () => {
    renderControls({ orbitDeg: 123, tiltDeg: -45 });
    const readout = screen.getByTestId('kglab-camera-controls-readout');
    expect(readout.textContent).toContain('123');
    expect(readout.textContent).toContain('-45');
  });

  it('shows zoom percentage', () => {
    renderControls({ zoom: 1.5 });
    expect(el().textContent).toContain('150%');
  });

  it('marks the root is-dragging only while a pointer is down', () => {
    renderControls();
    expect(el().className).not.toContain('is-dragging');

    fireEvent.pointerDown(el(), { clientX: 10, clientY: 10, pointerId: 1 });
    expect(el().className).toContain('is-dragging');

    fireEvent.pointerUp(el(), { pointerId: 1 });
    expect(el().className).not.toContain('is-dragging');
  });

  it('stops dragging when capture is lost without a pointerup', () => {
    // The pointer can go away without coming up: an interruption takes the
    // capture and no pointerup follows it. A drag that survives that orbits
    // the camera on plain hover, with nothing pressed.
    const { onChange } = renderControls();

    fireEvent.pointerDown(el(), { clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.lostPointerCapture(el(), { pointerId: 1 });
    expect(el().className).not.toContain('is-dragging');

    onChange.mockClear();
    fireEvent.pointerMove(el(), { clientX: 200, clientY: 200 });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not mark is-dragging for a press that starts on a button', () => {
    // The root takes the drag, the buttons take the click; a press on a button
    // must not close the hand over the whole panel.
    renderControls();
    fireEvent.pointerDown(screen.getByLabelText('Orbit left'), {
      clientX: 10,
      clientY: 10,
      pointerId: 1,
    });
    expect(el().className).not.toContain('is-dragging');
  });

  it('does not mark is-dragging when disabled', () => {
    const onChange = vi.fn();
    render(
      <CameraControls camera={DEFAULT_CAMERA} onChange={onChange} disabled />
    );
    fireEvent.pointerDown(el(), { clientX: 10, clientY: 10, pointerId: 1 });
    expect(el().className).not.toContain('is-dragging');
  });

  it('applies disabled class and aria-disabled', () => {
    const onChange = vi.fn();
    render(
      <CameraControls camera={DEFAULT_CAMERA} onChange={onChange} disabled />
    );
    expect(el().className).toContain('kglab-camera-controls--disabled');
    expect(el()).toHaveAttribute('aria-disabled', 'true');
  });

  it('keeps the zoom buttons focusable at the end of their range', () => {
    render(
      <CameraControls
        camera={{ ...DEFAULT_CAMERA, zoom: 5 }}
        onChange={vi.fn()}
        maxZoom={5}
      />
    );

    const zoomIn = screen.getByLabelText('Zoom in');
    zoomIn.focus();

    expect(document.activeElement).toBe(zoomIn);
  });

  it('does not zoom past the range when the switched-off button is pressed', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={{ ...DEFAULT_CAMERA, zoom: 5 }}
        onChange={onChange}
        maxZoom={5}
      />
    );

    fireEvent.click(screen.getByLabelText('Zoom in'));

    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables all buttons when disabled', () => {
    const onChange = vi.fn();
    render(
      <CameraControls camera={DEFAULT_CAMERA} onChange={onChange} disabled />
    );
    // The zoom pair is aria-disabled rather than disabled: they switch
    // themselves off, and a disabled element that has focus loses it. Every
    // other button here answers to the caller's prop alone.
    for (const button of screen.getAllByRole('button')) {
      const off =
        button.hasAttribute('disabled') ||
        button.getAttribute('aria-disabled') === 'true';
      expect(off).toBe(true);
    }
  });

  it('applies custom className', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={DEFAULT_CAMERA}
        onChange={onChange}
        className="scene-cam"
      />
    );
    expect(el().className).toContain('scene-cam');
  });

  it('disables zoom-in button at maxZoom', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={{ ...DEFAULT_CAMERA, zoom: 5 }}
        onChange={onChange}
        maxZoom={5}
      />
    );
    expect(screen.getByLabelText('Zoom in')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByLabelText('Zoom out')).not.toHaveAttribute(
      'aria-disabled'
    );
  });

  it('disables zoom-out button at minZoom', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={{ ...DEFAULT_CAMERA, zoom: 0.1 }}
        onChange={onChange}
        minZoom={0.1}
      />
    );
    expect(screen.getByLabelText('Zoom out')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByLabelText('Zoom in')).not.toHaveAttribute(
      'aria-disabled'
    );
  });

  it('does not start a drag when pressing a button', () => {
    const onChange = vi.fn();
    render(<CameraControls camera={DEFAULT_CAMERA} onChange={onChange} />);
    const btn = screen.getByLabelText('Orbit left');
    fireEvent.pointerDown(btn, { clientX: 0, clientY: 0 });
    fireEvent.pointerMove(el(), { clientX: 30, clientY: 18 });
    fireEvent.pointerUp(el());
    expect(onChange).not.toHaveBeenCalled();
  });

  it('sanitises NaN camera values to safe defaults', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={{
          orbitDeg: NaN,
          tiltDeg: NaN,
          zoom: NaN,
          panX: NaN,
          panY: NaN,
        }}
        onChange={onChange}
      />
    );
    const readout = screen.getByTestId('kglab-camera-controls-readout');
    expect(readout.textContent).not.toContain('NaN');
    expect(el().textContent).toContain('100%');
  });

  it('guards minZoom > maxZoom so maxZoom wins', () => {
    const onChange = vi.fn();
    render(
      <CameraControls
        camera={{ ...DEFAULT_CAMERA, zoom: 3 }}
        onChange={onChange}
        minZoom={5}
        maxZoom={1}
      />
    );
    fireEvent.click(screen.getByLabelText('Zoom in'));
    expect(onChange).toHaveBeenCalled();
    const result = onChange.mock.calls[0]?.[0] as CameraState;
    expect(result.zoom).toBeCloseTo(3.1, 1);
  });
  describe('a second pointer', () => {
    /**
     * `setPointerCapture` routes the captured pointer here; it does nothing
     * about the next one, whose pointerdown lands on the same element and runs
     * the same handler.
     */
    it('neither orbits nor ends a drag it did not start', () => {
      const { onChange } = renderControls();

      fireEvent.pointerDown(el(), { pointerId: 1, clientX: 0, clientY: 0 });
      fireEvent.pointerMove(el(), { pointerId: 1, clientX: 40, clientY: 0 });
      const first = onChange.mock.calls.at(-1)?.[0] as CameraState;
      expect(first.orbitDeg).toBeCloseTo(20, 5);

      fireEvent.pointerDown(el(), { pointerId: 2, clientX: 500, clientY: 0 });
      fireEvent.pointerMove(el(), { pointerId: 2, clientX: 700, clientY: 0 });
      expect(onChange.mock.calls.at(-1)?.[0]).toBe(first);

      fireEvent.pointerUp(el(), { pointerId: 2 });
      fireEvent.pointerMove(el(), { pointerId: 1, clientX: 80, clientY: 0 });
      const last = onChange.mock.calls.at(-1)?.[0] as CameraState;
      expect(last.orbitDeg).toBeCloseTo(40, 5);
    });
  });

  it('puts the shot back where the drag started when Escape aborts it', () => {
    const { camera, onChange } = renderControls({ orbitDeg: 90, tiltDeg: 20 });

    fireEvent.pointerDown(el(), { pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(el(), { pointerId: 1, clientX: 60, clientY: 30 });
    expect(onChange).toHaveBeenLastCalledWith({
      ...camera,
      orbitDeg: 120,
      tiltDeg: 5,
    });

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onChange).toHaveBeenLastCalledWith(camera);
    expect(el()).not.toHaveClass('is-dragging');
  });

  it('lets go of the drag on abort, so later pointer moves do nothing', () => {
    const { onChange } = renderControls({ orbitDeg: 90 });

    fireEvent.pointerDown(el(), { pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.keyDown(window, { key: 'Escape' });
    onChange.mockClear();
    fireEvent.pointerMove(el(), { pointerId: 1, clientX: 200, clientY: 0 });

    expect(onChange).not.toHaveBeenCalled();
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
  it('cancels the context menu the pan would otherwise raise', () => {
    renderControls();
    const menu = createEvent.contextMenu(el());

    fireEvent(el(), menu);

    expect(menu.defaultPrevented).toBe(true);
  });
});
