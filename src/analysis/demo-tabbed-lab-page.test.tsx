import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DemoTabbedLabPage } from './demo-tabbed-lab-page.tsx';

const demo = {
  path: '/hash',
  title: 'Hash',
  description: 'Avalanche checks.',
  summary: 'Deterministic hashing.',
  utility: 'Confirms stability.',
  functions: ['hash32'],
};

const options = [
  { id: 'distribution', label: 'Distribution' },
  { id: 'avalanche', label: 'Avalanche' },
] as const;

describe('DemoTabbedLabPage', () => {
  it('renders the page chrome, tabs, and active tab body', () => {
    render(
      <DemoTabbedLabPage
        demo={demo}
        activeId="distribution"
        onSelect={vi.fn()}
        options={options}
      >
        {(id) => <span>Body for {id}</span>}
      </DemoTabbedLabPage>
    );

    expect(screen.getByText('Hash')).toBeInTheDocument();
    expect(screen.getByText('Body for distribution')).toBeInTheDocument();
  });

  it('renders the dialog slot and reports tab selection', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <DemoTabbedLabPage
        demo={demo}
        activeId="distribution"
        onSelect={onSelect}
        options={options}
        dialog={<span>Dialog slot</span>}
      >
        {(id) => <span>Body for {id}</span>}
      </DemoTabbedLabPage>
    );

    expect(screen.getByText('Dialog slot')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Avalanche' }));

    expect(onSelect).toHaveBeenCalledWith('avalanche');
  });
});
