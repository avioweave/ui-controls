import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectField, toSelectOptions } from './select-field.tsx';

describe('SelectField', () => {
  it('renders options and reports the chosen value', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(
      <SelectField
        label="Mode"
        value="hash"
        setValue={setValue}
        options={toSelectOptions(['hash', 'prng'] as const, (option) =>
          option.toUpperCase()
        )}
      />
    );

    await user.selectOptions(screen.getByRole('combobox'), 'prng');

    expect(setValue).toHaveBeenCalledWith('prng');
  });

  it('builds label/value pairs from a list', () => {
    expect(
      toSelectOptions(['a', 'b'] as const, (v) => v.toUpperCase())
    ).toEqual([
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]);
  });

  it('renders with error, required, hint, and disabled', () => {
    render(
      <SelectField
        label="Mode"
        value="hash"
        setValue={vi.fn()}
        options={toSelectOptions(['hash', 'prng'] as const)}
        error="Select a mode"
        required
        hint="Choose wisely"
        disabled
      />
    );

    const select = screen.getByRole('combobox');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAttribute('aria-required', 'true');
    expect(select).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('Select a mode');
    expect(screen.queryByText('Choose wisely')).not.toBeInTheDocument();
  });

  it('shows a hint when no error is present', () => {
    render(
      <SelectField
        label="Mode"
        value="hash"
        setValue={vi.fn()}
        options={toSelectOptions(['hash', 'prng'] as const)}
        hint="Choose wisely"
      />
    );

    expect(screen.getByText('Choose wisely')).toBeInTheDocument();
  });
});
