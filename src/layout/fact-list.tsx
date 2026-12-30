import { joinClassNames } from '../internal/join-class-names.ts';
import type { FactItem } from './fact-item.tsx';
import './metrics.css';

export function FactList(props: {
  items: readonly FactItem[];
  className?: string;
}) {
  return (
    <div className={joinClassNames('kglab-panel-copy', props.className)}>
      {props.items.map((item, index) => (
        <p key={index}>
          <strong>{item.label}:</strong> {item.value}
        </p>
      ))}
    </div>
  );
}
