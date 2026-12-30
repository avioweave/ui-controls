import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageIntro } from './page-intro.tsx';
import { PageStack } from './page-stack.tsx';
import { Stack } from './stack.tsx';
import { TwoColumnLayout } from './two-column-layout.tsx';

describe('Stack and TwoColumnLayout', () => {
  it('renders stack and two-column layout shells', () => {
    render(
      <PageStack>
        <PageIntro
          title="Noise"
          summary="Preview noise fields and controls."
          utility="Lets you validate visual output fast."
          functions={['sampleNoise2D', 'sampleNoise3D']}
        />
        <Stack gap="lg">
          <TwoColumnLayout>
            <div>Left</div>
            <div>Right</div>
          </TwoColumnLayout>
        </Stack>
      </PageStack>
    );

    expect(screen.getByText('Left')).toBeInTheDocument();
    expect(screen.getByText('Right')).toBeInTheDocument();
    expect(screen.getByText('Noise')).toBeInTheDocument();
    expect(
      screen.getByText('Left').closest('.kglab-two-column')
    ).toBeInTheDocument();
  });

  it('applies the small gap modifier', () => {
    const { container } = render(<Stack gap="sm">Body</Stack>);

    expect(container.querySelector('.kglab-stack-gap-sm')).toBeInTheDocument();
  });

  it('falls back to the medium gap when none is requested', () => {
    const { container } = render(<Stack>Body</Stack>);

    expect(container.querySelector('.kglab-stack-gap-md')).toBeInTheDocument();
  });
});
