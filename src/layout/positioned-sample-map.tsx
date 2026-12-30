import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './sample-map.css';
import { useMemo } from 'react';

export function PositionedSampleMap<T>(props: {
  items: readonly T[];
  ariaLabel: string;
  getItemKey: (item: T) => string;
  getX: (item: T) => number;
  getY: (item: T) => number;
  getItemClassName?: (item: T) => string | null;
  renderItem: (item: T) => ReactNode;
  safePaddingPercent?: number;
  className?: string;
}) {
  const safePaddingPercent = props.safePaddingPercent ?? 16;
  const projectedItems = useMemo(
    () =>
      projectSampleMapItems(
        props.items,
        props.getX,
        props.getY,
        props.getItemKey,
        safePaddingPercent
      ),
    [props.getItemKey, props.getX, props.getY, props.items, safePaddingPercent]
  );

  return (
    <div
      className={joinClassNames('kglab-sample-map', props.className)}
      role="img"
      aria-label={props.ariaLabel}
    >
      <div className="kglab-sample-map-grid" />
      {projectedItems.map(({ item, key, left, top }) => (
        <article
          key={key}
          className={joinClassNames(
            'kglab-sample-map-node',
            props.getItemClassName?.(item) ?? undefined
          )}
          style={{ left: `${left}%`, top: `${top}%` }}
        >
          {props.renderItem(item)}
        </article>
      ))}
    </div>
  );
}

function getSampleMapBounds<T>(
  items: readonly T[],
  getX: (item: T) => number,
  getY: (item: T) => number
) {
  if (items.length === 0) {
    return { minX: 0, minY: 0, spanX: 1, spanY: 1 };
  }

  let minX = getX(items[0]!);
  let maxX = minX;
  let minY = getY(items[0]!);
  let maxY = minY;

  for (let index = 1; index < items.length; index += 1) {
    const item = items[index]!;
    const x = getX(item);
    const y = getY(item);

    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  return {
    minX,
    minY,
    spanX: Math.max(1, maxX - minX),
    spanY: Math.max(1, maxY - minY),
  };
}

function projectSampleMapItems<T>(
  items: readonly T[],
  getX: (item: T) => number,
  getY: (item: T) => number,
  getItemKey: (item: T) => string,
  safePaddingPercent: number
) {
  const bounds = getSampleMapBounds(items, getX, getY);

  return items.map((item) => ({
    item,
    key: getItemKey(item),
    left: projectSampleMapPercent(
      getX(item),
      bounds.minX,
      bounds.spanX,
      safePaddingPercent
    ),
    top: projectSampleMapPercent(
      getY(item),
      bounds.minY,
      bounds.spanY,
      safePaddingPercent
    ),
  }));
}

function projectSampleMapPercent(
  value: number,
  min: number,
  span: number,
  safePaddingPercent: number
) {
  const normalized = span <= 0 ? 0.5 : (value - min) / span;
  const safeRange = 100 - safePaddingPercent * 2;
  return safePaddingPercent + normalized * safeRange;
}
