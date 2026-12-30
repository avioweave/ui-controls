import { useId } from 'react';

/**
 * A name that is unique to this instance and safe everywhere a name is used.
 *
 * An `id` is document-global. A component that writes a constant one — or
 * builds one out of text the caller passed in — has assumed only one of itself
 * will ever be on the page, which for a control library is the one assumption
 * that cannot hold. Two `AttitudeIndicator`s put two `clipPath`s called
 * `kglab-attitude-clip` in the document and the second instrument's
 * `url(#kglab-attitude-clip)` resolved to the first one's shape.
 *
 * `useId()` alone is not quite enough. React returns `:r0:`, which is a legal
 * id and a legal URL fragment but not a legal *selector* — `#:r0:` has to be
 * escaped to be one, and nothing that reaches for `querySelector` will
 * remember to. Stripping the colons keeps the uniqueness and loses the trap.
 * The prefix is there so the name still says what it names when somebody is
 * looking at the DOM.
 */
export function useScopedId(prefix: string) {
  return `${prefix}-${useId().replaceAll(':', '')}`;
}
