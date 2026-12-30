import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CheckboxField } from './checkbox-field.tsx';

describe('CheckboxField', () => {
  it('toggles through setChecked', async () => {
    const user = userEvent.setup();
    const setChecked = vi.fn();

    render(
      <CheckboxField label="Enabled" checked={false} setChecked={setChecked} />
    );

    await user.click(screen.getByRole('checkbox'));

    expect(setChecked).toHaveBeenCalledWith(true);
  });

  it('renders with error, hint, and disabled', () => {
    render(
      <CheckboxField
        label="Agree"
        checked={false}
        setChecked={vi.fn()}
        error="Must accept"
        hint="Read terms first"
        disabled
      />
    );

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('Must accept');
    expect(screen.queryByText('Read terms first')).not.toBeInTheDocument();
  });

  it('shows a hint when no error is present', () => {
    render(
      <CheckboxField
        label="Agree"
        checked={false}
        setChecked={vi.fn()}
        hint="Read terms first"
      />
    );

    expect(screen.getByText('Read terms first')).toBeInTheDocument();
  });
});
