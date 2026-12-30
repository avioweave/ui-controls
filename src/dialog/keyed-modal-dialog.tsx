import { ModalDialog } from './dialog.tsx';
import type { StaticDialogDefinition } from './static-dialog-specs.tsx';

export function KeyedModalDialog<T extends string>(props: {
  activeKey: T | null;
  onClose: () => void;
  getDialog: (key: T) => StaticDialogDefinition;
}) {
  if (!props.activeKey) {
    return null;
  }

  const dialog = props.getDialog(props.activeKey);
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
