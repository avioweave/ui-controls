import type { ReactNode } from 'react';
import { formatDistance } from '../utils/format-distance.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { SampleCard } from './sample-card.tsx';
import './metrics.css';

export function HighlightedSampleCardList<T>(props: {
  items: readonly T[];
  getKey: (item: T) => string;
  isHighlighted?: (item: T) => boolean;
  className?: string;
  listClassName?: string;
  itemClassName?: string;
  highlightedItemClassName?: string;
  renderItem: (item: T) => ReactNode;
}) {
  return (
    <div className={joinClassNames(props.className)}>
      <div className={joinClassNames(props.listClassName)}>
        {props.items.map((item) => (
          <SampleCard
            key={props.getKey(item)}
            className={joinClassNames(
              props.itemClassName,
              props.isHighlighted?.(item) ? props.highlightedItemClassName : ''
            )}
          >
            {props.renderItem(item)}
          </SampleCard>
        ))}
      </div>
    </div>
  );
}

export function HighlightedLabelValueSampleCardList<T>(props: {
  items: readonly T[];
  getKey: (item: T) => string;
  getLabel: (item: T) => ReactNode;
  getValue: (item: T) => ReactNode;
  isHighlighted?: (item: T) => boolean;
  className?: string;
  listClassName?: string;
  itemClassName?: string;
  highlightedItemClassName?: string;
  valueClassName?: string;
}) {
  return (
    <HighlightedSampleCardList<T>
      items={props.items}
      getKey={props.getKey}
      {...(props.isHighlighted ? { isHighlighted: props.isHighlighted } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.listClassName ? { listClassName: props.listClassName } : {})}
      {...(props.itemClassName ? { itemClassName: props.itemClassName } : {})}
      {...(props.highlightedItemClassName
        ? { highlightedItemClassName: props.highlightedItemClassName }
        : {})}
      renderItem={(item) => (
        <>
          <span>{props.getLabel(item)}</span>
          <span
            {...(props.valueClassName
              ? { className: props.valueClassName }
              : {})}
          >
            {props.getValue(item)}
          </span>
        </>
      )}
    />
  );
}

export function HighlightedDistanceSampleCardList<T>(props: {
  items: readonly T[];
  getKey: (item: T) => string;
  getLabel: (item: T) => ReactNode;
  getMeters: (item: T) => number;
  isHighlighted?: (item: T) => boolean;
  className?: string;
  listClassName?: string;
  itemClassName?: string;
  highlightedItemClassName?: string;
  valueClassName?: string;
}) {
  return (
    <HighlightedLabelValueSampleCardList<T>
      items={props.items}
      getKey={props.getKey}
      getLabel={props.getLabel}
      getValue={(item) => formatDistance(props.getMeters(item))}
      {...(props.isHighlighted ? { isHighlighted: props.isHighlighted } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.listClassName ? { listClassName: props.listClassName } : {})}
      {...(props.itemClassName ? { itemClassName: props.itemClassName } : {})}
      {...(props.highlightedItemClassName
        ? { highlightedItemClassName: props.highlightedItemClassName }
        : {})}
      {...(props.valueClassName
        ? { valueClassName: props.valueClassName }
        : {})}
    />
  );
}

export function HighlightedNamedDistanceSampleCardList<
  T extends { name: string; circumferenceMeters: number },
>(props: {
  items: readonly T[];
  highlightedName?: string | null;
  className?: string;
  listClassName?: string;
  itemClassName?: string;
  highlightedItemClassName?: string;
  valueClassName?: string;
}) {
  return (
    <HighlightedDistanceSampleCardList<T>
      items={props.items}
      getKey={(item) => item.name}
      getLabel={(item) => item.name}
      getMeters={(item) => item.circumferenceMeters}
      isHighlighted={(item) => item.name === props.highlightedName}
      {...(props.className ? { className: props.className } : {})}
      {...(props.listClassName ? { listClassName: props.listClassName } : {})}
      {...(props.itemClassName ? { itemClassName: props.itemClassName } : {})}
      {...(props.highlightedItemClassName
        ? { highlightedItemClassName: props.highlightedItemClassName }
        : {})}
      {...(props.valueClassName
        ? { valueClassName: props.valueClassName }
        : {})}
    />
  );
}
