import type { CSSProperties, PropsWithChildren, ReactNode } from 'react';
import type { DemoPageDefinition } from './demo-page-definition.tsx';
import { DemoPageLayout } from './demo-page-layout.tsx';
import './layout.css';

export function DemoPageRenderer(
  props: PropsWithChildren<{
    demo: DemoPageDefinition;
    extraFunctions?: readonly string[];
    className?: string;
    style?: CSSProperties;
    dialog?: ReactNode;
  }>
) {
  return (
    <DemoPageLayout
      demo={props.demo}
      {...(props.extraFunctions
        ? { extraFunctions: props.extraFunctions }
        : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      {props.children}
      {props.dialog}
    </DemoPageLayout>
  );
}
