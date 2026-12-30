/** Every colour-carrying variant name a control may accept. */
export const CONTROL_VARIANTS = [
  'neutral',
  'primary',
  'secondary',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
] as const;

export type ControlVariant = (typeof CONTROL_VARIANTS)[number];

/** The three CSS custom properties every variant defines. */
export type ControlVariantRole = 'surface' | 'border' | 'on';

/** CSS custom property name for a variant role, e.g. `--kglab-color-danger-on`. */
export function controlVariantToken(
  variant: ControlVariant,
  role: ControlVariantRole
): string {
  return `--kglab-color-${variant}-${role}`;
}

/** `var(...)` reference for a variant role, for inline styles. */
export function controlVariantVar(
  variant: ControlVariant,
  role: ControlVariantRole
): string {
  return `var(${controlVariantToken(variant, role)})`;
}

export function isControlVariant(value: unknown): value is ControlVariant {
  return (
    typeof value === 'string' &&
    (CONTROL_VARIANTS as readonly string[]).includes(value)
  );
}

/**
 * Declares a control's variant union as a subset of {@link ControlVariant}.
 *
 * Prefer this over `Extract<ControlVariant, ...>`: `Extract` silently resolves a
 * misspelled member to `never`, while the constraint here makes it a compile
 * error. Widening a control is then a one-word change that cannot invent a name
 * the token grid does not back.
 */
export type ControlVariantSubset<T extends ControlVariant> = T;
