import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SeedCoordinateFieldGroup } from './field-groups.tsx';

describe('field groups', () => {
  it('renders the shared seed and coordinate field group', () => {
    const markup = renderToStaticMarkup(
      <SeedCoordinateFieldGroup
        seedValue={1337}
        setSeedValue={vi.fn()}
        xValue={12}
        setXValue={vi.fn()}
        yValue={-8}
        setYValue={vi.fn()}
      />
    );

    expect(markup).toContain('>Seed<');
    expect(markup).toContain('>X<');
    expect(markup).toContain('>Y<');
  });
});

describe('field groups with every optional prop', () => {
  it('forwards labels, hints, and the seed input type', () => {
    const markup = renderToStaticMarkup(
      <SeedCoordinateFieldGroup
        seedLabel="Seed value"
        seedValue="abc"
        setSeedValue={vi.fn()}
        seedHint="Any text works"
        seedInputType="text"
        xLabel="Longitude"
        xValue={12}
        setXValue={vi.fn()}
        xHint="Degrees east"
        yLabel="Latitude"
        yValue={-4}
        setYValue={vi.fn()}
        yHint="Degrees north"
      />
    );

    expect(markup).toContain('Seed value');
    expect(markup).toContain('Any text works');
    expect(markup).toContain('type="text"');
    expect(markup).toContain('Longitude');
    expect(markup).toContain('Degrees east');
    expect(markup).toContain('Latitude');
    expect(markup).toContain('Degrees north');
  });
});
