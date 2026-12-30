import type { FactItem } from '../layout/fact-item.tsx';
import type { ReactNode } from 'react';

export type StaticDialogDefinition = {
  title: string;
  titleId: string;
  content: ReactNode;
};

export type GuidanceDialogSpec = {
  kind: 'guidance';
  title: string;
  titleId: string;
  paragraphs?: readonly ReactNode[];
  facts?: readonly FactItem[];
};

export type FactDialogSpec = {
  kind: 'facts';
  title: string;
  titleId: string;
  facts: readonly FactItem[];
};

export type ThresholdGuidanceDialogSpec = {
  kind: 'threshold-guidance';
  title: string;
  titleId: string;
  target: ReactNode;
  warning?: ReactNode;
  undesired?: ReactNode;
  whyItMatters: ReactNode;
  currentReading: ReactNode;
};

export type StaticContentDialogSpec = {
  kind: 'static';
  title: string;
  titleId: string;
  content: ReactNode;
};

export type StaticDialogSpec =
  | GuidanceDialogSpec
  | FactDialogSpec
  | ThresholdGuidanceDialogSpec
  | StaticContentDialogSpec;
