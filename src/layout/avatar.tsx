import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './avatar.css';

export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline';

export function Avatar(props: {
  src?: string;
  alt?: string;
  fallback?: ReactNode;
  size?: AvatarSize;
  status?: AvatarStatus;
  className?: string;
}) {
  const size = props.size ?? 'md';

  return (
    <div
      className={joinClassNames(
        'kglab-avatar',
        `kglab-avatar-${size}`,
        props.className
      )}
    >
      <div className="kglab-avatar-frame">
        {props.src ? (
          <img
            className="kglab-avatar-image"
            src={props.src}
            alt={props.alt ?? ''}
          />
        ) : (
          <span className="kglab-avatar-fallback" aria-hidden="true">
            {props.fallback ?? '?'}
          </span>
        )}
      </div>
      {props.status ? (
        <span
          role="status"
          className={joinClassNames(
            'kglab-avatar-status',
            `kglab-avatar-status-${props.status}`
          )}
          aria-label={props.status}
        />
      ) : null}
    </div>
  );
}
