import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { useDialogState } from './dialog-state.ts';

describe('dialog state', () => {
  it('opens and closes keyed dialogs', async () => {
    const user = userEvent.setup();

    function Harness() {
      const { activeDialog, openDialog, closeDialog } =
        useDialogState<'facts'>();

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, activeDialog ?? 'closed'),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => openDialog('facts'),
          },
          'Open'
        ),
        createElement(
          'button',
          {
            type: 'button',
            onClick: closeDialog,
          },
          'Close'
        )
      );
    }

    render(createElement(Harness));

    expect(screen.getByText('closed')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByText('facts')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.getByText('closed')).toBeInTheDocument();
  });
});
