import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Section } from './panel.tsx';

describe('panel controls', () => {
  it('renders a titled section shell with optional actions', () => {
    render(
      <Section title="Outputs" actions={<button type="button">Help</button>}>
        <p>Body copy</p>
      </Section>
    );

    expect(screen.getByText('Outputs')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
    expect(
      screen.getByText('Body copy').closest('.kglab-panel')
    ).toBeInTheDocument();
  });
});
