import { renderRouteLink } from '../internal/render-route-link.tsx';
import { useEffect, useMemo, useState } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import type {
  GroupedRouteListProps,
  RouteListItem,
} from './grouped-card-grid-types.tsx';
import './grouped-card-grid.css';

export function GroupedRouteList<
  TItem extends RouteListItem,
  TGroupId extends string,
>(props: GroupedRouteListProps<TItem, TGroupId>) {
  const firstGroupId = useMemo(
    () => props.groups[0]?.id ?? null,
    [props.groups]
  );
  const routeGrouping = useMemo(
    () => buildRouteGrouping(props.items, props.getGroupId),
    [props.getGroupId, props.items]
  );
  const activeGroupId = props.currentPath
    ? (routeGrouping.groupIdByPath.get(props.currentPath) ?? null)
    : null;
  const [openGroupIds, setOpenGroupIds] = useState<TGroupId[]>(() =>
    firstGroupId ? [firstGroupId] : []
  );

  useEffect(() => {
    const defaultGroupId =
      props.currentPath === props.homePath ? firstGroupId : null;
    const groupIdsToOpen = [activeGroupId, defaultGroupId].filter(
      (groupId): groupId is TGroupId => groupId !== null
    );
    if (groupIdsToOpen.length === 0) {
      return;
    }

    setOpenGroupIds((currentOpenGroupIds) => {
      const nextOpenGroupIds = [...currentOpenGroupIds];
      let didChange = false;
      for (const groupId of groupIdsToOpen) {
        if (!nextOpenGroupIds.includes(groupId)) {
          nextOpenGroupIds.push(groupId);
          didChange = true;
        }
      }

      return didChange ? nextOpenGroupIds : currentOpenGroupIds;
    });
  }, [activeGroupId, firstGroupId, props.currentPath, props.homePath]);

  function toggleGroup(groupId: TGroupId) {
    setOpenGroupIds((currentOpenGroupIds) =>
      currentOpenGroupIds.includes(groupId)
        ? currentOpenGroupIds.filter(
            (currentGroupId) => currentGroupId !== groupId
          )
        : [...currentOpenGroupIds, groupId]
    );
  }

  const homePath = props.homePath ?? '/';
  const homeLabel = props.homeLabel ?? 'Home';
  const homeIsActive = props.currentPath === homePath;

  return (
    <div
      className={joinClassNames('kglab-route-list-groups', props.className)}
      style={props.style}
    >
      <nav
        className="kglab-route-list kglab-route-list-home"
        aria-label={props.primaryLabel ?? 'Primary routes'}
      >
        {renderRouteLink(
          {
            path: homePath,
            className: 'kglab-route-link kglab-route-link-home',
            isActive: homeIsActive,
            children: homeLabel,
          },
          props.renderLink
        )}
      </nav>
      {props.groups.map((group) => {
        const items = routeGrouping.groupedItems.get(group.id) ?? [];
        if (items.length === 0) {
          return null;
        }

        const isGroupActive = activeGroupId === group.id;
        const isOpen = isGroupActive || openGroupIds.includes(group.id);

        return (
          <details
            key={group.id}
            className="kglab-route-list-group"
            open={isOpen}
          >
            <summary
              className="kglab-route-list-group-summary"
              aria-expanded={isOpen}
              onClick={(event) => {
                event.preventDefault();
                toggleGroup(group.id);
              }}
            >
              <span className="kglab-route-list-group-summary-copy">
                <span className="kglab-route-list-group-label">
                  {group.label}
                </span>
                {group.summary ? (
                  <span className="kglab-route-list-group-summary-text">
                    {group.summary}
                  </span>
                ) : null}
              </span>
              <span className="kglab-route-list-group-caret" aria-hidden="true">
                ▾
              </span>
            </summary>
            <nav
              className="kglab-route-list kglab-route-list-compact"
              {...(typeof group.label === 'string'
                ? { 'aria-label': group.label }
                : {})}
            >
              {items.map((item) =>
                renderRouteLink(
                  {
                    item,
                    path: item.path,
                    className: 'kglab-route-link kglab-route-link-compact',
                    isActive: props.currentPath === item.path,
                    children: (
                      <>
                        <span className="kglab-route-link-title">
                          {item.title}
                        </span>
                        {item.summary ? (
                          <span className="kglab-route-link-summary">
                            {item.summary}
                          </span>
                        ) : null}
                      </>
                    ),
                  },
                  props.renderLink,
                  item.path
                )
              )}
            </nav>
          </details>
        );
      })}
    </div>
  );
}

function buildRouteGrouping<TItem, TGroupId extends string>(
  items: readonly TItem[],
  getGroupId: (item: TItem) => TGroupId
) {
  const groupedItems = new Map<TGroupId, TItem[]>();
  const groupIdByPath = new Map<string, TGroupId>();

  for (const item of items) {
    const groupId = getGroupId(item);
    let group = groupedItems.get(groupId);
    if (!group) {
      group = [];
      groupedItems.set(groupId, group);
    }
    group.push(item);
    if (typeof item === 'object' && item !== null && 'path' in item) {
      const path = item.path;
      if (typeof path === 'string') {
        groupIdByPath.set(path, groupId);
      }
    }
  }

  return {
    groupedItems,
    groupIdByPath,
  };
}
