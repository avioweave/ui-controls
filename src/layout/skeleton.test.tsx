import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Skeleton, SkeletonGroup } from './skeleton.tsx';

describe('Skeleton', () => {
  it('renders a block skeleton by default', () => {
    const { container } = render(<Skeleton width="10rem" height="2rem" />);
    const el = container.firstElementChild as HTMLElement;

    expect(el).toHaveClass('kglab-skeleton');
    expect(el).not.toHaveClass('kglab-skeleton-text');
    expect(el).not.toHaveClass('kglab-skeleton-circle');
    expect(el).toHaveAttribute('aria-hidden', 'true');
  });

  it('applies text variant class', () => {
    const { container } = render(<Skeleton variant="text" width="100%" />);
    const el = container.firstElementChild as HTMLElement;

    expect(el).toHaveClass('kglab-skeleton-text');
  });

  it('applies circle variant class', () => {
    const { container } = render(<Skeleton variant="circle" width={3} />);
    const el = container.firstElementChild as HTMLElement;

    expect(el).toHaveClass('kglab-skeleton-circle');
  });

  it('converts numeric width/height to rem', () => {
    const { container } = render(<Skeleton width={5} height={2} />);
    const el = container.firstElementChild as HTMLElement;

    expect(el.style.width).toBe('5rem');
    expect(el.style.height).toBe('2rem');
  });

  it('passes string width/height through', () => {
    const { container } = render(<Skeleton width="100%" height="3em" />);
    const el = container.firstElementChild as HTMLElement;

    expect(el.style.width).toBe('100%');
    expect(el.style.height).toBe('3em');
  });
});

describe('SkeletonGroup', () => {
  it('renders 3 skeleton lines by default', () => {
    const { container } = render(<SkeletonGroup />);
    const skeletons = container.querySelectorAll('.kglab-skeleton');

    expect(skeletons).toHaveLength(3);
    expect(container.firstElementChild).toHaveClass('kglab-skeleton-group');
  });

  it('renders the specified number of lines', () => {
    const { container } = render(<SkeletonGroup lines={5} />);
    const skeletons = container.querySelectorAll('.kglab-skeleton');

    expect(skeletons).toHaveLength(5);
  });

  it('makes the last line shorter', () => {
    const { container } = render(<SkeletonGroup lines={2} />);
    const skeletons = container.querySelectorAll('.kglab-skeleton');
    const firstStyle = (skeletons[0] as HTMLElement).style.width;
    const lastStyle = (skeletons[1] as HTMLElement).style.width;

    expect(firstStyle).toBe('100%');
    expect(lastStyle).toBe('60%');
  });
});
