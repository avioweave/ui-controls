import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SectionHelpButton } from './section-help-button.tsx';

describe('SectionHelpButton', () => {
  it('requires an explicit label and fires clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <SectionHelpButton ariaLabel="About this panel" onClick={onClick} />
    );

    const button = screen.getByRole('button', { name: 'About this panel' });
    expect(button).toHaveAttribute('title', 'About this panel');

    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('keeps a caller tooltip and honours disabled', () => {
    render(
      <SectionHelpButton
        ariaLabel="About"
        title="Panel help"
        onClick={vi.fn()}
        disabled
      />
    );

    const button = screen.getByRole('button', { name: 'About' });
    expect(button).toHaveAttribute('title', 'Panel help');
    expect(button).toBeDisabled();
  });
});
