import { useEffect } from 'react';
import { useDocumentVisibility } from './use-document-visibility.ts';

export function usePauseWhenHidden(setPaused: (paused: boolean) => void) {
  const isDocumentVisible = useDocumentVisibility();

  useEffect(() => {
    if (!isDocumentVisible) {
      setPaused(true);
    }
  }, [isDocumentVisible, setPaused]);

  return isDocumentVisible;
}
