import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TextareaField } from './textarea-field.tsx';

describe('TextareaField', () => {
  it('renders rows, placeholder, and current value', () => {
    render(
      <TextareaField
        label="JSON"
        value='{"ok":true}'
        setValue={vi.fn()}
        rows={4}
        placeholder="Paste JSON"
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('rows', '4');
    expect(textarea).toHaveAttribute('placeholder', 'Paste JSON');
    expect(textarea).toHaveValue('{"ok":true}');
  });

  it('renders with error, required, hint, and disabled', () => {
    render(
      <TextareaField
        label="Notes"
        value=""
        setValue={vi.fn()}
        error="Too short"
        required
        hint="Write at least 10 characters"
        disabled
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea).toHaveAttribute('aria-required', 'true');
    expect(textarea).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('Too short');
    expect(
      screen.queryByText('Write at least 10 characters')
    ).not.toBeInTheDocument();
  });

  it('shows a hint when no error is present', () => {
    render(
      <TextareaField
        label="Notes"
        value=""
        setValue={vi.fn()}
        hint="Optional notes"
      />
    );

    expect(screen.getByText('Optional notes')).toBeInTheDocument();
  });
});
