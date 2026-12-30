import type { CSSProperties, ReactNode } from 'react';
import type {
  GroupedRouteCardGridProps,
  GroupedRouteListProps,
  RouteListItem,
} from '../layout/grouped-card-grid-types.tsx';
import { type LabShellBrandConfig } from './lab-shell-brand-from-config.tsx';
import type { ShellFooterLink } from '../layout/shell-footer-link.tsx';

export type ReactRouterGroupedRouteListProps<
  TItem extends RouteListItem,
  TGroupId extends string,
> = Omit<
  GroupedRouteListProps<TItem, TGroupId>,
  'currentPath' | 'renderLink'
> & {
  className?: string;
  style?: CSSProperties;
};

export type ReactRouterGroupedRouteCardGridProps<
  TItem extends RouteListItem,
  TGroupId extends string,
> = GroupedRouteCardGridProps<TItem, TGroupId>;

export type ReactRouterConfiguredLabAppShellProps = {
  hostname?: string;
  brand: Omit<LabShellBrandConfig, 'label'>;
  navigation: ReactNode;
  footerLinks?: readonly ShellFooterLink[];
  footer?: ReactNode;
  className?: string;
  sidebarClassName?: string;
  mainClassName?: string;
  style?: CSSProperties;
};

export type ReactRouterConfiguredGroupedLabAppShellProps<
  TItem extends RouteListItem,
  TGroupId extends string,
> = {
  hostname?: string;
  brand: Omit<LabShellBrandConfig, 'label'>;
  items: readonly TItem[];
  groups: readonly {
    id: TGroupId;
    label: string;
    summary?: string;
  }[];
} & (
  | {
      getGroupId: (item: TItem) => TGroupId;
      groupIdKey?: never;
    }
  | {
      getGroupId?: never;
      groupIdKey: Extract<keyof TItem, string>;
    }
) & {
    footerLinks?: readonly ShellFooterLink[];
    footer?: ReactNode;
    className?: string;
    sidebarClassName?: string;
    mainClassName?: string;
    navigationClassName?: string;
    navigationStyle?: CSSProperties;
    style?: CSSProperties;
  };

export type ReactRouterConfiguredKognaboGroupedLabAppShellProps<
  TItem extends RouteListItem,
  TGroupId extends string,
> = Omit<
  ReactRouterConfiguredGroupedLabAppShellProps<TItem, TGroupId>,
  'footerLinks'
> & {
  repositoryHref: string;
  repositoryLabel?: ReactNode;
  labControlsRepositoryHref?: string;
  includeLabControlsRepository?: boolean;
  labHref?: string;
  labLabel?: ReactNode;
  homeHref?: string;
  homeLabel?: ReactNode;
};
