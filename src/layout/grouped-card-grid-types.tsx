import { type CSSProperties, type ReactNode } from 'react';
import './grouped-card-grid.css';

export type GroupedCardGridGroup<TGroupId extends string> = {
  id: TGroupId;
  label: ReactNode;
  summary?: ReactNode;
};

export type RouteListItem = {
  path: string;
  title: ReactNode;
  summary?: ReactNode;
  functions?: readonly string[];
};

export type GroupedRouteLinkRendererInput<TItem> = {
  item?: TItem;
  path: string;
  className: string;
  isActive: boolean;
  children: ReactNode;
};

export type GroupedRouteListProps<
  TItem extends RouteListItem,
  TGroupId extends string,
> = {
  items: readonly TItem[];
  groups: readonly GroupedCardGridGroup<TGroupId>[];
  getGroupId: (item: TItem) => TGroupId;
  currentPath?: string;
  homePath?: string;
  homeLabel?: ReactNode;
  primaryLabel?: string;
  renderLink?: (input: GroupedRouteLinkRendererInput<TItem>) => ReactNode;
  className?: string;
  style?: CSSProperties;
};

export type GroupedRouteCardGridProps<
  TItem extends RouteListItem,
  TGroupId extends string,
> = {
  items: readonly TItem[];
  groups: readonly GroupedCardGridGroup<TGroupId>[];
  getGroupId: (item: TItem) => TGroupId;
  actionLabel?: ReactNode;
  renderLink?: (input: GroupedRouteLinkRendererInput<TItem>) => ReactNode;
  className?: string;
  style?: CSSProperties;
};
