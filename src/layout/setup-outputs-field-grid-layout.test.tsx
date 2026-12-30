import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SetupOutputsFieldGridLayout } from './setup-outputs-field-grid-layout.tsx';

describe('SetupOutputsFieldGridLayout', () => {
  it('renders inputs and outputs sections with their content', () => {
    render(
      <SetupOutputsFieldGridLayout
        fields={<span>Field body</span>}
        outputs={<span>Output body</span>}
      />
    );

    expect(screen.getByText('Inputs')).toBeInTheDocument();
    expect(screen.getByText('Field body')).toBeInTheDocument();
    expect(screen.getByText('Output body')).toBeInTheDocument();
  });

  it('renders the optional slots around inputs and outputs', () => {
    render(
      <SetupOutputsFieldGridLayout
        fields={<span>Field body</span>}
        outputs={<span>Output body</span>}
        beforeInputs={<span>Before inputs</span>}
        afterInputs={<span>After inputs</span>}
        beforeOutputs={<span>Before outputs</span>}
        afterOutputs={<span>After outputs</span>}
      />
    );

    expect(screen.getByText('Before inputs')).toBeInTheDocument();
    expect(screen.getByText('After inputs')).toBeInTheDocument();
    expect(screen.getByText('Before outputs')).toBeInTheDocument();
    expect(screen.getByText('After outputs')).toBeInTheDocument();
  });
});
