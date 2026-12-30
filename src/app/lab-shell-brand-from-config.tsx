import type { CSSProperties } from 'react';
import { LabShellBrand } from '../layout/lab-shell-brand.tsx';
import type { LabShellBrandConfig } from '../layout/lab-shell-brand-config.tsx';
import { ShellLogoImage } from '../layout/shell-logo-image.tsx';

export type { LabShellBrandConfig } from '../layout/lab-shell-brand-config.tsx';

export function LabShellBrandFromConfig(props: {
  brand: LabShellBrandConfig;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <LabShellBrand
      label={props.brand.label}
      logo={
        props.brand.logoSrc && props.brand.logoAlt ? (
          <ShellLogoImage
            src={props.brand.logoSrc}
            alt={props.brand.logoAlt}
            {...(props.brand.logoSize ? { size: props.brand.logoSize } : {})}
          />
        ) : undefined
      }
      title={props.brand.title}
      description={props.brand.description}
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    />
  );
}
