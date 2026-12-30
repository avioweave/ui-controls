import type { RouteListItem } from '../layout/grouped-card-grid-types.tsx';
import type { ReactRouterConfiguredGroupedLabAppShellProps } from './react-router-types.tsx';
import { ReactRouterConfiguredLabAppShell } from './react-router-configured-lab-app-shell.tsx';
import { ReactRouterGroupedRouteList } from './react-router-grouped-route-list.tsx';
import { getGroupedShellItemGroupId } from '../internal/react-router-internals.tsx';

export function ReactRouterConfiguredGroupedLabAppShell<
  TItem extends RouteListItem,
  TGroupId extends string,
>(props: ReactRouterConfiguredGroupedLabAppShellProps<TItem, TGroupId>) {
  return (
    <ReactRouterConfiguredLabAppShell
      {...(props.hostname ? { hostname: props.hostname } : {})}
      brand={props.brand}
      navigation={
        <ReactRouterGroupedRouteList
          items={props.items}
          groups={props.groups}
          getGroupId={(item) => getGroupedShellItemGroupId(props, item)}
          {...(props.navigationClassName
            ? { className: props.navigationClassName }
            : {})}
          {...(props.navigationStyle ? { style: props.navigationStyle } : {})}
        />
      }
      {...(props.footerLinks ? { footerLinks: props.footerLinks } : {})}
      {...(props.footer ? { footer: props.footer } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.sidebarClassName
        ? { sidebarClassName: props.sidebarClassName }
        : {})}
      {...(props.mainClassName ? { mainClassName: props.mainClassName } : {})}
      {...(props.style ? { style: props.style } : {})}
    />
  );
}
