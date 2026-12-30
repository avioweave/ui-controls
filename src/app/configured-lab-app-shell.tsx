import type { CSSProperties, PropsWithChildren, ReactNode } from 'react';
import { LabAppShell } from '../layout/lab-app-shell.tsx';
import { LabSidebarFrame } from '../layout/lab-sidebar-frame.tsx';

export function ConfiguredLabAppShell(
  props: PropsWithChildren<{
    brand: ReactNode;
    navigation: ReactNode;
    footer?: ReactNode;
    className?: string;
    sidebarClassName?: string;
    mainClassName?: string;
    style?: CSSProperties;
  }>
) {
  return (
    <LabAppShell
      {...(props.className ? { className: props.className } : {})}
      {...(props.sidebarClassName
        ? { sidebarClassName: props.sidebarClassName }
        : {})}
      {...(props.mainClassName ? { mainClassName: props.mainClassName } : {})}
      {...(props.style ? { style: props.style } : {})}
      sidebar={
        <LabSidebarFrame
          main={
            <>
              {props.brand}
              {props.navigation}
            </>
          }
          {...(props.footer ? { footer: props.footer } : {})}
        />
      }
    >
      {props.children}
    </LabAppShell>
  );
}
