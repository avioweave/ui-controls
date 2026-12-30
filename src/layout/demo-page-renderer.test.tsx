import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DemoPageRenderer } from './demo-page-renderer.tsx';

describe('DemoPageRenderer', () => {
  it('renders the demo page renderer wrapper and dialog slot', () => {
    render(
      <DemoPageRenderer
        demo={{
          path: '/noise',
          title: 'Noise',
          description: 'Noise tools',
          summary: 'Preview noise fields and controls.',
          utility: 'Lets you validate visual output fast.',
          functions: ['sampleNoise2D'],
        }}
        dialog={<div>Dialog host</div>}
      >
        <div>Body</div>
      </DemoPageRenderer>
    );

    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByText('Dialog host')).toBeInTheDocument();
  });
});

describe('DemoPageRenderer optional props', () => {
  it('forwards extra functions, class name, and style', () => {
    const { container } = render(
      <DemoPageRenderer
        demo={{
          path: '/hash',
          title: 'Hash',
          description: 'Seed hashing',
          summary: 'Hash seeds into values.',
          utility: 'Check hash spread fast.',
          functions: ['hashSeed'],
        }}
        extraFunctions={['sampleNoise2D']}
        className="demo-page"
        style={{ margin: '3px' }}
      >
        <p>Demo body</p>
      </DemoPageRenderer>
    );

    expect(screen.getByText('Demo body')).toBeInTheDocument();
    expect(screen.getByText('sampleNoise2D')).toBeInTheDocument();
    expect(container.querySelector('.demo-page')).toHaveStyle({
      margin: '3px',
    });
  });
});
