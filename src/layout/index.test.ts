import { describe, expect, it } from 'vitest';

import * as barrel from './index.ts';
import * as actionToolbarItem from './action-toolbar-item.tsx';
import * as actionToolbar from './action-toolbar.tsx';
import * as canvasFrame from './canvas-frame.tsx';
import * as cardDeck from './card-deck.tsx';
import * as cardGrid from './card-grid.tsx';
import * as codeBadgeList from './code-badge-list.tsx';
import * as demoPageDefinition from './demo-page-definition.tsx';
import * as demoPageLayout from './demo-page-layout.tsx';
import * as demoPageRenderer from './demo-page-renderer.tsx';
import * as directionPad from './direction-pad.tsx';
import * as dualSectionLayout from './dual-section-layout.tsx';
import * as factItem from './fact-item.tsx';
import * as factList from './fact-list.tsx';
import * as flipCard from './flip-card.tsx';
import * as movableWindow from './movable-window.tsx';
import * as fieldMetricPairLayout from './field-metric-pair-layout.tsx';
import * as fieldMetricsPairLayout from './field-metrics-pair-layout.tsx';
import * as fieldMetricsSection from './field-metrics-section.tsx';
import * as fieldSection from './field-section.tsx';
import * as groupedCardGridTypes from './grouped-card-grid-types.tsx';
import * as groupedCardGrid from './grouped-card-grid.tsx';
import * as groupedRouteCardGrid from './grouped-route-card-grid.tsx';
import * as groupedRouteList from './grouped-route-list.tsx';
import * as highlightedSampleCardLists from './highlighted-sample-card-lists.tsx';
import * as iconButton from './icon-button.tsx';
import * as infoIconButton from './info-icon-button.tsx';
import * as infiniteTable from './infinite-table.tsx';
import * as labAppShell from './lab-app-shell.tsx';
import * as labAppSidebar from './lab-app-sidebar.tsx';
import * as labShellBrandConfig from './lab-shell-brand-config.tsx';
import * as labShellBrand from './lab-shell-brand.tsx';
import * as labSidebarFrame from './lab-sidebar-frame.tsx';
import * as labelValueItem from './label-value-item.tsx';
import * as locateResetHelpToolbar from './locate-reset-help-toolbar.tsx';
import * as metricGrid from './metric-grid.tsx';
import * as metricList from './metric-list.tsx';
import * as metricSampleCardGridLayout from './metric-sample-card-grid-layout.tsx';
import * as metricSection from './metric-section.tsx';
import * as metricSurfaceItem from './metric-surface-item.tsx';
import * as metricSurfaceList from './metric-surface-list.tsx';
import * as metric from './metric.tsx';
import * as notices from './notices.tsx';
import * as pageIntro from './page-intro.tsx';
import * as pageStack from './page-stack.tsx';
import * as panelCopy from './panel-copy.tsx';
import * as panel from './panel.tsx';
import * as positionedSampleMap from './positioned-sample-map.tsx';
import * as previewCompanionLayout from './preview-companion-layout.tsx';
import * as previewFrameFooterFact from './preview-frame-footer-fact.tsx';
import * as previewFrameFooter from './preview-frame-footer.tsx';
import * as previewStage from './preview-stage.tsx';
import * as resetPlayPauseHelpToolbar from './reset-play-pause-help-toolbar.tsx';
import * as routeCard from './route-card.tsx';
import * as sampleCard from './sample-card.tsx';
import * as sampleMapMetricSection from './sample-map-metric-section.tsx';
import * as sampleMapSection from './sample-map-section.tsx';
import * as sectionHelpButton from './section-help-button.tsx';
import * as setupOutputsFieldGridLayout from './setup-outputs-field-grid-layout.tsx';
import * as setupOutputsMetricSurfaceLayout from './setup-outputs-metric-surface-layout.tsx';
import * as setupOutputsMetricsFactsLayout from './setup-outputs-metrics-facts-layout.tsx';
import * as shellFooterLink from './shell-footer-link.tsx';
import * as shellFooterLinks from './shell-footer-links.tsx';
import * as shellLogoImage from './shell-logo-image.tsx';
import * as spotlight from './spotlight.tsx';
import * as stack from './stack.tsx';
import * as stagePreviewFrame from './stage-preview-frame.tsx';
import * as theme from './theme.tsx';
import * as twoColumnLayout from './two-column-layout.tsx';

describe('layout exports', () => {
  it('re-exports every runtime member of its modules', () => {
    const names = [
      ...Object.keys(actionToolbarItem),
      ...Object.keys(actionToolbar),
      ...Object.keys(canvasFrame),
      ...Object.keys(cardDeck),
      ...Object.keys(cardGrid),
      ...Object.keys(codeBadgeList),
      ...Object.keys(demoPageDefinition),
      ...Object.keys(demoPageLayout),
      ...Object.keys(demoPageRenderer),
      ...Object.keys(directionPad),
      ...Object.keys(dualSectionLayout),
      ...Object.keys(factItem),
      ...Object.keys(factList),
      ...Object.keys(flipCard),
      ...Object.keys(movableWindow),
      ...Object.keys(fieldMetricPairLayout),
      ...Object.keys(fieldMetricsPairLayout),
      ...Object.keys(fieldMetricsSection),
      ...Object.keys(fieldSection),
      ...Object.keys(groupedCardGridTypes),
      ...Object.keys(groupedCardGrid),
      ...Object.keys(groupedRouteCardGrid),
      ...Object.keys(groupedRouteList),
      ...Object.keys(highlightedSampleCardLists),
      ...Object.keys(iconButton),
      ...Object.keys(infoIconButton),
      ...Object.keys(infiniteTable),
      ...Object.keys(labAppShell),
      ...Object.keys(labAppSidebar),
      ...Object.keys(labShellBrandConfig),
      ...Object.keys(labShellBrand),
      ...Object.keys(labSidebarFrame),
      ...Object.keys(labelValueItem),
      ...Object.keys(locateResetHelpToolbar),
      ...Object.keys(metricGrid),
      ...Object.keys(metricList),
      ...Object.keys(metricSampleCardGridLayout),
      ...Object.keys(metricSection),
      ...Object.keys(metricSurfaceItem),
      ...Object.keys(metricSurfaceList),
      ...Object.keys(metric),
      ...Object.keys(notices),
      ...Object.keys(pageIntro),
      ...Object.keys(pageStack),
      ...Object.keys(panelCopy),
      ...Object.keys(panel),
      ...Object.keys(positionedSampleMap),
      ...Object.keys(previewCompanionLayout),
      ...Object.keys(previewFrameFooterFact),
      ...Object.keys(previewFrameFooter),
      ...Object.keys(previewStage),
      ...Object.keys(resetPlayPauseHelpToolbar),
      ...Object.keys(routeCard),
      ...Object.keys(sampleCard),
      ...Object.keys(sampleMapMetricSection),
      ...Object.keys(sampleMapSection),
      ...Object.keys(sectionHelpButton),
      ...Object.keys(setupOutputsFieldGridLayout),
      ...Object.keys(setupOutputsMetricSurfaceLayout),
      ...Object.keys(setupOutputsMetricsFactsLayout),
      ...Object.keys(shellFooterLink),
      ...Object.keys(shellFooterLinks),
      ...Object.keys(shellLogoImage),
      ...Object.keys(spotlight),
      ...Object.keys(stack),
      ...Object.keys(stagePreviewFrame),
      ...Object.keys(theme),
      ...Object.keys(twoColumnLayout),
    ];

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(barrel).toHaveProperty(name);
    }
  });
});
