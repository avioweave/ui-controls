import { type CSSProperties } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './grouped-card-grid.css';

export function CodeBadgeList(props: {
  items: readonly string[];
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <p
      className={joinClassNames('kglab-code-badge-list', props.className)}
      style={props.style}
    >
      {props.items.map((item) => (
        <code key={item}>{item}</code>
      ))}
    </p>
  );
}
