import { InfoIconButton } from './info-icon-button.tsx';
import './help.css';

export function SectionHelpButton(props: {
  ariaLabel: string;
  onClick: () => void;
  title?: string;
  disabled?: boolean;
}) {
  return (
    <InfoIconButton
      ariaLabel={props.ariaLabel}
      onClick={props.onClick}
      title={props.title ?? props.ariaLabel}
      {...(props.disabled === undefined ? {} : { disabled: props.disabled })}
    />
  );
}
