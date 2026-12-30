import type { ReactNode } from 'react';
import './shell.css';

export type LabShellBrandConfig = {
  label?: ReactNode;
  logoSrc?: string;
  logoAlt?: string;
  logoSize?: number;
  title: ReactNode;
  description?: ReactNode;
};
