import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DemoTabbedLabPageRenderer } from './demo-tabbed-lab-page-renderer.tsx';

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

describe('DemoTabbedLabPageRenderer', () => {
  it('renders only the active tab through its renderer map', () => {
    render(
      <DemoTabbedLabPageRenderer
        demo={demo}
        activeId="avalanche"
        onSelect={vi.fn()}
        options={options}
        renderers={{
          distribution: () => <span>Distribution body</span>,
          avalanche: () => <span>Avalanche body</span>,
        }}
      />
    );

    expect(screen.getByText('Avalanche body')).toBeInTheDocument();
    expect(screen.queryByText('Distribution body')).not.toBeInTheDocument();
  });
});
