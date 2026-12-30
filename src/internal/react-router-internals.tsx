import type {
  GroupedRouteLinkRendererInput,
  RouteListItem,
} from '../layout/grouped-card-grid-types.tsx';
import { NavLink } from 'react-router-dom';
import type { ReactRouterConfiguredGroupedLabAppShellProps } from '../app/react-router-types.tsx';

export function renderReactRouterLink<TItem>(
  input: GroupedRouteLinkRendererInput<TItem>,
  options?: { homeUsesItemChildren?: boolean }
) {
  return (
    <NavLink
      className={`${input.className}${input.isActive ? ' active' : ''}`}
      to={input.path}
    >
      {options?.homeUsesItemChildren === true || input.item
        ? input.children
        : 'Home'}
    </NavLink>
  );
}

export function resolveHostname(hostname?: string) {
  if (hostname) {
    return hostname;
  }

  return typeof window === 'undefined' ? 'localhost' : window.location.hostname;
}

export function getGroupedShellItemGroupId<
  TItem extends RouteListItem,
  TGroupId extends string,
>(
  props: ReactRouterConfiguredGroupedLabAppShellProps<TItem, TGroupId>,
  item: TItem
) {
  if ('getGroupId' in props) {
    return props.getGroupId(item);
  }

  return item[props.groupIdKey] as TGroupId;
}
