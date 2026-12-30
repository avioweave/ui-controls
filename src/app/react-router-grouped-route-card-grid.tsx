import { GroupedRouteCardGrid } from '../layout/grouped-route-card-grid.tsx';
import type { RouteListItem } from '../layout/grouped-card-grid-types.tsx';
import type { ReactRouterGroupedRouteCardGridProps } from './react-router-types.tsx';
import { renderReactRouterLink } from '../internal/react-router-internals.tsx';

export function ReactRouterGroupedRouteCardGrid<
  TItem extends RouteListItem,
  TGroupId extends string,
>(props: ReactRouterGroupedRouteCardGridProps<TItem, TGroupId>) {
  return (
    <GroupedRouteCardGrid
      {...props}
      renderLink={(input) =>
        renderReactRouterLink(input, { homeUsesItemChildren: true })
      }
    />
  );
}
