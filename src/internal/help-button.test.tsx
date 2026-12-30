import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HelpButton } from './help-button.tsx';

describe('HelpButton', () => {
  it('renders a metric-scoped help control and fires clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<HelpButton ariaLabel="About chi squared" onClick={onClick} />);

    const button = screen.getByRole('button', { name: 'About chi squared' });
    expect(button).toHaveClass('kglab-metric-help-button');
    expect(button).toHaveAttribute('title', 'About chi squared');

    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('keeps a caller title and honours disabled', () => {
    render(
      <HelpButton
        ariaLabel="About"
        title="Metric help"
        onClick={vi.fn()}
        disabled
      />
    );

    const button = screen.getByRole('button', { name: 'About' });
    expect(button).toHaveAttribute('title', 'Metric help');
    expect(button).toBeDisabled();
  });
});
