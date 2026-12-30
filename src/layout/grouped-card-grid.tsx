import { Fragment, type CSSProperties, type ReactNode, useMemo } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { CardGrid } from './card-grid.tsx';
import type { GroupedCardGridGroup } from './grouped-card-grid-types.tsx';
import './grouped-card-grid.css';

export function GroupedCardGrid<TItem, TGroupId extends string>(props: {
  items: readonly TItem[];
  groups: readonly GroupedCardGridGroup<TGroupId>[];
  getGroupId: (item: TItem) => TGroupId;
  getItemKey: (item: TItem) => string;
  renderItemCard: (item: TItem) => ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const groupedItems = useMemo(
    () => buildGroupedItems(props.items, props.getGroupId),
    [props.getGroupId, props.items]
  );

  return (
    <div
      className={joinClassNames('kglab-route-group-list', props.className)}
      style={props.style}
    >
      {props.groups.map((group) => {
        const items = groupedItems.get(group.id) ?? [];
        if (items.length === 0) {
          return null;
        }

        return (
          <section key={group.id} className="kglab-route-group-section">
            <div className="kglab-route-group-header">
              <p className="kglab-eyebrow">{group.label}</p>
              {group.summary ? <p>{group.summary}</p> : null}
            </div>
            <CardGrid>
              {items.map((item) => (
                <Fragment key={props.getItemKey(item)}>
                  {props.renderItemCard(item)}
                </Fragment>
              ))}
            </CardGrid>
          </section>
        );
      })}
    </div>
  );
}

function buildGroupedItems<TItem, TGroupId extends string>(
  items: readonly TItem[],
  getGroupId: (item: TItem) => TGroupId
) {
  const groupedItems = new Map<TGroupId, TItem[]>();

  for (const item of items) {
    const groupId = getGroupId(item);
    const existingItems = groupedItems.get(groupId);
    if (existingItems) {
      existingItems.push(item);
      continue;
    }

    groupedItems.set(groupId, [item]);
  }

  return groupedItems;
}
