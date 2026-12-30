import type { CSSProperties, PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './layout.css';

export function Stack(
  props: PropsWithChildren<{
    className?: string;
    style?: CSSProperties;
    gap?: 'sm' | 'md' | 'lg';
  }>
) {
  const gapClassName =
    props.gap === 'sm'
      ? 'kglab-stack-gap-sm'
      : props.gap === 'lg'
        ? 'kglab-stack-gap-lg'
        : 'kglab-stack-gap-md';

  return (
    <div
      className={joinClassNames('kglab-stack', gapClassName, props.className)}
      style={props.style}
    >
      {props.children}
    </div>
  );
}
