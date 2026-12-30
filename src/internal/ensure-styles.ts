const injectedKeys = new Set<string>();

/*
 * Injects a stylesheet the first time the module that owns it is imported.
 * The build compiles every `*.css` into a `*.css.js` module that calls this
 * once, so a component that is never imported never pays for its styles.
 *
 * Keyed by source path rather than by content: the same stylesheet reached
 * through two chunks must inject once, and two stylesheets that happen to be
 * identical must both keep their own <style> element for override order.
 */
export function ensureStyles(key: string, cssText: string) {
  if (typeof document === 'undefined' || injectedKeys.has(key)) {
    return;
  }

  injectedKeys.add(key);

  const styleElement = document.createElement('style');
  styleElement.setAttribute('data-kglab-styles', key);
  styleElement.textContent = cssText;
  document.head.append(styleElement);
}
