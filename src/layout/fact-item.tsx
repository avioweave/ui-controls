import type { ReactNode } from 'react';

export type FactItem = {
  label: string;
  value: ReactNode;
};

export function createFactItem(label: string, value: ReactNode): FactItem {
  return { label, value };
}
