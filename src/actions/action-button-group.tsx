import type { PropsWithChildren } from 'react';
import type { ActionButtonVariant } from './action-button.tsx';
import { ActionButton } from './action-button.tsx';
import { ActionRow } from './action-row.tsx';

export type ActionButtonGroupItem = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: ActionButtonVariant;
};

export function ActionButtonGroup(
  props: PropsWithChildren<{
    actions: readonly ActionButtonGroupItem[];
    inline?: boolean;
  }>
) {
  return (
    <ActionRow {...(props.inline ? { inline: true } : {})}>
      {props.actions.map((action) => (
        <ActionButton
          key={action.label}
          onClick={action.onClick}
          disabled={action.disabled}
          {...(action.variant === undefined ? {} : { variant: action.variant })}
        >
          {action.label}
        </ActionButton>
      ))}
      {props.children}
    </ActionRow>
  );
}
