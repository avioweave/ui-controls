import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMemo } from 'react';
import { describe, expect, it } from 'vitest';
import { createStaticDialogsFromSpecs } from './static-dialog-factories.tsx';
import { useStaticDialogHost } from './static-dialog-host.tsx';

describe('useStaticDialogHost', () => {
  it('opens and closes a hosted static dialog', async () => {
    const user = userEvent.setup();

    function Harness() {
      const dialogs = useMemo(
        () =>
          createStaticDialogsFromSpecs({
            info: {
              kind: 'guidance',
              title: 'Info',
              titleId: 'info-dialog',
              paragraphs: ['Shared dialog copy.'],
            },
          }),
        []
      );
      const { openers, dialog } = useStaticDialogHost(dialogs);

      return (
        <>
          <button type="button" onClick={openers.info}>
            Open info
          </button>
          {dialog}
        </>
      );
    }

    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Open info' }));
    expect(screen.getByRole('dialog', { name: 'Info' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
