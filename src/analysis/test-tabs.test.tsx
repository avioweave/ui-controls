import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestTabs } from './test-tabs.tsx';

const options = [
  { id: 'distribution', label: 'Distribution' },
  { id: 'avalanche', label: 'Avalanche' },
] as const;

describe('TestTabs', () => {
  it('renders one tab per option and reports selection', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <TestTabs activeId="distribution" onSelect={onSelect} options={options} />
    );

    expect(screen.getAllByRole('tab')).toHaveLength(2);

    await user.click(screen.getByRole('tab', { name: 'Avalanche' }));

    expect(onSelect).toHaveBeenCalledWith('avalanche');
  });

  it('marks the active tab with aria-selected', () => {
    render(
      <TestTabs activeId="distribution" onSelect={vi.fn()} options={options} />
    );

    expect(screen.getByRole('tab', { name: 'Distribution' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByRole('tab', { name: 'Avalanche' })).toHaveAttribute(
      'aria-selected',
      'false'
    );
  });

  it('renders the tab bar with role tablist', () => {
    render(
      <TestTabs activeId="distribution" onSelect={vi.fn()} options={options} />
    );

    expect(screen.getByRole('tablist')).toBeInTheDocument();
  });

  it('moves focus with arrow keys and wraps around', async () => {
    const user = userEvent.setup();

    render(
      <TestTabs activeId="distribution" onSelect={vi.fn()} options={options} />
    );

    screen.getByRole('tab', { name: 'Distribution' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Avalanche' })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Distribution' })).toHaveFocus();
  });

  it('sets roving tabIndex on the active tab', () => {
    render(
      <TestTabs activeId="distribution" onSelect={vi.fn()} options={options} />
    );

    expect(screen.getByRole('tab', { name: 'Distribution' })).toHaveAttribute(
      'tabindex',
      '0'
    );
    expect(screen.getByRole('tab', { name: 'Avalanche' })).toHaveAttribute(
      'tabindex',
      '-1'
    );
  });

  it('sets aria-controls on the active tab when panelId is provided', () => {
    render(
      <TestTabs
        activeId="distribution"
        onSelect={vi.fn()}
        options={options}
        panelId="my-panel"
      />
    );

    expect(screen.getByRole('tab', { name: 'Distribution' })).toHaveAttribute(
      'aria-controls',
      'my-panel'
    );
    expect(screen.getByRole('tab', { name: 'Avalanche' })).not.toHaveAttribute(
      'aria-controls'
    );
  });

  it('assigns tab ids when idPrefix is provided', () => {
    render(
      <TestTabs
        activeId="distribution"
        onSelect={vi.fn()}
        options={options}
        idPrefix="test"
      />
    );

    expect(screen.getByRole('tab', { name: 'Distribution' })).toHaveAttribute(
      'id',
      'test-tab-distribution'
    );
    expect(screen.getByRole('tab', { name: 'Avalanche' })).toHaveAttribute(
      'id',
      'test-tab-avalanche'
    );
  });
});

describe('TestTabs roving tab stop', () => {
  it('moves the tab stop with focus', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <TestTabs options={options} activeId="distribution" onSelect={onSelect} />
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('tab', { name: 'Avalanche' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Avalanche' }).tabIndex).toBe(0);
    expect(screen.getByRole('tab', { name: 'Distribution' }).tabIndex).toBe(-1);
  });
});

/** The strip mirrors under `dir="rtl"`, and so do its arrows (#336). */
describe('TestTabs in a right-to-left document', () => {
  afterEach(() => {
    document.documentElement.dir = 'ltr';
  });

  it('moves to the previous tab on ArrowRight', async () => {
    document.documentElement.dir = 'rtl';
    const user = userEvent.setup();
    render(
      <TestTabs options={options} activeId="avalanche" onSelect={vi.fn()} />
    );
    screen.getByRole('tab', { name: 'Avalanche' }).focus();

    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Distribution' })).toHaveFocus();
  });
});
