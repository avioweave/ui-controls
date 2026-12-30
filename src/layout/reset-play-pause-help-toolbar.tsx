import { ActionToolbar } from './action-toolbar.tsx';
import {
  createHelpToolbarItem,
  createPlayPauseToolbarItem,
  createResetToolbarItem,
} from './action-toolbar-item.tsx';
import type { ActionToolbarItem } from './action-toolbar-item.tsx';
import './toolbar.css';

export function ResetPlayPauseHelpToolbar(props: {
  paused: boolean;
  onReset: () => void;
  onTogglePaused: () => void;
  onHelp: () => void;
  resetKey?: string;
  pauseKey?: string;
  helpKey?: string;
  resetAriaLabel?: string;
  resetTitle?: string;
  playAriaLabel?: string;
  playTitle?: string;
  pauseAriaLabel?: string;
  pauseTitle?: string;
  helpAriaLabel?: string;
  helpTitle?: string;
}) {
  return <ActionToolbar items={createResetPlayPauseHelpToolbarItems(props)} />;
}

export function createResetPlayPauseHelpToolbarItems(input: {
  paused: boolean;
  onReset: () => void;
  onTogglePaused: () => void;
  onHelp: () => void;
  resetKey?: string;
  pauseKey?: string;
  helpKey?: string;
  resetAriaLabel?: string;
  resetTitle?: string;
  playAriaLabel?: string;
  playTitle?: string;
  pauseAriaLabel?: string;
  pauseTitle?: string;
  helpAriaLabel?: string;
  helpTitle?: string;
}) {
  return [
    createResetToolbarItem({
      key: input.resetKey ?? 'reset',
      onClick: input.onReset,
      ...(input.resetAriaLabel ? { ariaLabel: input.resetAriaLabel } : {}),
      ...(input.resetTitle ? { title: input.resetTitle } : {}),
    }),
    createPlayPauseToolbarItem({
      key: input.pauseKey ?? 'pause',
      paused: input.paused,
      onClick: input.onTogglePaused,
      ...(input.playAriaLabel ? { playAriaLabel: input.playAriaLabel } : {}),
      ...(input.playTitle ? { playTitle: input.playTitle } : {}),
      ...(input.pauseAriaLabel ? { pauseAriaLabel: input.pauseAriaLabel } : {}),
      ...(input.pauseTitle ? { pauseTitle: input.pauseTitle } : {}),
    }),
    createHelpToolbarItem({
      key: input.helpKey ?? 'help',
      onClick: input.onHelp,
      ...(input.helpAriaLabel ? { ariaLabel: input.helpAriaLabel } : {}),
      ...(input.helpTitle ? { title: input.helpTitle } : {}),
    }),
  ] as const satisfies readonly ActionToolbarItem[];
}
