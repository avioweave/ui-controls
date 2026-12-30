import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TextField } from './text-field.tsx';

describe('TextField', () => {
  it('reports each typed character to setValue', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(<TextField label="Name" value="" setValue={setValue} />);

    await user.type(screen.getByRole('textbox'), 'Ab');

    expect(setValue).toHaveBeenCalledTimes(2);
  });

  it('renders with hint, error, required, placeholder, and disabled', () => {
    render(
      <TextField
        label="Email"
        value=""
        setValue={vi.fn()}
        error="Required"
        required
        placeholder="you@example.com"
        disabled
      />
    );

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toHaveAttribute('placeholder', 'you@example.com');
    expect(input).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });

  it('shows a hint when no error is present', () => {
    render(
      <TextField
        label="Name"
        value=""
        setValue={vi.fn()}
        hint="Your full name"
      />
    );

    expect(screen.getByText('Your full name')).toBeInTheDocument();
  });
  it('describes the input with the hint and keeps the name to the label', () => {
    render(
      <TextField
        label="Seed"
        value=""
        setValue={vi.fn()}
        hint="Any text works."
      />
    );

    const input = screen.getByRole('textbox', { name: 'Seed' });

    expect(input).toHaveAccessibleName('Seed');
    expect(input).toHaveAccessibleDescription('Any text works.');
  });

  it('holds the name still when validation replaces the hint', () => {
    const { rerender } = render(
      <TextField
        label="Seed"
        value=""
        setValue={vi.fn()}
        hint="Any text works."
      />
    );
    const input = screen.getByRole('textbox');

    rerender(
      <TextField
        label="Seed"
        value="!"
        setValue={vi.fn()}
        hint="Any text works."
        error="Letters and digits only."
      />
    );

    // The error is news about the value, not a different control: the name is
    // the same before and after and the message arrives as a description.
    expect(input).toHaveAccessibleName('Seed');
    expect(input).toHaveAccessibleDescription('Letters and digits only.');
  });

  it('describes nothing when there is nothing to say', () => {
    render(<TextField label="Seed" value="" setValue={vi.fn()} />);

    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });
});
