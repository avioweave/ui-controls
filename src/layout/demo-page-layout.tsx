import type { CSSProperties, PropsWithChildren } from 'react';
import type { DemoPageDefinition } from './demo-page-definition.tsx';
import { PageIntro } from './page-intro.tsx';
import { PageStack } from './page-stack.tsx';
import './layout.css';

export function DemoPageLayout(
  props: PropsWithChildren<{
    demo: DemoPageDefinition;
    extraFunctions?: readonly string[];
    className?: string;
    style?: CSSProperties;
  }>
) {
  const functions = props.extraFunctions
    ? [...props.demo.functions, ...props.extraFunctions]
    : props.demo.functions;

  return (
    <PageStack
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      <PageIntro
        title={props.demo.title}
        summary={props.demo.summary}
        utility={props.demo.utility}
        functions={functions}
      />
      {props.children}
    </PageStack>
  );
}
