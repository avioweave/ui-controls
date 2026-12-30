import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFactItem } from './fact-item.tsx';
import { FactList } from './fact-list.tsx';

describe('FactList', () => {
  it('renders label and value pairs from fact items', () => {
    render(<FactList items={[createFactItem('Seed', '123')]} />);

    expect(screen.getByText('Seed:')).toBeInTheDocument();
    expect(screen.getByText('123')).toBeInTheDocument();
  });
});
