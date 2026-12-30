import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GroupedCardGrid } from './grouped-card-grid.tsx';

describe('GroupedCardGrid', () => {
  const items = [
    { id: 'hash-a', path: '/hash-a', groupId: 'analysis', title: 'Hash' },
    { id: 'noise-a', path: '/noise-a', groupId: 'preview', title: 'Noise' },
    { id: 'prng-a', path: '/prng-a', groupId: 'analysis', title: 'PRNG' },
  ] as const;

  const groups = [
    { id: 'analysis', label: 'Analysis', summary: 'Measured checks.' },
    { id: 'preview', label: 'Preview', summary: 'Visual surfaces.' },
  ] as const;

  it('renders grouped item cards', () => {
    render(
      <GroupedCardGrid
        items={items}
        groups={groups}
        getGroupId={(item) => item.groupId}
        getItemKey={(item) => item.id}
        renderItemCard={(item) => <article>{item.title}</article>}
      />
    );

    expect(screen.getByText('Analysis')).toBeInTheDocument();
    expect(screen.getByText('Preview')).toBeInTheDocument();
    expect(screen.getByText('Hash')).toBeInTheDocument();
    expect(screen.getByText('Noise')).toBeInTheDocument();
  });
});

describe('GroupedCardGrid empty groups', () => {
  it('skips groups with no items and omits absent summaries', () => {
    const { container } = render(
      <GroupedCardGrid
        items={[{ id: 'hash', groupId: 'analysis', title: 'Hash' }]}
        groups={[
          { id: 'analysis', label: 'Analysis' },
          { id: 'preview', label: 'Preview', summary: 'Visual surfaces.' },
        ]}
        getGroupId={(item) => item.groupId}
        getItemKey={(item) => item.id}
        renderItemCard={(item) => <span>{item.title}</span>}
      />
    );

    expect(
      container.querySelectorAll('.kglab-route-group-section')
    ).toHaveLength(1);
    expect(screen.getByText('Analysis')).toBeInTheDocument();
    expect(screen.queryByText('Visual surfaces.')).not.toBeInTheDocument();
  });
});
