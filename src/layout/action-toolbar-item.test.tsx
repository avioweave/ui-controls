import { describe, expect, it, vi } from 'vitest';
import {
  createButtonToolbarItem,
  createCurrentLocationToolbarItem,
  createHelpToolbarItem,
  createMappedCycleToolbarItem,
  createPlayPauseToolbarItem,
  createResetToolbarItem,
  createSpeedCycleToolbarItem,
} from './action-toolbar-item.tsx';

describe('action toolbar item factories', () => {
  it('builds a button item and omits absent optional fields', () => {
    const onClick = vi.fn();

    const item = createButtonToolbarItem({
      key: 'reset',
      ariaLabel: 'Reset',
      icon: '↺',
      onClick,
    });

    expect(item).toMatchObject({
      key: 'reset',
      type: 'button',
      ariaLabel: 'Reset',
      onClick,
    });
    expect(item).not.toHaveProperty('title');
    expect(item).not.toHaveProperty('disabled');
  });

  it('keeps optional title and disabled when supplied', () => {
    const item = createButtonToolbarItem({
      key: 'reset',
      ariaLabel: 'Reset',
      icon: '↺',
      onClick: vi.fn(),
      title: 'Start over',
      disabled: true,
    });

    expect(item).toMatchObject({ title: 'Start over', disabled: true });
  });

  it('builds current-location and help items with their own types', () => {
    expect(
      createCurrentLocationToolbarItem({ key: 'locate', onClick: vi.fn() })
    ).toMatchObject({ key: 'locate', type: 'current-location' });

    expect(
      createHelpToolbarItem({ key: 'help', onClick: vi.fn() })
    ).toMatchObject({ key: 'help', type: 'info' });
  });

  it('builds a reset item', () => {
    expect(
      createResetToolbarItem({ key: 'reset', onClick: vi.fn() })
    ).toMatchObject({ key: 'reset', type: 'button' });
  });

  it('switches the play/pause item on the paused flag', () => {
    const playing = createPlayPauseToolbarItem({
      key: 'toggle',
      paused: false,
      onClick: vi.fn(),
    });
    const paused = createPlayPauseToolbarItem({
      key: 'toggle',
      paused: true,
      onClick: vi.fn(),
    });

    expect(playing.type).toBe('button');
    expect(paused.type).toBe('button');
    expect(JSON.stringify(playing)).not.toBe(JSON.stringify(paused));
  });

  it('maps cycle labels and icons from lookup records', () => {
    const onChange = vi.fn();

    const item = createMappedCycleToolbarItem({
      key: 'palette',
      activeValue: 'viridis',
      values: ['viridis', 'magma'] as const,
      onChange,
      labels: { viridis: 'Viridis', magma: 'Magma' },
      icons: { viridis: 'V', magma: 'M' },
      ariaLabelPrefix: 'Palette',
    });

    expect(item.type).toBe('cycle');
    if (item.type !== 'cycle') return;
    expect(item.getLabel('magma')).toBe('Magma');
    expect(item.getIcon('viridis')).toBe('V');
    expect(item.ariaLabelPrefix).toBe('Palette');
  });
});

describe('action toolbar item optional fields', () => {
  it('carries explicit disabled flags and title prefixes through every factory', () => {
    expect(
      createCurrentLocationToolbarItem({
        key: 'locate',
        onClick: vi.fn(),
        disabled: true,
        ariaLabel: 'Use my location',
        title: 'Locate me',
      })
    ).toMatchObject({
      disabled: true,
      ariaLabel: 'Use my location',
      title: 'Locate me',
    });

    expect(
      createHelpToolbarItem({
        key: 'help',
        onClick: vi.fn(),
        disabled: false,
        ariaLabel: 'About this lab',
        title: 'Help',
      })
    ).toMatchObject({ disabled: false, ariaLabel: 'About this lab' });

    expect(
      createResetToolbarItem({
        key: 'reset',
        onClick: vi.fn(),
        disabled: true,
        ariaLabel: 'Reset camera',
        title: 'Reset',
        icon: '⭯',
      })
    ).toMatchObject({ disabled: true, ariaLabel: 'Reset camera', icon: '⭯' });

    expect(
      createPlayPauseToolbarItem({
        key: 'play',
        paused: true,
        onClick: vi.fn(),
        disabled: true,
        playAriaLabel: 'Play it',
        playTitle: 'Play',
        playIcon: '⏵',
      })
    ).toMatchObject({ disabled: true, ariaLabel: 'Play it', icon: '⏵' });

    expect(
      createMappedCycleToolbarItem({
        key: 'cycle',
        activeValue: 'a',
        values: ['a', 'b'],
        onChange: vi.fn(),
        labels: { a: 'Alpha', b: 'Beta' },
        icons: { a: 'A', b: 'B' },
        ariaLabelPrefix: 'Cycle',
        titlePrefix: 'Cycle to',
        disabled: true,
      })
    ).toMatchObject({ titlePrefix: 'Cycle to', disabled: true });
  });

  it('builds speed cycle items with default and custom labels', () => {
    const defaults = createSpeedCycleToolbarItem({
      key: 'speed',
      activeValue: 'slow',
      values: ['none', 'slow', 'fast'],
      onChange: vi.fn(),
      ariaLabelPrefix: 'Speed',
    });

    expect(defaults).toMatchObject({
      type: 'cycle',
      activeValue: 'slow',
      ariaLabelPrefix: 'Speed',
    });
    expect(defaults).not.toHaveProperty('titlePrefix');
    expect(defaults).not.toHaveProperty('disabled');

    if (defaults.type !== 'cycle') {
      throw new Error('expected a cycle toolbar item');
    }

    expect(defaults.getLabel('slow')).toBe('mode slow');
    expect(defaults.getIcon('slow')).toBe('🐢');

    const custom = createSpeedCycleToolbarItem({
      key: 'speed',
      activeValue: 'fast',
      values: ['none', 'slow', 'fast'],
      onChange: vi.fn(),
      ariaLabelPrefix: 'Speed',
      titlePrefix: 'Speed to',
      labelPrefix: 'orbit',
      disabled: true,
    });

    expect(custom).toMatchObject({ titlePrefix: 'Speed to', disabled: true });

    if (custom.type !== 'cycle') {
      throw new Error('expected a cycle toolbar item');
    }

    expect(custom.getLabel('fast')).toBe('orbit fast');
    expect(custom.getIcon('none')).toBe('⏸');
  });

  it('forwards cycle changes to the caller', () => {
    const onChange = vi.fn();
    const item = createMappedCycleToolbarItem({
      key: 'cycle',
      activeValue: 'a',
      values: ['a', 'b'],
      onChange,
      labels: { a: 'Alpha', b: 'Beta' },
      icons: { a: 'A', b: 'B' },
      ariaLabelPrefix: 'Cycle',
    });

    if (item.type !== 'cycle') {
      throw new Error('expected a cycle toolbar item');
    }

    item.onChange('b');

    expect(onChange).toHaveBeenCalledWith('b');
  });
});
