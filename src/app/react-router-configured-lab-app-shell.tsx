import { ConfiguredLabAppShell } from './configured-lab-app-shell.tsx';
import { LabShellBrandFromConfig } from './lab-shell-brand-from-config.tsx';
import { Outlet } from 'react-router-dom';
import { ShellFooterLinks } from '../layout/shell-footer-links.tsx';
import { getLabEnvironmentLabel } from '../utils/environment.ts';
import type { ReactRouterConfiguredLabAppShellProps } from './react-router-types.tsx';
import { resolveHostname } from '../internal/react-router-internals.tsx';

export function ReactRouterConfiguredLabAppShell(
  props: ReactRouterConfiguredLabAppShellProps
) {
  const brand = {
    ...props.brand,
    label: getLabEnvironmentLabel(resolveHostname(props.hostname)),
  };
  const footer =
    props.footer ??
    (props.footerLinks ? <ShellFooterLinks links={props.footerLinks} /> : null);

  return (
    <ConfiguredLabAppShell
      brand={<LabShellBrandFromConfig brand={brand} />}
      navigation={props.navigation}
      {...(footer ? { footer } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.sidebarClassName
        ? { sidebarClassName: props.sidebarClassName }
        : {})}
      {...(props.mainClassName ? { mainClassName: props.mainClassName } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      <Outlet />
    </ConfiguredLabAppShell>
  );
}
