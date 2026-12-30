import { IconButton } from '../layout/icon-button.tsx';

// Shared by the help button and help-aware metrics; deliberately not exported
// from a domain folder so it stays out of the published surface.
export function HelpButton(props: {
  ariaLabel: string;
  onClick: () => void;
  title?: string;
  disabled?: boolean;
}) {
  return (
    <IconButton
      className="kglab-metric-help-button"
      ariaLabel={props.ariaLabel}
      onClick={props.onClick}
      title={props.title ?? props.ariaLabel}
      {...(props.disabled === undefined ? {} : { disabled: props.disabled })}
    >
      ?
    </IconButton>
  );
}
