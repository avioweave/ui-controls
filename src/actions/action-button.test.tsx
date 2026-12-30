import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ActionButton } from './action-button.tsx';

describe('ActionButton', () => {
  it('renders a package-scoped button and fires clicks', async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();

    render(<ActionButton onClick={onRun}>Run</ActionButton>);

    const button = screen.getByRole('button', { name: 'Run' });
    expect(button).toHaveClass('kglab-action-button');
    expect(button).toHaveAttribute('type', 'button');

    await user.click(button);

    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it('keeps caller class names and button attributes', () => {
    render(
      <ActionButton className="extra" type="submit" disabled>
        Save
      </ActionButton>
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('kglab-action-button', 'extra');
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toBeDisabled();
  });

  it('applies the variant class when a variant is given', () => {
    render(<ActionButton variant="danger">Delete</ActionButton>);

    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveClass(
      'kglab-action-button',
      'kglab-action-button--danger'
    );
  });

  it('omits variant class when no variant is given', () => {
    render(<ActionButton>Plain</ActionButton>);

    const button = screen.getByRole('button', { name: 'Plain' });
    expect(button.className).toBe('kglab-action-button');
  });
});
