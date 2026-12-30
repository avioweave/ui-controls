import type { ReactNode } from 'react';
import { joinClassNames } from './join-class-names.ts';
import './announce.css';

/**
 * A quiet live region, for the one reading that was worth interrupting for.
 *
 * A control whose number moves every frame or every second cannot also be the
 * thing that announces it: a live region is read out on every change, and a
 * listener cannot skip ahead of the queue. The visible copy carries
 * `aria-hidden` and the settled value comes through here - the target of a
 * tween, the threshold a countdown crossed - so the announcement arrives once,
 * when it means something.
 *
 * Internal on purpose. It is the shape of a fix, not a control, and the
 * package's live regions are its only callers.
 */
export function Announce(props: {
  children?: ReactNode;
  /** Interrupts whatever is being read. For a deadline, not for a value. */
  assertive?: boolean;
  className?: string;
}) {
  return (
    <span
      className={joinClassNames('kglab-announce', props.className)}
      aria-live={props.assertive === true ? 'assertive' : 'polite'}
      aria-atomic="true"
    >
      {props.children}
    </span>
  );
}
