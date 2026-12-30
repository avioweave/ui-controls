import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SeedField } from './seed-field.tsx';

describe('SeedField', () => {
  it('defaults to a numeric seed input', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<SeedField value={1337} setValue={setValue} />);

    const input = screen.getByRole('spinbutton');
    await user.type(input, '5');

    expect(setValue).toHaveBeenCalled();
  });

  it('supports a free-text seed input', () => {
    render(<SeedField value="alpha" setValue={vi.fn()} inputType="text" />);

    expect(screen.getByRole('textbox')).toHaveValue('alpha');
  });

  it('does not snap to zero when a numeric seed field is cleared', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<SeedField value={42} setValue={setValue} />);

    const input = screen.getByRole('spinbutton');
    await user.clear(input);

    expect(setValue).not.toHaveBeenCalledWith(0);
    expect(input).toHaveValue(null);
  });

  it('syncs the text-mode display when the prop changes externally', () => {
    const setValue = vi.fn();

    const { rerender } = render(
      <SeedField value="alpha" setValue={setValue} inputType="text" />
    );

    expect(screen.getByRole('textbox')).toHaveValue('alpha');

    rerender(<SeedField value="beta" setValue={setValue} inputType="text" />);

    expect(screen.getByRole('textbox')).toHaveValue('beta');
  });

  it('renders with error, required, hint, and disabled', () => {
    render(
      <SeedField
        value={0}
        setValue={vi.fn()}
        error="Invalid seed"
        required
        hint="Enter a seed"
        disabled
      />
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid seed');
    expect(screen.queryByText('Enter a seed')).not.toBeInTheDocument();
  });

  it('shows a hint when no error is present', () => {
    render(<SeedField value={0} setValue={vi.fn()} hint="Random seed value" />);

    expect(screen.getByText('Random seed value')).toBeInTheDocument();
  });

  it('accepts a custom label', () => {
    render(<SeedField label="World Seed" value={0} setValue={vi.fn()} />);

    expect(screen.getByText('World Seed')).toBeInTheDocument();
  });

  it('does not emit Infinity for extremely large numeric input', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<SeedField value={0} setValue={setValue} />);

    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.type(input, '1e999');

    expect(setValue).not.toHaveBeenCalledWith(Infinity);
    expect(setValue).not.toHaveBeenCalledWith(-Infinity);
  });

  it('does not emit NaN for garbage numeric input', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<SeedField value={0} setValue={setValue} />);

    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.type(input, 'abc');

    for (const call of setValue.mock.calls) {
      expect(Number.isNaN(call[0])).toBe(false);
    }
  });
});

describe('SeedField and an owner that disagrees', () => {
  it('shows the text the owner kept, not the rejected keystroke', async () => {
    const user = userEvent.setup();

    function Host() {
      const [value, setValue] = useState('abc');
      return (
        <SeedField
          value={value}
          inputType="text"
          setValue={(next) =>
            setValue(String(next).length <= 3 ? String(next) : value)
          }
        />
      );
    }

    render(<Host />);
    const input = screen.getByRole('textbox');

    await user.type(input, 'd');

    expect(input).toHaveValue('abc');
  });
});
