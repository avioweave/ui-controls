import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ActionBarSlot } from './action-bar.tsx';
import { ActionBar } from './action-bar.tsx';

const SLOTS: ActionBarSlot[] = [
  { id: 'fireball', icon: '🔥', label: 'Fireball', keybind: '1' },
  { id: 'heal', icon: '💚', label: 'Heal', keybind: '2' },
  { id: 'shield', icon: '🛡', label: 'Shield', keybind: '3' },
];

describe('ActionBar', () => {
  it('renders a toolbar with the correct aria-label', () => {
    render(<ActionBar slots={SLOTS} />);

    expect(
      screen.getByRole('toolbar', { name: 'Action bar' })
    ).toBeInTheDocument();
  });

  it('renders a button for each slot', () => {
    render(<ActionBar slots={SLOTS} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
    expect(
      screen.getByRole('button', { name: 'Fireball' })
    ).toBeInTheDocument();
  });

  it('fires onActivate with the slot id when clicked', async () => {
    const user = userEvent.setup();
    const onActivate = vi.fn();

    render(<ActionBar slots={SLOTS} onActivate={onActivate} />);

    await user.click(screen.getByRole('button', { name: 'Heal' }));

    expect(onActivate).toHaveBeenCalledWith('heal');
  });

  it('disables slots that are disabled', () => {
    const slots: ActionBarSlot[] = [
      { id: 'slash', icon: '⚔', label: 'Slash', disabled: true },
    ];

    render(<ActionBar slots={slots} />);

    expect(screen.getByRole('button', { name: 'Slash' })).toBeDisabled();
  });

  it('disables slots that are on cooldown', () => {
    const slots: ActionBarSlot[] = [
      { id: 'fireball', icon: '🔥', label: 'Fireball', cooldown: '3s' },
    ];

    render(<ActionBar slots={slots} />);

    const button = screen.getByRole('button', { name: 'Fireball' });
    expect(button).toBeDisabled();
  });

  it('renders cooldown overlay and label', () => {
    const slots: ActionBarSlot[] = [
      { id: 'fireball', icon: '🔥', label: 'Fireball', cooldown: '3s' },
    ];

    const { container } = render(<ActionBar slots={slots} />);

    expect(
      container.querySelector('.kglab-action-bar-cooldown')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.kglab-action-bar-cooldown-label')
    ).toHaveTextContent('3s');
  });

  it('displays keybind labels', () => {
    const { container } = render(<ActionBar slots={SLOTS} />);

    const keybinds = container.querySelectorAll('.kglab-action-bar-keybind');
    expect(keybinds).toHaveLength(3);
    expect(keybinds[0]).toHaveTextContent('1');
  });

  it('renders empty slots as presentation elements', () => {
    const { container } = render(
      <ActionBar slots={[SLOTS[0]!, null, SLOTS[1]!]} />
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);

    const empties = container.querySelectorAll('.kglab-action-bar-slot-empty');
    expect(empties).toHaveLength(1);
    expect(empties[0]).toHaveAttribute('aria-hidden', 'true');
  });

  it('applies active styling', () => {
    const slots: ActionBarSlot[] = [
      { id: 'sprint', icon: '💨', label: 'Sprint', active: true },
    ];

    render(<ActionBar slots={slots} />);

    expect(screen.getByRole('button', { name: 'Sprint' })).toHaveClass(
      'kglab-action-bar-slot-active'
    );
  });

  it('accepts a custom aria-label', () => {
    render(<ActionBar slots={SLOTS} ariaLabel="Hotbar 1" />);

    expect(
      screen.getByRole('toolbar', { name: 'Hotbar 1' })
    ).toBeInTheDocument();
  });

  it('passes through className', () => {
    render(<ActionBar slots={SLOTS} className="custom" />);

    expect(screen.getByRole('toolbar')).toHaveClass('custom');
  });

  it('hides keybind labels from screen readers', () => {
    const { container } = render(<ActionBar slots={SLOTS} />);

    const keybind = container.querySelector('.kglab-action-bar-keybind');
    expect(keybind).toHaveAttribute('aria-hidden', 'true');
  });

  it('hides icon from screen readers', () => {
    const { container } = render(<ActionBar slots={SLOTS} />);

    const icon = container.querySelector('.kglab-action-bar-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('ActionBar keyboard bindings', () => {
  it('activates slot via global key press when bindKeyboard is true', () => {
    const onActivate = vi.fn();
    render(<ActionBar slots={SLOTS} onActivate={onActivate} bindKeyboard />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: '2', bubbles: true })
      );
    });

    expect(onActivate).toHaveBeenCalledWith('heal');
  });

  it('does not activate via global key when bindKeyboard is false', () => {
    const onActivate = vi.fn();
    render(<ActionBar slots={SLOTS} onActivate={onActivate} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: '1', bubbles: true })
      );
    });

    expect(onActivate).not.toHaveBeenCalled();
  });

  it('ignores keybinds for disabled slots', () => {
    const onActivate = vi.fn();
    const slots: ActionBarSlot[] = [
      {
        id: 'fireball',
        icon: '🔥',
        label: 'Fireball',
        keybind: '1',
        disabled: true,
      },
    ];

    render(<ActionBar slots={slots} onActivate={onActivate} bindKeyboard />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: '1', bubbles: true })
      );
    });

    expect(onActivate).not.toHaveBeenCalled();
  });

  it('ignores keybinds for slots on cooldown', () => {
    const onActivate = vi.fn();
    const slots: ActionBarSlot[] = [
      {
        id: 'fireball',
        icon: '🔥',
        label: 'Fireball',
        keybind: '1',
        cooldown: '5s',
      },
    ];

    render(<ActionBar slots={slots} onActivate={onActivate} bindKeyboard />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: '1', bubbles: true })
      );
    });

    expect(onActivate).not.toHaveBeenCalled();
  });

  it('ignores keys that do not match any keybind', () => {
    const onActivate = vi.fn();
    render(<ActionBar slots={SLOTS} onActivate={onActivate} bindKeyboard />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'z', bubbles: true })
      );
    });

    expect(onActivate).not.toHaveBeenCalled();
  });

  it('removes global listener on unmount', () => {
    const onActivate = vi.fn();
    const { unmount } = render(
      <ActionBar slots={SLOTS} onActivate={onActivate} bindKeyboard />
    );

    unmount();

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: '1', bubbles: true })
      );
    });

    expect(onActivate).not.toHaveBeenCalled();
  });

  it('skips null slots in keybind matching', () => {
    const onActivate = vi.fn();
    render(
      <ActionBar
        slots={[null, SLOTS[0]!]}
        onActivate={onActivate}
        bindKeyboard
      />
    );

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: '1', bubbles: true })
      );
    });

    expect(onActivate).toHaveBeenCalledWith('fireball');
  });

  it('does not activate when clicking an empty slot', () => {
    const onActivate = vi.fn();
    const { container } = render(
      <ActionBar slots={[null]} onActivate={onActivate} />
    );

    const empty = container.querySelector('.kglab-action-bar-slot-empty')!;
    fireEvent.click(empty);

    expect(onActivate).not.toHaveBeenCalled();
  });
  /**
   * The keybind is a bare character the caller chose and the listener is on
   * `window`, so before the guard a slot bound to `r` fired on `Ctrl+R` *and*
   * cancelled the reload. Asserting `defaultPrevented` as well as the callback
   * is the half that matters: swallowing the shortcut is the damage even when
   * the activation is harmless.
   */
  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)(
    'leaves a %s press of a keybind to the browser',
    (modifier) => {
      const onActivate = vi.fn();
      render(
        <ActionBar
          slots={[{ id: 'reload', label: 'R', icon: 'R', keybind: 'r' }]}
          onActivate={onActivate}
          bindKeyboard
        />
      );

      const event = new KeyboardEvent('keydown', {
        key: 'r',
        bubbles: true,
        cancelable: true,
        [modifier]: true,
      });
      act(() => {
        window.dispatchEvent(event);
      });

      expect(onActivate).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
    }
  );

  it('still activates on the unmodified keybind', () => {
    const onActivate = vi.fn();
    render(
      <ActionBar
        slots={[{ id: 'reload', label: 'R', icon: 'R', keybind: 'r' }]}
        onActivate={onActivate}
        bindKeyboard
      />
    );

    const event = new KeyboardEvent('keydown', {
      key: 'r',
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      window.dispatchEvent(event);
    });

    expect(onActivate).toHaveBeenCalledWith('reload');
    expect(event.defaultPrevented).toBe(true);
  });

  it('leaves a keybind alone while the same character is typed into a field', () => {
    const onActivate = vi.fn();
    const input = document.createElement('input');

    document.body.append(input);
    render(
      <ActionBar
        slots={[{ id: 'reload', label: 'Reload', icon: '⟳', keybind: 'r' }]}
        bindKeyboard
        onActivate={onActivate}
      />
    );

    input.focus();
    const event = new KeyboardEvent('keydown', {
      key: 'r',
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      input.dispatchEvent(event);
    });

    expect(onActivate).not.toHaveBeenCalled();
    // The letter has to survive too: the old handler called preventDefault.
    expect(event.defaultPrevented).toBe(false);
    input.remove();
  });

  it('still fires the keybind for a press aimed at the page', () => {
    const onActivate = vi.fn();

    render(
      <ActionBar
        slots={[{ id: 'reload', label: 'Reload', icon: '⟳', keybind: 'r' }]}
        bindKeyboard
        onActivate={onActivate}
      />
    );

    act(() => {
      fireEvent.keyDown(document.body, { key: 'r' });
    });

    expect(onActivate).toHaveBeenCalledWith('reload');
  });
});
