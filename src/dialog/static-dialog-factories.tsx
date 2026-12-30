import type { FactItem } from '../layout/fact-item.tsx';
import { FactList } from '../layout/fact-list.tsx';
import { PanelCopyStack } from '../layout/panel-copy.tsx';
import type { ReactNode } from 'react';
import type {
  StaticDialogDefinition,
  StaticDialogSpec,
} from './static-dialog-specs.tsx';

export function defineStaticDialogs<T extends string>(
  dialogs: Readonly<Record<T, StaticDialogDefinition>>
) {
  return dialogs;
}

export function createStaticDialogsFromSpecs<T extends string>(
  specs: Readonly<Record<T, StaticDialogSpec>>
) {
  return defineStaticDialogs(
    Object.fromEntries(
      (Object.entries(specs) as [T, StaticDialogSpec][]).map(([key, spec]) => [
        key,
        createStaticDialog(spec),
      ])
    ) as Record<T, StaticDialogDefinition>
  );
}

export function createStaticDialogDefinition(input: {
  title: string;
  titleId: string;
  content: ReactNode;
}): StaticDialogDefinition {
  return {
    title: input.title,
    titleId: input.titleId,
    content: input.content,
  };
}

export function createStaticDialog(spec: StaticDialogSpec) {
  switch (spec.kind) {
    case 'guidance':
      return createGuidanceDialogDefinition(spec);
    case 'facts':
      return createFactDialogDefinition(spec);
    case 'threshold-guidance':
      return createThresholdGuidanceDialogDefinition(spec);
    case 'static':
      return createStaticDialogDefinition(spec);
  }
}

function DialogFactList(props: { items: readonly FactItem[] }) {
  return <FactList items={props.items} />;
}

function GuidanceDialogContent(props: {
  paragraphs?: readonly ReactNode[];
  facts?: readonly FactItem[];
}) {
  const hasParagraphs = (props.paragraphs?.length ?? 0) > 0;
  const hasFacts = (props.facts?.length ?? 0) > 0;

  if (!hasParagraphs && !hasFacts) {
    return null;
  }

  const items = [
    ...(props.paragraphs ?? []),
    ...((props.facts?.map((fact) => (
      <>
        <strong>{fact.label}:</strong> {fact.value}
      </>
    )) ?? []) as ReactNode[]),
  ];

  return <PanelCopyStack items={items} />;
}

export function createGuidanceDialogDefinition(input: {
  title: string;
  titleId: string;
  paragraphs?: readonly ReactNode[];
  facts?: readonly FactItem[];
}): StaticDialogDefinition {
  return createStaticDialogDefinition({
    title: input.title,
    titleId: input.titleId,
    content: (
      <GuidanceDialogContent
        {...(input.paragraphs ? { paragraphs: input.paragraphs } : {})}
        {...(input.facts ? { facts: input.facts } : {})}
      />
    ),
  });
}

export function createFactDialogDefinition(input: {
  title: string;
  titleId: string;
  facts: readonly FactItem[];
}): StaticDialogDefinition {
  return createStaticDialogDefinition({
    title: input.title,
    titleId: input.titleId,
    content: <DialogFactList items={input.facts} />,
  });
}

function ThresholdGuidanceDialogContent(props: {
  target: ReactNode;
  warning?: ReactNode;
  undesired?: ReactNode;
  whyItMatters: ReactNode;
  currentReading: ReactNode;
}) {
  return (
    <GuidanceDialogContent
      paragraphs={[
        <>
          <strong>Target:</strong> {props.target}
          {props.warning ? <> {props.warning}</> : null}
          {props.undesired ? <> {props.undesired}</> : null}
        </>,
        <>
          <strong>Why it matters:</strong> {props.whyItMatters}
        </>,
        <>
          <strong>Current reading:</strong> {props.currentReading}
        </>,
      ]}
    />
  );
}

export function createThresholdGuidanceDialogDefinition(input: {
  title: string;
  titleId: string;
  target: ReactNode;
  warning?: ReactNode;
  undesired?: ReactNode;
  whyItMatters: ReactNode;
  currentReading: ReactNode;
}): StaticDialogDefinition {
  return createStaticDialogDefinition({
    title: input.title,
    titleId: input.titleId,
    content: (
      <ThresholdGuidanceDialogContent
        target={input.target}
        {...(input.warning ? { warning: input.warning } : {})}
        {...(input.undesired ? { undesired: input.undesired } : {})}
        whyItMatters={input.whyItMatters}
        currentReading={input.currentReading}
      />
    ),
  });
}
