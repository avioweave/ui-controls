// @vitest-environment node
import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as configuredLabAppShell from './configured-lab-app-shell.tsx';
import * as errorDetails from './error-details.tsx';
import * as errorFallbackPanel from './error-fallback-panel.tsx';
import * as labErrorBoundary from './lab-error-boundary.tsx';
import * as labShellBrandFromConfig from './lab-shell-brand-from-config.tsx';
import * as reactRouterConfiguredGroupedLabAppShell from './react-router-configured-grouped-lab-app-shell.tsx';
import * as reactRouterConfiguredKognaboGroupedLabAppShell from './react-router-configured-kognabo-grouped-lab-app-shell.tsx';
import * as reactRouterConfiguredLabAppShell from './react-router-configured-lab-app-shell.tsx';
import * as reactRouterGroupedRouteCardGrid from './react-router-grouped-route-card-grid.tsx';
import * as reactRouterGroupedRouteList from './react-router-grouped-route-list.tsx';
import * as reactRouterTypes from './react-router-types.tsx';
import * as routeErrorElement from './route-error-element.tsx';
import * as routeErrorPanel from './route-error-panel.tsx';
import * as routeHydrateFallback from './route-hydrate-fallback.tsx';

describe('app exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(configuredLabAppShell),
      ...Object.keys(errorDetails),
      ...Object.keys(errorFallbackPanel),
      ...Object.keys(labErrorBoundary),
      ...Object.keys(labShellBrandFromConfig),
      ...Object.keys(reactRouterConfiguredGroupedLabAppShell),
      ...Object.keys(reactRouterConfiguredKognaboGroupedLabAppShell),
      ...Object.keys(reactRouterConfiguredLabAppShell),
      ...Object.keys(reactRouterGroupedRouteCardGrid),
      ...Object.keys(reactRouterGroupedRouteList),
      ...Object.keys(reactRouterTypes),
      ...Object.keys(routeErrorElement),
      ...Object.keys(routeErrorPanel),
      ...Object.keys(routeHydrateFallback),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
