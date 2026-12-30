import { useDocumentVisibility } from './use-document-visibility.ts';
import { useMeasuredWidth } from './use-measured-width.ts';

export function useResponsiveSurfaceState<TElement extends HTMLElement>(
  minWidth: number,
  isActive: boolean,
  suspendWhenDocumentHidden = false
) {
  const isDocumentVisible = useDocumentVisibility();
  const [frameRef, frameWidth] = useMeasuredWidth<TElement>(minWidth, isActive);
  const isSurfaceEnabled =
    isActive && (!suspendWhenDocumentHidden || isDocumentVisible);

  return {
    frameRef,
    frameWidth,
    isSurfaceEnabled,
  } as const;
}
