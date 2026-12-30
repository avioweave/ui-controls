import type { PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './shell.css';

export function LabAppSidebar(
  props: PropsWithChildren<{ className?: string }>
) {
  return (
    <div className={joinClassNames('kglab-sidebar-main', props.className)}>
      {props.children}
    </div>
  );
}
