import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ActionButtonGroup } from './action-button-group.tsx';

describe('ActionButtonGroup', () => {
  it('renders one button per action and fires the matching handler', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    const onExport = vi.fn();

    render(
      <ActionButtonGroup
        actions={[
          { label: 'Reset', onClick: onReset },
          { label: 'Export', onClick: onExport },
        ]}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onExport).not.toHaveBeenCalled();
  });

  it('honours disabled actions and renders extra children', () => {
    render(
      <ActionButtonGroup
        inline
        actions={[{ label: 'Reset', onClick: vi.fn(), disabled: true }]}
      >
        <span>Extra</span>
      </ActionButtonGroup>
    );

    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
    expect(screen.getByText('Extra')).toBeInTheDocument();
    expect(screen.getByText('Extra').closest('.kglab-action-row')).toHaveClass(
      'kglab-action-row-inline'
    );
  });

  it('passes variant through to the action button', () => {
    render(
      <ActionButtonGroup
        actions={[{ label: 'Delete', onClick: vi.fn(), variant: 'danger' }]}
      />
    );

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass(
      'kglab-action-button--danger'
    );
  });
});
