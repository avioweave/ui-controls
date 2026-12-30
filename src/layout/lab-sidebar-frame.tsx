import type { ReactNode } from 'react';
import { LabAppSidebar } from './lab-app-sidebar.tsx';
import './shell.css';

export function LabSidebarFrame(props: {
  main: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <>
      <LabAppSidebar
        {...(props.className ? { className: props.className } : {})}
      >
        {props.main}
      </LabAppSidebar>
      {props.footer}
    </>
  );
}
