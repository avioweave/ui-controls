import { ActionToolbar } from './action-toolbar.tsx';
import {
  createCurrentLocationToolbarItem,
  createHelpToolbarItem,
  createResetToolbarItem,
} from './action-toolbar-item.tsx';
import type { ActionToolbarItem } from './action-toolbar-item.tsx';
import './toolbar.css';

export function LocateResetHelpToolbar(props: {
  isLocating: boolean;
  onLocate: () => void;
  onReset: () => void;
  onHelp: () => void;
  locateKey?: string;
  resetKey?: string;
  helpKey?: string;
  locateAriaLabel?: string;
  locateTitle?: string;
  resetAriaLabel?: string;
  resetTitle?: string;
  helpAriaLabel?: string;
  helpTitle?: string;
}) {
  return <ActionToolbar items={createLocateResetHelpToolbarItems(props)} />;
}

export function createLocateResetHelpToolbarItems(input: {
  isLocating: boolean;
  onLocate: () => void;
  onReset: () => void;
  onHelp: () => void;
  locateKey?: string;
  resetKey?: string;
  helpKey?: string;
  locateAriaLabel?: string;
  locateTitle?: string;
  resetAriaLabel?: string;
  resetTitle?: string;
  helpAriaLabel?: string;
  helpTitle?: string;
}) {
  return [
    createCurrentLocationToolbarItem({
      key: input.locateKey ?? 'locate',
      onClick: input.onLocate,
      disabled: input.isLocating,
      ...(input.locateAriaLabel ? { ariaLabel: input.locateAriaLabel } : {}),
      ...(input.locateTitle ? { title: input.locateTitle } : {}),
    }),
    createResetToolbarItem({
      key: input.resetKey ?? 'reset',
      onClick: input.onReset,
      ...(input.resetAriaLabel ? { ariaLabel: input.resetAriaLabel } : {}),
      ...(input.resetTitle ? { title: input.resetTitle } : {}),
    }),
    createHelpToolbarItem({
      key: input.helpKey ?? 'help',
      onClick: input.onHelp,
      ...(input.helpAriaLabel ? { ariaLabel: input.helpAriaLabel } : {}),
      ...(input.helpTitle ? { title: input.helpTitle } : {}),
    }),
  ] as const satisfies readonly ActionToolbarItem[];
}
