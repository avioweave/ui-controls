import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { KeyedModalDialog } from './keyed-modal-dialog.tsx';

const getDialog = (key: 'info' | 'facts') => ({
  title: key === 'info' ? 'Info' : 'Facts',
  titleId: `${key}-dialog`,
  content: <p>{key} content</p>,
});

describe('KeyedModalDialog', () => {
  it('renders nothing when no key is active', () => {
    const { container } = render(
      <KeyedModalDialog
        activeKey={null}
        onClose={vi.fn()}
        getDialog={getDialog}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('renders the dialog resolved from the active key', () => {
    render(
      <KeyedModalDialog
        activeKey="facts"
        onClose={vi.fn()}
        getDialog={getDialog}
      />
    );

    expect(screen.getByRole('dialog', { name: 'Facts' })).toBeInTheDocument();
    expect(screen.getByText('facts content')).toBeInTheDocument();
  });

  it('closes through the close control', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <KeyedModalDialog
        activeKey="info"
        onClose={onClose}
        getDialog={getDialog}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Close dialog' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
