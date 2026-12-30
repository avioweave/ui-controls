import { formatFixedNumber } from './format-number.ts';

export function formatCoordinate(value: number, fractionDigits = 4) {
  return formatFixedNumber(value, fractionDigits);
}

export function formatCoordinateLabel(
  axis: 'Latitude' | 'Longitude',
  value: number,
  fractionDigits = 4
) {
  return `${axis} ${formatCoordinate(value, fractionDigits)}`;
}

export function formatCoordinatePair(
  coords: { latitude: number; longitude: number },
  fractionDigits = 4
) {
  return `${formatCoordinate(coords.latitude, fractionDigits)}, ${formatCoordinate(coords.longitude, fractionDigits)}`;
}
