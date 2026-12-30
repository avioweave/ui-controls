import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  createFactDialogDefinition,
  createGuidanceDialogDefinition,
  createStaticDialogsFromSpecs,
  createThresholdGuidanceDialogDefinition,
} from './static-dialog-factories.tsx';
import type { FactItem } from '../layout/fact-item.tsx';

describe('static dialog factories', () => {
  it('builds static dialog definitions from helpers', () => {
    const fact: FactItem = { label: 'Seed', value: '1337' };
    const guidance = createGuidanceDialogDefinition({
      title: 'Tips',
      titleId: 'tips-dialog',
      paragraphs: ['Keep samples high.'],
    });
    const facts = createFactDialogDefinition({
      title: 'Facts',
      titleId: 'facts-dialog',
      facts: [fact],
    });

    expect(guidance.title).toBe('Tips');
    expect(facts.title).toBe('Facts');
  });
});

describe('static dialog specs', () => {
  it('builds one definition per spec kind', () => {
    const dialogs = createStaticDialogsFromSpecs({
      guidance: {
        kind: 'guidance',
        title: 'Tips',
        titleId: 'tips-dialog',
        paragraphs: ['Keep samples high.'],
        facts: [{ label: 'Seed', value: '1337' }],
      },
      facts: {
        kind: 'facts',
        title: 'Facts',
        titleId: 'facts-dialog',
        facts: [{ label: 'Seed', value: '1337' }],
      },
      threshold: {
        kind: 'threshold-guidance',
        title: 'Chi squared',
        titleId: 'chi-dialog',
        target: 'under 1.2',
        warning: 'Above 1.2 needs a look.',
        undesired: 'Above 2 is a failure.',
        whyItMatters: 'It flags bias.',
        currentReading: '1.02',
      },
      static: {
        kind: 'static',
        title: 'Notes',
        titleId: 'notes-dialog',
        content: <p>Raw content</p>,
      },
    });

    expect(Object.keys(dialogs)).toEqual([
      'guidance',
      'facts',
      'threshold',
      'static',
    ]);
    expect(dialogs.threshold.title).toBe('Chi squared');
    expect(dialogs.static.content).toEqual(<p>Raw content</p>);
  });

  it('renders guidance content from paragraphs, facts, or neither', () => {
    const both = createGuidanceDialogDefinition({
      title: 'Tips',
      titleId: 'tips-dialog',
      paragraphs: ['Keep samples high.'],
      facts: [{ label: 'Seed', value: '1337' }],
    });

    const { unmount } = render(<>{both.content}</>);

    expect(screen.getByText('Keep samples high.')).toBeInTheDocument();
    expect(screen.getByText('Seed:')).toBeInTheDocument();

    unmount();

    const empty = createGuidanceDialogDefinition({
      title: 'Tips',
      titleId: 'tips-dialog',
    });

    const { container } = render(<>{empty.content}</>);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders a fact dialog as a fact list', () => {
    const facts = createFactDialogDefinition({
      title: 'Facts',
      titleId: 'facts-dialog',
      facts: [{ label: 'Seed', value: '1337' }],
    });

    render(<>{facts.content}</>);

    expect(screen.getByText('Seed:')).toBeInTheDocument();
    expect(screen.getByText('1337')).toBeInTheDocument();
  });

  it('renders threshold guidance with and without the optional bands', () => {
    const full = createThresholdGuidanceDialogDefinition({
      title: 'Chi squared',
      titleId: 'chi-dialog',
      target: 'under 1.2',
      warning: 'Above 1.2 needs a look.',
      undesired: 'Above 2 is a failure.',
      whyItMatters: 'It flags bias.',
      currentReading: '1.02',
    });

    const { unmount } = render(<>{full.content}</>);

    expect(screen.getByText(/Above 1.2 needs a look./u)).toBeInTheDocument();
    expect(screen.getByText(/Above 2 is a failure./u)).toBeInTheDocument();
    expect(screen.getByText('Why it matters:')).toBeInTheDocument();

    unmount();

    const minimal = createThresholdGuidanceDialogDefinition({
      title: 'Chi squared',
      titleId: 'chi-dialog',
      target: 'under 1.2',
      whyItMatters: 'It flags bias.',
      currentReading: '1.02',
    });

    render(<>{minimal.content}</>);

    expect(screen.queryByText(/needs a look/u)).not.toBeInTheDocument();
    expect(screen.getByText('Current reading:')).toBeInTheDocument();
  });
});
