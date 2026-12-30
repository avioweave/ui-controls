import { type CSSProperties, type ReactNode } from 'react';
import './grouped-card-grid.css';
import { joinClassNames } from '../internal/join-class-names.ts';
import { CodeBadgeList } from './code-badge-list.tsx';
import type {
  GroupedRouteLinkRendererInput,
  RouteListItem,
} from './grouped-card-grid-types.tsx';
import { renderRouteLink } from '../internal/render-route-link.tsx';

export function RouteCard<TItem extends RouteListItem>(props: {
  item: TItem;
  actionLabel?: ReactNode;
  renderLink?: (input: GroupedRouteLinkRendererInput<TItem>) => ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const actionLabel = props.actionLabel ?? 'Open page';

  return (
    <article
      className={joinClassNames('kglab-route-card', props.className)}
      style={props.style}
    >
      <p className="kglab-eyebrow">/{props.item.path.slice(1) || ''}</p>
      <h3>{props.item.title}</h3>
      {props.item.summary ? <p>{props.item.summary}</p> : null}
      {props.item.functions && props.item.functions.length > 0 ? (
        <CodeBadgeList items={props.item.functions} />
      ) : null}
      {renderRouteLink(
        {
          item: props.item,
          path: props.item.path,
          className: 'kglab-button-link',
          isActive: false,
          children: actionLabel,
        },
        props.renderLink
      )}
    </article>
  );
}
