import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HorizontalSwipeControl } from './horizontal-swipe-control.tsx';

describe('HorizontalSwipeControl', () => {
  it('keeps a tap available to wrapped content', () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    render(
      <HorizontalSwipeControl onChange={onChange}>
        <button type="button" onClick={onClick}>
          Boat
        </button>
      </HorizontalSwipeControl>
    );

    const button = screen.getByRole('button', { name: 'Boat' });
    fireEvent.pointerDown(button, {
      pointerId: 1,
      isPrimary: true,
      clientX: 20,
    });
    fireEvent.pointerUp(button, { pointerId: 1, isPrimary: true, clientX: 20 });
    fireEvent.click(button);

    expect(onClick).toHaveBeenCalledOnce();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('reports direction and normalized amount until the drag ends', () => {
    const onChange = vi.fn();
    const { container } = render(
      <HorizontalSwipeControl onChange={onChange}>
        <canvas aria-label="River" />
      </HorizontalSwipeControl>
    );
    const surface = container.firstElementChild as HTMLDivElement;
    vi.spyOn(surface, 'getBoundingClientRect').mockReturnValue({
      width: 100,
    } as DOMRect);
    Element.prototype.setPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();

    fireEvent.pointerDown(surface, {
      pointerId: 2,
      isPrimary: true,
      clientX: 70,
    });
    fireEvent.pointerMove(surface, {
      pointerId: 2,
      isPrimary: true,
      clientX: 20,
    });
    fireEvent.pointerUp(surface, {
      pointerId: 2,
      isPrimary: true,
      clientX: 20,
    });

    expect(onChange).toHaveBeenNthCalledWith(1, {
      direction: 'left',
      amount: 0.5,
    });
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('ignores disabled input and clamps a rightward drag', () => {
    const disabledChange = vi.fn();
    const { container, rerender } = render(
      <HorizontalSwipeControl disabled onChange={disabledChange}>
        <canvas aria-label="River" />
      </HorizontalSwipeControl>
    );
    const surface = container.firstElementChild as HTMLDivElement;
    fireEvent.pointerDown(surface, {
      pointerId: 3,
      isPrimary: true,
      clientX: 0,
    });
    fireEvent.pointerMove(surface, {
      pointerId: 3,
      isPrimary: true,
      clientX: 60,
    });
    expect(disabledChange).not.toHaveBeenCalled();

    const onChange = vi.fn();
    rerender(
      <HorizontalSwipeControl threshold={4} onChange={onChange}>
        <canvas aria-label="River" />
      </HorizontalSwipeControl>
    );
    vi.spyOn(surface, 'getBoundingClientRect').mockReturnValue({
      width: 100,
    } as DOMRect);
    fireEvent.pointerDown(surface, {
      pointerId: 4,
      isPrimary: true,
      clientX: 10,
    });
    fireEvent.pointerMove(surface, {
      pointerId: 4,
      isPrimary: true,
      clientX: 12,
    });
    fireEvent.pointerMove(surface, {
      pointerId: 4,
      isPrimary: true,
      clientX: 160,
    });

    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith({ direction: 'right', amount: 1 });
  });
});
