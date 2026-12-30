import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FieldSection } from './field-section.tsx';

describe('FieldSection', () => {
  it('renders a titled field grid with supporting copy', () => {
    render(
      <FieldSection
        title="Setup"
        fields={<input aria-label="Seed" type="number" value={1} readOnly />}
        copy="Choose a seed."
      />
    );

    expect(screen.getByText('Setup')).toBeInTheDocument();
    expect(screen.getByLabelText('Seed')).toBeInTheDocument();
    expect(screen.getByText('Choose a seed.')).toBeInTheDocument();
  });
});
