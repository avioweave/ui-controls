import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './icon-button.tsx';

describe('IconButton', () => {
  it('labels the button and fires clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <IconButton ariaLabel="Reset the sample" onClick={onClick}>
        ↺
      </IconButton>
    );

    const button = screen.getByRole('button', { name: 'Reset the sample' });
    expect(button).toHaveClass('kglab-icon-button');
    expect(button).toHaveAttribute('type', 'button');

    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('falls back to the aria label for the tooltip', () => {
    render(
      <IconButton ariaLabel="Reset" onClick={vi.fn()}>
        ↺
      </IconButton>
    );

    expect(screen.getByRole('button', { name: 'Reset' })).toHaveAttribute(
      'title',
      'Reset'
    );
  });

  it('keeps a caller title and honours disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <IconButton
        ariaLabel="Reset"
        title="Start over"
        onClick={onClick}
        disabled
      >
        ↺
      </IconButton>
    );

    const button = screen.getByRole('button', { name: 'Reset' });
    expect(button).toHaveAttribute('title', 'Start over');
    expect(button).toBeDisabled();

    await user.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies the variant class', () => {
    render(
      <IconButton ariaLabel="Delete" variant="danger" onClick={vi.fn()}>
        🗑️
      </IconButton>
    );

    expect(screen.getByRole('button')).toHaveClass('kglab-icon-button--danger');
  });

  it('omits variant class when no variant is set', () => {
    render(
      <IconButton ariaLabel="Edit" onClick={vi.fn()}>
        ✏️
      </IconButton>
    );

    const button = screen.getByRole('button');
    expect(button.className).not.toContain('kglab-icon-button--');
  });
});
