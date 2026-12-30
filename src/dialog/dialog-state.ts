import { useCallback, useState } from 'react';

export function useDialogState<T extends string>() {
  const [activeDialog, setActiveDialog] = useState<T | null>(null);

  const closeDialog = useCallback(() => {
    setActiveDialog(null);
  }, []);

  const openDialog = useCallback((dialog: T) => {
    setActiveDialog(dialog);
  }, []);

  return {
    activeDialog,
    closeDialog,
    openDialog,
    setActiveDialog,
  };
}
