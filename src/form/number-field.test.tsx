import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { NumberField } from './number-field.tsx';

describe('NumberField', () => {
  it('reports numeric input and honours min, max, and step', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(
      <NumberField
        label="Count"
        value={3}
        setValue={setValue}
        min={1}
        max={9}
        step={2}
      />
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('min', '1');
    expect(input).toHaveAttribute('max', '9');
    expect(input).toHaveAttribute('step', '2');

    await user.type(input, '5');

    expect(setValue).toHaveBeenCalled();
  });

  it('does not snap to zero when the field is cleared', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<NumberField label="Amount" value={42} setValue={setValue} />);

    const input = screen.getByRole('spinbutton');
    await user.clear(input);

    expect(setValue).not.toHaveBeenCalledWith(0);
    expect(input).toHaveValue(null);
  });

  it('syncs the displayed value when the prop changes externally', () => {
    const setValue = vi.fn();

    const { rerender } = render(
      <NumberField label="X" value={10} setValue={setValue} />
    );

    expect(screen.getByRole('spinbutton')).toHaveValue(10);

    rerender(<NumberField label="X" value={20} setValue={setValue} />);

    expect(screen.getByRole('spinbutton')).toHaveValue(20);
  });

  it('renders with error, required, and disabled', () => {
    render(
      <NumberField
        label="Qty"
        value={0}
        setValue={vi.fn()}
        error="Must be positive"
        required
        disabled
      />
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('Must be positive');
  });

  it('shows a hint when no error is present', () => {
    render(
      <NumberField
        label="Qty"
        value={1}
        setValue={vi.fn()}
        hint="Enter quantity"
      />
    );

    expect(screen.getByText('Enter quantity')).toBeInTheDocument();
  });

  it('does not emit Infinity for extremely large input', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<NumberField label="Big" value={0} setValue={setValue} />);

    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.type(input, '1e999');

    expect(setValue).not.toHaveBeenCalledWith(Infinity);
    expect(setValue).not.toHaveBeenCalledWith(-Infinity);
  });

  it('does not emit NaN for garbage input', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<NumberField label="Bad" value={0} setValue={setValue} />);

    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.type(input, 'abc');

    for (const call of setValue.mock.calls) {
      expect(Number.isNaN(call[0])).toBe(false);
    }
  });

  it('clamps input to min and max when provided', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(
      <NumberField
        label="Clamped"
        value={5}
        setValue={setValue}
        min={0}
        max={10}
      />
    );

    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.type(input, '999');

    const lastCall = setValue.mock.calls[setValue.mock.calls.length - 1]!;
    expect(lastCall[0]).toBeLessThanOrEqual(10);
  });
});

describe('NumberField and an owner that disagrees', () => {
  it('shows what the owner kept, not what was typed', async () => {
    const user = userEvent.setup();

    function Host() {
      const [value, setValue] = useState(5);
      return (
        <NumberField
          label="Count"
          value={value}
          setValue={(next) => setValue(Math.min(5, next))}
        />
      );
    }

    render(<Host />);
    const input = screen.getByRole('spinbutton');

    // 59 clamps back to the 5 the owner already held, so the owner's value
    // never changes and a resync gated on it would never run.
    await user.type(input, '9');

    expect(input).toHaveValue(5);
  });

  it('keeps an edit the owner took', async () => {
    const user = userEvent.setup();

    function Host() {
      const [value, setValue] = useState(5);
      return <NumberField label="Count" value={value} setValue={setValue} />;
    }

    render(<Host />);
    const input = screen.getByRole('spinbutton');

    await user.type(input, '9');

    expect(input).toHaveValue(59);
  });
});
