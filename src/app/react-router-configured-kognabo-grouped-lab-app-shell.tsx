import type { RouteListItem } from '../layout/grouped-card-grid-types.tsx';
import { createKognaboFooterLinks } from '../layout/shell-footer-link.tsx';
import { ReactRouterConfiguredGroupedLabAppShell } from './react-router-configured-grouped-lab-app-shell.tsx';
import type { ReactRouterConfiguredKognaboGroupedLabAppShellProps } from './react-router-types.tsx';

export function ReactRouterConfiguredKognaboGroupedLabAppShell<
  TItem extends RouteListItem,
  TGroupId extends string,
>(props: ReactRouterConfiguredKognaboGroupedLabAppShellProps<TItem, TGroupId>) {
  const {
    repositoryHref,
    repositoryLabel,
    labControlsRepositoryHref,
    includeLabControlsRepository,
    labHref,
    labLabel,
    homeHref,
    homeLabel,
    ...groupedProps
  } = props;
  const footerLinks = createKognaboFooterLinks({
    repositoryHref,
    ...(repositoryLabel ? { repositoryLabel } : {}),
    ...(labControlsRepositoryHref ? { labControlsRepositoryHref } : {}),
    ...(includeLabControlsRepository !== undefined
      ? { includeLabControlsRepository }
      : {}),
    ...(labHref ? { labHref } : {}),
    ...(labLabel ? { labLabel } : {}),
    ...(homeHref ? { homeHref } : {}),
    ...(homeLabel ? { homeLabel } : {}),
  });

  const sharedGroupedProps = {
    ...(groupedProps.hostname ? { hostname: groupedProps.hostname } : {}),
    brand: groupedProps.brand,
    items: groupedProps.items,
    groups: groupedProps.groups,
    ...(groupedProps.footer ? { footer: groupedProps.footer } : {}),
    ...(groupedProps.className ? { className: groupedProps.className } : {}),
    ...(groupedProps.sidebarClassName
      ? { sidebarClassName: groupedProps.sidebarClassName }
      : {}),
    ...(groupedProps.mainClassName
      ? { mainClassName: groupedProps.mainClassName }
      : {}),
    ...(groupedProps.navigationClassName
      ? { navigationClassName: groupedProps.navigationClassName }
      : {}),
    ...(groupedProps.navigationStyle
      ? { navigationStyle: groupedProps.navigationStyle }
      : {}),
    ...(groupedProps.style ? { style: groupedProps.style } : {}),
    footerLinks,
  };

  if ('getGroupId' in groupedProps) {
    return (
      <ReactRouterConfiguredGroupedLabAppShell
        {...sharedGroupedProps}
        getGroupId={groupedProps.getGroupId}
      />
    );
  }

  const groupIdKey = groupedProps.groupIdKey!;

  return (
    <ReactRouterConfiguredGroupedLabAppShell
      {...sharedGroupedProps}
      groupIdKey={groupIdKey}
    />
  );
}
