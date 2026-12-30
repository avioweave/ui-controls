import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Metric } from './metric.tsx';

describe('Metric', () => {
  it('renders a label and value pair', () => {
    render(<Metric label="Samples" value="4,096" />);

    expect(screen.getByText('Samples')).toBeInTheDocument();
    expect(screen.getByText('4,096')).toBeInTheDocument();
  });
});
