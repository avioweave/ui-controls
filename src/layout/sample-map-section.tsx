import type { CSSProperties, ReactNode } from 'react';
import type { MetricSurfaceItem } from './metric-surface-item.tsx';
import { MetricSurfaceList } from './metric-surface-list.tsx';
import { Section } from './panel.tsx';
import { PositionedSampleMap } from './positioned-sample-map.tsx';
import './sample-map.css';

export function SampleMapSection<T>(props: {
  title: ReactNode;
  titleElement?: 'h3' | 'strong';
  beforeMap?: ReactNode;
  metrics?: readonly MetricSurfaceItem[];
  metricsClassName?: string;
  metricsStyle?: CSSProperties;
  afterMetrics?: ReactNode;
  items: readonly T[];
  ariaLabel: string;
  getItemKey: (item: T) => string;
  getX: (item: T) => number;
  getY: (item: T) => number;
  getItemClassName?: (item: T) => string | null;
  renderItem: (item: T) => ReactNode;
  safePaddingPercent?: number;
  mapClassName?: string;
  className?: string;
}) {
  return (
    <Section
      title={props.title}
      {...(props.titleElement ? { titleElement: props.titleElement } : {})}
      {...(props.className ? { className: props.className } : {})}
    >
      {props.beforeMap}
      {props.metrics ? (
        <MetricSurfaceList
          items={props.metrics}
          {...(props.metricsClassName
            ? { className: props.metricsClassName }
            : {})}
          {...(props.metricsStyle ? { style: props.metricsStyle } : {})}
        />
      ) : null}
      {props.afterMetrics}
      <PositionedSampleMap
        {...(props.mapClassName ? { className: props.mapClassName } : {})}
        items={props.items}
        ariaLabel={props.ariaLabel}
        getItemKey={props.getItemKey}
        getX={props.getX}
        getY={props.getY}
        {...(props.getItemClassName
          ? { getItemClassName: props.getItemClassName }
          : {})}
        renderItem={props.renderItem}
        {...(props.safePaddingPercent !== undefined
          ? { safePaddingPercent: props.safePaddingPercent }
          : {})}
      />
    </Section>
  );
}
