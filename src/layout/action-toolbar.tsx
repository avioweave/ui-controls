import type { ReactNode } from 'react';
import './toolbar.css';
import type { ActionToolbarItem } from './action-toolbar-item.tsx';
import { IconButton } from './icon-button.tsx';
import { InfoIconButton } from './info-icon-button.tsx';

export function ActionToolbar(props: { items: readonly ActionToolbarItem[] }) {
  return (
    <span className="kglab-toolbar">
      {props.items.map((item) => {
        switch (item.type) {
          case 'button': {
            return (
              <IconButton
                key={item.key}
                ariaLabel={item.ariaLabel}
                onClick={item.onClick}
                {...(item.title ? { title: item.title } : {})}
                {...(item.disabled === undefined
                  ? {}
                  : { disabled: item.disabled })}
              >
                {item.icon}
              </IconButton>
            );
          }
          case 'current-location':
            return (
              <CurrentLocationIconButton
                key={item.key}
                onClick={item.onClick}
                {...(item.disabled === undefined
                  ? {}
                  : { disabled: item.disabled })}
                {...(item.ariaLabel ? { ariaLabel: item.ariaLabel } : {})}
                {...(item.title ? { title: item.title } : {})}
              />
            );
          case 'info':
            return (
              <InfoIconButton
                key={item.key}
                onClick={item.onClick}
                {...(item.disabled === undefined
                  ? {}
                  : { disabled: item.disabled })}
                {...(item.ariaLabel ? { ariaLabel: item.ariaLabel } : {})}
                {...(item.title ? { title: item.title } : {})}
              />
            );
          case 'cycle':
            return (
              <CycleIconButton
                key={item.key}
                activeValue={item.activeValue}
                values={item.values}
                onChange={item.onChange}
                getIcon={item.getIcon}
                getLabel={item.getLabel}
                ariaLabelPrefix={item.ariaLabelPrefix}
                {...(item.titlePrefix ? { titlePrefix: item.titlePrefix } : {})}
                {...(item.disabled === undefined
                  ? {}
                  : { disabled: item.disabled })}
              />
            );
        }
      })}
    </span>
  );
}

function CurrentLocationIconButton(props: {
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}) {
  return (
    <IconButton
      ariaLabel={props.ariaLabel ?? 'Use current location'}
      onClick={props.onClick}
      title={props.title ?? 'Use current location'}
      {...(props.disabled === undefined ? {} : { disabled: props.disabled })}
    >
      ◎
    </IconButton>
  );
}

function CycleIconButton<T extends string>(props: {
  activeValue: T;
  values: readonly T[];
  onChange: (value: T) => void;
  getIcon: (value: T) => ReactNode;
  getLabel: (value: T) => string;
  ariaLabelPrefix: string;
  titlePrefix?: string;
  disabled?: boolean;
}) {
  const currentIndex = props.values.indexOf(props.activeValue);
  const nextValue =
    props.values[(currentIndex + 1) % props.values.length] ?? props.activeValue;
  const currentLabel = props.getLabel(props.activeValue);

  const modePrefix = props.titlePrefix ?? 'Current mode';

  return (
    <IconButton
      ariaLabel={`${props.ariaLabelPrefix}. ${modePrefix}: ${currentLabel}`}
      title={`${modePrefix}: ${currentLabel}`}
      onClick={() => props.onChange(nextValue)}
      {...(props.disabled === undefined ? {} : { disabled: props.disabled })}
    >
      {props.getIcon(props.activeValue)}
    </IconButton>
  );
}
