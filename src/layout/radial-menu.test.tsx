import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';
import { RadialMenu } from './radial-menu.tsx';

const ITEMS = [
  { id: 'attack', label: 'Attack', icon: '⚔️' },
  { id: 'defend', label: 'Defend', icon: '🛡️' },
  { id: 'magic', label: 'Magic', icon: '✨' },
  { id: 'item', label: 'Item', icon: '🧪' },
];

describe('RadialMenu', () => {
  it('renders all items as buttons', () => {
    render(<RadialMenu items={ITEMS} />);

    expect(screen.getAllByRole('button')).toHaveLength(4);
  });

  it('uses aria-label from item label', () => {
    render(<RadialMenu items={ITEMS} />);

    expect(screen.getByRole('button', { name: 'Attack' })).toBeInTheDocument();
  });

  it('renders icon content', () => {
    render(<RadialMenu items={ITEMS} />);

    expect(screen.getByRole('button', { name: 'Attack' })).toHaveTextContent(
      '⚔️'
    );
  });

  it('uses first character when no icon', () => {
    render(<RadialMenu items={[{ id: 'flee', label: 'Flee' }]} />);

    expect(screen.getByRole('button', { name: 'Flee' })).toHaveTextContent('F');
  });

  it('calls onSelect with item id', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<RadialMenu items={ITEMS} onSelect={onSelect} />);

    await user.click(screen.getByRole('button', { name: 'Magic' }));
    expect(onSelect).toHaveBeenCalledWith('magic');
  });

  it('emits the default press cue when an item is selected', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();

    render(
      <AudioCueProvider onCue={onCue}>
        <RadialMenu items={ITEMS} />
      </AudioCueProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Magic' }));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.press', channel: 'ui' })
    );
  });

  it('supports a custom cue and a silent null cue', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();

    render(
      <AudioCueProvider onCue={onCue}>
        <RadialMenu items={ITEMS} cue="menu.select" />
        <RadialMenu items={[ITEMS[0]!]} cue={null} />
      </AudioCueProvider>
    );

    await user.click(screen.getAllByRole('button', { name: 'Attack' })[0]!);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'menu.select', channel: 'ui' })
    );
    onCue.mockClear();
    await user.click(screen.getAllByRole('button', { name: 'Attack' })[1]!);
    expect(onCue).not.toHaveBeenCalled();
  });

  it('does not emit a cue for disabled items', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();

    render(
      <AudioCueProvider onCue={onCue}>
        <RadialMenu items={[{ id: 'heal', label: 'Heal', disabled: true }]} />
      </AudioCueProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Heal' }));
    expect(onCue).not.toHaveBeenCalled();
  });

  it('disables items', () => {
    render(
      <RadialMenu items={[{ id: 'heal', label: 'Heal', disabled: true }]} />
    );

    expect(screen.getByRole('button', { name: 'Heal' })).toBeDisabled();
  });

  it('does not call onSelect for disabled items', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <RadialMenu
        items={[{ id: 'heal', label: 'Heal', disabled: true }]}
        onSelect={onSelect}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Heal' }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('renders center element', () => {
    render(<RadialMenu items={ITEMS} center="LV5" />);

    expect(screen.getByText('LV5')).toBeInTheDocument();
  });

  it('has toolbar role', () => {
    render(<RadialMenu items={ITEMS} />);

    expect(
      screen.getByRole('toolbar', { name: 'Radial menu' })
    ).toBeInTheDocument();
  });

  it('accepts a custom ariaLabel', () => {
    render(<RadialMenu items={ITEMS} ariaLabel="Actions" />);

    expect(
      screen.getByRole('toolbar', { name: 'Actions' })
    ).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<RadialMenu items={ITEMS} className="custom" />);

    const toolbar = screen.getByRole('toolbar');
    expect(toolbar).toHaveClass('kglab-radial-menu', 'custom');
  });

  it('navigates items with arrow keys', async () => {
    const user = userEvent.setup();

    render(<RadialMenu items={ITEMS} />);

    const [first, second, third] = screen.getAllByRole('button');
    first!.focus();

    await user.keyboard('{ArrowRight}');
    expect(second).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(third).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(second).toHaveFocus();
  });

  it('wraps focus from last to first', async () => {
    const user = userEvent.setup();

    render(<RadialMenu items={ITEMS} />);

    const buttons = screen.getAllByRole('button');
    const first = buttons[0]!;
    const last = buttons[3]!;
    last.focus();

    await user.keyboard('{ArrowRight}');
    expect(first).toHaveFocus();
  });

  it('skips disabled items during keyboard navigation', async () => {
    const user = userEvent.setup();
    const items = [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B', disabled: true },
      { id: 'c', label: 'C' },
    ];

    render(<RadialMenu items={items} />);

    screen.getByRole('button', { name: 'A' }).focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('button', { name: 'C' })).toHaveFocus();
  });

  it('moves focus to first item on Home', async () => {
    const user = userEvent.setup();

    render(<RadialMenu items={ITEMS} />);

    const buttons = screen.getAllByRole('button');
    buttons[2]!.focus();

    await user.keyboard('{Home}');
    expect(buttons[0]).toHaveFocus();
  });

  it('moves focus to last item on End', async () => {
    const user = userEvent.setup();

    render(<RadialMenu items={ITEMS} />);

    const buttons = screen.getAllByRole('button');
    buttons[0]!.focus();

    await user.keyboard('{End}');
    expect(buttons[3]).toHaveFocus();
  });

  it('uses roving tabindex', () => {
    render(<RadialMenu items={ITEMS} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toHaveAttribute('tabindex', '0');
    expect(buttons[1]).toHaveAttribute('tabindex', '-1');
    expect(buttons[2]).toHaveAttribute('tabindex', '-1');
    expect(buttons[3]).toHaveAttribute('tabindex', '-1');
  });
});

describe('RadialMenu roving tab stop', () => {
  it('moves the tab stop around the ring with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<RadialMenu items={ITEMS} />);

    expect(screen.getByRole('button', { name: 'Attack' }).tabIndex).toBe(0);

    await user.tab();
    await user.keyboard('{ArrowRight}{ArrowRight}');

    expect(screen.getByRole('button', { name: 'Magic' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Magic' }).tabIndex).toBe(0);
    expect(screen.getByRole('button', { name: 'Attack' }).tabIndex).toBe(-1);
  });

  it('returns the user to the item they left', async () => {
    const user = userEvent.setup();
    render(<RadialMenu items={ITEMS} />);

    await user.tab();
    await user.keyboard('{ArrowLeft}');
    await user.tab();
    await user.tab({ shift: true });

    expect(screen.getByRole('button', { name: 'Item' })).toHaveFocus();
  });
  /** `Alt+Arrow` is the browser's history, not a move round the ring. */
  it('leaves a modified arrow press to the browser', async () => {
    const user = userEvent.setup();

    render(<RadialMenu items={ITEMS} />);

    const [first, second] = screen.getAllByRole('button');
    first!.focus();

    await user.keyboard('{Alt>}{ArrowRight}{/Alt}');

    expect(first).toHaveFocus();
    expect(second).not.toHaveFocus();
  });
});
