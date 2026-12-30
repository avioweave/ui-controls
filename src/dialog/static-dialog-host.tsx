import type { DependencyList } from 'react';
import { useDialogState } from './dialog-state.ts';
import { useMemo } from 'react';
import type { StaticDialogDefinition } from './static-dialog-specs.tsx';
import { StaticKeyedModalDialog } from './static-keyed-modal-dialog.tsx';

type StaticDialogOpeners<T extends string> = Readonly<Record<T, () => void>>;

export function createStaticDialogOpeners<T extends string>(
  dialogs: Readonly<Record<T, StaticDialogDefinition>>,
  openDialog: (key: T) => void
) {
  return Object.fromEntries(
    Object.keys(dialogs).map((key) => [key, () => openDialog(key as T)])
  ) as StaticDialogOpeners<T>;
}

export function useStaticDialogHost<T extends string>(
  dialogs: Readonly<Record<T, StaticDialogDefinition>>
) {
  const { activeDialog, closeDialog, openDialog } = useDialogState<T>();
  const openers = useMemo(
    () => createStaticDialogOpeners(dialogs, openDialog),
    [dialogs, openDialog]
  );

  return {
    activeDialog,
    closeDialog,
    openDialog,
    openers,
    dialog: (
      <StaticKeyedModalDialog
        activeKey={activeDialog}
        onClose={closeDialog}
        dialogs={dialogs}
      />
    ),
  };
}

export function useDerivedStaticDialogHost<T extends string>(
  createDialogs: () => Readonly<Record<T, StaticDialogDefinition>>,
  dependencies: DependencyList
) {
  const dialogs = useMemo(createDialogs, dependencies);
  return useStaticDialogHost(dialogs);
}

export function useStaticDialogHostFactory<T extends string>(
  createDialogs: () => Readonly<Record<T, StaticDialogDefinition>>,
  dependencies: DependencyList
) {
  return useDerivedStaticDialogHost(createDialogs, dependencies);
}
