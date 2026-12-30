import { createStoredOptionNormalizer } from '../utils/options.ts';
import { useStoredTabState } from './use-stored-tab-state.ts';

export function useStoredOptionState<TOptionId extends string>(
  storageKey: string,
  initialValue: TOptionId,
  validIds: readonly TOptionId[]
) {
  return useStoredTabState(storageKey, initialValue, {
    normalizeInitialValue: createStoredOptionNormalizer(validIds, initialValue),
  });
}
