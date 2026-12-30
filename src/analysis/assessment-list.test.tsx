import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AssessmentList } from './assessment-list.tsx';

describe('AssessmentList', () => {
  it('renders one card per assessment with its tone class', () => {
    render(
      <AssessmentList
        idPrefix="hash"
        items={[
          { summary: 'Even spread', target: 'chi < 1.5', tone: 'good' },
          { summary: 'Light tail', target: 'within 5%', tone: 'watch' },
        ]}
      />
    );

    expect(
      screen.getByText('Even spread').closest('.kglab-assessment-good')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Light tail').closest('.kglab-assessment-watch')
    ).toBeInTheDocument();
    expect(screen.getByText(/chi < 1.5/)).toBeInTheDocument();
  });

  it('renders nothing but the panel when there are no assessments', () => {
    const { container } = render(<AssessmentList idPrefix="hash" items={[]} />);

    expect(container.querySelector('.kglab-assessment-card')).toBeNull();
  });
});
