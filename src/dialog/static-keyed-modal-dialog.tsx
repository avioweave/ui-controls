import { ModalDialog } from './dialog.tsx';
import type { StaticDialogDefinition } from './static-dialog-specs.tsx';

export function StaticKeyedModalDialog<T extends string>(props: {
  activeKey: T | null;
  onClose: () => void;
  dialogs: Readonly<Record<T, StaticDialogDefinition>>;
}) {
  if (!props.activeKey) {
    return null;
  }

  const dialog = props.dialogs[props.activeKey];
  return (
    <ModalDialog
      onClose={props.onClose}
      title={dialog.title}
      titleId={dialog.titleId}
    >
      {dialog.content}
    </ModalDialog>
  );
}
