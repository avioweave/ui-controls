import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusEffect, StatusEffectBar } from './status-effect.tsx';

describe('StatusEffect', () => {
  it('renders with the correct role and label', () => {
    render(<StatusEffect icon="🔥" label="Burning" />);

    expect(screen.getByRole('status', { name: 'Burning' })).toBeInTheDocument();
  });

  it('defaults to neutral variant', () => {
    const { container } = render(<StatusEffect icon="⭐" label="Star" />);

    expect(
      container.querySelector('.kglab-status-effect-neutral')
    ).toBeInTheDocument();
  });

  it('applies buff variant class', () => {
    const { container } = render(
      <StatusEffect icon="💪" label="Strength" variant="buff" />
    );

    expect(
      container.querySelector('.kglab-status-effect-buff')
    ).toBeInTheDocument();
  });

  it('applies debuff variant class', () => {
    const { container } = render(
      <StatusEffect icon="🐌" label="Slow" variant="debuff" />
    );

    expect(
      container.querySelector('.kglab-status-effect-debuff')
    ).toBeInTheDocument();
  });

  it('shows stack count when greater than 1', () => {
    render(<StatusEffect icon="🔥" label="Burning" stacks={3} />);

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('hides stack count when 1', () => {
    render(<StatusEffect icon="🔥" label="Burning" stacks={1} />);

    expect(screen.queryByText('1')).toBeNull();
  });

  it('shows duration when provided', () => {
    render(<StatusEffect icon="🛡️" label="Shield" duration="12s" />);

    expect(screen.getByText('12s')).toBeInTheDocument();
  });

  it('hides duration when not provided', () => {
    const { container } = render(<StatusEffect icon="🔥" label="Fire" />);

    expect(container.querySelector('.kglab-status-effect-duration')).toBeNull();
  });

  it('applies custom className', () => {
    const { container } = render(
      <StatusEffect icon="⭐" label="Star" className="custom" />
    );

    expect(
      container.querySelector('.kglab-status-effect.custom')
    ).toBeInTheDocument();
  });
});

describe('StatusEffectBar', () => {
  const EFFECTS = [
    { id: 'burn', icon: '🔥', label: 'Burning', variant: 'debuff' as const },
    { id: 'shield', icon: '🛡️', label: 'Shield', variant: 'buff' as const },
    { id: 'haste', icon: '⚡', label: 'Haste', variant: 'buff' as const },
  ];

  it('renders a list with the correct label', () => {
    render(<StatusEffectBar effects={EFFECTS} />);

    expect(
      screen.getByRole('list', { name: 'Active effects' })
    ).toBeInTheDocument();
  });

  it('renders a listitem for each effect', () => {
    render(<StatusEffectBar effects={EFFECTS} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('accepts a custom aria-label', () => {
    render(<StatusEffectBar effects={EFFECTS} ariaLabel="Buffs" />);

    expect(screen.getByRole('list', { name: 'Buffs' })).toBeInTheDocument();
  });

  it('renders empty without error', () => {
    render(<StatusEffectBar effects={[]} />);

    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});
