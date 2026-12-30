export function getOptionById<TOption extends { id: string }>(
  options: readonly TOption[],
  id: TOption['id']
) {
  return options.find((option) => option.id === id) ?? options[0]!;
}

export function createStoredOptionNormalizer<TOptionId extends string>(
  validIds: readonly TOptionId[],
  fallbackId: TOptionId
) {
  return (value: TOptionId) => (validIds.includes(value) ? value : fallbackId);
}

export function getClampedDevicePixelRatio(max = 2) {
  return Math.min(window.devicePixelRatio || 1, max);
}
