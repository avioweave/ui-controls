import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SampleCodeBlock } from './sample-code-block.tsx';

describe('SampleCodeBlock', () => {
  it('renders values at the requested precision', () => {
    render(
      <SampleCodeBlock
        values={[0.123456, 0.5]}
        emptyMessage="No samples yet."
        fractionDigits={3}
      />
    );

    expect(screen.getByText(/0\.123/)).toBeInTheDocument();
    expect(screen.getByText(/0\.500/)).toBeInTheDocument();
  });

  it('renders the empty message when there are no values', () => {
    render(
      <SampleCodeBlock
        values={[]}
        emptyMessage="No samples yet."
        fractionDigits={2}
      />
    );

    expect(screen.getByText('No samples yet.')).toBeInTheDocument();
  });
});
