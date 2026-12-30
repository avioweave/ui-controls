import type { PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './metrics.css';

function InlineNotice(
  props: PropsWithChildren<{
    tone: 'status' | 'note' | 'error';
    className?: string;
  }>
) {
  const toneClassName =
    props.tone === 'status'
      ? 'kglab-inline-status'
      : props.tone === 'error'
        ? 'kglab-inline-error'
        : 'kglab-inline-note';

  return (
    <p className={joinClassNames(toneClassName, props.className)}>
      {props.children}
    </p>
  );
}

export function StatusText(props: PropsWithChildren<{ className?: string }>) {
  return (
    <InlineNotice
      tone="status"
      {...(props.className ? { className: props.className } : {})}
    >
      {props.children}
    </InlineNotice>
  );
}

export function NoteText(props: PropsWithChildren<{ className?: string }>) {
  return (
    <InlineNotice
      tone="note"
      {...(props.className ? { className: props.className } : {})}
    >
      {props.children}
    </InlineNotice>
  );
}

export function ErrorText(props: PropsWithChildren<{ className?: string }>) {
  return (
    <InlineNotice
      tone="error"
      {...(props.className ? { className: props.className } : {})}
    >
      {props.children}
    </InlineNotice>
  );
}
