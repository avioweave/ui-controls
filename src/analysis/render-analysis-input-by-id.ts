import type { AnalysisInputRendererMap } from './analysis-types.ts';

export function renderAnalysisInputById<TId extends string, TSharedProps>(
  activeId: TId,
  renderers: AnalysisInputRendererMap<TId, TSharedProps>,
  sharedProps: TSharedProps
) {
  return renderers[activeId](sharedProps);
}
