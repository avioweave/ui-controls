import type { CSSProperties, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import type { ShellFooterLink } from './shell-footer-link.tsx';
import './shell.css';

export function ShellFooterLinks(props: {
  links: readonly ShellFooterLink[];
  separator?: ReactNode;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <p
      className={joinClassNames('kglab-sidebar-links', props.className)}
      style={props.style}
      aria-label={props.ariaLabel ?? 'Project links'}
    >
      {props.links.map((link, index) => (
        <span key={link.href} className="kglab-sidebar-link-entry">
          {index > 0 ? (
            <span aria-hidden="true">{props.separator ?? '|'}</span>
          ) : null}
          <a href={link.href} target="_blank" rel="noreferrer">
            {link.label}
          </a>
        </span>
      ))}
    </p>
  );
}
