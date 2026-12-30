import { type CSSProperties, type PropsWithChildren } from 'react';
import './grouped-card-grid.css';
import { joinClassNames } from '../internal/join-class-names.ts';

export function CardGrid(
  props: PropsWithChildren<{ className?: string; style?: CSSProperties }>
) {
  return (
    <section
      className={joinClassNames('kglab-card-grid', props.className)}
      style={props.style}
    >
      {props.children}
    </section>
  );
}
