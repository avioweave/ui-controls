import { joinClassNames } from '../internal/join-class-names.ts';
import './key-badge.css';

export function KeyBadge(props: { children: string; className?: string }) {
  return (
    <kbd className={joinClassNames('kglab-key-badge', props.className)}>
      {props.children}
    </kbd>
  );
}
