import { createResetPlayPauseHelpToolbarItems } from './reset-play-pause-help-toolbar.tsx';
import type { ActionToolbarItem } from './action-toolbar-item.tsx';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { CanvasFrame } from './canvas-frame.tsx';
import { PreviewStage } from './preview-stage.tsx';
import './preview.css';

export function StagePreviewFrame(props: StagePreviewFrameProps) {
  return (
    <CanvasFrame
      title={props.title}
      {...(props.titleElement ? { titleElement: props.titleElement } : {})}
      {...(props.actions ? { actions: props.actions } : {})}
      {...(props.actionItems ? { actionItems: props.actionItems } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.footer ? { footer: props.footer } : {})}
    >
      <PreviewStage
        {...(props.stageRef ? { stageRef: props.stageRef } : {})}
        minHeight={props.stageMinHeight}
        {...(props.stageClassName ? { className: props.stageClassName } : {})}
        {...(props.stageStyle ? { style: props.stageStyle } : {})}
      />
    </CanvasFrame>
  );
}

type StagePreviewFrameProps = {
  title: ReactNode;
  titleElement?: 'h3' | 'strong';
  actions?: ReactNode;
  actionItems?: readonly ActionToolbarItem[];
  className?: string;
  footer?: ReactNode;
  stageRef?: RefObject<HTMLDivElement | null>;
  stageMinHeight: number;
  stageClassName?: string;
  stageStyle?: CSSProperties;
};

export function PlayableStagePreviewFrame(
  props: Omit<StagePreviewFrameProps, 'actionItems'> &
    PlayableStagePreviewFrameProps
) {
  return (
    <StagePreviewFrame
      {...props}
      actionItems={createResetPlayPauseHelpToolbarItems(props)}
    />
  );
}

type PlayableStagePreviewFrameProps = {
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
};
