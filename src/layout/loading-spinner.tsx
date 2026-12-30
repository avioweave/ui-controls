import { joinClassNames } from '../internal/join-class-names.ts';
import './loading-spinner.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type LoadingSpinnerVariant = ControlVariantSubset<
  'accent' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
>;

export function LoadingSpinner(props: {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: LoadingSpinnerVariant;
  className?: string;
}) {
  const sizeClass = `kglab-spinner-${props.size ?? 'md'}`;
  const variantClass =
    props.variant && props.variant !== 'accent'
      ? `kglab-spinner-${props.variant}`
      : undefined;

  return (
    <span
      className={joinClassNames(
        'kglab-spinner',
        sizeClass,
        variantClass,
        props.className
      )}
      role="status"
      aria-label={props.label ?? 'Loading'}
    >
      <span className="kglab-spinner-ring" aria-hidden="true" />
    </span>
  );
}
