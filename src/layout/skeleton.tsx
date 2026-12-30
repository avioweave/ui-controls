import type { CSSProperties } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './skeleton.css';

export type SkeletonShape = 'block' | 'text' | 'circle';

/**
 * `variant` on `Skeleton` never carried colour — it selects a shape.
 * @deprecated Use {@link SkeletonShape} with the `shape` prop.
 */
export type SkeletonVariant = SkeletonShape;

export function Skeleton(props: {
  width?: string | number;
  height?: string | number;
  shape?: SkeletonShape;
  /** @deprecated Use `shape`. Ignored when `shape` is set. */
  variant?: SkeletonVariant;
  className?: string;
}) {
  const variant = props.shape ?? props.variant ?? 'block';
  const style: CSSProperties = {};

  if (props.width !== undefined) {
    style.width =
      typeof props.width === 'number' ? `${props.width}rem` : props.width;
  }
  if (props.height !== undefined) {
    style.height =
      typeof props.height === 'number' ? `${props.height}rem` : props.height;
  } else if (variant === 'text') {
    style.height = '1em';
  } else if (variant === 'circle') {
    style.height = style.width;
  }

  return (
    <div
      className={joinClassNames(
        'kglab-skeleton',
        variant === 'text' ? 'kglab-skeleton-text' : undefined,
        variant === 'circle' ? 'kglab-skeleton-circle' : undefined,
        props.className
      )}
      style={style}
      role="presentation"
      aria-hidden="true"
    />
  );
}

export function SkeletonGroup(props: { lines?: number; className?: string }) {
  const count = props.lines ?? 3;

  return (
    <div
      className={joinClassNames('kglab-skeleton-group', props.className)}
      role="presentation"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <Skeleton
          key={i}
          shape="text"
          width={i === count - 1 ? '60%' : '100%'}
        />
      ))}
    </div>
  );
}
