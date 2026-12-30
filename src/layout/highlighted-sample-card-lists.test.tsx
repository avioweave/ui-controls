import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  HighlightedDistanceSampleCardList,
  HighlightedLabelValueSampleCardList,
  HighlightedNamedDistanceSampleCardList,
  HighlightedSampleCardList,
} from './highlighted-sample-card-lists.tsx';

describe('highlighted sample card lists', () => {
  it('marks the highlighted entry in each list variant', () => {
    render(
      <>
        <HighlightedSampleCardList
          items={[
            { id: 'one', label: 'One' },
            { id: 'two', label: 'Two' },
          ]}
          getKey={(item) => item.id}
          isHighlighted={(item) => item.id === 'two'}
          itemClassName="sample-row"
          highlightedItemClassName="is-active"
          renderItem={(item) => <span>{item.label}</span>}
        />
        <HighlightedLabelValueSampleCardList
          items={[
            { id: 'alpha', label: 'Alpha', value: 'A' },
            { id: 'beta', label: 'Beta', value: 'B' },
          ]}
          getKey={(item) => item.id}
          getLabel={(item) => item.label}
          getValue={(item) => item.value}
          isHighlighted={(item) => item.id === 'beta'}
          itemClassName="sample-row"
          highlightedItemClassName="is-active"
        />
        <HighlightedDistanceSampleCardList
          items={[
            { id: 'moon', label: 'Moon', meters: 10_921_000 },
            { id: 'earth', label: 'Earth', meters: 40_075_000 },
          ]}
          getKey={(item) => item.id}
          getLabel={(item) => item.label}
          getMeters={(item) => item.meters}
          isHighlighted={(item) => item.id === 'earth'}
          itemClassName="sample-row"
          highlightedItemClassName="is-active"
        />
        <HighlightedNamedDistanceSampleCardList
          items={[
            { name: 'Moon', circumferenceMeters: 10_921_000 },
            { name: 'Earth', circumferenceMeters: 40_075_000 },
          ]}
          highlightedName="Earth"
          itemClassName="sample-row"
          highlightedItemClassName="is-active"
        />
      </>
    );

    expect(screen.getByText('Two').closest('.is-active')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.getByText('B').closest('.is-active')).toBeInTheDocument();
    expect(screen.getByText('B')).toBeInTheDocument();
    expect(screen.getAllByText('10,921 km')).toHaveLength(2);
    expect(
      screen.getAllByText('40,075 km')[0]?.closest('.is-active')
    ).toBeInTheDocument();
    expect(screen.getAllByText('Moon')).toHaveLength(2);
    expect(screen.getAllByText('Earth')).toHaveLength(2);
  });
});

describe('highlighted sample card list styling', () => {
  const named = [
    { name: 'Moon', circumferenceMeters: 10_921_000 },
    { name: 'Earth', circumferenceMeters: 40_075_000 },
  ];

  it('applies every optional class name', () => {
    const { container } = render(
      <>
        <HighlightedLabelValueSampleCardList
          items={[{ id: 'alpha', label: 'Alpha', value: 'A' }]}
          getKey={(item) => item.id}
          getLabel={(item) => item.label}
          getValue={(item) => item.value}
          isHighlighted={(item) => item.id === 'alpha'}
          className="label-value-wrapper"
          listClassName="label-value-list"
          itemClassName="sample-row"
          highlightedItemClassName="is-active"
          valueClassName="sample-value"
        />
        <HighlightedDistanceSampleCardList
          items={[{ id: 'moon', label: 'Moon', meters: 10_921_000 }]}
          getKey={(item) => item.id}
          getLabel={(item) => item.label}
          getMeters={(item) => item.meters}
          isHighlighted={(item) => item.id === 'moon'}
          className="distance-wrapper"
          listClassName="distance-list"
          itemClassName="sample-row"
          highlightedItemClassName="is-active"
          valueClassName="sample-value"
        />
        <HighlightedNamedDistanceSampleCardList
          items={named}
          highlightedName="Earth"
          className="named-wrapper"
          listClassName="named-list"
          itemClassName="sample-row"
          highlightedItemClassName="is-active"
          valueClassName="sample-value"
        />
      </>
    );

    for (const className of [
      'label-value-wrapper',
      'label-value-list',
      'distance-wrapper',
      'distance-list',
      'named-wrapper',
      'named-list',
    ]) {
      expect(container.querySelector(`.${className}`)).toBeInTheDocument();
    }

    expect(container.querySelectorAll('.sample-value').length).toBeGreaterThan(
      0
    );
  });

  it('renders every variant without optional props', () => {
    const { container } = render(
      <>
        <HighlightedSampleCardList
          items={[{ id: 'one', label: 'One' }]}
          getKey={(item) => item.id}
          renderItem={(item) => <span>{item.label}</span>}
        />
        <HighlightedLabelValueSampleCardList
          items={[{ id: 'alpha', label: 'Alpha', value: 'A' }]}
          getKey={(item) => item.id}
          getLabel={(item) => item.label}
          getValue={(item) => item.value}
        />
        <HighlightedDistanceSampleCardList
          items={[{ id: 'moon', label: 'Moon', meters: 10_921_000 }]}
          getKey={(item) => item.id}
          getLabel={(item) => item.label}
          getMeters={(item) => item.meters}
        />
        <HighlightedNamedDistanceSampleCardList items={named} />
      </>
    );

    expect(screen.getByText('One')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(container.querySelector('.is-active')).not.toBeInTheDocument();
  });
});
