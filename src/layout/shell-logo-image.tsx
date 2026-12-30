import { joinClassNames } from '../internal/join-class-names.ts';
import './shell.css';

export function ShellLogoImage(props: {
  src: string;
  alt: string;
  size?: number;
  className?: string;
}) {
  const size = props.size ?? 96;

  return (
    <img
      className={joinClassNames('kglab-brand-logo', props.className)}
      src={props.src}
      alt={props.alt}
      width={size}
      height={size}
    />
  );
}
