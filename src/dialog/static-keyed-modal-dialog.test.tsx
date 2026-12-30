import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StaticKeyedModalDialog } from './static-keyed-modal-dialog.tsx';

const dialogs = {
  info: { title: 'Info', titleId: 'info-dialog', content: <p>Info copy</p> },
  facts: { title: 'Facts', titleId: 'facts-dialog', content: <p>Fact copy</p> },
};

describe('StaticKeyedModalDialog', () => {
  it('renders nothing when no key is active', () => {
    const { container } = render(
      <StaticKeyedModalDialog
        activeKey={null}
        onClose={vi.fn()}
        dialogs={dialogs}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('renders the dialog looked up from the record', () => {
    render(
      <StaticKeyedModalDialog
        activeKey="info"
        onClose={vi.fn()}
        dialogs={dialogs}
      />
    );

    expect(screen.getByRole('dialog', { name: 'Info' })).toBeInTheDocument();
    expect(screen.getByText('Info copy')).toBeInTheDocument();
  });
});
