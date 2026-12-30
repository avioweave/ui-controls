import { GroupedRouteList } from '../layout/grouped-route-list.tsx';
import type { RouteListItem } from '../layout/grouped-card-grid-types.tsx';
import { useLocation } from 'react-router-dom';
import type { ReactRouterGroupedRouteListProps } from './react-router-types.tsx';
import { renderReactRouterLink } from '../internal/react-router-internals.tsx';

export function ReactRouterGroupedRouteList<
  TItem extends RouteListItem,
  TGroupId extends string,
>(props: ReactRouterGroupedRouteListProps<TItem, TGroupId>) {
  const location = useLocation();

  return (
    <GroupedRouteList
      {...props}
      currentPath={location.pathname}
      renderLink={(input) => renderReactRouterLink(input)}
    />
  );
}
