import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InfoIconButton } from './info-icon-button.tsx';

describe('InfoIconButton', () => {
  it('defaults to an information label and tooltip', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<InfoIconButton onClick={onClick} />);

    const button = screen.getByRole('button', { name: 'Show information' });
    expect(button).toHaveAttribute('title', 'Show information');
    expect(button).toHaveTextContent('?');

    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('accepts caller label, tooltip, and disabled state', () => {
    render(
      <InfoIconButton
        onClick={vi.fn()}
        ariaLabel="About collisions"
        title="Collision help"
        disabled
      />
    );

    const button = screen.getByRole('button', { name: 'About collisions' });
    expect(button).toHaveAttribute('title', 'Collision help');
    expect(button).toBeDisabled();
  });
});
