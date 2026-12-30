import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DemoPageLayout } from './demo-page-layout.tsx';

describe('DemoPageLayout', () => {
  it('renders the demo page layout wrapper', () => {
    render(
      <DemoPageLayout
        demo={{
          path: '/noise',
          title: 'Noise',
          description: 'Noise tools',
          summary: 'Preview noise fields and controls.',
          utility: 'Lets you validate visual output fast.',
          functions: ['sampleNoise2D'],
        }}
        extraFunctions={['sampleNoise3D']}
      >
        <div>Child</div>
      </DemoPageLayout>
    );

    expect(screen.getAllByText('Noise')).toHaveLength(1);
    expect(screen.getByText('Child')).toBeInTheDocument();
  });
});
