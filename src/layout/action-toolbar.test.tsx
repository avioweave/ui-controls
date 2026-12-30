import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ActionToolbar } from './action-toolbar.tsx';
import {
  createButtonToolbarItem,
  createCurrentLocationToolbarItem,
  createHelpToolbarItem,
  createMappedCycleToolbarItem,
} from './action-toolbar-item.tsx';

describe('ActionToolbar', () => {
  it('renders one control per item type and routes clicks', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    const onLocate = vi.fn();
    const onHelp = vi.fn();

    render(
      <ActionToolbar
        items={[
          createButtonToolbarItem({
            key: 'reset',
            ariaLabel: 'Reset',
            icon: '↺',
            onClick: onReset,
          }),
          createCurrentLocationToolbarItem({
            key: 'locate',
            onClick: onLocate,
          }),
          createHelpToolbarItem({ key: 'help', onClick: onHelp }),
        ]}
      />
    );

    expect(screen.getAllByRole('button')).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onLocate).not.toHaveBeenCalled();
    expect(onHelp).not.toHaveBeenCalled();
  });

  it('advances a cycle item to the next value on click', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <ActionToolbar
        items={[
          createMappedCycleToolbarItem({
            key: 'palette',
            activeValue: 'viridis',
            values: ['viridis', 'magma'] as const,
            onChange,
            labels: { viridis: 'Viridis', magma: 'Magma' },
            icons: { viridis: 'V', magma: 'M' },
            ariaLabelPrefix: 'Palette',
          }),
        ]}
      />
    );

    await user.click(screen.getByRole('button'));

    expect(onChange).toHaveBeenCalledWith('magma');
  });

  it('honours disabled items', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    render(
      <ActionToolbar
        items={[
          createButtonToolbarItem({
            key: 'reset',
            ariaLabel: 'Reset',
            icon: '↺',
            onClick: onReset,
            disabled: true,
          }),
        ]}
      />
    );

    const button = screen.getByRole('button', { name: 'Reset' });
    expect(button).toBeDisabled();

    await user.click(button);

    expect(onReset).not.toHaveBeenCalled();
  });
});

describe('ActionToolbar cycle titles', () => {
  it('uses a custom title prefix and wraps around to the first value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <ActionToolbar
        items={[
          createMappedCycleToolbarItem({
            key: 'palette',
            activeValue: 'magma',
            values: ['viridis', 'magma'] as const,
            onChange,
            labels: { viridis: 'Viridis', magma: 'Magma' },
            icons: { viridis: 'V', magma: 'M' },
            ariaLabelPrefix: 'Palette',
            titlePrefix: 'Palette mode',
          }),
        ]}
      />
    );

    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('title', 'Palette mode: Magma');

    await user.click(button);

    expect(onChange).toHaveBeenCalledWith('viridis');
  });
});
