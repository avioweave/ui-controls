import { GroupedCardGrid } from './grouped-card-grid.tsx';
import type {
  GroupedRouteCardGridProps,
  RouteListItem,
} from './grouped-card-grid-types.tsx';
import { RouteCard } from './route-card.tsx';
import './grouped-card-grid.css';

export function GroupedRouteCardGrid<
  TItem extends RouteListItem,
  TGroupId extends string,
>(props: GroupedRouteCardGridProps<TItem, TGroupId>) {
  return (
    <GroupedCardGrid
      items={props.items}
      groups={props.groups}
      getGroupId={props.getGroupId}
      getItemKey={(item) => item.path}
      renderItemCard={(item) => (
        <RouteCard
          item={item}
          {...(props.actionLabel ? { actionLabel: props.actionLabel } : {})}
          {...(props.renderLink ? { renderLink: props.renderLink } : {})}
        />
      )}
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    />
  );
}
