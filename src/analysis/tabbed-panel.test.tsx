import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TabbedPanel } from './tabbed-panel.tsx';

const options = [
  { id: 'distribution', label: 'Distribution' },
  { id: 'avalanche', label: 'Avalanche' },
] as const;

describe('TabbedPanel', () => {
  it('renders the active tab body through the child renderer', () => {
    render(
      <TabbedPanel activeId="avalanche" onSelect={vi.fn()} options={options}>
        {(id) => <span>Body for {id}</span>}
      </TabbedPanel>
    );

    expect(screen.getByText('Body for avalanche')).toBeInTheDocument();
  });

  it('reports tab selection', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <TabbedPanel
        activeId="distribution"
        onSelect={onSelect}
        options={options}
      >
        {(id) => <span>Body for {id}</span>}
      </TabbedPanel>
    );

    await user.click(screen.getByRole('tab', { name: 'Avalanche' }));

    expect(onSelect).toHaveBeenCalledWith('avalanche');
  });

  it('wraps the body in a tabpanel role', () => {
    render(
      <TabbedPanel activeId="distribution" onSelect={vi.fn()} options={options}>
        {(id) => <span>Body for {id}</span>}
      </TabbedPanel>
    );

    expect(screen.getByRole('tabpanel')).toContainElement(
      screen.getByText('Body for distribution')
    );
  });

  it('associates the tabpanel with the active tab via aria-labelledby', () => {
    render(
      <TabbedPanel activeId="distribution" onSelect={vi.fn()} options={options}>
        {(id) => <span>Body for {id}</span>}
      </TabbedPanel>
    );

    const panel = screen.getByRole('tabpanel');
    const labelledBy = panel.getAttribute('aria-labelledby');
    expect(labelledBy).toBeTruthy();

    const activeTab = screen.getByRole('tab', { name: 'Distribution' });
    expect(activeTab.id).toBe(labelledBy);
  });

  it('sets aria-controls on the active tab pointing to the panel', () => {
    render(
      <TabbedPanel activeId="distribution" onSelect={vi.fn()} options={options}>
        {(id) => <span>Body for {id}</span>}
      </TabbedPanel>
    );

    const panel = screen.getByRole('tabpanel');
    const activeTab = screen.getByRole('tab', { name: 'Distribution' });
    expect(activeTab).toHaveAttribute('aria-controls', panel.id);
  });
});
