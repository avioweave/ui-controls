import { IconButton } from './icon-button.tsx';
import './toolbar.css';

export function InfoIconButton(props: {
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}) {
  return (
    <IconButton
      ariaLabel={props.ariaLabel ?? 'Show information'}
      onClick={props.onClick}
      title={props.title ?? 'Show information'}
      {...(props.disabled === undefined ? {} : { disabled: props.disabled })}
    >
      ?
    </IconButton>
  );
}
