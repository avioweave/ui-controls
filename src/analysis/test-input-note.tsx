import type { PropsWithChildren } from 'react';
import './analysis-surface.css';

export function TestInputNote(props: PropsWithChildren) {
  return <p className="kglab-test-input-note">{props.children}</p>;
}
