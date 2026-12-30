import type { CSSProperties, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './shell.css';

export function LabShellBrand(props: {
  label?: ReactNode;
  logo?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={joinClassNames('kglab-brand-block', props.className)}
      style={props.style}
    >
      {props.label ? <p className="kglab-eyebrow">{props.label}</p> : null}
      {props.logo}
      <h1>{props.title}</h1>
      {props.description ? (
        <p className="kglab-lede">{props.description}</p>
      ) : null}
    </div>
  );
}
