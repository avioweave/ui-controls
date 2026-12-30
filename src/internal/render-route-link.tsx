import type { ReactNode } from 'react';
import type { GroupedRouteLinkRendererInput } from '../layout/grouped-card-grid-types.tsx';

// Shared by the route list, route card, and card grid; kept out of a domain
// folder so it stays off the published surface.
export function renderRouteLink<TItem>(
  input: GroupedRouteLinkRendererInput<TItem>,
  renderLink?: (input: GroupedRouteLinkRendererInput<TItem>) => ReactNode,
  key?: string
) {
  if (renderLink) {
    return <div key={key ?? input.path}>{renderLink(input)}</div>;
  }

  return (
    <a
      key={key ?? input.path}
      className={input.className}
      href={input.path}
      aria-current={input.isActive ? 'page' : undefined}
    >
      {input.children}
    </a>
  );
}
