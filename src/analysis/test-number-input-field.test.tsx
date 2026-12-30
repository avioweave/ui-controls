import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TestNumberInputField } from './test-number-input-field.tsx';

describe('TestNumberInputField', () => {
  it('renders a bounded numeric control and reports input', async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();

    render(
      <TestNumberInputField
        label="Buckets"
        value={16}
        setValue={setValue}
        min={4}
        max={256}
        hint="Between 4 and 256."
      />
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('min', '4');
    expect(input).toHaveAttribute('max', '256');
    expect(screen.getByText('Between 4 and 256.')).toBeInTheDocument();

    await user.type(input, '2');

    expect(setValue).toHaveBeenCalled();
  });
});

describe('TestNumberInputField optional props', () => {
  it('renders a bare number field', () => {
    render(
      <TestNumberInputField label="Samples" value={10} setValue={vi.fn()} />
    );

    const input = screen.getByLabelText('Samples');

    expect(input).toHaveValue(10);
    expect(input).not.toHaveAttribute('min');
    expect(input).not.toHaveAttribute('step');
  });

  it('forwards the hint and numeric bounds', () => {
    render(
      <TestNumberInputField
        label="Samples"
        value={10}
        setValue={vi.fn()}
        hint="Higher is slower"
        min={0}
        max={100}
        step="any"
      />
    );

    const input = screen.getByRole('spinbutton');

    expect(screen.getByText('Higher is slower')).toBeInTheDocument();
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '100');
    expect(input).toHaveAttribute('step', 'any');
  });
});
