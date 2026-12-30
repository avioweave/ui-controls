import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TestPanelHeader } from './test-panel-header.tsx';

describe('TestPanelHeader', () => {
  it('renders the panel title and description', () => {
    render(
      <TestPanelHeader title="Distribution" description="Checks the spread." />
    );

    expect(
      screen.getByRole('heading', { name: 'Distribution' })
    ).toBeInTheDocument();
    expect(screen.getByText('Checks the spread.')).toBeInTheDocument();
  });
});
