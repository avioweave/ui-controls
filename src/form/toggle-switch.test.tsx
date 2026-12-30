import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ToggleSwitch } from './toggle-switch.tsx';

describe('ToggleSwitch', () => {
  it('renders as a switch role', () => {
    render(<ToggleSwitch label="Sound" checked={false} setChecked={vi.fn()} />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('reflects checked state via aria-checked', () => {
    const { rerender } = render(
      <ToggleSwitch label="Sound" checked={false} setChecked={vi.fn()} />
    );
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');

    rerender(
      <ToggleSwitch label="Sound" checked={true} setChecked={vi.fn()} />
    );
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('calls setChecked with the toggled value on click', async () => {
    const user = userEvent.setup();
    const setChecked = vi.fn();

    render(
      <ToggleSwitch label="Sound" checked={false} setChecked={setChecked} />
    );

    await user.click(screen.getByRole('switch'));
    expect(setChecked).toHaveBeenCalledWith(true);
  });

  it('toggles off when already checked', async () => {
    const user = userEvent.setup();
    const setChecked = vi.fn();

    render(
      <ToggleSwitch label="Sound" checked={true} setChecked={setChecked} />
    );

    await user.click(screen.getByRole('switch'));
    expect(setChecked).toHaveBeenCalledWith(false);
  });

  it('disables the switch when disabled prop is set', () => {
    render(
      <ToggleSwitch
        label="Sound"
        checked={false}
        setChecked={vi.fn()}
        disabled
      />
    );
    expect(screen.getByRole('switch')).toBeDisabled();
  });

  it('does not call setChecked when disabled', async () => {
    const user = userEvent.setup();
    const setChecked = vi.fn();

    render(
      <ToggleSwitch
        label="Sound"
        checked={false}
        setChecked={setChecked}
        disabled
      />
    );

    await user.click(screen.getByRole('switch'));
    expect(setChecked).not.toHaveBeenCalled();
  });

  it('displays a hint when provided', () => {
    render(
      <ToggleSwitch
        label="Sound"
        checked={false}
        setChecked={vi.fn()}
        hint="Enable game audio"
      />
    );
    expect(screen.getByText('Enable game audio')).toBeInTheDocument();
  });

  it('applies the on class when checked', () => {
    render(<ToggleSwitch label="Sound" checked={true} setChecked={vi.fn()} />);
    expect(screen.getByRole('switch')).toHaveClass('kglab-toggle-on');
  });
  it('describes the switch with its hint rather than naming it', () => {
    render(
      <ToggleSwitch
        label="Shadows"
        checked={false}
        setChecked={vi.fn()}
        hint="Costs frame time."
      />
    );

    const control = screen.getByRole('switch', { name: 'Shadows' });

    expect(control).toHaveAccessibleName('Shadows');
    expect(control).toHaveAccessibleDescription('Costs frame time.');
  });
});
