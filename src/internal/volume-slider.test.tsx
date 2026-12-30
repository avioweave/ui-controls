import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { formatVolumePercent, VolumeSlider } from './volume-slider.tsx';

describe('formatVolumePercent', () => {
  it('renders a 0-100 volume as a percentage', () => {
    expect(formatVolumePercent(0)).toBe('0%');
    expect(formatVolumePercent(42)).toBe('42%');
    expect(formatVolumePercent(100)).toBe('100%');
  });
});

describe('VolumeSlider', () => {
  it('reports changes and exposes the fill custom property', () => {
    const onVolumeChange = vi.fn();
    render(<VolumeSlider volume={30} onVolumeChange={onVolumeChange} />);

    const slider = screen.getByRole('slider');
    expect(slider).toHaveStyle({ '--kglab-slider-fill': '30%' });
    expect(slider).toBeEnabled();

    fireEvent.change(slider, { target: { value: '55' } });
    expect(onVolumeChange).toHaveBeenCalledWith(55);
  });

  it('accepts every optional prop', () => {
    render(
      <VolumeSlider
        volume={80}
        onVolumeChange={vi.fn()}
        disabled
        ariaLabel="Stream volume"
        className="extra"
      />
    );

    const slider = screen.getByRole('slider', { name: 'Stream volume' });
    expect(slider).toBeDisabled();
    expect(slider).toHaveClass('kglab-slider', 'extra');
  });

  it('does not draw a full track for a volume it cannot read', () => {
    const { container } = render(
      <VolumeSlider volume={NaN} onVolumeChange={vi.fn()} />
    );

    const input = container.querySelector<HTMLInputElement>('input');

    expect(input?.style.getPropertyValue('--kglab-slider-fill')).toBe('0%');
  });
});

describe('formatVolumePercent locale', () => {
  it('formats for the locale it is given', () => {
    expect(formatVolumePercent(50, 'de-DE')).toBe('50\u00a0%');
  });
});
