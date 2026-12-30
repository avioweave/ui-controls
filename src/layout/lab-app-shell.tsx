import type { CSSProperties, PropsWithChildren, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './shell.css';

export function LabAppShell(
  props: PropsWithChildren<{
    sidebar: ReactNode;
    className?: string;
    sidebarClassName?: string;
    mainClassName?: string;
    style?: CSSProperties;
  }>
) {
  return (
    <div
      className={joinClassNames('kglab-app-shell', props.className)}
      style={props.style}
    >
      <aside
        className={joinClassNames('kglab-app-sidebar', props.sidebarClassName)}
      >
        {props.sidebar}
      </aside>
      <main className={joinClassNames('kglab-app-main', props.mainClassName)}>
        {props.children}
      </main>
    </div>
  );
}
