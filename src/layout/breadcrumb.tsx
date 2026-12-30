import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './breadcrumb.css';

export type BreadcrumbItem = {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
};

export function Breadcrumb(props: {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  ariaLabel?: string;
  className?: string;
}) {
  const separator = props.separator ?? '/';

  return (
    <nav
      aria-label={props.ariaLabel ?? 'Breadcrumb'}
      className={joinClassNames('kglab-breadcrumb', props.className)}
    >
      <ol className="kglab-breadcrumb">
        {props.items.map((item, i) => {
          const isLast = i === props.items.length - 1;

          return (
            <li key={i} className="kglab-breadcrumb-item">
              {i > 0 ? (
                <span className="kglab-breadcrumb-separator" aria-hidden="true">
                  {separator}
                </span>
              ) : null}
              {isLast ? (
                <span className="kglab-breadcrumb-current" aria-current="page">
                  {item.label}
                </span>
              ) : item.onClick != null ? (
                <button
                  type="button"
                  className="kglab-breadcrumb-link"
                  onClick={item.onClick}
                >
                  {item.label}
                </button>
              ) : item.href != null ? (
                <a className="kglab-breadcrumb-link" href={item.href}>
                  {item.label}
                </a>
              ) : (
                <span>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
